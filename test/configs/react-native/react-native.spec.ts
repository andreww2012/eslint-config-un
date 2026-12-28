import path from 'node:path';

beforeEach(() => {
  addInstalledPackages({'react-native': '0.89.0'});
});

describe('basic tests', () => {
  it('creates `react-native` eslint config and loads `react-native` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('reactNative');

    const config = configResult.getConfigByUnPostfix('react-native');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('react-native')).toBeDefined();
  });

  it('does not create `react-native` eslint config and does not load `react-native` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({reactNative: false});

    expect(configResult.getConfigByUnPostfix('react-native')).toBeUndefined();
    expect(configResult.getLoadedPlugin('react-native')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `react-native` eslint config', async () => {
      await expectConfigState({}, 'react-native', false);
    });

    it('creates `react-native` eslint config if explicitly enabled', async () => {
      await expectConfigState('reactNative', 'react-native', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`react-native` is installed', () => {
      it('creates `react-native` eslint config by default', async () => {
        await expectConfigState({}, 'react-native', true, 'default');
      });

      it('creates `react-native` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('reactNative', 'react-native', ['reactNative', true], 'default');
      });

      it('does not create `react-native` eslint config if explicitly disabled', async () => {
        await expectConfigState({reactNative: false}, 'react-native', false, 'default');
      });
    });

    describe('`react-native` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `react-native` eslint config', async () => {
        await expectConfigState({}, 'react-native', false, 'default');
      });

      it('creates `react-native` eslint config if explicitly enabled', async () => {
        await expectConfigState('reactNative', 'react-native', true, 'default');
      });

      it('does not create `react-native` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {reactNative: false},
          'react-native',
          ['reactNative', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `react-native` eslint config when `react-native` is installed', async () => {
      await expectConfigState({}, 'react-native', true, 'misc-enabled');
    });

    it('creates `react-native` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        {reactNative: true},
        'react-native',
        ['reactNative', true],
        'misc-enabled',
      );
    });

    it('does not create `react-native` eslint config if explicitly disabled', async () => {
      await expectConfigState({reactNative: false}, 'react-native', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  deepImport: 'deep-import.js',
  importOfPlatformSpecificFile: 'platform-specific-files/screen.jsx',
  importOfPlatformSpecificFileByAlias: 'platform-specific-files/aliased-screen.tsx',
  tsconfigWithAlias: 'platform-specific-files/tsconfig.json',
} as const;

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('reactNative');

    expect(configResult.getRuleSeverities('react-native')).toMatchObject({
      'react-native/no-deep-imports': 2,
      'react-native/platform-colors': 0,
    });
  });

  it('`react-native/no-deep-imports` rule fires on a deep import without offering an autofix', async () => {
    const results = await testEslintConfig('reactNative', FIXTURES.deepImport, import.meta.dirname);

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.deepImport,
      'react-native/no-deep-imports',
    );

    expect(error?.message).toMatchInlineSnapshot(
      `"'react-native/Libraries/Alert/Alert' React Native deep imports are deprecated. Please use the top level import instead."`,
    );
    expect(error?.fix).toBeUndefined();
  });
});

describe('rules of other plugins', () => {
  it.each([{ts: false}, {ts: true}])(
    'do not report React Native style properties and platform-specific files if `ts` config is set to `$ts`',
    async ({ts}) => {
      const [lintResult] = await testEslintConfig(
        {cssInJs: true, import: true, reactNative: true, ts},
        FIXTURES.importOfPlatformSpecificFile,
        import.meta.dirname,
      );

      expect(lintResult?.messages.map(({ruleId}) => ruleId)).not.toIncludeAnyMembers([
        // `null` is for parsing errors
        null,
        'css-in-js/no-unknown-property',
        'import/no-unresolved',
      ]);
    },
  );

  it('`import/no-unresolved` rule does not report a platform-specific file imported by an alias', async () => {
    const [lintResult] = await testEslintConfig(
      {
        import: {
          tsResolverOptions: {
            project: path.join(import.meta.dirname, 'fixtures', FIXTURES.tsconfigWithAlias),
          },
        },
        reactNative: true,
        ts: {configTypeAware: false},
      },
      FIXTURES.importOfPlatformSpecificFileByAlias,
      import.meta.dirname,
    );

    expect(lintResult?.messages.map(({ruleId}) => ruleId)).not.toIncludeAnyMembers([
      // `null` is for parsing errors
      null,
      'import/no-unresolved',
    ]);
  });

  it('sets `import` config to ignore the entry file of `react-native`, which is written in Flow, in addition to the user-provided patterns', async () => {
    const configResult = await computeEslintConfig(
      {import: true, reactNative: true},
      {un: {plugins: {import: {settings: {ignore: ['custom']}}}}},
    );

    const patterns = configResult.getConfigByUnPostfix('import')?.settings?.['import-x/ignore'];

    expect(patterns).toStrictEqual([
      String.raw`node_modules[\\/]react-native[\\/]index\.js$`,
      'custom',
    ]);
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `react-native` eslint config', async () => {
      const FILES = ['src/**/*.tsx'] as const;

      const configResult = await computeEslintConfig({reactNative: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('react-native')?.files).toStrictEqual(FILES);
    });

    it('disables `react-native` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({reactNative: {files: []}});

      expect(configResult.getConfigByUnPostfix('react-native')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `react-native` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({reactNative: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('react-native')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `react-native` eslint config', async () => {
    const configResult = await computeEslintConfig({
      reactNative: {
        overrides: {'react-native/platform-colors': 1},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('react-native')).toMatchObject({
      'react-native/platform-colors': 1,
      'no-console': 0,
    });
  });
});
