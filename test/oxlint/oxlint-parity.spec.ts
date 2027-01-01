import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {getOxlintPluginName} from '#src/config-un/oxlint/plugins';
import type {EslintConfigUnOptions} from '#src/config-un/shared';
import {exec, jsonParseSafe, toForwardSlashes} from '#src/utils';
import {
  OXLINT_BIN_PATH,
  getLinterProcessEnv,
  getOxlintDiagnosticRuleId,
  parseOxlintJsonOutput,
} from '../../scripts/shared/oxlint';

const toOxlintRuleName = (ruleId: string) => {
  if (ruleId.startsWith('disable-autofix/')) {
    return ruleId;
  }

  const prefixEnd = ruleId.indexOf('/');
  return prefixEnd === -1
    ? `${getOxlintPluginName('')}/${ruleId}`
    : `${getOxlintPluginName(ruleId.slice(0, prefixEnd))}${ruleId.slice(prefixEnd)}`;
};

const FIXTURES = {
  angleBracketAssertion: 'angle-bracket-assertion.ts',
  clientScripts: 'client-scripts.astro',
  commonjsStyle: 'commonjs-style.js',
  component: 'component.vue',
  disableEverything: 'disable-everything.js',
  disableNextLineWithoutRules: 'disable-next-line-without-rules.js',
  errorHandling: 'error-handling.js',
  math: 'math.ts',
  mathTest: 'math.test.ts',
  jsdocLineWithoutPrefix: 'jsdoc-line-without-prefix.js',
  mixedViolations: 'mixed-violations.js',
  options: 'options/main.js',
  ruleTurnedOffByComment: 'rule-turned-off-by-comment.js',
  optionsPlugin: 'options-plugin.mjs',
  tokenState: 'token-state.ts',
  typedComponent: 'typed-component.vue',
  typedModule: 'typed-module.ts',
  typedOperands: 'typed-operands.ts',
  typedRules: 'typed-rules.ts',
  typedefFirst: 'typedef-first.js',
  typedefSecond: 'typedef-second.js',
  unsafeProperty: 'unsafe-property.js',
} as const;

const ESLINT_BIN_PATH = path.join(
  path.dirname(createRequire(import.meta.url).resolve('eslint/package.json')),
  'bin/eslint.js',
);
const PACKAGE_ENTRY_URL = pathToFileURL(path.join(import.meta.dirname, '../../src/index.ts')).href;

const BASE_OPTIONS: Readonly<EslintConfigUnOptions> = {
  defaultConfigsStatus: 'all-disabled',
  offlineMode: false,
  environment: 'default',
  cacheConfigs: false,
  // oxlint can't run them, and ESLint could only run them with a full project set up
  typeInfoRules: 'disabled',
  // Unused directives are not what is compared
  linterOptionsReportUnusedDisableDirectives: 'off',
};

interface EslintJsonOutput {
  filePath: string;
  messages: {ruleId: string | null; line: number; column: number; message: string}[];
}

/**
 * Creates a project with the given fixtures and both config files, generated with the same options,
 * merged with the `options` the given fixture module exports
 */
const createProject = async (
  options: EslintConfigUnOptions,
  fixtureNames: readonly string[],
  optionsModuleName?: string,
) => {
  // The real path, as both tools report it
  const directory = await fs.realpath(
    await fs.mkdtemp(path.join(os.tmpdir(), 'eslint-oxlint-parity-')),
  );
  onTestFinished(async () => {
    await fs.rm(directory, {force: true, recursive: true});
  });

  const optionsJson = JSON.stringify({...BASE_OPTIONS, ...options});
  const createConfigFileContent = (functionName: string) =>
    optionsModuleName == null
      ? `import {${functionName}} from ${JSON.stringify(PACKAGE_ENTRY_URL)};\n\nexport default ${functionName}(${optionsJson});\n`
      : `import {${functionName}} from ${JSON.stringify(PACKAGE_ENTRY_URL)};\nimport * as fixture from ${JSON.stringify(`./${optionsModuleName}`)};\n\nexport default ${functionName}(Object.assign(${optionsJson}, fixture.options));\n`;
  await Promise.all([
    ...[...fixtureNames, ...(optionsModuleName == null ? [] : [optionsModuleName])].map(
      async (fixtureName) => {
        const fixturePath = path.join(directory, fixtureName);
        await fs.mkdir(path.dirname(fixturePath), {recursive: true});
        await fs.copyFile(path.join(import.meta.dirname, 'fixtures', fixtureName), fixturePath);
      },
    ),
    fs.writeFile(
      path.join(directory, 'package.json'),
      JSON.stringify({name: 'fixtures', type: 'module'}),
    ),
    fs.writeFile(
      path.join(directory, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {strict: true, noEmit: true},
        // The Astro parser gives TypeScript a component as a `.tsx` file
        include: ['*.ts', '*.vue', '*.astro.tsx'],
      }),
    ),
    fs.writeFile(
      path.join(directory, 'eslint.config.mjs'),
      createConfigFileContent('eslintConfig'),
    ),
    fs.writeFile(
      path.join(directory, 'oxlint.config.mjs'),
      createConfigFileContent('oxlintConfig'),
    ),
  ]);

  const run = (binPath: string, arguments_: readonly string[]) =>
    exec(process.execPath, [binPath, ...arguments_, ...fixtureNames], {
      spawnOptions: {cwd: directory, env: getLinterProcessEnv()},
      throwOnNonZeroExitCode: false,
    });

  const lintWithEslint = async (arguments_: readonly string[] = []) => {
    const {stdout, stderr} = await run(ESLINT_BIN_PATH, ['--format', 'json', ...arguments_]);
    // Returned as is when it is not JSON
    const output = jsonParseSafe<EslintJsonOutput[] | string>(stdout);
    if (typeof output === 'string') {
      throw new TypeError(`ESLint failed: ${output}${stderr}`);
    }

    return output.flatMap(({filePath, messages}) =>
      messages.map(
        ({ruleId, line, column, message}) =>
          `${toForwardSlashes(path.relative(directory, filePath))}:${line}:${column} ${ruleId == null ? '<no rule>' : toOxlintRuleName(ruleId)} ${message}`,
      ),
    );
  };

  const lintWithOxlint = async (arguments_: readonly string[] = []) => {
    const {stdout, stderr} = await run(OXLINT_BIN_PATH, [
      '--config',
      'oxlint.config.mjs',
      '--format',
      'json',
      ...arguments_,
    ]);
    const output = parseOxlintJsonOutput(stdout);
    if (typeof output === 'string' || !output.diagnostics) {
      throw new TypeError(
        `oxlint failed: ${typeof output === 'string' ? output : JSON.stringify(output)}${stderr}`,
      );
    }

    return output.diagnostics.map(({code, filename, message, labels}) => {
      const span = labels?.[0]?.span;
      return `${toForwardSlashes(filename)}:${span?.line}:${span?.column} ${getOxlintDiagnosticRuleId(code) || '<no rule>'} ${message}`;
    });
  };

  return {
    directory,
    lintWithEslint,
    lintWithOxlint,
    lintWithBoth: async () => {
      // One after another, so that only one linter holds every plugin at a time
      const eslintReports = await lintWithEslint();
      const oxlintReports = await lintWithOxlint();
      return {eslintReports, oxlintReports};
    },
  };
};

describe('oxlint and ESLint report the same', () => {
  it('on JavaScript and TypeScript files', async () => {
    const project = await createProject(
      {configs: {js: true, ts: true, unicorn: true, regexp: true}},
      [FIXTURES.mixedViolations, FIXTURES.typedModule],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports.length).toBeGreaterThan(5);
    expect(oxlintReports).toIncludeSameMembers(eslintReports);
    // These rules need the parser services of `typescript-eslint`, even without type information
    expect(oxlintReports).toContainEqual(
      expect.stringMatching(/^typed-module\.ts:1:1 ts\/consistent-type-imports /),
    );
    expect(oxlintReports).toContainEqual(
      expect.stringMatching(/^typed-module\.ts:16:13 ts\/naming-convention /),
    );
    // The comments disabling these reports use the names the rules have in ESLint
    expect(oxlintReports).not.toContainEqual(
      expect.stringMatching(/^mixed-violations\.js:7:\d+ eslint-js\/no-console /),
    );
    expect(oxlintReports).not.toContainEqual(
      expect.stringMatching(/^mixed-violations\.js:9:\d+ unicorn-js\/throw-new-error /),
    );
  });

  it('with the plugin prefixes set with `plugins.<pluginName>.prefix`', async () => {
    const project = await createProject(
      {configs: {js: true, unicorn: true}, plugins: {unicorn: {prefix: 'u'}}},
      [FIXTURES.errorHandling],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toContainEqual(expect.stringContaining(' u/'));
    expect(oxlintReports).toIncludeSameMembers(eslintReports);
  });

  it('on the files each Config applies to', async () => {
    const project = await createProject(
      {configs: {js: true, ts: true, vitest: true, unicorn: {ignores: ['math.ts']}}},
      [FIXTURES.math, FIXTURES.mathTest],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toContainEqual(expect.stringContaining('math.test.ts:4:4 vitest-js/'));
    expect(oxlintReports).toIncludeSameMembers(eslintReports);
  });

  it('with the options JSON cannot hold, which the rules get as ESLint gives them', async () => {
    const project = await createProject(
      {},
      [FIXTURES.options, FIXTURES.errorHandling],
      FIXTURES.optionsPlugin,
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toIncludeSameMembers(eslintReports);
    // The default options are merged in, and the schema fills in its defaults
    expect(oxlintReports).toIncludeSameMembers([
      'options/main.js:1:1 probe/print-options options=[{pattern:{},nested:{flag:true},limit:Infinity,map:Map([[1,2]]),missing:undefined,mode:"from the schema"}]',
      'error-handling.js:1:1 probe/print-options options=[{pattern:RegExp(/default/u),nested:{flag:true},limit:5,mode:"from the schema"}]',
    ]);
  });

  it('with the rules requiring type information, which oxlint runs as its own rules', async () => {
    const project = await createProject(
      {configs: {js: true, ts: true}, typeInfoRules: 'splitOnly'},
      [FIXTURES.typedRules],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    // The rules of oxlint have the name of its plugin, and some report other messages or positions
    const reportsOfNativeRules: Readonly<Partial<Record<string, string>>> = {
      'typed-rules.ts:7:3 ts/no-floating-promises Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator.':
        'typed-rules.ts:7:3 typescript/no-floating-promises Promises must be awaited, add void operator to ignore.',
      'typed-rules.ts:10:3 ts/no-for-in-array For-in loops over arrays skips holes, returns indices as strings, and may visit the prototype chain or other enumerable properties. Use a more robust iteration method such as for-of or array.forEach instead.':
        'typed-rules.ts:10:3 typescript/no-for-in-array For-in loops over arrays skips holes, returns indices as strings, and may visit the prototype chain or other enumerable properties.',
      'typed-rules.ts:13:3 ts/await-thenable Unexpected `await` of a non-Promise (non-"Thenable") value.':
        'typed-rules.ts:13:9 typescript/await-thenable Unexpected `await` of a non-Promise (non-"Thenable") value.',
      'typed-rules.ts:14:3 ts/no-unsafe-return Unsafe return of a value of type `any`.':
        'typed-rules.ts:14:3 typescript/no-unsafe-return Unsafe return of a value of type `any`.',
      'typed-rules.ts:14:16 ts/no-unsafe-member-access Unsafe member access .message on an `any` value.':
        'typed-rules.ts:14:16 typescript/no-unsafe-member-access Unsafe member access .message on an `any` value.',
    };

    expect(eslintReports).toIncludeAllMembers(Object.keys(reportsOfNativeRules));
    expect(oxlintReports).toIncludeSameMembers(
      eslintReports.map((report) => reportsOfNativeRules[report] || report),
    );
  });

  it('without what the types rule out, which only ESLint knows', async () => {
    const project = await createProject(
      {configs: {ts: true, unicorn: true, sonar: true}, typeInfoRules: 'splitOnly'},
      [FIXTURES.tokenState, FIXTURES.typedOperands],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports).toStrictEqual([]);
    expect(oxlintReports).toStrictEqual([]);
  });

  it('on the files without `import` or `export`, which oxlint parses as scripts', async () => {
    const project = await createProject({configs: {js: true}}, [FIXTURES.commonjsStyle]);

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toIncludeSameMembers(eslintReports);
  });

  it('from the rules reporting with the node and the message as arguments of their own', async () => {
    const project = await createProject({configs: {noUnsanitized: true}}, [
      FIXTURES.unsafeProperty,
    ]);

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toStrictEqual([
      'unsafe-property.js:1:1 no-unsanitized/property Unsafe assignment to innerHTML',
    ]);
    expect(oxlintReports).toStrictEqual(eslintReports);
  });

  it('from the rules caching what they read from a file by its source code object', async () => {
    const project = await createProject({configs: {jsdoc: true}}, [
      FIXTURES.typedefFirst,
      FIXTURES.typedefSecond,
    ]);

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).not.toContainEqual(expect.stringContaining('jsdoc/no-undefined-types'));
    expect(oxlintReports).toIncludeSameMembers(eslintReports);
  });

  it('with a rule turned off by a comment configuring it', async () => {
    const project = await createProject({configs: {js: true}}, [FIXTURES.ruleTurnedOffByComment]);

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).not.toContainEqual(expect.stringContaining('eslint-js/no-var'));
    expect(oxlintReports).toIncludeSameMembers(eslintReports);
  });

  it('from a rule whose fix needs the TypeScript nodes', async () => {
    const project = await createProject({configs: {ts: true}}, [FIXTURES.angleBracketAssertion]);
    const report = /^angle-bracket-assertion\.ts:1:\d+ ts\/consistent-type-assertions /;

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports).toContainEqual(expect.stringMatching(report));
    expect(oxlintReports).toContainEqual(expect.stringMatching(report));
    expect(oxlintReports).not.toContainEqual(expect.stringContaining('Error running JS plugin'));
  });

  it('on the line of a report whose column is past the end of its line', async () => {
    const project = await createProject({configs: {jsdoc: true}}, [
      FIXTURES.jsdocLineWithoutPrefix,
    ]);
    const report = /^jsdoc-line-without-prefix\.js:3:\d+ jsdoc-js\/require-asterisk-prefix /;

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports).toContainEqual(expect.stringMatching(report));
    expect(oxlintReports).toContainEqual(expect.stringMatching(report));
  });

  it('on the client scripts of Astro files, which ESLint lints as files of their own', async () => {
    const project = await createProject(
      {configs: {js: true, ts: true, node: true, unicorn: true, astro: {configJsxA11y: false}}},
      [FIXTURES.clientScripts],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toContainEqual(
      expect.stringMatching(/^client-scripts\.astro:7:\d+ eslint-js\/no-var /),
    );
    // Nothing from the Configs ignoring these scripts, or about the globals only they have
    expect(eslintReports).toIncludeAllMembers(oxlintReports);
  });

  it('on the line of a comment reported at a column before its line starts', async () => {
    const project = await createProject({configs: {eslintComments: true}}, [
      FIXTURES.disableNextLineWithoutRules,
      FIXTURES.disableEverything,
    ]);
    const report =
      /^disable-next-line-without-rules\.js:2:\d+ eslint-comments\/no-unlimited-disable /;

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports).toContainEqual(expect.stringMatching(report));
    expect(oxlintReports).toContainEqual(expect.stringMatching(report));
    // There is no line above the first one to move the report to
    expect(oxlintReports).not.toContainEqual(expect.stringContaining('Error running JS plugin'));
  });

  it('in Vue components, except for the rules oxlint runs as its own rules', async () => {
    const project = await createProject(
      {configs: {js: true, ts: true, vue: true}, typeInfoRules: 'splitOnly'},
      [FIXTURES.typedComponent],
    );

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(eslintReports).toContainEqual(
      expect.stringMatching(/^typed-component\.vue:6:1 ts\/no-floating-promises /),
    );
    // oxlint does not give its own type-aware rules the script parts of components
    expect(oxlintReports).not.toContainEqual(expect.stringContaining(' typescript/'));
    expect(eslintReports).toIncludeAllMembers(oxlintReports);
  });

  it('in the script part of Vue components, except for what needs the template', async () => {
    const project = await createProject({configs: {js: true, ts: true, vue: true}}, [
      FIXTURES.component,
    ]);

    const {eslintReports, oxlintReports} = await project.lintWithBoth();

    expect(oxlintReports).toIncludeSameMembers([
      "component.vue:3:24 vue-js/prefer-import-from-vue Import from 'vue' instead of '@vue/runtime-core'.",
      'component.vue:9:1 eslint-js/no-var Unexpected var, use let or const instead.',
      'component.vue:9:13 eslint-js/prefer-template Unexpected string concatenation.',
    ]);
    expect(eslintReports).toIncludeAllMembers(oxlintReports);
    expect(eslintReports).toContainEqual(expect.stringContaining('ts/no-unused-vars'));
  });
});

it('oxlint keeps the autofixes disabled, like ESLint', async () => {
  const project = await createProject({configs: {js: true, unicorn: true}}, [
    FIXTURES.errorHandling,
  ]);
  const fixturePath = path.join(project.directory, FIXTURES.errorHandling);
  const original = await fs.readFile(fixturePath, 'utf8');

  await project.lintWithEslint(['--fix']);
  const fixedByEslint = await fs.readFile(fixturePath, 'utf8');
  await fs.writeFile(fixturePath, original);
  await project.lintWithOxlint(['--fix']);
  const fixedByOxlint = await fs.readFile(fixturePath, 'utf8');

  // `unicorn/catch-error-name` reports `e`, but its autofix is disabled by default
  expect(fixedByEslint).toContain('catch (e)');
  expect(fixedByEslint).not.toContain("'Failed: ' +");
  expect(fixedByOxlint).toBe(fixedByEslint);
});
