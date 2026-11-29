const FIXTURES = {
  pageWithDifferentMetadataUrls: 'nextjs-app/app/about/page.js',
} as const;

// eslint-disable-next-line case-police/string-check -- The public sub-config name
describe('reactDoctor: sub config `nextJs`', () => {
  beforeEach(() => {
    addInstalledPackages({react: '19.2.0', next: '16.0.0'});
  });

  describe('basic tests', () => {
    it('creates `react-doctor/nextjs` eslint config when `next` is installed', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      const config = configResult.getConfigByUnPostfix('react-doctor/nextjs');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `react-doctor/nextjs` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configNextJs: false}});

      expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')).toBeUndefined();
    });

    it('does not create `react-doctor/nextjs` eslint config when `next` is not installed', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')).toBeUndefined();
    });

    it('creates `react-doctor/nextjs` eslint config even when `next` is not installed if explicitly enabled', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig({reactDoctor: {configNextJs: true}});

      expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')).toBeDefined();
    });

    it('sets `nextjs` framework and capability in the plugin settings', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(
        configResult.getConfigByUnPostfix('react-doctor/nextjs')?.settings?.['react-doctor'],
      ).toMatchObject({
        framework: 'nextjs',
        capabilities: expect.arrayContaining(['nextjs']) as unknown,
      });
    });

    it('does not set `nextjs` framework and capability in the plugin settings when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configNextJs: false}});

      const pluginSettings =
        configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'];

      expect(pluginSettings).toMatchObject({framework: 'unknown'});
      expect(pluginSettings).not.toMatchObject({
        capabilities: expect.arrayContaining(['nextjs']) as unknown,
      });
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getRuleSeverities('react-doctor/nextjs')).toMatchObject({
        'react-doctor/nextjs-metadata-url-consistency': 2,
        'react-doctor/nextjs-no-img-element': 0,
      });
    });

    it('`react-doctor/nextjs-metadata-url-consistency` rule fires on canonical and Open Graph URLs that differ', async () => {
      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.pageWithDifferentMetadataUrls,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.pageWithDifferentMetadataUrls,
        'react-doctor/nextjs-metadata-url-consistency',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"openGraph.url is "https://example.com/about-us" but the canonical URL is "https://example.com/about", so social previews and search metadata identify different pages."',
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `react-doctor/nextjs` eslint config', async () => {
        const FILES = ['src/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configNextJs: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')?.files).toStrictEqual(
          FILES,
        );
      });

      it('uses `files` of the parent config by default', async () => {
        const FILES = ['app/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

        expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `react-doctor/nextjs` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          reactDoctor: {configNextJs: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/nextjs')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `react-doctor/nextjs` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configNextJs: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('react-doctor/nextjs')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses `ignores` of the parent config by default', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/nextjs')?.ignores,
        ).toIncludeAllMembers(IGNORES);
      });
    });

    it('respects `overrides` and `overridesAny` in `react-doctor/nextjs` eslint config', async () => {
      const configResult = await computeEslintConfig({
        reactDoctor: {
          configNextJs: {
            overrides: {'react-doctor/nextjs-metadata-url-consistency': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('react-doctor/nextjs')).toMatchObject({
        'react-doctor/nextjs-metadata-url-consistency': 0,
        'no-console': 0,
      });
    });
  });
});
