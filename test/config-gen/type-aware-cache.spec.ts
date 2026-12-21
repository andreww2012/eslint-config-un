import {rmSync, statSync, utimesSync, writeFileSync} from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {setTimeout} from 'node:timers/promises';
import {ESLint, type Linter, type Rule} from 'eslint';

const COMPILER_OPTIONS = {module: 'esnext', moduleResolution: 'bundler'} as const;

const PROJECT_FILES: Readonly<Record<string, string>> = {
  'tsconfig.json': JSON.stringify({compilerOptions: COMPILER_OPTIONS}),
  'globals.d.ts': 'declare const globalFlag: boolean;',
  'entry.ts': "import {middle} from './middle';\nexport const entry = middle;",
  'middle.ts': "import {leaf} from './leaf';\nexport const middle = leaf;",
  'leaf.ts': 'export const leaf = 1;',
  'unrelated.ts': 'export const unrelated = 1;',
  'untyped.js': "import {leaf} from './leaf';\nexport const untyped = leaf;",
};

const CRASH_MARK = '// crash';

// File times may come from a slightly different clock, like on Windows
const CLOCK_MARGIN_MS = 50;

const projectDirectories: string[] = [];

/** Creates a project and returns a function that lints it and says which files were not cached */
const createProject = async ({
  cacheStrategy = 'content',
  getParserOptions,
}: {
  cacheStrategy?: ESLint.Options['cacheStrategy'];
  getParserOptions?: (directory: string) => Linter.ParserOptions;
} = {}) => {
  const directory = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'cache-')));
  projectDirectories.push(directory);
  const writeFile = async (name: string, content: string) => {
    const filePath = path.join(directory, name);
    await fs.mkdir(path.dirname(filePath), {recursive: true});
    await fs.writeFile(filePath, content);
  };

  await Promise.all(
    Object.entries(PROJECT_FILES).map(async ([name, content]) => {
      await writeFile(name, content);
    }),
  );

  const lintedFileNames: string[] = [];
  let onFirstFileLinted: (() => void) | undefined;
  const recordRule: Rule.RuleModule = {
    create: (context) => {
      if (context.sourceCode.text.includes(CRASH_MARK)) {
        throw new Error('Crashed');
      }

      if (lintedFileNames.length === 0) {
        onFirstFileLinted?.();
      }

      lintedFileNames.push(path.basename(context.filename));
      return {};
    },
  };
  const recordPlugin: ESLint.Plugin = {
    meta: {name: 'record', version: '1.0.0'},
    rules: {record: recordRule},
  };
  const config: Linter.Config[] = [
    {ignores: ['**/*.d.ts']},
    {plugins: {record: recordPlugin}, rules: {'record/record': 2}},
    // Parsed as JavaScript, as only the presence of these options matters to the cache
    {
      files: ['**/*.ts', '**/*.vue'],
      languageOptions: {
        parserOptions: getParserOptions?.(directory) || {
          extraFileExtensions: ['.vue'],
          projectService: true,
        },
      },
    },
  ];

  const lint = async (options: {onFirstFileLinted?: () => void} = {}) => {
    lintedFileNames.length = 0;
    ({onFirstFileLinted} = options);
    // Otherwise the files written right before the run may count as changed during it
    await setTimeout(CLOCK_MARGIN_MS);

    const eslint = new ESLint({
      cache: true,
      cacheLocation: path.join(directory, '.eslintcache'),
      cacheStrategy,
      cwd: directory,
      errorOnUnmatchedPattern: false,
      overrideConfig: config,
      overrideConfigFile: true,
    });

    await eslint.lintFiles(['*.ts', '*.js', '*.vue']);
    return lintedFileNames.toSorted();
  };

  return {directory, lint, writeFile};
};

describe('type-aware cache', () => {
  let project: Awaited<ReturnType<typeof createProject>>;

  beforeAll(async () => {
    await computeEslintConfig('ts', {
      un: {typeInfoRules: {experimental: {typeAwareCache: true}}},
    });
  });

  beforeEach(async () => {
    project = await createProject();
    await project.lint();
  });

  afterEach(async () => {
    await Promise.all(
      projectDirectories.splice(0).map(async (directory) => {
        await fs.rm(directory, {force: true, recursive: true});
      }),
    );
  });

  it('reuses the results while nothing has changed', async () => {
    await expect(project.lint()).resolves.toStrictEqual([]);
  });

  it('lints again the files with type information that import a changed file, directly or not', async () => {
    await project.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual(['entry.ts', 'leaf.ts', 'middle.ts']);
    await expect(project.lint()).resolves.toStrictEqual([]);
  });

  const TYPED_FILE_NAMES = ['entry.ts', 'leaf.ts', 'middle.ts', 'unrelated.ts'] as const;

  it('lints again the files that import each other, and the files that import them, after a change in what one of them imports', async () => {
    await project.writeFile(
      'middle.ts',
      "import {leaf} from './leaf';\nimport './entry';\nexport const middle = leaf;",
    );
    await project.writeFile(
      'unrelated.ts',
      "import {entry} from './entry';\nexport const unrelated = entry;",
    );
    await project.lint();
    await project.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);

    await project.writeFile(
      'middle.ts',
      "import {leaf} from './leaf';\nimport './entry';\nexport const middle = [leaf];",
    );

    await expect(project.lint()).resolves.toStrictEqual(['entry.ts', 'middle.ts', 'unrelated.ts']);
  });

  it('lints again the files that import a changed file with the `metadata` cache strategy', async () => {
    const projectWithMetadata = await createProject({cacheStrategy: 'metadata'});
    await projectWithMetadata.lint();
    await projectWithMetadata.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(projectWithMetadata.lint()).resolves.toStrictEqual([
      'entry.ts',
      'leaf.ts',
      'middle.ts',
    ]);
  });

  it('lints again every file with type information after a change in global declarations', async () => {
    await project.writeFile('globals.d.ts', 'declare const globalFlag: string;');

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again every file with type information after a change in global declarations with imported types', async () => {
    await project.writeFile('flag.d.ts', 'export type Flag = boolean;');
    await project.writeFile('globals.d.ts', "declare const globalFlag: import('./flag').Flag;");
    await project.lint();
    await project.writeFile(
      'globals.d.ts',
      "declare const globalFlag: Array<import('./flag').Flag>;",
    );

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again every file with type information after a change in global declarations of a namespace with exports', async () => {
    await project.writeFile(
      'globals.d.ts',
      'declare namespace Flags {\n  export type Flag = boolean;\n}',
    );
    await project.lint();
    await project.writeFile(
      'globals.d.ts',
      'declare namespace Flags {\n  export type Flag = string;\n}',
    );

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again every file with type information after a change in global declarations of a module', async () => {
    await project.writeFile(
      'augmentation.d.ts',
      'export {};\ndeclare global {\n  const augmentedFlag: boolean;\n}',
    );
    await project.lint();
    await project.writeFile(
      'augmentation.d.ts',
      'export {};\ndeclare global {\n  const augmentedFlag: string;\n}',
    );

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again only a changed file without imports and exports if it declares nothing', async () => {
    await project.writeFile('unrelated.ts', 'console.log(1);');
    await project.lint();
    await project.writeFile('unrelated.ts', 'console.log(2);');

    await expect(project.lint()).resolves.toStrictEqual(['unrelated.ts']);
  });

  it('lints again every file with type information after a change in a file without imports and exports that declares something', async () => {
    await project.writeFile('unrelated.ts', 'const unrelated = 1;');
    await project.lint();
    await project.writeFile('unrelated.ts', "const unrelated = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again every file with type information after a change in the TypeScript config', async () => {
    await project.writeFile('tsconfig.json', JSON.stringify({compilerOptions: {strict: true}}));

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it('lints again every file with type information after a change in an installed package', async () => {
    await project.writeFile(
      'node_modules/dependency/package.json',
      JSON.stringify({name: 'dependency', types: 'index.d.ts', version: '1.0.0'}),
    );
    await project.writeFile('node_modules/dependency/index.d.ts', "export * from './value';");
    await project.writeFile(
      'node_modules/dependency/value.d.ts',
      'export declare const value: number;',
    );
    await project.writeFile(
      'unrelated.ts',
      "import {value} from 'dependency';\nexport const unrelated = value;",
    );
    await project.lint();
    // The version of the package stays the same, like after patching it
    await project.writeFile(
      'node_modules/dependency/value.d.ts',
      'export declare const value: string;',
    );

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  describe('type packages', () => {
    const PACKAGE_FILE_NAME = 'node_modules/@types/environment/index.d.ts';

    beforeEach(async () => {
      await project.writeFile(
        'node_modules/@types/environment/package.json',
        JSON.stringify({name: '@types/environment', types: 'index.d.ts', version: '1.0.0'}),
      );
      await project.writeFile(PACKAGE_FILE_NAME, 'declare const environmentFlag: boolean;');
    });

    it('lints again every file with type information after a change in a type package that the TypeScript config includes', async () => {
      await project.writeFile(
        'tsconfig.json',
        JSON.stringify({compilerOptions: {...COMPILER_OPTIONS, types: ['environment']}}),
      );
      await project.lint();
      await project.writeFile(PACKAGE_FILE_NAME, 'declare const environmentFlag: string;');

      await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
    });

    it('lints again every file with type information after a change in a type package that a file refers to', async () => {
      await project.writeFile(
        'tsconfig.json',
        JSON.stringify({compilerOptions: {...COMPILER_OPTIONS, types: []}}),
      );
      await project.writeFile(
        'unrelated.ts',
        '/// <reference types="environment" />\nexport const unrelated = 1;',
      );
      await project.lint();
      await project.writeFile(PACKAGE_FILE_NAME, 'declare const environmentFlag: string;');

      await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
    });
  });

  describe('configs named by `project`', () => {
    const LINT_CONFIG = {extends: './tsconfig.json'} as const;
    const CHANGED_LINT_CONFIG = JSON.stringify({...LINT_CONFIG, compilerOptions: {strict: true}});

    it.each([
      {title: 'a path', pattern: './tsconfig.lint.json'},
      {title: 'a glob pattern', pattern: './tsconfig.*.json'},
    ])(
      'lints again every file with type information after a change in the config named by $title',
      async ({pattern}) => {
        const projectWithConfig = await createProject({
          getParserOptions: (tsconfigRootDir) => ({project: [pattern], tsconfigRootDir}),
        });
        await projectWithConfig.writeFile('tsconfig.lint.json', JSON.stringify(LINT_CONFIG));
        await projectWithConfig.lint();
        await projectWithConfig.writeFile('tsconfig.lint.json', CHANGED_LINT_CONFIG);

        await expect(projectWithConfig.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
      },
    );
  });

  it('follows the imports as the config that includes the file resolves them, if the nearest config only refers to it', async () => {
    await project.writeFile(
      'tsconfig.json',
      JSON.stringify({files: [], references: [{path: './tsconfig.app.json'}]}),
    );
    await project.writeFile(
      'tsconfig.app.json',
      JSON.stringify({
        compilerOptions: {...COMPILER_OPTIONS, composite: true, paths: {'@/*': ['./*']}},
        include: ['*.ts'],
      }),
    );
    await project.writeFile(
      'middle.ts',
      "import {leaf} from '@/leaf';\nexport const middle = leaf;",
    );
    await project.lint();
    await project.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual(['entry.ts', 'leaf.ts', 'middle.ts']);
  });

  it('lints again a file when the file it imports appears', async () => {
    await project.writeFile('unrelated.ts', "import './new';\nexport const unrelated = 1;");
    await project.lint();
    await project.writeFile('new.ts', 'export {};');

    await expect(project.lint()).resolves.toStrictEqual(['new.ts', 'unrelated.ts']);
  });

  it('lints again the files that import a file changed after a failed run', async () => {
    await project.writeFile('unrelated.ts', `export const unrelated = 1; ${CRASH_MARK}`);

    await expect(project.lint()).rejects.toThrow('Crashed');

    await project.writeFile('unrelated.ts', 'export const unrelated = 2;');
    await project.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual(TYPED_FILE_NAMES);
  });

  it.each<{
    description: string;
    change: (directory: string) => void;
    expectedFileNames: readonly string[];
  }>([
    {
      description: 'that import a file changed during the run',
      change: (directory) => {
        writeFileSync(path.join(directory, 'leaf.ts'), "export const leaf = 'changed';");
      },
      expectedFileNames: ['entry.ts', 'leaf.ts', 'middle.ts'],
    },
    {
      description: 'that import a file replaced during the run with one modified earlier',
      change: (directory) => {
        const filePath = path.join(directory, 'leaf.ts');
        const {atime, mtime} = statSync(filePath);
        writeFileSync(filePath, "export const leaf = 'changed';");
        utimesSync(filePath, atime, mtime);
      },
      expectedFileNames: ['entry.ts', 'leaf.ts', 'middle.ts'],
    },
    {
      description: 'that import a file deleted during the run',
      change: (directory) => {
        rmSync(path.join(directory, 'leaf.ts'));
      },
      expectedFileNames: ['entry.ts', 'middle.ts'],
    },
    {
      description: 'of the project whose TypeScript config has changed during the run',
      change: (directory) => {
        writeFileSync(
          path.join(directory, 'tsconfig.json'),
          JSON.stringify({compilerOptions: {...COMPILER_OPTIONS, strict: true}}),
        );
      },
      expectedFileNames: TYPED_FILE_NAMES,
    },
  ])('lints again the files $description', async ({change, expectedFileNames}) => {
    // Nothing is cached yet, so the dependencies are only hashed after the first file is linted
    const newProject = await createProject();
    await newProject.lint({
      onFirstFileLinted: () => {
        // Here the files are linted right after the run begins, unlike in real runs, so the
        // change may count as made before it
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, CLOCK_MARGIN_MS);
        change(newProject.directory);
      },
    });

    await expect(newProject.lint()).resolves.toStrictEqual(expectedFileNames);
    await expect(newProject.lint()).resolves.toStrictEqual([]);
  });

  it('lints again the files in another language with type information after a change in any file of the project, and only then', async () => {
    await project.writeFile('first.vue', 'export default {};');
    await project.writeFile('second.vue', 'export default {};');
    await project.lint();

    await expect(project.lint()).resolves.toStrictEqual([]);
    await expect(project.lint()).resolves.toStrictEqual([]);

    await project.writeFile('leaf.ts', "export const leaf = 'changed';");

    await expect(project.lint()).resolves.toStrictEqual([
      'entry.ts',
      'first.vue',
      'leaf.ts',
      'middle.ts',
      'second.vue',
    ]);

    await project.writeFile('second.vue', 'export default [];');

    await expect(project.lint()).resolves.toStrictEqual(['first.vue', 'second.vue']);
  });
});
