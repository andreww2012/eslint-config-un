const FIXTURES = {
  queryClientInComponent: 'query-client-in-component.jsx',
} as const;

describe('reactDoctor: sub config `tanstackQuery`', () => {
  beforeEach(() => {
    addInstalledPackages({react: '19.2.0', '@tanstack/query-core': '5.90.0'});
  });

  describe('basic tests', () => {
    it('creates `react-doctor/tanstack-query` eslint config when `@tanstack/query-core` is installed', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      const config = configResult.getConfigByUnPostfix('react-doctor/tanstack-query');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `react-doctor/tanstack-query` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configTanstackQuery: false}});

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-query')).toBeUndefined();
    });

    it('does not create `react-doctor/tanstack-query` eslint config when `@tanstack/query-core` is not installed', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-query')).toBeUndefined();
    });

    it('creates `react-doctor/tanstack-query` eslint config even when `@tanstack/query-core` is not installed if explicitly enabled', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig({reactDoctor: {configTanstackQuery: true}});

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-query')).toBeDefined();
    });

    it('adds `tanstack-query` capability to the plugin settings', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(
        configResult.getConfigByUnPostfix('react-doctor/tanstack-query')?.settings?.[
          'react-doctor'
        ],
      ).toMatchObject({capabilities: expect.arrayContaining(['tanstack-query']) as unknown});
    });

    it('does not add `tanstack-query` capability to the plugin settings when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configTanstackQuery: false}});

      expect(
        configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'],
      ).not.toMatchObject({capabilities: expect.arrayContaining(['tanstack-query']) as unknown});
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getRuleSeverities('react-doctor/tanstack-query')).toMatchObject({
        'react-doctor/query-no-rest-destructuring': 2,
        'react-doctor/query-stable-query-client': 2,
      });
    });

    it('`react-doctor/query-stable-query-client` rule fires on a `QueryClient` created in a component', async () => {
      const results = await testEslintConfig('reactDoctor', FIXTURES.queryClientInComponent, {
        searchFixturesRelativeToPath: import.meta.dirname,
        // The plugin skips the rules prone to noise in test files, which every fixture path looks
        // like
        lintAsIfInDirectory: 'src',
      });

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.queryClientInComponent,
        'react-doctor/query-stable-query-client',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"new QueryClient() inside a component wipes your cache on every render."',
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `react-doctor/tanstack-query` eslint config', async () => {
        const FILES = ['src/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackQuery: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-query')?.files,
        ).toStrictEqual(FILES);
      });

      it('uses `files` of the parent config by default', async () => {
        const FILES = ['app/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-query')?.files,
        ).toStrictEqual(FILES);
      });

      it('disables `react-doctor/tanstack-query` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackQuery: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-query')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `react-doctor/tanstack-query` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackQuery: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('react-doctor/tanstack-query')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses `ignores` of the parent config by default', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-query')?.ignores,
        ).toIncludeAllMembers(IGNORES);
      });
    });

    it('respects `overrides` and `overridesAny` in `react-doctor/tanstack-query` eslint config', async () => {
      const configResult = await computeEslintConfig({
        reactDoctor: {
          configTanstackQuery: {
            overrides: {'react-doctor/query-stable-query-client': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('react-doctor/tanstack-query')).toMatchObject({
        'react-doctor/query-stable-query-client': 0,
        'no-console': 0,
      });
    });
  });
});
