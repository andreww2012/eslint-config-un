import {PANDACSS_PLUGIN_OPTIONS} from '../../../scripts/shared/pandacss';

const FIXTURES = {
  styleWithNestedSelectorWithoutAmpersand: 'style-with-nested-selector-without-ampersand.ts',
} as const;

const unOptions = {plugins: {pandacss: PANDACSS_PLUGIN_OPTIONS}};

beforeEach(() => {
  addInstalledPackages({'@pandacss/dev': '2.5.0'});
});

describe('basic tests', () => {
  it('creates `pandacss` eslint config and loads `pandacss` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('pandacss', {un: unOptions});

    const config = configResult.getConfigByUnPostfix('pandacss');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('pandacss')).toBeDefined();
  });

  it('does not create `pandacss` eslint config and does not load `pandacss` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({pandacss: false}, {un: unOptions});

    expect(configResult.getConfigByUnPostfix('pandacss')).toBeUndefined();
    expect(configResult.getLoadedPlugin('pandacss')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `pandacss` eslint config', async () => {
      await expectConfigState({}, 'pandacss', false, {un: unOptions});
    });

    it('creates `pandacss` eslint config if explicitly enabled', async () => {
      await expectConfigState('pandacss', 'pandacss', true, {un: unOptions});
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`@pandacss/dev` is installed', () => {
      it('creates `pandacss` eslint config by default', async () => {
        await expectConfigState({}, 'pandacss', true, {mode: 'default', un: unOptions});
      });

      it('creates `pandacss` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('pandacss', 'pandacss', ['pandacss', true], {
          mode: 'default',
          un: unOptions,
        });
      });

      it('does not create `pandacss` eslint config if explicitly disabled', async () => {
        await expectConfigState({pandacss: false}, 'pandacss', false, {
          mode: 'default',
          un: unOptions,
        });
      });
    });

    describe('`@pandacss/dev` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `pandacss` eslint config', async () => {
        await expectConfigState({}, 'pandacss', false, {mode: 'default', un: unOptions});
      });

      it('creates `pandacss` eslint config if explicitly enabled', async () => {
        await expectConfigState('pandacss', 'pandacss', true, {mode: 'default', un: unOptions});
      });

      it('does not create `pandacss` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({pandacss: false}, 'pandacss', ['pandacss', false], {
          mode: 'default',
          un: unOptions,
        });
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `pandacss` eslint config when `@pandacss/dev` is installed', async () => {
      await expectConfigState({}, 'pandacss', true, {mode: 'misc-enabled', un: unOptions});
    });

    it('creates `pandacss` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState({pandacss: true}, 'pandacss', ['pandacss', true], {
        mode: 'misc-enabled',
        un: unOptions,
      });
    });

    it('does not create `pandacss` eslint config if explicitly disabled', async () => {
      await expectConfigState({pandacss: false}, 'pandacss', false, {
        mode: 'misc-enabled',
        un: unOptions,
      });
    });
  });
});

describe('plugin loading', () => {
  const CONFIG_NOT_FOUND_MESSAGE = 'Cannot find config file';

  it('throws if the Panda config file is not found', async () => {
    await expect(computeEslintConfig('pandacss')).rejects.toThrow(CONFIG_NOT_FOUND_MESSAGE);
  });

  it('does not load the Panda config file if `pandacss` eslint config is not created', async () => {
    await expect(computeEslintConfig({pandacss: false})).resolves.toBeDefined();
  });

  describe('the Panda config file is not found and every loadable plugin is loaded', () => {
    it('does not load `pandacss` plugin if nothing else uses it', async () => {
      const configResult = await computeEslintConfig('unicorn', {
        un: {loadPluginsOnDemand: false},
      });

      expect(configResult.getLoadedPlugin('pandacss')).toBeUndefined();
      expect(configResult.getLoadedPlugin('unicorn')).toBeDefined();
    });

    it('throws if `pandacss` eslint config is created', async () => {
      await expect(
        computeEslintConfig('pandacss', {un: {loadPluginsOnDemand: false}}),
      ).rejects.toThrow(CONFIG_NOT_FOUND_MESSAGE);
    });

    it('throws if a `pandacss` rule is used in `extraConfigs`', async () => {
      await expect(
        computeEslintConfig('unicorn', {
          un: {
            loadPluginsOnDemand: false,
            extraConfigs: [{rules: {'pandacss/no-debug': 'error'}}],
          },
        }),
      ).rejects.toThrow(CONFIG_NOT_FOUND_MESSAGE);
    });
  });

  it('throws if the Panda config file is not found and `pandacss` plugin is listed in `alwaysLoad`', async () => {
    await expect(
      computeEslintConfig('unicorn', {un: {loadPluginsOnDemand: {alwaysLoad: ['pandacss']}}}),
    ).rejects.toThrow(CONFIG_NOT_FOUND_MESSAGE);
  });
});

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('pandacss', {un: unOptions});

    expect(configResult.getRuleSeverities('pandacss')).toMatchObject({
      'pandacss/no-invalid-nesting': 2,
      'pandacss/prefer-token': 1,
      'pandacss/no-margin-properties': 0,
    });
  });

  it('only enforces color tokens in `pandacss/prefer-token` rule by default', async () => {
    const configResult = await computeEslintConfig('pandacss', {un: unOptions});

    expect(configResult.getRuleEntry('pandacss', 'pandacss/prefer-token')).toMatchInlineSnapshot(
      '[1, {"categories": ["colors"]}]',
    );
  });

  it('`pandacss/no-invalid-nesting` rule fires on a nested selector without `&`', async () => {
    const results = await testEslintConfig(
      'pandacss',
      FIXTURES.styleWithNestedSelectorWithoutAmpersand,
      {searchFixturesRelativeToPath: import.meta.dirname, un: unOptions},
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.styleWithNestedSelectorWithoutAmpersand,
      'pandacss/no-invalid-nesting',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Nested selector ":hover" has no "&", so Panda ignores it. Use "&:hover" or a condition like "_hover"."',
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `pandacss` eslint config', async () => {
      const FILES = ['src/**/*.vue'] as const;

      const configResult = await computeEslintConfig({pandacss: {files: FILES}}, {un: unOptions});

      expect(configResult.getConfigByUnPostfix('pandacss')?.files).toStrictEqual(FILES);
    });

    it('disables `pandacss` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({pandacss: {files: []}}, {un: unOptions});

      expect(configResult.getConfigByUnPostfix('pandacss')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `pandacss` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig(
        {pandacss: {ignores: IGNORES}},
        {un: unOptions},
      );

      const ignores = configResult.getConfigByUnPostfix('pandacss')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `pandacss` eslint config', async () => {
    const configResult = await computeEslintConfig(
      {
        pandacss: {
          overrides: {'pandacss/no-invalid-nesting': 0},
          overridesAny: {'no-console': 0},
        },
      },
      {un: unOptions},
    );

    expect(configResult.getRuleSeverities('pandacss')).toMatchObject({
      'pandacss/no-invalid-nesting': 0,
      'no-console': 0,
    });
  });
});
