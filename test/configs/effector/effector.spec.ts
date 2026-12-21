beforeEach(() => {
  addInstalledPackages({effector: '23.5.2'});
});

describe('basic tests', () => {
  it('creates `effector` eslint config and loads `effector` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('effector');

    const config = configResult.getConfigByUnPostfix('effector');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('effector')).toBeDefined();
  });

  it('does not create `effector` eslint config and does not load `effector` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({effector: false});

    expect(configResult.getConfigByUnPostfix('effector')).toBeUndefined();
    expect(configResult.getLoadedPlugin('effector')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `effector` eslint config', async () => {
      await expectConfigState({}, 'effector', false);
    });

    it('creates `effector` eslint config if explicitly enabled', async () => {
      await expectConfigState('effector', 'effector', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`effector` is installed', () => {
      it('creates `effector` eslint config by default', async () => {
        await expectConfigState({}, 'effector', true, 'default');
      });

      it('creates `effector` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('effector', 'effector', ['effector', true], 'default');
      });

      it('does not create `effector` eslint config if explicitly disabled', async () => {
        await expectConfigState({effector: false}, 'effector', false, 'default');
      });
    });

    describe('`effector` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `effector` eslint config', async () => {
        await expectConfigState({}, 'effector', false, 'default');
      });

      it('creates `effector` eslint config if explicitly enabled', async () => {
        await expectConfigState('effector', 'effector', true, 'default');
      });

      it('does not create `effector` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({effector: false}, 'effector', ['effector', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `effector` eslint config when `effector` is installed', async () => {
      await expectConfigState({}, 'effector', true, 'misc-enabled');
    });

    it('creates `effector` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState({effector: true}, 'effector', ['effector', true], 'misc-enabled');
    });

    it('does not create `effector` eslint config if explicitly disabled', async () => {
      await expectConfigState({effector: false}, 'effector', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  unitsConnectedWithForward: 'units-connected-with-forward.js',
} as const;

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('effector');

    expect(configResult.getRuleSeverities('effector')).toMatchObject({
      'effector/no-forward': 2,
      'effector/no-watch': 1,
      'effector/require-pickup-in-persist': 0,
    });
  });

  it('`effector/no-forward` rule fires on a `forward` call', async () => {
    const results = await testEslintConfig('effector', FIXTURES.unitsConnectedWithForward, {
      searchFixturesRelativeToPath: import.meta.dirname,
      internalOptions: {skipTypeInfoSplit: false},
    });

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.unitsConnectedWithForward,
      'effector/no-forward',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Use `sample` operator instead of `forward` as a more universal approach."',
    );
  });

  it('disables `effector/mandatory-scope-binding` and `effector/no-units-spawn-in-render` rules when `effector-react` is not installed', async () => {
    const configResult = await computeEslintConfig('effector');

    expect(configResult.getRuleSeverities('effector')).toMatchObject({
      'effector/mandatory-scope-binding': 0,
      'effector/no-units-spawn-in-render': 0,
    });
  });

  it('enables `effector/mandatory-scope-binding` and `effector/no-units-spawn-in-render` rules when `effector-react` is installed', async () => {
    addInstalledPackages({'effector-react': '23.3.0'});

    const configResult = await computeEslintConfig('effector');

    expect(configResult.getRuleSeverities('effector')).toMatchObject({
      'effector/mandatory-scope-binding': 2,
      'effector/no-units-spawn-in-render': 2,
    });
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `effector` eslint config', async () => {
      const FILES = ['src/**/*.ts'] as const;

      const configResult = await computeEslintConfig({effector: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('effector')?.files).toStrictEqual(FILES);
    });

    it('disables `effector` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({effector: {files: []}});

      expect(configResult.getConfigByUnPostfix('effector')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `effector` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({effector: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('effector')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `effector` eslint config', async () => {
    const configResult = await computeEslintConfig({
      effector: {
        overrides: {'effector/no-forward': 0, 'effector/no-watch': 2},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('effector')).toMatchObject({
      'effector/no-forward': 0,
      'effector/no-watch': 2,
      'no-console': 0,
    });
  });
});

describe('options', () => {
  describe('option: `enableForkApiRules`', () => {
    const FORK_API_RULES_DISABLED: Readonly<Record<string, number>> = {
      'effector/require-pickup-in-persist': 0,
      'effector/strict-effect-handlers': 0,
    };

    const FORK_API_RULES_ENABLED: Readonly<Record<string, number>> = {
      'effector/require-pickup-in-persist': 2,
      'effector/strict-effect-handlers': 2,
    };

    describe('`@effector/next` is not installed', () => {
      it('disables the rules specific to the Fork API when option is not set', async () => {
        const configResult = await computeEslintConfig('effector');

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_DISABLED);
      });

      it('disables the rules specific to the Fork API by default', async () => {
        const configResult = await computeEslintConfig({effector: {enableForkApiRules: false}});

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_DISABLED);
      });

      it('enables the rules specific to the Fork API when option is `true`', async () => {
        const configResult = await computeEslintConfig({effector: {enableForkApiRules: true}});

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_ENABLED);
      });
    });

    describe('`@effector/next` is installed', () => {
      beforeEach(() => {
        addInstalledPackages({'@effector/next': '0.7.2'});
      });

      it('enables the rules specific to the Fork API when option is not set', async () => {
        const configResult = await computeEslintConfig('effector');

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_ENABLED);
      });

      it('enables the rules specific to the Fork API by default', async () => {
        const configResult = await computeEslintConfig({effector: {enableForkApiRules: true}});

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_ENABLED);
      });

      it('disables the rules specific to the Fork API when option is `false`', async () => {
        const configResult = await computeEslintConfig({effector: {enableForkApiRules: false}});

        expect(configResult.getRuleSeverities('effector')).toMatchObject(FORK_API_RULES_DISABLED);
      });
    });
  });
});
