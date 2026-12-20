const FIXTURES = {
  opaConfigWithAutoWaitDisabled: 'webapp/test/integration/opa-config-with-auto-wait-disabled.js',
} as const;

beforeEach(() => {
  addInstalledPackages({'@sap/ux-ui5-tooling': '1.20.0'});
});

describe('fioriTools: sub config `tests`', () => {
  describe('basic tests', () => {
    it('creates `fiori-tools/tests` eslint config if `fioriTools` is set to `true`', async () => {
      const configResult = await computeEslintConfig('fioriTools');

      const config = configResult.getConfigByUnPostfix('fiori-tools/tests');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/webapp/test/**/*.?([cm])[jt]s"]');
    });

    it('does not create `fiori-tools/tests` eslint config if `configTests` is set to `false`', async () => {
      const configResult = await computeEslintConfig({fioriTools: {configTests: false}});

      expect(configResult.getConfigByUnPostfix('fiori-tools/tests')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('fiori-tools')).toBeDefined();
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('fioriTools');

      expect(configResult.getRuleSeverities('fiori-tools/tests')).toStrictEqual({
        'fiori-tools/sap-opa5-autowait-true': 2,
      });
    });

    it('`fiori-tools/sap-opa5-autowait-true` rule fires on an OPA5 config with `autoWait: false`', async () => {
      const results = await testEslintConfig(
        'fioriTools',
        FIXTURES.opaConfigWithAutoWaitDisabled,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.opaConfigWithAutoWaitDisabled,
        'fiori-tools/sap-opa5-autowait-true',
      );

      expect(error?.message).toMatchInlineSnapshot('"Autowait must be true."');
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `fiori-tools/tests` eslint config', async () => {
        const FILES = ['app/webapp/test/**/*.js'] as const;

        const configResult = await computeEslintConfig({
          fioriTools: {configTests: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('fiori-tools/tests')?.files).toStrictEqual(FILES);
      });

      it('disables `fiori-tools/tests` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({fioriTools: {configTests: {files: []}}});

        expect(configResult.getConfigByUnPostfix('fiori-tools/tests')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `fiori-tools/tests` eslint config', async () => {
        const IGNORES = ['**/webapp/test/testsuite.qunit.js'] as const;

        const configResult = await computeEslintConfig({
          fioriTools: {configTests: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('fiori-tools/tests')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });

    it('respects `overrides` and `overridesAny` in `fiori-tools/tests` eslint config', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: {
          configTests: {
            overrides: {'fiori-tools/sap-opa5-autowait-true': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('fiori-tools/tests')).toMatchObject({
        'fiori-tools/sap-opa5-autowait-true': 0,
        'no-console': 0,
      });
    });
  });
});
