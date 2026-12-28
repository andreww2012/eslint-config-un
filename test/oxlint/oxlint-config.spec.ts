import os from 'node:os';
import {
  IN_PROCESS_OPTIONS_KEY,
  PARSED_BY_COMPONENT_PARSER_GLOBAL,
  PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL,
} from '#src/config-un/oxlint/plugins';
import type {EslintConfigUnOptions} from '#src/config-un/shared';

// The mock factory runs before the imports, so the constants it reads must be hoisted too
const {RULE_DISABLED_IN_OXLINT} = vi.hoisted(
  () => ({RULE_DISABLED_IN_OXLINT: 'no-mixed-enums'}) as const,
);

// No rule oxlint runs as its own is disabled there at the moment
vi.mock(import('#src/plugins.gen'), async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    RULES_TO_DISABLE_IN_OXLINT: {
      ...original.RULES_TO_DISABLE_IN_OXLINT,
      ts: {...original.RULES_TO_DISABLE_IN_OXLINT['ts'], [RULE_DISABLED_IN_OXLINT]: true as const},
    },
  };
});

const ARRAY_WITH_HOLE: string[] = [];
ARRAY_WITH_HOLE[1] = 'after the hole';

const resolveOxlintConfig = async (options: EslintConfigUnOptions) => {
  // See `computeEslintConfig` for why this is a dynamic import
  const {resolveOxlintConfig: resolve} = await import('#src/config-un/config-oxlint');
  const result = await resolve({
    defaultConfigsStatus: 'all-disabled',
    offlineMode: false,
    environment: 'default',
    gitignore: false,
    ...options,
  });
  const ruleEntries = result.config.overrides.flatMap(({files, rules = {}}) =>
    Object.entries(rules).map(([ruleName, entry]) => ({files, ruleName, entry})),
  );
  return {
    ...result,
    ruleEntries,
    getRuleEntries: (ruleName: string) =>
      ruleEntries.filter((ruleEntry) => ruleEntry.ruleName === ruleName),
  };
};

describe('plugins', () => {
  it('turns off the native plugins and rule categories of oxlint', async () => {
    const {config} = await resolveOxlintConfig({configs: {js: true}});

    expect(config.plugins).toStrictEqual([]);
    expect(Object.values(config.categories)).toSatisfyAll((value) => value === 'off');
  });

  it('registers the plugins with the prefixes oxlint reserves under the `-js` suffix, and the rules of ESLint itself under `eslint-js`', async () => {
    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true, unicorn: true, regexp: true},
    });

    expect([...plugins.keys()]).toIncludeAllMembers(['eslint-js', 'unicorn-js', 'regexp']);
    expect(getRuleEntries('eslint-js/no-var')).toHaveLength(1);
    expect(getRuleEntries('unicorn-js/throw-new-error')).toHaveLength(1);
    expect(getRuleEntries('regexp/no-dupe-characters-character-class')).toHaveLength(1);
  });

  it('registers the plugins under the prefixes set with `plugins.<pluginName>.prefix`', async () => {
    const {plugins} = await resolveOxlintConfig({
      configs: {unicorn: true, regexp: true},
      plugins: {unicorn: {prefix: 'u'}, regexp: {prefix: 'oxc'}},
    });

    expect([...plugins.keys()]).toIncludeSameMembers(['u', 'oxc-js']);
    expect(plugins.get('u')?.eslintPluginPrefix).toBeNull();
    expect(plugins.get('oxc-js')?.eslintPluginPrefix).toBe('oxc');
  });

  it('fails when two plugins get the same name in oxlint', async () => {
    const processOutput = spyOnProcessOutput();

    await resolveOxlintConfig({
      configs: {unicorn: true, regexp: true},
      plugins: {regexp: {prefix: 'unicorn-js'}},
    });

    expect(processOutput.exit).toHaveBeenCalledWith(1);
    expect(processOutput.getStderrOutput()).toContain('get the same name in oxlint');
  });

  it('registers only the rules the config uses', async () => {
    const {plugins, ruleEntries} = await resolveOxlintConfig({configs: {unicorn: true}});
    const unicornRuleNames = plugins.get('unicorn-js')?.ruleNames;

    expect(unicornRuleNames?.length).toBeGreaterThan(0);
    expect(unicornRuleNames).toIncludeSameMembers([
      ...new Set(
        ruleEntries.flatMap(({ruleName}) =>
          ruleName.startsWith('unicorn-js/') ? ruleName.slice('unicorn-js/'.length) : [],
        ),
      ),
    ]);
  });

  it('registers the rules with autofix disabled under the `disable-autofix` plugin', async () => {
    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: {overrides: {'prefer-template': {severity: 'error', disableAutofix: true}}}},
    });

    expect(plugins.get('disable-autofix')?.ruleNames).toStrictEqual(['prefer-template']);
    expect(getRuleEntries('disable-autofix/prefer-template')).toMatchObject([{entry: 'error'}]);
    expect(getRuleEntries('eslint-js/prefer-template')).toStrictEqual([]);
  });

  it("registers ESLint's own rules with autofix disabled globally under it too", async () => {
    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      autofixDisabledGloballyFor: {rules: {'prefer-template': true}},
    });

    expect(plugins.get('disable-autofix')?.ruleNames).toStrictEqual(['prefer-template']);
    expect(getRuleEntries('disable-autofix/prefer-template')).toMatchObject([{entry: 'error'}]);
    expect(getRuleEntries('eslint-js/prefer-template')).toStrictEqual([]);
  });

  it('registers the plugins of `extraConfigs` entries, and leaves out the rules they lack', async () => {
    const processOutput = spyOnProcessOutput();
    const plugin = {rules: {rule: {create: () => ({})}}};

    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [
        {
          plugins: {local: plugin},
          // @ts-expect-error The types only know the rules of `extraPlugins`
          rules: {'local/rule': 'error', 'local/no': 'error'},
        },
      ],
    });

    expect(plugins.get('local')?.plugin).toBe(plugin);
    expect(plugins.get('local')?.ruleNames).toStrictEqual(['rule', 'no']);
    expect(getRuleEntries('local/rule')).toMatchObject([{entry: 'error'}]);
    expect(getRuleEntries('local/no')).toStrictEqual([]);
    expect(processOutput.getStderrOutput()).toContain(
      'local/no is left out, as its plugin does not have it or could not be loaded',
    );
  });

  it('does not register the plugins of `extraConfigs` entries with the prefix of another plugin', async () => {
    const processOutput = spyOnProcessOutput();

    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true, unicorn: true},
      extraConfigs: [
        {
          plugins: {unicorn: {rules: {'own-rule': {create: () => ({})}}}},
          // @ts-expect-error The types only know the rules of `extraPlugins`
          rules: {'unicorn/own-rule': 'error'},
        },
      ],
    });

    expect(plugins.get('unicorn-js')?.plugin.rules).not.toHaveProperty('own-rule');
    expect(getRuleEntries('unicorn-js/own-rule')).toStrictEqual([]);
    expect(processOutput.getStderrOutput()).toContain(
      'extra-config/unnamed0 is not registered, as another plugin has its prefix',
    );
  });

  it('gives the rules whose default options oxlint refuses their options in-process', async () => {
    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {headers: {options: {source: 'string', content: 'Copyright'}}},
    });

    expect(plugins.get('headers')?.inProcessOptions?.get('header-format')?.options).toMatchObject([
      [{source: 'string', content: 'Copyright'}],
    ]);
    expect(getRuleEntries('headers/header-format')).toMatchObject([
      {entry: ['error', {[IN_PROCESS_OPTIONS_KEY]: 0}]},
    ]);
  });
});

describe('rules requiring type information', () => {
  it('runs them as the own rules of oxlint, where it has them', async () => {
    const {config, getRuleEntries} = await resolveOxlintConfig({configs: {ts: true}});

    expect(config.plugins).toStrictEqual(['typescript']);
    expect(config.options).toStrictEqual({typeAware: true});
    expect(getRuleEntries('typescript/no-floating-promises')).toMatchObject([
      {entry: ['error', {checkThenables: true, ignoreVoid: true}]},
    ]);
    expect(getRuleEntries('ts/no-floating-promises')).toStrictEqual([]);
    // Neither oxlint nor its JS plugins can run it
    expect(getRuleEntries('ts/prefer-destructuring')).toStrictEqual([]);
    expect(getRuleEntries('typescript/prefer-destructuring')).toStrictEqual([]);
    expect(getRuleEntries('ts/no-explicit-any')).not.toStrictEqual([]);
  });

  it('leaves out the ones whose version in oxlint is disabled', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({configs: {ts: true}});

    expect(getRuleEntries(`typescript/${RULE_DISABLED_IN_OXLINT}`)).toStrictEqual([]);
    expect(getRuleEntries(`ts/${RULE_DISABLED_IN_OXLINT}`)).toStrictEqual([]);
  });

  it('leaves them out with `typeInfoRules: disabled`, like ESLint', async () => {
    const {config, ruleEntries} = await resolveOxlintConfig({
      configs: {ts: true},
      typeInfoRules: 'disabled',
    });

    expect(config.plugins).toStrictEqual([]);
    expect(config.options).toBeUndefined();
    expect(ruleEntries.filter(({ruleName}) => ruleName.startsWith('typescript/'))).toStrictEqual(
      [],
    );
  });

  it('leaves them out without the type-aware linter of oxlint, with a warning', async () => {
    const processOutput = spyOnProcessOutput();
    // No type-aware linter is installed there
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(os.tmpdir());
    vi.stubEnv('PATH', os.tmpdir());
    onTestFinished(() => {
      cwd.mockRestore();
      vi.unstubAllEnvs();
    });

    const {config, ruleEntries} = await resolveOxlintConfig({configs: {ts: true}});

    expect(config.plugins).toStrictEqual([]);
    expect(ruleEntries.filter(({ruleName}) => ruleName.startsWith('typescript/'))).toStrictEqual(
      [],
    );
    expect(processOutput.getStderrOutput()).toContain(
      'left out, as no type-aware linter for oxlint is installed. Add `oxlint-tsgolint`',
    );
  });

  it('leaves out the ones with autofix disabled by default that oxlint would fix', async () => {
    const processOutput = spyOnProcessOutput();

    const {getRuleEntries} = await resolveOxlintConfig({configs: {ts: true}});

    expect(getRuleEntries('typescript/no-unnecessary-type-arguments')).toStrictEqual([]);
    expect(processOutput.getStderrOutput()).not.toContain('autofix');
  });

  it.each<[string, EslintConfigUnOptions]>([
    ['`autofixDisabledGloballyFor`', {autofixDisabledGloballyFor: {plugins: {ts: true}}}],
    [
      'an override',
      {
        configs: {
          ts: {
            configTypeAware: {
              overrides: {
                'ts/no-unnecessary-type-assertion': {severity: 'error', disableAutofix: true},
              },
            },
          },
        },
      },
    ],
  ])(
    'leaves out the ones whose autofix %s disables and oxlint would fix, with a warning',
    async (_, options) => {
      const processOutput = spyOnProcessOutput();

      const {getRuleEntries} = await resolveOxlintConfig({configs: {ts: true}, ...options});

      expect(getRuleEntries('typescript/no-unnecessary-type-assertion')).toStrictEqual([]);
      expect(processOutput.getStderrOutput()).toContain('ts/no-unnecessary-type-assertion');
      expect(processOutput.getStderrOutput()).toContain(
        "disabled, which oxlint can't do for its own rules",
      );
    },
  );

  it('keeps them on when an entry turns off only their copy with autofix disabled', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {
        ts: {
          configTypeAware: {
            overrides: {
              'ts/no-unnecessary-type-assertion': {severity: 'error', disableAutofix: false},
            },
          },
        },
      },
    });

    expect(getRuleEntries('typescript/no-unnecessary-type-assertion')).toMatchObject([
      {entry: 'error'},
    ]);
  });

  it('gives them the options of an earlier entry again where a later entry only sets the severity', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {ts: true},
      extraConfigs: [{files: ['src/**/*.ts'], rules: {'ts/no-floating-promises': 'warn'}}],
    });

    expect(getRuleEntries('typescript/no-floating-promises').slice(1)).toStrictEqual([
      {files: ['src/**/*.ts'], ruleName: 'typescript/no-floating-promises', entry: 'warn'},
      {
        files: ['src/**/*.ts'],
        ruleName: 'typescript/no-floating-promises',
        entry: ['warn', expect.objectContaining({checkThenables: true, ignoreVoid: true})],
      },
    ]);
  });

  it('ignores the parser options for type information without a warning', async () => {
    const processOutput = spyOnProcessOutput();

    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {ts: true},
      typeInfoRules: {allowDefaultProject: ['scripts/*.ts']},
    });

    expect(getRuleEntries('typescript/no-floating-promises')).not.toStrictEqual([]);
    expect(processOutput.getStderrOutput()).toBe('');
  });

  it('leaves out the options oxlint does not accept for its own rules, with a warning', async () => {
    const processOutput = spyOnProcessOutput();

    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {ts: true},
      extraConfigs: [
        {
          files: ['src/**'],
          rules: {
            'ts/no-unnecessary-condition': [
              'error',
              {allowRuleToRunWithoutStrictNullChecksIKnowWhatIAmDoing: true},
            ],
          },
        },
      ],
    });

    expect(getRuleEntries('typescript/no-unnecessary-condition')).not.toContainEqual(
      expect.objectContaining({files: ['src/**']}),
    );
    expect(processOutput.getStderrOutput()).toContain(
      'extra-config/unnamed0 is left out, so the rule follows its earlier rule entries in the same files, as oxlint does not accept its options for its own version of the rule: Value',
    );
  });
});

// The files the Svelte parser parses by default
const SVELTE_FILES: readonly string[] = ['**/*.svelte', '**/*.svelte.{js,ts}'];

describe('rules', () => {
  it('leaves out the rules disabled in oxlint', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({configs: {react: true}});

    expect(getRuleEntries('react-js/jsx-props-no-multi-spaces')).toStrictEqual([]);
    expect(getRuleEntries('react-js/jsx-key')).not.toStrictEqual([]);
  });

  it('keeps the rules requesting the parser services of `typescript-eslint` without type information', async () => {
    const {config, getRuleEntries} = await resolveOxlintConfig({configs: {ts: true}});

    expect(getRuleEntries('ts/consistent-type-imports')).not.toStrictEqual([]);
    expect(getRuleEntries('ts/naming-convention')).not.toStrictEqual([]);
    expect(config.overrides).toContainEqual({
      files: expect.arrayContaining(['**/*.{,[cm]}ts{,x}']) as unknown,
      globals: {[PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL]: 'off'},
    });
  });

  it('turns off the rules not working in the files of the component languages', async () => {
    const {config, getRuleEntries} = await resolveOxlintConfig({configs: {js: true, svelte: true}});

    expect(config.overrides).toContainEqual({
      files: SVELTE_FILES,
      globals: {[PARSED_BY_COMPONENT_PARSER_GLOBAL]: 'off'},
    });
    // The runes modules have no template
    expect(getRuleEntries('eslint-js/no-unused-vars').at(-1)).toStrictEqual({
      files: ['**/*.{vue,svelte,astro}'],
      ruleName: 'eslint-js/no-unused-vars',
      entry: 'off',
    });
    // The runes modules do have the compiler macros
    expect(getRuleEntries('eslint-js/no-undef').at(-1)).toStrictEqual({
      files: SVELTE_FILES,
      ruleName: 'eslint-js/no-undef',
      entry: 'off',
    });
  });

  it('does not turn off, in the files of the component languages, the rules their plugin lacks', async () => {
    const processOutput = spyOnProcessOutput();
    // As if the installed version of the plugin had no such rule yet
    vi.resetModules();
    vi.doMock(import('eslint-plugin-prefer-arrow-functions'), async (importOriginal) => {
      const {default: plugin} = await importOriginal();

      return {default: {...plugin, rules: {}}};
    });
    onTestFinished(() => {
      vi.doUnmock(import('eslint-plugin-prefer-arrow-functions'));
      vi.resetModules();
    });

    const {getRuleEntries} = await resolveOxlintConfig({configs: {preferArrowFunctions: true}});

    expect(processOutput.getStderrOutput()).toContain(
      'prefer-arrow-functions/prefer-arrow-functions is left out, as its plugin does not have it',
    );
    // oxlint refuses the whole config for a rule it does not know, even when the rule is off
    expect(getRuleEntries('prefer-arrow-functions/prefer-arrow-functions')).toStrictEqual([]);
  });

  it('turns off the rules reporting more without type information only where ESLint has it', async () => {
    const withTypeInformation = await resolveOxlintConfig({configs: {ts: true, unicorn: true}});
    const withoutTypeInformation = await resolveOxlintConfig({configs: {unicorn: true}});

    expect(withTypeInformation.getRuleEntries('unicorn-js/prefer-string-raw').at(-1)).toStrictEqual(
      {files: ['**/*.{,[cm]}ts{,x}'], ruleName: 'unicorn-js/prefer-string-raw', entry: 'off'},
    );
    expect(
      withoutTypeInformation.getRuleEntries('unicorn-js/prefer-string-raw').at(-1)?.entry,
    ).toBe('error');
  });

  it('makes the rules treat the top-level declarations of scripts as they do in modules', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({configs: {js: true}});

    const entries = getRuleEntries('eslint-js/no-redeclare').map(({entry}) => entry);

    expect(entries).toContainEqual(['error', {builtinGlobals: false}]);
    expect(entries).not.toContain('error');
  });

  it('gives the options of an entry turning a rule off to a later entry only setting the severity', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [{rules: {'no-underscore-dangle': 'error'}}],
    });

    expect(getRuleEntries('eslint-js/no-underscore-dangle')).toContainEqual(
      expect.objectContaining({
        entry: ['error', expect.objectContaining({allow: ['__dirname', '__filename']})],
      }),
    );
  });

  it('never turns off a rule that is not on in any earlier entry', async () => {
    const {ruleEntries} = await resolveOxlintConfig({
      configs: {js: true, unicorn: true, ts: true, vitest: true},
    });

    expect(
      ruleEntries.filter(
        ({ruleName, entry}, index) =>
          entry === 'off' &&
          ruleEntries.slice(0, index).every((earlier) => earlier.ruleName !== ruleName),
      ),
    ).toStrictEqual([]);
  });

  it('gives the options of an earlier entry again where a later entry only sets the severity', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [{files: ['src/**/*.ts'], rules: {'no-console': 'warn'}}],
    });
    const consoleRuleEntries = getRuleEntries('eslint-js/no-console');

    expect(consoleRuleEntries).toHaveLength(3);
    expect(consoleRuleEntries.slice(1)).toStrictEqual([
      {files: ['src/**/*.ts'], ruleName: 'eslint-js/no-console', entry: 'warn'},
      {
        files: ['src/**/*.ts'],
        ruleName: 'eslint-js/no-console',
        entry: [
          'warn',
          ...(Array.isArray(consoleRuleEntries[0]?.entry)
            ? consoleRuleEntries[0].entry.slice(1)
            : []),
        ],
      },
    ]);
  });

  it('gives the rules in-process the options JSON cannot hold, as ESLint gives them', async () => {
    const {plugins, getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [{files: ['src/**'], rules: {'no-console': ['error', {allow: undefined}]}}],
    });
    const inProcessOptions = plugins.get('eslint-js')?.inProcessOptions?.get('no-console');

    expect(getRuleEntries('eslint-js/no-console')).toContainEqual({
      files: ['src/**'],
      ruleName: 'eslint-js/no-console',
      entry: ['error', {[IN_PROCESS_OPTIONS_KEY]: 1}],
    });
    expect(inProcessOptions?.options[1]).toStrictEqual([{allow: undefined}]);
    // The default options of the rule
    expect(inProcessOptions?.optionsOfSeverityOnly).toStrictEqual([{}]);
  });

  it.each([
    {description: 'an infinite number', option: Number.POSITIVE_INFINITY},
    {description: 'a negative zero', option: -0},
    {description: 'an array with a hole', option: ARRAY_WITH_HOLE},
  ])(
    'gives the rules in-process $description, which JSON would change',
    async ({option}: {option: unknown}) => {
      const {plugins, getRuleEntries} = await resolveOxlintConfig({
        configs: {js: true},
        extraConfigs: [
          {
            plugins: {local: {rules: {rule: {meta: {schema: [{}]}, create: () => ({})}}}},
            // @ts-expect-error The types only know the rules of `extraPlugins`
            rules: {'local/rule': ['error', option]},
          },
        ],
      });

      expect(getRuleEntries('local/rule')).toMatchObject([
        {entry: ['error', {[IN_PROCESS_OPTIONS_KEY]: 0}]},
      ]);
      expect(plugins.get('local')?.inProcessOptions?.get('rule')?.options).toStrictEqual([
        [option],
      ]);
    },
  );

  it('leaves out the options ESLint does not accept either, with a warning', async () => {
    const processOutput = spyOnProcessOutput();

    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [
        {
          files: ['src/**'],
          rules: {
            'format/prettier': ['error', {plugins: [new URL('./plugin.js', import.meta.url)]}],
          },
        },
      ],
    });

    expect(getRuleEntries('format/prettier')).toStrictEqual([]);
    expect(processOutput.getStderrOutput()).toContain(
      'extra-config/unnamed0 is left out, so the rule follows its earlier rule entries in the same files, as ESLint does not accept its options either: Cannot clone object of unsupported type.',
    );
  });

  it('keeps the rules of the entries written for the component languages, and the ones they turn off', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({configs: {js: true, svelte: true}});

    expect(getRuleEntries('eslint-js/prefer-const')).toContainEqual({
      files: SVELTE_FILES,
      ruleName: 'eslint-js/prefer-const',
      entry: 'off',
    });
    expect(getRuleEntries('svelte/no-at-html-tags')).toContainEqual(
      expect.objectContaining({files: SVELTE_FILES}),
    );
  });
});

describe('client scripts of Astro files', () => {
  const ASTRO_FILES: readonly string[] = ['**/*.astro'];

  it('leaves out of the Astro files what an entry ignoring their client scripts turns on', async () => {
    const {config, getRuleEntries} = await resolveOxlintConfig({
      mode: 'lib', // Turns `node/no-top-level-await` on
      configs: {node: true, astro: {configJsxA11y: false}},
    });

    const entryTurningRulesOn = config.overrides.find(
      ({rules}) => rules?.['node-js/no-deprecated-api'],
    );

    expect(entryTurningRulesOn?.excludeFiles).toStrictEqual(ASTRO_FILES);
    // What the entry turns off and its globals are kept
    expect(getRuleEntries('node-js/no-top-level-await')).toContainEqual({
      files: ASTRO_FILES,
      ruleName: 'node-js/no-top-level-await',
      entry: 'off',
    });
    expect(config.overrides).toContainEqual({
      files: ['**/*'],
      globals: expect.objectContaining({process: 'readonly'}) as unknown,
    });
  });

  it('gives the Astro files the globals of their client scripts', async () => {
    const {config} = await resolveOxlintConfig({
      configs: {ts: true, astro: {configJsxA11y: false}},
    });

    expect(config.overrides).toContainEqual({
      files: ASTRO_FILES,
      globals: expect.objectContaining({sessionStorage: 'readonly'}) as unknown,
    });
  });

  it('turns off in the Astro files what an entry for their client scripts turns off, and leaves out what it turns on', async () => {
    const {getRuleEntries} = await resolveOxlintConfig({
      configs: {js: true, astro: {configJsxA11y: false}},
      extraConfigs: [{files: ['**/*.astro/*.ts'], rules: {'no-var': 'off', 'no-alert': 'error'}}],
    });

    expect(getRuleEntries('eslint-js/no-var').at(-1)).toStrictEqual({
      files: ASTRO_FILES,
      ruleName: 'eslint-js/no-var',
      entry: 'off',
    });
    expect(getRuleEntries('eslint-js/no-alert')).not.toContainEqual(
      expect.objectContaining({files: ASTRO_FILES}),
    );
  });
});

describe('files', () => {
  it('converts the extglobs of `files`', async () => {
    const {config} = await resolveOxlintConfig({configs: {js: true, vitest: true}});

    expect(config.overrides.map(({files}) => files)).toContainEqual(
      expect.arrayContaining(['**/*.test.{,[cm]}[jt]s{,x}']),
    );
  });

  it('leaves out the entries for the files oxlint does not lint', async () => {
    const {config, plugins} = await resolveOxlintConfig({configs: {js: true, yaml: true}});

    expect([...plugins.keys()]).not.toContain('yaml');
    expect(config.overrides.flatMap(({files}) => files)).not.toContainEqual(
      expect.stringContaining('yml'),
    );
  });

  it('turns the `ignores` of the entries into `excludeFiles`', async () => {
    const {config} = await resolveOxlintConfig({configs: {js: {ignores: ['src/legacy/**']}}});

    expect(config.overrides.find(({rules}) => rules?.['eslint-js/no-var'])?.excludeFiles).toContain(
      'src/legacy/**',
    );
  });

  it('turns the global ignores into `ignorePatterns`', async () => {
    const {config} = await resolveOxlintConfig({
      configs: {js: true},
      ignores: ['dist/', 'coverage'],
    });

    expect(config.ignorePatterns).toIncludeAllMembers([
      '**/__snapshots__',
      '**/.yarn/{plugins,releases,sdks}',
      '/dist/',
      '/coverage',
    ]);
  });

  it('ignores the files ESLint does not lint, as no Config is on for them', async () => {
    const withoutVue = await resolveOxlintConfig({configs: {js: true}});
    const withVue = await resolveOxlintConfig({configs: {js: true, vue: true}});

    expect(withoutVue.config.ignorePatterns).toIncludeAllMembers(['**/*.vue', '**/*.svelte']);
    expect(withVue.config.ignorePatterns).toContain('**/*.svelte');
    expect(withVue.config.ignorePatterns).not.toContain('**/*.vue');
  });
});

describe('settings and options', () => {
  it('hoists the settings to the root, and gives the rules the ones JSON cannot hold', async () => {
    const {config, settingsToInject} = await resolveOxlintConfig({configs: {import: true}});

    expect(settingsToInject?.['import-x/resolver-next']).toMatchObject([
      {interfaceVersion: 3, resolve: expect.any(Function) as unknown},
    ]);
    expect(config.settings).toBe(settingsToInject);
  });

  it('keeps the settings of the entries without rules', async () => {
    const {config} = await resolveOxlintConfig({
      configs: {js: true},
      extraConfigs: [{settings: {example: {flag: true}}}],
    });

    expect(config.settings).toMatchObject({example: {flag: true}});
  });

  it('sets `reportUnusedDisableDirectives`', async () => {
    const {config} = await resolveOxlintConfig({
      configs: {js: true},
      linterOptionsReportUnusedDisableDirectives: 'error',
    });

    expect(config.options).toStrictEqual({reportUnusedDisableDirectives: 'error'});
  });

  it('leaves `reportUnusedDisableDirectives` unset with `noWarnings`', async () => {
    const {config} = await resolveOxlintConfig({configs: {js: true}, noWarnings: true});

    expect(config.options).toBeUndefined();
  });

  it('ignores `reportUnusedDisableDirectives` set for some files only, without a warning', async () => {
    const processOutput = spyOnProcessOutput();

    const {config} = await resolveOxlintConfig({
      configs: {js: true},
      linterOptionsReportUnusedDisableDirectives: {files: ['src/**'], value: 'error'},
    });

    expect(config.options).toBeUndefined();
    expect(processOutput.getStderrOutput()).toBe('');
  });

  it('ignores `noInlineConfig` without a warning', async () => {
    const processOutput = spyOnProcessOutput();

    await resolveOxlintConfig({configs: {js: true}, linterOptionsNoInlineConfig: true});

    expect(processOutput.getStderrOutput()).toBe('');
  });
});
