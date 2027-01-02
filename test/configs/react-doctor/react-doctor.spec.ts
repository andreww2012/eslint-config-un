import path from 'node:path';
import {file as findUpFile} from 'empathic/find';

const SHADCN_CONFIG_FILE_NAME = vi.hoisted(() => 'components.json');

vi.mock(import('empathic/find'), async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    // Hides the shadcn config file, if any
    file: vi.fn<typeof findUpFile>((name, options) =>
      name === SHADCN_CONFIG_FILE_NAME ? undefined : original.file(name, options),
    ),
  };
});

const {file: findUpFileOriginal} =
  await vi.importActual<typeof import('empathic/find')>('empathic/find');

beforeEach(() => {
  addInstalledPackages({react: '19.2.0'});
});

describe('basic tests', () => {
  it('creates `react-doctor` eslint config and loads `react-doctor` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('reactDoctor');

    const config = configResult.getConfigByUnPostfix('react-doctor');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('react-doctor')).toBeDefined();
  });

  it('does not create `react-doctor` eslint config and does not load `react-doctor` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({reactDoctor: false});

    expect(configResult.getConfigByUnPostfix('react-doctor')).toBeUndefined();
    expect(configResult.getLoadedPlugin('react-doctor')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `react-doctor` eslint config', async () => {
      await expectConfigState({}, 'react-doctor', false);
    });

    it('creates `react-doctor` eslint config if explicitly enabled', async () => {
      await expectConfigState('reactDoctor', 'react-doctor', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('does not create `react-doctor` eslint config', async () => {
      await expectConfigState({}, 'react-doctor', false, 'default');
    });

    it('creates `react-doctor` eslint config if explicitly enabled', async () => {
      await expectConfigState('reactDoctor', 'react-doctor', true, 'default');
    });

    it('does not create `react-doctor` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState(
        {reactDoctor: false},
        'react-doctor',
        ['reactDoctor', false],
        'default',
      );
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('does not create `react-doctor` eslint config (not in misc group)', async () => {
      await expectConfigState({}, 'react-doctor', false, 'misc-enabled');
    });

    it('creates `react-doctor` eslint config if explicitly enabled', async () => {
      await expectConfigState({reactDoctor: true}, 'react-doctor', true, 'misc-enabled');
    });

    it('does not create `react-doctor` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState(
        {reactDoctor: false},
        'react-doctor',
        ['reactDoctor', false],
        'misc-enabled',
      );
    });
  });
});

const FIXTURES = {
  linksToIds: 'anchor-app/src/header.jsx',
  listWithIndexKeys: 'list-with-index-keys.jsx',
  nextErrorPageInMonorepo: 'nextjs-monorepo/apps/web/app/error.jsx',
  reactRouterDomImport: 'react-router-dom-import.jsx',
} as const;

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('reactDoctor');

    expect(configResult.getRuleSeverities('react-doctor')).toMatchObject({
      'react-doctor/no-array-index-as-key': 1,
      'react-doctor/no-array-index-key': 0,
    });
  });

  it('sets the rules ported from other plugins like the `jsxA11y` and `react` configs set the original ones', async () => {
    const configResult = await computeEslintConfig('reactDoctor');

    expect(configResult.getRuleSeverities('react-doctor')).toMatchObject({
      'react-doctor/anchor-ambiguous-text': 1,
      'react-doctor/hook-use-state': 2,
      'react-doctor/html-has-lang': 0,
    });
  });

  it('`react-doctor/no-array-index-as-key` rule fires on an array index used as a key', async () => {
    const results = await testEslintConfig(
      'reactDoctor',
      FIXTURES.listWithIndexKeys,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.listWithIndexKeys,
      'react-doctor/no-array-index-as-key',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Your users can see & submit the wrong data when this list reorders or filters, so use a stable id like `key={item.id}`, not the array index "index"."',
    );
  });

  describe('`react-doctor/react-router-v8-no-react-router-dom-import` rule', () => {
    it('fires on a `react-router-dom` import if React Router v8 is installed', async () => {
      addInstalledPackages({'react-router': '8.0.0'});

      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.reactRouterDomImport,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.reactRouterDomImport,
        'react-doctor/react-router-v8-no-react-router-dom-import',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"react-router-dom is removed in React Router v8."',
      );
    });

    it('does not fire on a `react-router-dom` import if React Router v7 is installed', async () => {
      addInstalledPackages({'react-router': '7.10.0'});

      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.reactRouterDomImport,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.reactRouterDomImport,
          'react-doctor/react-router-v8-no-react-router-dom-import',
        ),
      ).toBeUndefined();
    });
  });
});

const getPluginSettings = async (...arguments_: Parameters<typeof computeEslintConfig>) => {
  const configResult = await computeEslintConfig(...arguments_);
  return configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'];
};

describe('plugin settings', () => {
  it('sets `unknown` framework and the capabilities of React by default', async () => {
    const pluginSettings = await getPluginSettings('reactDoctor');

    expect(pluginSettings).toMatchObject({
      framework: 'unknown',
      capabilities: ['react', 'unknown', 'react:19.2', 'react:17', 'react:18', 'react:19'],
    });
    expect(pluginSettings).not.toHaveProperty('portedRuleMode');
  });

  it('detects the capabilities from the installed packages and their versions', async () => {
    setInstalledPackages({
      react: '18.3.1',
      next: '15.5.0',
      'babel-plugin-react-compiler': '1.0.0',
      'react-router': '7.9.4',
      '@react-router/dev': '7.9.4',
      three: '0.146.0',
      '@react-three/fiber': '4.2.21',
      tailwindcss: '3.4.17',
      zod: '3.25.76',
      zustand: '5.0.8',
      'mobx-react-lite': '4.1.1',
      'react-intl': '7.1.11',
    });

    await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
      framework: 'nextjs',
      capabilities: [
        'react',
        'nextjs',
        'server-actions',
        'ssr',
        'i18n',
        'mobx',
        'r3f',
        'react-compiler',
        'react-router',
        'react-router-framework',
        'tailwind',
        'three',
        'zod',
        'zustand',
        'mobx-react-binding-observer-memo-guard',
        'nextjs:15',
        'react-router:6.4',
        'react-router:6.7',
        'react-router:6.9',
        'react-router:6.19',
        'react-router:7',
        'react-router:7.8',
        'react-router:7.9',
        'tailwind:3.4',
        'r3f:3',
        'r3f:4',
        'react:17',
        'react:18',
        'three:145',
        'three:146',
        'zustand:1',
        'zustand:2',
        'zustand:3',
        'zustand:4',
        'zustand:5',
      ],
    });
  });

  it('adds `pure-preact` capability if `preact` is installed without `react`', async () => {
    setInstalledPackages({preact: '10.27.0'});

    await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
      framework: 'preact',
      capabilities: ['react', 'preact', 'pure-preact', 'preact:10'],
    });
  });

  describe('`components.json` file exists', () => {
    beforeEach(() => {
      vi.mocked(findUpFile).mockImplementation((name, options) =>
        name === SHADCN_CONFIG_FILE_NAME ? `/project/${name}` : findUpFileOriginal(name, options),
      );
    });

    afterEach(() => {
      vi.mocked(findUpFile).mockReset();
    });

    it('adds `shadcn` capability', async () => {
      await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
        capabilities: [
          'react',
          'unknown',
          'shadcn',
          'react:19.2',
          'react:17',
          'react:18',
          'react:19',
        ],
      });
    });
  });

  it('detects the framework from the installed packages', async () => {
    addInstalledPackages({vite: '7.2.0'});

    await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
      framework: 'vite',
      capabilities: [
        'react',
        'vite',
        'client-only',
        'react:19.2',
        'react:17',
        'react:18',
        'react:19',
      ],
    });
  });

  it('detects the capabilities from user-provided framework', async () => {
    await expect(
      getPluginSettings('reactDoctor', {
        un: {plugins: {'react-doctor': {settings: {framework: 'gatsby'}}}},
      }),
    ).resolves.toMatchObject({
      framework: 'gatsby',
      capabilities: [
        'react',
        'gatsby',
        'client-only',
        'ssr',
        'react:19.2',
        'react:17',
        'react:18',
        'react:19',
      ],
    });
  });

  it('sets the options of the rules ported from other plugins like the `jsxA11y` and `react` configs set the original ones', async () => {
    await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
      anchorAmbiguousText: {words: ['click here', 'here', 'link', 'a link', 'learn more']},
      jsxBooleanValue: {mode: 'never'},
      onlyExportComponents: {allowExportNames: [], allowConstantExport: false},
    });
  });

  it('allows the exports of the installed frameworks in `react-doctor/only-export-components` rule like the `react` config does', async () => {
    addInstalledPackages({next: '16.0.0', '@remix-run/react': '2.17.0', vite: '7.2.0'});

    await expect(getPluginSettings('reactDoctor')).resolves.toMatchObject({
      onlyExportComponents: {
        allowExportNames: expect.arrayContaining(['loader', 'generateMetadata']) as unknown,
        allowConstantExport: true,
      },
    });
  });

  it('passes the root directory, so that `react-doctor/anchor-target-exists` rule finds the ids in other files', async () => {
    const results = await testEslintConfig('reactDoctor', FIXTURES.linksToIds, {
      searchFixturesRelativeToPath: import.meta.dirname,
      un: {dirname: path.join(import.meta.dirname, 'fixtures/anchor-app')},
    });

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.linksToIds,
        'react-doctor/anchor-target-exists',
        {all: true},
      ).map(({line}) => line),
    ).toStrictEqual([
      // The link to the id that no file has
      4,
    ]);
  });

  it.each([
    ['is not in the root directory of the project', 'fixtures/nextjs-monorepo'],
    ['is the root directory of the project', 'fixtures/nextjs-monorepo/apps/web'],
  ])(
    '`react-doctor/nextjs-error-boundary-missing-use-client` rule fires when the Next.js app %s',
    async (_, directory) => {
      addInstalledPackages({next: '16.0.0'});

      const results = await testEslintConfig('reactDoctor', FIXTURES.nextErrorPageInMonorepo, {
        searchFixturesRelativeToPath: import.meta.dirname,
        un: {dirname: path.join(import.meta.dirname, directory)},
      });

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.nextErrorPageInMonorepo,
          'react-doctor/nextjs-error-boundary-missing-use-client',
        ),
      ).toBeDefined();
    },
  );

  it('uses user-provided settings over the default ones', async () => {
    const SETTINGS = {
      capabilities: ['react', 'react:19'],
      framework: 'vite',
      jsxBooleanValue: {mode: 'always'},
      portedRuleMode: 'curated',
      rootDirectory: '/project',
    } as const;

    await expect(
      getPluginSettings('reactDoctor', {
        un: {plugins: {'react-doctor': {settings: SETTINGS}}},
      }),
    ).resolves.toMatchObject(SETTINGS);
  });

  it('merges the capabilities provided as object with the detected ones', async () => {
    await expect(
      getPluginSettings('reactDoctor', {
        un: {
          plugins: {
            'react-doctor': {
              settings: {capabilities: {unknown: false, 'react:17': false, zod: true}},
            },
          },
        },
      }),
    ).resolves.toMatchObject({
      capabilities: ['react', 'react:19.2', 'react:18', 'react:19', 'zod'],
    });
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `react-doctor` eslint config', async () => {
      const FILES = ['src/**/*.tsx'] as const;

      const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('react-doctor')?.files).toStrictEqual(FILES);
    });

    it('disables `react-doctor` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {files: []}});

      expect(configResult.getConfigByUnPostfix('react-doctor')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `react-doctor` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/legacy/**'] as const;

      const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('react-doctor')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `react-doctor` eslint config', async () => {
    const configResult = await computeEslintConfig({
      reactDoctor: {
        overrides: {'react-doctor/no-array-index-as-key': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('react-doctor')).toMatchObject({
      'react-doctor/no-array-index-as-key': 0,
      'no-console': 0,
    });
  });
});
