import {allKeyed} from '#src/utils';

const FIXTURES = {
  defaultExportInConfigFile: 'default-export.config.js',
} as const;

describe('import: sub config `allowDefaultExport`', () => {
  describe('basic tests', () => {
    it('creates `import/allow-default-export` eslint config by default', async () => {
      const configResult = await computeEslintConfig('import');

      const config = configResult.getConfigByUnPostfix('import/allow-default-export');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot(
        '["**/*.config.?([cm])[jt]s?(x)", "**/.*rc.?([cm])[jt]s?(x)", "**/.*.?([cm])[jt]s?(x)", "**/*.stories.?([cm])[jt]s?(x)", ".storybook/**/*", "**/.vitepress/{config,config/index,theme/index}.?([cm])[jt]s?(x)"]',
      );
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `import/allow-default-export` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({import: {configAllowDefaultExport: false}});

      expect(configResult.getConfigByUnPostfix('import/allow-default-export')).toBeUndefined();
    });
  });

  describe('rules', async () => {
    const configResult = await computeEslintConfig('import');

    it('correctly sets severities by default', () => {
      expect(configResult.getRuleSeverities('import/allow-default-export')).toMatchObject({
        'import/no-default-export': 0,
      });
    });

    it('does not report `import/no-default-export` in a config file', async () => {
      const results = await testEslintConfig(
        'import',
        FIXTURES.defaultExportInConfigFile,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.defaultExportInConfigFile,
          'import/no-default-export',
        ),
      ).toBeUndefined();
    });

    it('reports `import/no-default-export` in a config file when disabled', async () => {
      const results = await testEslintConfig(
        {import: {configAllowDefaultExport: false}},
        FIXTURES.defaultExportInConfigFile,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.defaultExportInConfigFile,
          'import/no-default-export',
        ),
      ).toBeDefined();
    });

    it.each([
      'docs/.vitepress/config.ts',
      '.vitepress/config/index.mts',
      '.vitepress/theme/index.js',
    ])('disables `import/no-default-export` rule in `%s`', async (filePath) => {
      const severities = await configResult.getRuleSeveritiesForFile(filePath);

      expect(severities['import/no-default-export']).toBe(0);
    });

    it.each([
      {filePath: 'app/routes.js', packageName: '@react-router/dev', severity: 0},
      {filePath: 'app/routes.js', packageName: '@remix-run/dev', severity: 0},
      // Without the framework mode, the file has no special meaning
      {filePath: 'app/routes.js', packageName: 'react-router', severity: 2},
      {filePath: 'docs/posts.data.js', packageName: 'vitepress', severity: 0},
      {filePath: 'docs/packages/[name].paths.js', packageName: 'vitepress', severity: 0},
    ])(
      'sets severity of `import/no-default-export` rule to $severity in `$filePath` when `$packageName` is installed',
      async ({filePath, packageName, severity}) => {
        addInstalledPackages({[packageName]: '1.0.0'});

        const configResultWithPackage = await computeEslintConfig('import');

        const {severities, severitiesWithPackage} = await allKeyed({
          severities: configResult.getRuleSeveritiesForFile(filePath),
          severitiesWithPackage: configResultWithPackage.getRuleSeveritiesForFile(filePath),
        });

        expect(severities['import/no-default-export']).toBe(2);
        expect(severitiesWithPackage['import/no-default-export']).toBe(severity);
      },
    );
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      const FILES = ['scripts/**/*.ts'] as const;

      it('uses user-provided `files` in `import/allow-default-export` eslint config and merges them with defaults', async () => {
        const configResult = await computeEslintConfig({
          import: {configAllowDefaultExport: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('import/allow-default-export')?.files,
        ).toIncludeAllMembers(['**/*.config.?([cm])[jt]s?(x)', ...FILES]);
      });

      it('does not report `import/no-default-export` in a config file when user-provided `files` are set', async () => {
        const results = await testEslintConfig(
          {import: {configAllowDefaultExport: {files: FILES}}},
          FIXTURES.defaultExportInConfigFile,
          import.meta.dirname,
        );

        expect(
          findLintMessageFromLintResults(
            results,
            FIXTURES.defaultExportInConfigFile,
            'import/no-default-export',
          ),
        ).toBeUndefined();
      });

      it('replaces the default `files` when the function form is used', async () => {
        const configResult = await computeEslintConfig({
          import: {configAllowDefaultExport: {files: () => [...FILES]}},
        });

        expect(
          configResult.getConfigByUnPostfix('import/allow-default-export')?.files,
        ).toStrictEqual(FILES);
      });

      it('disables `import/allow-default-export` when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          import: {configAllowDefaultExport: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('import/allow-default-export')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` and merges them with defaults', async () => {
        const IGNORES = ['**/vite.config.*'] as const;

        const configResult = await computeEslintConfig({
          import: {configAllowDefaultExport: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('import/allow-default-export')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });

    it('respects `overrides` and `overridesAny` in `import/allow-default-export` eslint config', async () => {
      const configResult = await computeEslintConfig({
        import: {
          configAllowDefaultExport: {
            overrides: {'import/no-default-export': 2},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('import/allow-default-export')).toMatchObject({
        'import/no-default-export': 2,
        'no-console': 0,
      });
    });
  });
});
