import type {Rule} from 'eslint';
import sveltePlugin from 'eslint-plugin-svelte';
import type {SveltePluginSettings} from '#src/configs/svelte';
import {GLOB_SVELTE} from '#src/constants';

beforeEach(() => {
  addInstalledPackages({svelte: '5.34.3'});
});

describe('basic tests', () => {
  it('creates `svelte` and `svelte/system` eslint configs and loads `svelte` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('svelte');

    const config = configResult.getConfigByUnPostfix('svelte');

    expect(config).toBeDefined();
    expect(configResult.getConfigByUnPostfix('svelte/system')).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.svelte", "**/*.svelte.{js,ts}"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('svelte')).toBeDefined();
  });

  it('does not create `svelte` and `svelte/system` eslint configs and does not load `svelte` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({svelte: false});

    expect(configResult.getConfigByUnPostfix('svelte')).toBeUndefined();
    expect(configResult.getConfigByUnPostfix('svelte/system')).toBeUndefined();
    expect(configResult.getLoadedPlugin('svelte')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `svelte` eslint config', async () => {
      await expectConfigState({}, 'svelte', false);
    });

    it('creates `svelte` eslint config if explicitly enabled', async () => {
      await expectConfigState('svelte', 'svelte', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `svelte` eslint config when `svelte` package is installed', async () => {
      await expectConfigState({}, 'svelte', true, 'default');
    });

    it('does not create `svelte` eslint config if explicitly disabled', async () => {
      await expectConfigState({svelte: false}, 'svelte', false, 'default');
    });

    it('creates `svelte` eslint config and prints a warning if explicitly enabled (already the default)', async () => {
      await expectConfigState('svelte', 'svelte', ['svelte', true], 'default');
    });

    describe('`svelte` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `svelte` eslint config', async () => {
        await expectConfigState({}, 'svelte', false, 'default');
      });

      it('creates `svelte` eslint config if explicitly enabled', async () => {
        await expectConfigState('svelte', 'svelte', true, 'default');
      });

      it('does not create `svelte` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({svelte: false}, 'svelte', ['svelte', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `svelte` eslint config (svelte package is installed)', async () => {
      await expectConfigState({}, 'svelte', true, 'misc-enabled');
    });

    it('creates `svelte` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('svelte', 'svelte', ['svelte', true], 'misc-enabled');
    });

    it('does not create `svelte` eslint config if explicitly disabled', async () => {
      await expectConfigState({svelte: false}, 'svelte', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  legacyComponentWithProps: 'legacy-component-with-props.svelte',
  browserGlobals: 'browser-globals.svelte',
  counterRunesModule: 'counter.svelte.js',
  scriptWithTopLevelAwait: 'published-package/script-with-top-level-await.svelte',
  stringLiteralInSvelteExpression: 'string-literal-in-svelte-expression.svelte',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('svelte');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('svelte')).toMatchObject({
      'svelte/no-at-html-tags': 2,
      'svelte/derived-has-same-inputs-outputs': 1,
      'svelte/no-target-blank': 0,
    });
  });

  it('`svelte/no-inspect` rule fires in runes modules too', async () => {
    const results = await testEslintConfig(
      'svelte',
      FIXTURES.counterRunesModule,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.counterRunesModule,
      'svelte/no-inspect',
    );

    expect(error?.message).toMatchInlineSnapshot('"Do not use $inspect directive"');
  });

  it('defines browser globals', async () => {
    const results = await testEslintConfig(
      {svelte: true, js: true},
      FIXTURES.browserGlobals,
      import.meta.dirname,
    );

    expect(
      findLintMessageFromLintResults(results, FIXTURES.browserGlobals, 'no-undef'),
    ).toBeUndefined();
  });

  it('does not report top-level `await` in a component with `node/no-top-level-await` rule', async () => {
    const results = await testEslintConfig(
      {svelte: true, node: true},
      FIXTURES.scriptWithTopLevelAwait,
      import.meta.dirname,
    );

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.scriptWithTopLevelAwait,
        'node/no-top-level-await',
      ),
    ).toBeUndefined();
  });

  it('`svelte/no-useless-mustaches` rule fires on a mustache with a string literal', async () => {
    const results = await testEslintConfig(
      'svelte',
      FIXTURES.stringLiteralInSvelteExpression,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.stringLiteralInSvelteExpression,
      'svelte/no-useless-mustaches',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Unexpected mustache interpolation with a string literal value."',
    );
  });

  it('enables `svelte/no-unused-props` and `svelte/require-event-prefix` rules only in files with type information', async () => {
    const configResultWithTypeInfoSplit = await computeEslintConfig('svelte', {
      internalOptions: {},
    });

    const baseConfigRules = configResultWithTypeInfoSplit.getRuleSeverities('svelte');

    expect(baseConfigRules).not.toHaveProperty('svelte/no-unused-props');
    expect(baseConfigRules).not.toHaveProperty('svelte/require-event-prefix');
    expect(
      configResultWithTypeInfoSplit.getRuleSeverities('svelte/@type-information'),
    ).toMatchObject({'svelte/no-unused-props': 2, 'svelte/require-event-prefix': 2});
  });
});

describe('rules of other plugins', () => {
  it('does not report the props, the assignments triggering an update and the module variables of a component', async () => {
    const [lintResult] = await testEslintConfig(
      {import: true, js: true, svelte: true, unicorn: true},
      FIXTURES.legacyComponentWithProps,
      import.meta.dirname,
    );

    expect(lintResult?.messages.map(({ruleId}) => ruleId)).not.toIncludeAnyMembers([
      // `null` is for parsing errors
      null,
      'import/no-mutable-exports',
      'no-self-assign',
      'no-undef-init',
      'no-useless-assignment',
      'unicorn/no-useless-undefined',
    ]);
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `svelte` eslint config', async () => {
      const FILES = ['src/**/*.svelte'] as const;

      const configResult = await computeEslintConfig({svelte: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('svelte')?.files).toStrictEqual(FILES);
    });

    it('disables `svelte` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({svelte: {files: []}});

      expect(configResult.getConfigByUnPostfix('svelte')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `svelte` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({svelte: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('svelte')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `svelte` eslint config', async () => {
    const configResult = await computeEslintConfig({
      svelte: {
        overrides: {'svelte/no-at-html-tags': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('svelte', 'svelte/no-at-html-tags')).toBe(0);
    expect(configResult.getRuleEntrySeverity('svelte', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `svelteVersion`', () => {
    it('enables `svelte/prefer-style-directive` rule when installed `svelte` version is >=3.46 (detected from the installed package version)', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(1);
    });

    it('enables `svelte/prefer-style-directive` rule when set to >=3.46', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: 3.46}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(1);
    });

    it('reads a string as is', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: '3.50'}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(1);
    });

    it('disables `svelte/prefer-style-directive` rule when set to <3.46', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: 3}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(0);
    });

    it('disables `svelte/prefer-style-directive` rule when set to a minor version below 46 with fewer digits', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: 3.5}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(0);
    });

    it('disables `svelte/prefer-style-directive` rule when installed `svelte` minor version is below 46 but has fewer digits', async () => {
      setInstalledPackages({svelte: '3.5.0'});

      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(0);
    });

    it('disables `svelte/prefer-style-directive` rule by default when installed `svelte` version is < 3.46', async () => {
      setInstalledPackages({svelte: '3'});

      const configResult = await computeEslintConfig({svelte: {svelteVersion: 3}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/prefer-style-directive')).toBe(0);
    });

    describe('rules that the plugin only runs for Svelte 5', () => {
      const RULES_ONLY_FOR_SVELTE_5 = Object.entries(sveltePlugin.rules)
        .filter(([, {meta = {}}]) => {
          // The types of ESLint don't have this property of the plugin
          const {
            conditions = [],
          }: Rule.RuleMetaData & {
            conditions?: readonly {svelteVersions?: readonly string[]}[];
          } = meta;

          return (
            conditions.length > 0 &&
            conditions.every(
              ({svelteVersions}) => svelteVersions && !svelteVersions.includes('3/4'),
            )
          );
        })
        .map(([ruleName]) => `svelte/${ruleName}`);

      const getSeverities = (severity: number) =>
        Object.fromEntries(RULES_ONLY_FOR_SVELTE_5.map((ruleName) => [ruleName, severity]));

      it('finds such rules', () => {
        expect(RULES_ONLY_FOR_SVELTE_5).toIncludeAllMembers([
          'svelte/no-event-directive',
          'svelte/no-inspect',
        ]);
      });

      it('disables them by default when installed `svelte` version is <5', async () => {
        setInstalledPackages({svelte: '4.2.20'});

        const configResult = await computeEslintConfig('svelte');

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(getSeverities(0));
      });

      it('disables them when set to <5', async () => {
        const configResult = await computeEslintConfig({svelte: {svelteVersion: 4}});

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(getSeverities(0));
      });

      it('enables them when set to a version that supports all of them', async () => {
        const configResult = await computeEslintConfig({svelte: {svelteVersion: '5.62'}});

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(getSeverities(2));
      });
    });

    it('enables `svelte/no-at-const-tags` rule by default when installed `svelte` version is >=5.56', async () => {
      setInstalledPackages({svelte: '5.56.0'});

      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/no-at-const-tags')).toBe(2);
    });

    it('disables `svelte/no-at-const-tags` rule by default when installed `svelte` version is <5.56', async () => {
      setInstalledPackages({svelte: '5.55.10'});

      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/no-at-const-tags')).toBe(0);
    });

    it('enables `svelte/no-at-const-tags` rule when set to >=5.56', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: '5.56'}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/no-at-const-tags')).toBe(2);
    });

    it('disables `svelte/no-at-const-tags` rule when set to <5.56', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: '5.55'}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/no-at-const-tags')).toBe(0);
    });

    describe('rules for the syntax deprecated in Svelte 5.62', () => {
      const SEVERITIES_SINCE_DEPRECATION = {
        'svelte/no-class-directive': 2,
        'svelte/prefer-attachments': 2,
        'svelte/prefer-class-directive': 0,
      } as const;
      const SEVERITIES_BEFORE_DEPRECATION = {
        'svelte/no-class-directive': 0,
        'svelte/prefer-attachments': 0,
        'svelte/prefer-class-directive': 2,
      } as const;

      it('disallows that syntax by default when installed `svelte` version is >=5.62', async () => {
        setInstalledPackages({svelte: '5.62.0'});

        const configResult = await computeEslintConfig('svelte');

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(
          SEVERITIES_SINCE_DEPRECATION,
        );
      });

      it('allows that syntax by default when installed `svelte` version is <5.62', async () => {
        setInstalledPackages({svelte: '5.61.1'});

        const configResult = await computeEslintConfig('svelte');

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(
          SEVERITIES_BEFORE_DEPRECATION,
        );
      });

      it('disallows that syntax when set to >=5.62', async () => {
        const configResult = await computeEslintConfig({svelte: {svelteVersion: '5.62'}});

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(
          SEVERITIES_SINCE_DEPRECATION,
        );
      });

      it('allows that syntax when set to <5.62', async () => {
        const configResult = await computeEslintConfig({svelte: {svelteVersion: '5.61'}});

        expect(configResult.getRuleSeverities('svelte')).toMatchObject(
          SEVERITIES_BEFORE_DEPRECATION,
        );
      });
    });

    it('enables `svelte/require-event-prefix` rule by default when installed `svelte` version is >= 5', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/require-event-prefix')).toBe(2);
    });

    it('disables `svelte/require-event-prefix` rule by default when installed `svelte` version is < 5', async () => {
      setInstalledPackages({svelte: '4'});

      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/require-event-prefix')).toBe(0);
    });

    it('enables `svelte/require-event-prefix` rule when set to >=5', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: 5}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/require-event-prefix')).toBe(2);
    });

    it('disables `svelte/require-event-prefix` rule when set to <5', async () => {
      const configResult = await computeEslintConfig({svelte: {svelteVersion: 4}});

      expect(configResult.getRuleEntrySeverity('svelte', 'svelte/require-event-prefix')).toBe(0);
    });
  });

  describe('option: `isPrettierPluginSvelteUsed`', () => {
    it('does not create `svelte/prettier` eslint config by default (`isPrettierPluginSvelteUsed` is false)', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(configResult.getConfigByUnPostfix('svelte/prettier')).toBeUndefined();
    });

    it('creates `svelte/prettier` eslint config when `isPrettierPluginSvelteUsed` is true', async () => {
      const configResult = await computeEslintConfig({
        svelte: {isPrettierPluginSvelteUsed: true},
      });

      expect(configResult.getConfigByUnPostfix('svelte/prettier')).toBeDefined();
    });

    it('disables stylistic rules in `svelte/prettier` eslint config when `isPrettierPluginSvelteUsed` is true', async () => {
      const configResult = await computeEslintConfig({
        svelte: {isPrettierPluginSvelteUsed: true},
      });

      expect(configResult.getRuleEntrySeverity('svelte/prettier', 'svelte/html-quotes')).toBe(0);
      expect(configResult.getRuleEntrySeverity('svelte/prettier', 'svelte/html-self-closing')).toBe(
        0,
      );
    });

    describe('`oxfmt` warning', () => {
      beforeEach(() => {
        addInstalledPackages({oxfmt: '0.72.0'});
      });

      const WARNING = "[svelte] `oxfmt` is installed, but its config can't be read";

      it('prints a warning when `oxfmt` is installed and option is not set', async () => {
        using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

        await computeEslintConfig('svelte');

        expect(stderrSpy.mock.calls.flat().join('')).toContain(WARNING);
      });

      it('does not print a warning when `oxfmt` is installed and option is `false`', async () => {
        using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

        await computeEslintConfig({svelte: {isPrettierPluginSvelteUsed: false}});

        expect(stderrSpy.mock.calls.flat().join('')).not.toContain(WARNING);
      });

      it('does not print a warning when both `oxfmt` and `prettier-plugin-svelte` are installed', async () => {
        addInstalledPackages({'prettier-plugin-svelte': '3.0.0'});
        using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

        await computeEslintConfig('svelte');

        expect(stderrSpy.mock.calls.flat().join('')).not.toContain(WARNING);
      });
    });
  });

  describe('option: `disallowedHtmlTags`', () => {
    const SOME_DEFAULT_DISALLOWED_TAGS = ['center', 'font', 'marquee', 'param'] as const;

    it('restricts default invalid html tags except `image` in `svelte/no-restricted-html-elements` by default', async () => {
      const configResult = await computeEslintConfig('svelte');
      const ruleOptions = configResult.getRuleEntryOptions(
        'svelte',
        'svelte/no-restricted-html-elements',
      );

      expect(ruleOptions).toIncludeAllMembers(SOME_DEFAULT_DISALLOWED_TAGS);
      expect(ruleOptions).not.toIncludeAnyMembers(['image']);
    });

    it('adds custom disallowed tags to `svelte/no-restricted-html-elements` rule', async () => {
      const configResult = await computeEslintConfig({
        svelte: {disallowedHtmlTags: {iframe: true}},
      });

      expect(
        configResult.getRuleEntryOptions('svelte', 'svelte/no-restricted-html-elements'),
      ).toIncludeAllMembers([...SOME_DEFAULT_DISALLOWED_TAGS, 'iframe']);
    });

    it('allows a previously-restricted invalid tag when set to `false`', async () => {
      const configResult = await computeEslintConfig({
        svelte: {disallowedHtmlTags: {font: false}},
      });
      const ruleOptions = configResult.getRuleEntryOptions(
        'svelte',
        'svelte/no-restricted-html-elements',
      );

      expect(ruleOptions).toIncludeAllMembers(['center']);
      expect(ruleOptions).not.toIncludeAnyMembers(['font']);
    });
  });

  describe('option: `settings`', () => {
    it('does not set svelte settings by default', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(
        configResult.getConfigByUnPostfix('svelte/system')?.settings?.['svelte'],
      ).toBeUndefined();
    });

    it('sets svelte settings when `settings` is provided', async () => {
      const SETTINGS: Readonly<SveltePluginSettings> = {ignoreWarnings: ['some-rule']};

      const configResult = await computeEslintConfig('svelte', {
        un: {plugins: {svelte: {settings: SETTINGS}}},
      });

      expect(
        configResult.getConfigByUnPostfix('svelte/system')?.settings?.['svelte'],
      ).toStrictEqual(SETTINGS);
    });
  });

  describe('option: `svelteKitConfig`', () => {
    it('does not set `svelteConfig` in parserOptions by default', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(
        configResult.getConfigByUnPostfix('parsing/svelte')?.languageOptions?.['parserOptions'],
      ).not.toHaveProperty('svelteConfig');
    });

    it('sets `svelteConfig` in parserOptions when `svelteKitConfig` is provided', async () => {
      const svelteKitConfig = {};

      const configResult = await computeEslintConfig({svelte: {svelteKitConfig}});

      expect(
        configResult.getConfigByUnPostfix('parsing/svelte')?.languageOptions?.['parserOptions'],
      ).toHaveProperty('svelteConfig', svelteKitConfig);
    });
  });

  describe('option: `reportUnusedDisableDirectives`', () => {
    it('reports unused disable directives with the ESLint default severity when option is not set', async () => {
      const configResult = await computeEslintConfig('svelte');

      expect(
        configResult.getRuleEntry('svelte/system', 'svelte/comment-directive'),
      ).toMatchInlineSnapshot('[1, {"reportUnusedDisableDirectives": true}]');
    });

    it.each([
      ['error', 2],
      [2, 2],
      ['warn', 1],
      [1, 1],
    ] as const)('reports with the `%s` severity when option is `%s`', async (value, severity) => {
      const configResult = await computeEslintConfig({
        svelte: {reportUnusedDisableDirectives: value},
      });

      expect(configResult.getRuleEntrySeverity('svelte/system', 'svelte/comment-directive')).toBe(
        severity,
      );
      expect(
        configResult.getRuleEntryOptions('svelte/system', 'svelte/comment-directive'),
      ).toStrictEqual([{reportUnusedDisableDirectives: true}]);
    });

    it.each(['off', 0] as const)(
      'keeps the rule on but does not report when option is `%s`',
      async (value) => {
        const configResult = await computeEslintConfig({
          svelte: {reportUnusedDisableDirectives: value},
        });

        expect(
          configResult.getRuleEntry('svelte/system', 'svelte/comment-directive'),
        ).toMatchInlineSnapshot('[2, {"reportUnusedDisableDirectives": false}]');
      },
    );

    it('takes precedence over `linterOptionsReportUnusedDisableDirectives`', async () => {
      const configResult = await computeEslintConfig(
        {svelte: {reportUnusedDisableDirectives: 'error'}},
        {un: {linterOptionsReportUnusedDisableDirectives: 'off'}},
      );

      expect(
        configResult.getRuleEntry('svelte/system', 'svelte/comment-directive'),
      ).toMatchInlineSnapshot('[2, {"reportUnusedDisableDirectives": true}]');
    });

    it('inherits the severity of `linterOptionsReportUnusedDisableDirectives`', async () => {
      const configResult = await computeEslintConfig('svelte', {
        un: {linterOptionsReportUnusedDisableDirectives: 'error'},
      });

      expect(
        configResult.getRuleEntry('svelte/system', 'svelte/comment-directive'),
      ).toMatchInlineSnapshot('[2, {"reportUnusedDisableDirectives": true}]');
    });

    it('keeps the rule on but stops reporting when that option is set to `off`', async () => {
      const configResult = await computeEslintConfig('svelte', {
        un: {linterOptionsReportUnusedDisableDirectives: 'off'},
      });

      expect(
        configResult.getRuleEntry('svelte/system', 'svelte/comment-directive'),
      ).toMatchInlineSnapshot('[2, {"reportUnusedDisableDirectives": false}]');
    });
  });
});

describe('`svelte` and `ts` configs relationship', () => {
  it('`files` flow to `ts/{non-type-aware,type-aware}/setup` eslint configs if not explicitly specified', async () => {
    const configResult = await computeEslintConfig({svelte: true, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).toIncludeAllMembers([
      GLOB_SVELTE,
    ]);
    expect(configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files).toIncludeAllMembers([
      GLOB_SVELTE,
    ]);
  });

  it('`files` flow to `ts/{non-type-aware,type-aware}/setup` eslint configs if explicitly specified', async () => {
    const FILES = ['src/**/*.svelte'] as const;

    const configResult = await computeEslintConfig({svelte: {files: FILES}, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).toIncludeAllMembers(FILES);
    expect(configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files).toIncludeAllMembers(
      FILES,
    );
  });

  it('`files` specified in `enforceTypescriptInScriptSection` sub-config take precedence over the parent config `files` and flow to `ts/{non-type-aware,type-aware}/setup` eslint configs', async () => {
    const MAIN_FILES = ['a/**/*.svelte'] as const;
    const TS_FILES = ['b/**/*.svelte'] as const;

    const configResult = await computeEslintConfig({
      svelte: {files: MAIN_FILES, configEnforceTypescriptInScriptSection: {files: TS_FILES}},
      ts: true,
    });

    const configTsNonTypeAwareSetup = configResult.getConfigByUnPostfix('parsing/ts');
    const configTsTypeAwareSetup = configResult.getConfigByUnPostfix('parsing/ts/type-aware');

    expect(configTsNonTypeAwareSetup?.files).toIncludeAllMembers(TS_FILES);
    expect(configTsNonTypeAwareSetup?.files).not.toIncludeAllMembers(MAIN_FILES);

    expect(configTsTypeAwareSetup?.files).toIncludeAllMembers(TS_FILES);
    expect(configTsTypeAwareSetup?.files).not.toIncludeAllMembers(MAIN_FILES);
  });

  it('empty `files` do not flow to `ts/{non-type-aware,type-aware}/setup` eslint configs', async () => {
    const configResult = await computeEslintConfig({svelte: {files: []}, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).not.toIncludeAnyMembers([
      GLOB_SVELTE,
    ]);
    expect(
      configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files,
    ).not.toIncludeAnyMembers([GLOB_SVELTE]);
  });
});

describe('`svelte/system` sub config', () => {
  it('runs the plugin system rules wherever the svelte rules run', async () => {
    const configResult = await computeEslintConfig('svelte');

    const config = configResult.getConfigByUnPostfix('svelte/system');

    // The plugin leaves the runes modules to the parser alone
    expect(config?.files).toStrictEqual(['**/*.svelte']);
    expect(configResult.getConfigByUnPostfix('parsing/svelte')?.files).toStrictEqual([
      '**/*.svelte',
      '**/*.svelte.{js,ts}',
    ]);
  });

  it('follows the `files` and `ignores` of the parent config', async () => {
    const FILES = ['src/**/*.svelte'] as const;
    const IGNORES = ['legacy/**'] as const;

    const configResult = await computeEslintConfig({svelte: {files: FILES, ignores: IGNORES}});

    const config = configResult.getConfigByUnPostfix('svelte/system');

    expect(config?.files).toStrictEqual(FILES);
    expect(config?.ignores).toIncludeAllMembers(IGNORES);
  });
});
