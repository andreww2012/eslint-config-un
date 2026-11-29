const FIXTURES = {
  useServerInServerFunctionHandler: 'use-server-in-server-function-handler.js',
} as const;

describe('reactDoctor: sub config `tanstackStart`', () => {
  beforeEach(() => {
    addInstalledPackages({react: '19.2.0', '@tanstack/react-start': '1.130.0'});
  });

  describe('basic tests', () => {
    it('creates `react-doctor/tanstack-start` eslint config when `@tanstack/react-start` is installed', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      const config = configResult.getConfigByUnPostfix('react-doctor/tanstack-start');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `react-doctor/tanstack-start` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configTanstackStart: false}});

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-start')).toBeUndefined();
    });

    it('does not create `react-doctor/tanstack-start` eslint config when `@tanstack/react-start` is not installed', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-start')).toBeUndefined();
    });

    it('creates `react-doctor/tanstack-start` eslint config even when `@tanstack/react-start` is not installed if explicitly enabled', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig({reactDoctor: {configTanstackStart: true}});

      expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-start')).toBeDefined();
    });

    it('adds `tanstack-start` capability to the plugin settings', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(
        configResult.getConfigByUnPostfix('react-doctor/tanstack-start')?.settings?.[
          'react-doctor'
        ],
      ).toMatchObject({capabilities: expect.arrayContaining(['tanstack-start']) as unknown});
    });

    it('does not add `tanstack-start` capability to the plugin settings when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configTanstackStart: false}});

      expect(
        configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'],
      ).not.toMatchObject({capabilities: expect.arrayContaining(['tanstack-start']) as unknown});
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getRuleSeverities('react-doctor/tanstack-start')).toMatchObject({
        'react-doctor/tanstack-start-no-use-server-in-handler': 2,
        'react-doctor/tanstack-start-route-property-order': 2,
      });
    });

    it('`react-doctor/tanstack-start-no-use-server-in-handler` rule fires on a `use server` directive in a server function handler', async () => {
      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.useServerInServerFunctionHandler,
        {
          searchFixturesRelativeToPath: import.meta.dirname,
          // The plugin skips the rules prone to noise in test files, which every fixture path looks
          // like
          lintAsIfInDirectory: 'src',
        },
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.useServerInServerFunctionHandler,
        'react-doctor/tanstack-start-no-use-server-in-handler',
      );

      expect(error?.message).toMatchInlineSnapshot(
        `""use server" inside a createServerFn handler duplicates TanStack Start's server boundary, so the route can fail to compile."`,
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `react-doctor/tanstack-start` eslint config', async () => {
        const FILES = ['src/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackStart: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-start')?.files,
        ).toStrictEqual(FILES);
      });

      it('uses `files` of the parent config by default', async () => {
        const FILES = ['app/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-start')?.files,
        ).toStrictEqual(FILES);
      });

      it('disables `react-doctor/tanstack-start` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackStart: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/tanstack-start')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `react-doctor/tanstack-start` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configTanstackStart: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('react-doctor/tanstack-start')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses `ignores` of the parent config by default', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/tanstack-start')?.ignores,
        ).toIncludeAllMembers(IGNORES);
      });
    });

    it('respects `overrides` and `overridesAny` in `react-doctor/tanstack-start` eslint config', async () => {
      const configResult = await computeEslintConfig({
        reactDoctor: {
          configTanstackStart: {
            overrides: {'react-doctor/tanstack-start-no-use-server-in-handler': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('react-doctor/tanstack-start')).toMatchObject({
        'react-doctor/tanstack-start-no-use-server-in-handler': 0,
        'no-console': 0,
      });
    });
  });
});
