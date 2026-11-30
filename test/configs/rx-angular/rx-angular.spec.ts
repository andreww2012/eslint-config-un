const FIXTURES = {
  manualChangeDetection: 'manual-change-detection.js',
} as const;

beforeEach(() => {
  addInstalledPackages({'@rx-angular/state': '21.0.0'});
});

describe('basic tests', () => {
  it('creates `rx-angular` eslint config and loads `rx-angular` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('rxAngular');

    const config = configResult.getConfigByUnPostfix('rx-angular');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('rx-angular')).toBeDefined();
  });

  it('does not create `rx-angular` eslint config and does not load `rx-angular` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({rxAngular: false});

    expect(configResult.getConfigByUnPostfix('rx-angular')).toBeUndefined();
    expect(configResult.getLoadedPlugin('rx-angular')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `rx-angular` eslint config', async () => {
      await expectConfigState({}, 'rx-angular', false);
    });

    it('creates `rx-angular` eslint config if explicitly enabled', async () => {
      await expectConfigState('rxAngular', 'rx-angular', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('an RxAngular package is installed', () => {
      it('creates `rx-angular` eslint config by default', async () => {
        await expectConfigState({}, 'rx-angular', true, 'default');
      });

      it('creates `rx-angular` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('rxAngular', 'rx-angular', ['rxAngular', true], 'default');
      });

      it('does not create `rx-angular` eslint config if explicitly disabled', async () => {
        await expectConfigState({rxAngular: false}, 'rx-angular', false, 'default');
      });
    });

    describe('no RxAngular package is installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `rx-angular` eslint config', async () => {
        await expectConfigState({}, 'rx-angular', false, 'default');
      });

      it('creates `rx-angular` eslint config if explicitly enabled', async () => {
        await expectConfigState('rxAngular', 'rx-angular', true, 'default');
      });

      it('does not create `rx-angular` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({rxAngular: false}, 'rx-angular', ['rxAngular', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `rx-angular` eslint config when an RxAngular package is installed', async () => {
      await expectConfigState({}, 'rx-angular', true, 'misc-enabled');
    });

    it('creates `rx-angular` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState({rxAngular: true}, 'rx-angular', ['rxAngular', true], 'misc-enabled');
    });

    it('does not create `rx-angular` eslint config if explicitly disabled', async () => {
      await expectConfigState({rxAngular: false}, 'rx-angular', false, 'misc-enabled');
    });
  });
});

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('rxAngular');

    expect(configResult.getRuleSeverities('rx-angular')).toMatchObject({
      'rx-angular/no-explicit-change-detection-apis': 2,
      'rx-angular/no-zone-critical-browser-apis': 0,
      'rx-angular/no-zone-run-apis': 1,
    });
  });

  it('`rx-angular/no-explicit-change-detection-apis` rule fires on a `detectChanges` call', async () => {
    const results = await testEslintConfig(
      'rxAngular',
      FIXTURES.manualChangeDetection,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.manualChangeDetection,
      'rx-angular/no-explicit-change-detection-apis',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Use with caution - detectChanges is synchronous and will trigger change detection in this component and all its children."',
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `rx-angular` eslint config', async () => {
      const FILES = ['src/**/*.ts'] as const;

      const configResult = await computeEslintConfig({rxAngular: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('rx-angular')?.files).toStrictEqual(FILES);
    });

    it('disables `rx-angular` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({rxAngular: {files: []}});

      expect(configResult.getConfigByUnPostfix('rx-angular')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `rx-angular` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({rxAngular: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('rx-angular')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `rx-angular` eslint config', async () => {
    const configResult = await computeEslintConfig({
      rxAngular: {
        overrides: {'rx-angular/prefer-no-lodash-is-equal': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('rx-angular')).toMatchObject({
      'rx-angular/prefer-no-lodash-is-equal': 0,
      'no-console': 0,
    });
  });
});

describe('options', () => {
  describe('option: `reportZonePatchedApis`', () => {
    const ZONE_RULES_NOT_REPORTING: Readonly<Record<string, number>> = {
      'rx-angular/no-zone-critical-browser-apis': 0,
      'rx-angular/no-zone-critical-lodash-apis': 0,
      'rx-angular/no-zone-critical-rxjs-creation-apis': 0,
      'rx-angular/no-zone-critical-rxjs-operators': 0,
      'rx-angular/no-zone-critical-rxjs-schedulers': 0,
      'rx-angular/no-zone-run-apis': 1,
    };

    it('disables the rules reporting Zone.js patched APIs and makes `rx-angular/no-zone-run-apis` warn when option is not set', async () => {
      const configResult = await computeEslintConfig('rxAngular');

      expect(configResult.getRuleSeverities('rx-angular')).toMatchObject(ZONE_RULES_NOT_REPORTING);
    });

    it('disables the rules reporting Zone.js patched APIs and makes `rx-angular/no-zone-run-apis` warn by default', async () => {
      const configResult = await computeEslintConfig({rxAngular: {reportZonePatchedApis: false}});

      expect(configResult.getRuleSeverities('rx-angular')).toMatchObject(ZONE_RULES_NOT_REPORTING);
    });

    it('enables the rules reporting Zone.js patched APIs when option is `true`', async () => {
      const configResult = await computeEslintConfig({rxAngular: {reportZonePatchedApis: true}});

      expect(configResult.getRuleSeverities('rx-angular')).toMatchObject({
        'rx-angular/no-zone-critical-browser-apis': 2,
        'rx-angular/no-zone-critical-lodash-apis': 2,
        'rx-angular/no-zone-critical-rxjs-creation-apis': 2,
        'rx-angular/no-zone-critical-rxjs-operators': 2,
        'rx-angular/no-zone-critical-rxjs-schedulers': 2,
        'rx-angular/no-zone-run-apis': 2,
      });
    });
  });
});
