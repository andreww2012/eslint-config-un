import {allKeyed} from '#src/utils';

const FIXTURES = {
  astroComponent: 'documented-function.astro',
  svelteComponent: 'documented-function.svelte',
  typeAnnotatedJsdoc: 'type-annotated-jsdoc.ts',
  vueComponent: 'documented-function.vue',
} as const;

describe('jsdoc: sub config `typescript`', () => {
  describe('basic tests', () => {
    it('creates `jsdoc/ts` eslint config when enabled (default when `ts` config is enabled)', async () => {
      const configResult = await computeEslintConfig({jsdoc: true, ts: true});

      const config = configResult.getConfigByUnPostfix('jsdoc/ts');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])ts?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `jsdoc/ts` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {configTypescript: false},
        ts: true,
      });

      expect(configResult.getConfigByUnPostfix('jsdoc/ts')).toBeUndefined();
    });

    it('does not create `jsdoc/ts` eslint config when `jsdoc` is enabled, but `ts` is not', async () => {
      const configResult = await computeEslintConfig('jsdoc');

      expect(configResult.getConfigByUnPostfix('jsdoc/ts')).toBeUndefined();
    });
  });

  describe('rules', async () => {
    const configResult = await computeEslintConfig({jsdoc: true, ts: true});

    it('correctly sets severities by default', () => {
      expect(configResult.getRuleSeverities('jsdoc/ts')).toMatchObject({
        'jsdoc/no-types': 2,
        'jsdoc/no-undefined-types': 0,
      });
    });

    it('`jsdoc/no-types` rule fires on type annotations in TypeScript JSDoc comments', async () => {
      const results = await testEslintConfig(
        {jsdoc: true, ts: true},
        FIXTURES.typeAnnotatedJsdoc,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.typeAnnotatedJsdoc,
        'jsdoc/no-types',
      );

      expect(error?.message).toMatchInlineSnapshot('"Types are not permitted on @param."');
    });

    it.each([FIXTURES.astroComponent, FIXTURES.svelteComponent, FIXTURES.vueComponent])(
      'does not require types in the JSDoc comments of `%s`',
      async (fixture) => {
        addInstalledPackages({astro: '7.0.0', svelte: '5.0.0', vue: '3.5.0'});

        const results = await testEslintConfig(
          {astro: true, jsdoc: true, svelte: true, ts: true, vue: true},
          fixture,
          import.meta.dirname,
        );

        const ruleIds = results[0]?.messages.map(({ruleId}) => ruleId);

        expect(ruleIds).not.toIncludeAnyMembers([
          null,
          'jsdoc/require-param-type',
          'jsdoc/require-returns-type',
        ]);
      },
    );

    it('does not require types in Vue components when the rules of `ts` config are off there', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: true,
        ts: true,
        vue: {configEnforceTypescriptInScriptSection: {typescriptRules: false}},
      });

      const severities = await configResult.getRuleSeveritiesForFile('component.vue');

      expect(severities['jsdoc/require-param-type']).toBe(0);
    });

    it.each([
      ['files', {files: ['**/other.vue']}],
      ['ignores', {ignores: ['**/component.vue']}],
    ])(
      'does not apply the rules to the components excluded by `%s` of the parent config',
      async (_, jsdoc) => {
        const configResult = await computeEslintConfig({jsdoc, ts: true, vue: true});

        const {severities, severitiesOther} = await allKeyed({
          severities: configResult.getRuleSeveritiesForFile('component.vue'),
          severitiesOther: configResult.getRuleSeveritiesForFile('other.vue'),
        });

        expect(severities['jsdoc/no-types']).toBeUndefined();
        expect(severitiesOther['jsdoc/no-types']).toBe(2);
      },
    );
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it.each([
        [
          'the default ones',
          ({filesDefault}: {filesDefault: readonly string[]}) => [...filesDefault],
        ],
        ['`undefined`', () => undefined],
      ])('keeps the components when set to a function returning %s', async (_, files) => {
        const configResult = await computeEslintConfig({
          jsdoc: {configTypescript: {files}},
          ts: true,
          vue: true,
        });

        const severities = await configResult.getRuleSeveritiesForFile('component.vue');

        expect(severities['jsdoc/no-types']).toBe(2);
      });

      it('uses user-provided `files` in `jsdoc/ts` eslint config', async () => {
        const FILES = ['src/**/*.ts'] as const;

        const configResult = await computeEslintConfig({
          jsdoc: {configTypescript: {files: FILES}},
          ts: true,
          vue: true,
        });

        expect(configResult.getConfigByUnPostfix('jsdoc/ts')?.files).toStrictEqual(FILES);
        expect(configResult.getConfigByUnPostfix('jsdoc/ts/frameworks')).toBeUndefined();
      });

      it('disables `jsdoc/ts` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          jsdoc: {configTypescript: {files: []}},
          ts: true,
        });

        expect(configResult.getConfigByUnPostfix('jsdoc/ts')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `jsdoc/ts` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResult = await computeEslintConfig({
          jsdoc: {configTypescript: {ignores: IGNORES}},
          ts: true,
        });

        const ignores = configResult.getConfigByUnPostfix('jsdoc/ts')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('keeps ignoring the components without TypeScript when set', async () => {
        const configResult = await computeEslintConfig({
          jsdoc: {configTypescript: {ignores: ['**/fixtures/**']}},
          ts: true,
          vue: {configEnforceTypescriptInScriptSection: {ignores: ['**/legacy.vue']}},
        });

        const severities = await configResult.getRuleSeveritiesForFile('legacy.vue');

        expect(severities['jsdoc/no-types']).not.toBe(2);
      });
    });

    it('respects `overrides` and `overridesAny` in `jsdoc/ts` eslint config', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {
          configTypescript: {overrides: {'jsdoc/no-types': 0}, overridesAny: {'no-console': 0}},
        },
        ts: true,
      });

      expect(configResult.getRuleEntrySeverity('jsdoc/ts', 'jsdoc/no-types')).toBe(0);
      expect(configResult.getRuleEntrySeverity('jsdoc/ts', 'no-console')).toBe(0);
    });
  });

  describe('options', () => {
    describe('`plugins.jsdoc.settings`', () => {
      const SETTINGS = {ignorePrivate: true, mode: 'jsdoc'} as const;

      it('uses the jsdoc plugin settings', async () => {
        const configResult = await computeEslintConfig(
          {
            jsdoc: true,
            ts: true,
          },
          {un: {plugins: {jsdoc: {settings: SETTINGS}}}},
        );

        const config = configResult.getConfigByUnPostfix('jsdoc/ts');

        expect(config?.settings?.['jsdoc']).toStrictEqual(SETTINGS);
      });
    });
  });
});
