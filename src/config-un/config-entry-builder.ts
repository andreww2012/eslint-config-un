import {
  DISABLE_AUTOFIX_WITH_SLASH,
  ERROR,
  GLOB_CIVET_COMPILED,
  GLOB_MD_X_CODE_BLOCKS,
  GLOB_TS_X,
  OFF,
  type RuleSeverity,
  WARNING,
} from '../constants';
import {eslintPluginVanillaRules} from '../eslint/eslint-shared';
import type {
  EslintFlatConfigEntry,
  EslintRuleEntry,
  GetRuleNamesInPlugin,
  GetRuleOptions,
  UnAllRuleNames,
  UnFlatConfigEntryBase,
  UnFlatConfigEntryFilesAndIgnores,
  UnRulesConfig,
} from '../eslint/eslint-types';
import {
  eslintToUnRuleSeverity,
  generateFlatConfigEntryName,
  getRuleNameAndPluginPrefixByFullName,
  prefixRuleName,
  resolvePluginPrefix,
} from '../eslint/eslint-utils';
import type {PluginPrefix} from '../loaders';
import type {
  Falsy,
  NonEmptyString,
  NonEmptyTuple,
  Nullable,
  OmitStrict,
  Prettify,
  SetRequired,
} from '../types';
import {
  arrayMap,
  arrayPartition,
  arrayUnique,
  findArrayInversions,
  invariant,
  keyedBy,
  mapGetOrInsert,
  objectEntriesUnsafe,
  styleConfigName,
  styleRuleName,
  styleText,
} from '../utils';
import {doesConfigRequestTypeInformation, savePackagesToLoadFromConfig} from './config-utils';
import {
  GLOBS_IGNORED_UNLESS_PARSED,
  PARSING_LANGUAGES,
  type ParsingLanguages,
  type ParsingLanguagesWithDialects,
  getLanguageFiles,
  getLanguagesIgnoredWhileParsed,
  getParsedFilesPlaceholder,
} from './parsing';
import {shouldDropOptionsSetByConfigs} from './rule-replacements';
import {
  type ConfigTestMessage,
  type ExtraPluginsType,
  type UnConfigContext,
  intersectParentConfigFilesWithProvidedFiles,
  processUnOrFlatConfig,
} from './shared';

export type FlatConfigEntryForBuilder = OmitStrict<
  EslintFlatConfigEntry,
  'name' | 'rules' | 'language' | 'settings'
>;

export type ConfigEntryBuilderOptions<
  ExtraPlugins extends ExtraPluginsType,
  DefaultPrefix extends PluginPrefix | null,
> = UnFlatConfigEntryBase<ExtraPlugins, DefaultPrefix extends null ? UnRulesConfig : DefaultPrefix>;

export const configIndexProperty = Symbol('ConfigIndex');

interface ConfigEntryChain<DefaultPrefix extends PluginPrefix | null> {
  config: SetRequired<EslintFlatConfigEntry, 'rules' | 'name'>;
  addRule: <RuleName extends GetRuleNamesInPlugin<DefaultPrefix>>(
    ruleName: RuleName,
    severity: RuleSeverity | null,
    ruleOptions?: NoInfer<GetRuleOptions<DefaultPrefix & PluginPrefix, RuleName, 'all'>>,
  ) => ConfigEntryChain<DefaultPrefix>;
  addAnyRule: <Prefix extends PluginPrefix, RuleName extends GetRuleNamesInPlugin<Prefix>>(
    prefix: Prefix,
    ruleName: RuleName,
    severity: RuleSeverity | null,
    ruleOptions?: NoInfer<GetRuleOptions<Prefix, RuleName, 'all'>>,
  ) => ConfigEntryChain<DefaultPrefix>;
  disableAnyRule: <Prefix extends PluginPrefix>(
    plugin: Prefix,
    ruleNameUnprefixed: GetRuleNamesInPlugin<Prefix>,
  ) => ConfigEntryChain<DefaultPrefix>;
  addOverrides: (options?: {onlyAny?: boolean}) => ConfigEntryChain<DefaultPrefix>;
  addBulkRules: (rules: Prettify<UnRulesConfig> | Falsy) => ConfigEntryChain<DefaultPrefix>;
  disableBulkRules: (
    rules: readonly (UnAllRuleNames | (string & {}))[] | Falsy,
  ) => ConfigEntryChain<DefaultPrefix>;
  markCategory: <const CategoryName extends string>(
    name: NonEmptyString<CategoryName>,
  ) => ConfigEntryChain<DefaultPrefix>;
  enableConfigTesterForPlugin: (
    pluginPrefixToTest: DefaultPrefix & {},
    options?: {
      includeDeprecated?: boolean | 'allow';
      allowUnsorted?: boolean;
      rulesToSkipInConfig?: readonly string[] | ((ruleName: string) => boolean);
    },
  ) => ConfigEntryChain<DefaultPrefix>;
}

const styleRuleNames = (ruleNames: readonly string[]) =>
  ruleNames.map((ruleName) => styleRuleName(ruleName)).join(', ');

const TYPE_AWARE_PARSING_DEFAULT = {
  files: [GLOB_TS_X],
  ignores: [GLOB_MD_X_CODE_BLOCKS, GLOB_CIVET_COMPILED],
} as const;

const doesRuleThrowWithoutTypeInfo = (
  context: UnConfigContext,
  rule: {plugin: PluginPrefix; ruleName: string},
) => context.ruleTraits.requiresTypeInfo[rule.plugin]?.rules[rule.ruleName] === true;

/**
 * Returns the full name of a rule, with the prefix the user gave the plugin, if any
 */
const resolveFullRuleName = (
  context: UnConfigContext,
  pluginPrefix: PluginPrefix,
  ruleNameUnprefixed: string,
) => prefixRuleName(resolvePluginPrefix(context, pluginPrefix), ruleNameUnprefixed);

interface FlatConfigMetadata {
  /**
   * Keys are full resolved rule names (i.e. with possible plugin prefix and rename)
   */
  rulesRequiringTypeInfo?: Map<string, {plugin: PluginPrefix; ruleName: string}>;

  /**
   * When `true`, this config opts out of the type-information split: its typed rules are left in
   * place (treated as `asIs`) regardless of the global `standalone`/`splitOnly` mode.
   * The `disabled` mode still turns off throwing rules here
   */
  skipTypeInfoSplit?: boolean;
}

export class ConfigEntryBuilder<
  ExtraPlugins extends ExtraPluginsType = never,
  // eslint-disable-next-line ts/no-explicit-any -- The default must accept every plugin prefix without narrowing rule names
  DefaultPrefix extends PluginPrefix | null = any,
> {
  private readonly pluginPrefix: DefaultPrefix;
  private readonly options: ConfigEntryBuilderOptions<ExtraPlugins, DefaultPrefix> & {
    [configIndexProperty]?: number;
  };
  private readonly context: UnConfigContext;

  constructor(
    rulesPrefix: DefaultPrefix,
    options: ConfigEntryBuilderOptions<ExtraPlugins, DefaultPrefix>,
    context: UnConfigContext,
  ) {
    this.pluginPrefix = rulesPrefix;
    this.options = options;
    this.context = context;
  }

  private readonly configs = new Map<
    string,
    readonly [config: EslintFlatConfigEntry, metadata: FlatConfigMetadata]
  >();

  addFlatConfig(config: SetRequired<EslintFlatConfigEntry, 'name'>) {
    invariant(!this.configs.has(config.name), `Config with name '${config.name}' already exists`);
    const metadata: FlatConfigMetadata = {};
    this.configs.set(config.name, [config, metadata]);
    return metadata;
  }

  private generateConfigName(configName: string) {
    return generateFlatConfigEntryName(
      `${configName}${configIndexProperty in this.options ? `#${this.options[configIndexProperty]}` : ''}`,
    );
  }

  /**
   * Adds a
   * ["global ignores" config](https://eslint.org/docs/latest/use/configure/configuration-files#globally-ignore-files-with-ignores),
   * which {@link addConfig} is not able to create
   */
  addGlobalIgnores(configName: string, ignores: string[]) {
    this.addFlatConfig({name: this.generateConfigName(configName), ignores});
  }

  setConfigMetadataForRule(
    configNameOrMetadata: string | FlatConfigMetadata,
    {
      plugin,
      ruleName,
      ruleEntryName,
      severity,
      hasEnabledDisableAutofixCounterpart,
    }: {
      plugin: PluginPrefix;
      ruleName: string;
      ruleEntryName: string;
      severity: RuleSeverity;
      hasEnabledDisableAutofixCounterpart?: boolean;
    },
  ) {
    const configMetadata =
      typeof configNameOrMetadata === 'string'
        ? this.configs.get(configNameOrMetadata)?.[1]
        : configNameOrMetadata;
    /* v8 ignore else The metadata of a config being modified is always present */
    if (configMetadata) {
      if (severity === OFF) {
        if (!hasEnabledDisableAutofixCounterpart) {
          configMetadata.rulesRequiringTypeInfo?.delete(ruleEntryName);
        }
      } else {
        const typeInfoRequirement =
          this.context.ruleTraits.requiresTypeInfo[plugin]?.rules[ruleName];
        if (typeInfoRequirement != null) {
          (configMetadata.rulesRequiringTypeInfo ||= new Map()).set(ruleEntryName, {
            plugin,
            ruleName,
          });
        }
      }
    }
  }

  /**
   * Note: `rules` will **always** be added to the resulting config, meaning that this method is not
   * able to create a
   * ["global ignores" config](https://eslint.org/docs/latest/use/configure/configuration-files#globally-ignore-files-with-ignores):
   * use {@link addGlobalIgnores} for that.
   *
   * `rules` and `name` keys cannot be overridden
   */
  addConfig(
    nameAndMaybeOptions:
      | string
      | readonly [
          name: string,
          options: {
            /**
             * Whether the `files` and `ignores` provided by the user (or inherited via
             * `inheritFilesAndIgnoresFrom`) are applied to this config, replacing (or, if
             * `{files,ignores}Default*MergedWith*` options are set, merging with) `filesDefault`
             * and `ignoresDefault`
             * @default true
             */
            applyUserFilesAndIgnores?: boolean;

            filesDefault?: readonly string[];
            filesDefaultMergedWithUserFiles?: boolean;

            /**
             * Will be merged with the internal `ignores`, and, if
             * `ignoresDefaultMergedWithUserIgnores` is set to `true`, with the user-provided ones
             */
            ignoresDefault?: readonly string[];
            ignoresDefaultMergedWithUserIgnores?: boolean;

            inheritFilesAndIgnoresFrom?: UnFlatConfigEntryFilesAndIgnores;

            /**
             * Some rules crash or behave unexpectedly when linting foreign file types.
             * This usually happens on file types the rule does not expect when `files` are not
             * restricted.
             * For example:
             * - [`no-irregular-whitespace`](https://eslint.org/docs/latest/rules/no-irregular-whitespace)
             *   crashes on `.css` files or on `.json`, `.jsonc` and `.json5` files parsed by
             *   [`@eslint/json`](https://npmx.dev/@eslint/json)
             * - [`regexp/no-legacy-features`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/no-legacy-features.html)
             *   crashes on `.md` files (only if `language` option is specified in the markdown
             *   config)
             * - [`css-in-js/color-hex-style`](https://ota-meshi.github.io/eslint-plugin-css/rules/color-hex-style.html)
             *   crashes on `.scss` files, because it reads `sourceCode.parserServices`, which is
             *   absent under the `css/css` language
             * - [`strict`](https://eslint.org/docs/latest/rules/strict) crashes on `.html` files
             * - `sonar/assertions-in-tests` or
             *   [`node/no-unsupported-features/node-builtins`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unsupported-features/node-builtins.md)
             *   crash on `.toml` files
             * - `.yaml` files are excluded because when no config specifies the language or a
             *   parser for YAML files, embedded code blocks might get linted by other rules and
             *   produce weird errors.
             *   For example, [`no-labels`](https://eslint.org/docs/latest/rules/no-labels) gets
             *   triggered on YAML maps (`a: b`)
             * - On top of all of that, ESLint 10 refuses to lint a file at all if any enabled rule
             *   declares a [`meta.languages`](https://github.com/eslint/eslint/issues/20999) not
             *   matching the language the file is parsed with, which, for example, every
             *   `eslint-plugin-unicorn` rule does.
             *
             * That's why globs corresponding to such files are implicitly/internally added to the
             * final `ignores` array.
             *
             * Use this option if you don't want to implicitly ignore certain file types (set the
             * language whose files you wish not to be ignored to `false`).
             * You can also set the whole option to `false` to not add anything to `ignores`
             * @default true
             */
            ignoresInternal?: boolean | Partial<Record<ParsingLanguages, boolean>>;

            /**
             * Keeps the patterns of `ignoresInternal` even when the function form of the user's
             * `ignores` replaces them.
             * For rules that crash or misreport on these file types
             */
            ignoresInternalAlwaysApplied?: boolean;

            /**
             * Languages that make the rules of this config crash.
             * The files they parse are ignored even if the other options, or a function the user
             * passes as `ignores`, say otherwise
             */
            languagesCrashingRules?: readonly ParsingLanguages[];

            /**
             * The language this config's rules expect the target files to be written for.
             *
             * Setting this option contributes to the final list of files that will be parsed
             * by the same parser
             */
            parseWith?: ParsingLanguagesWithDialects;

            /**
             * Added to the `languageOptions` of the entry `parseWith` emits, so they apply to
             * every file parsed as this language, not just the ones this config lints.
             * Only read alongside `parseWith`
             */
            parseWithLanguageOptions?: Record<string, unknown>;

            /**
             * Specifies which `parsing` root option entries this config takes the `ignores` of.
             *
             * Primarily meant for configs running on files of a language their rules
             * were not written for (for example, `unicorn/{json,markdown}`)
             */
            parsingIgnoresInheritedFrom?: readonly ParsingLanguages[];

            /**
             * Specifies plugin shared settings on the specified property.
             *
             * To assign settings directly to the `settings` object, use an empty string as a
             * property name
             */
            settings?: Record<string, Nullable<Record<string, unknown>>>;

            skipTypeInfoSplit?: boolean;
          },
        ],
    config?: FlatConfigEntryForBuilder,
  ) {
    const [configName, internalOptions] =
      typeof nameAndMaybeOptions === 'string' ? [nameAndMaybeOptions, {}] : nameAndMaybeOptions;

    const {parseWith, parsingIgnoresInheritedFrom} = internalOptions;
    const configOptions = this.options;
    const parseWithInfo =
      parseWith == null
        ? null
        : typeof parseWith === 'string'
          ? {language: parseWith}
          : {language: parseWith[0], dialect: parseWith[1]};

    const [files, ignores, isConfigDisabled] = (() => {
      const shouldApplyUserFilesAndIgnores = internalOptions.applyUserFilesAndIgnores !== false;
      const areConfigFilesAndIgnoresNotSpecified =
        configOptions.files == null && configOptions.ignores == null;

      const filesOption = shouldApplyUserFilesAndIgnores
        ? configOptions.files ||
          (areConfigFilesAndIgnoresNotSpecified
            ? internalOptions.inheritFilesAndIgnoresFrom?.files
            : undefined)
        : undefined;

      const filesWhenArray = typeof filesOption === 'function' ? undefined : filesOption;
      const filesWhenArrayResolved = filesWhenArray?.length
        ? internalOptions.filesDefaultMergedWithUserFiles
          ? [...(internalOptions.filesDefault || []), ...filesWhenArray]
          : filesWhenArray
        : [...(internalOptions.filesDefault || [])];

      const {ignoresInternal: ignoresInternalOption} = internalOptions;

      const languagesLintedToo = [
        ...(parsingIgnoresInheritedFrom || []),
        ...(typeof ignoresInternalOption === 'object'
          ? objectEntriesUnsafe(ignoresInternalOption).flatMap(([language, isIgnored]) =>
              isIgnored === false ? language : [],
            )
          : []),
      ];

      const filesNotIgnoredInternally = new Set([
        ...(parseWithInfo == null
          ? []
          : getLanguageFiles(
              parseWithInfo.language,
              parseWithInfo.dialect || PARSING_LANGUAGES[parseWithInfo.language].dialectDefault,
            )),
        ...languagesLintedToo.flatMap((language) => getLanguageFiles(language)),
      ]);

      const ignoresInternal =
        ignoresInternalOption === false
          ? []
          : GLOBS_IGNORED_UNLESS_PARSED.filter(
              (glob) => ignoresInternalOption === true || !filesNotIgnoredInternally.has(glob),
            );

      const ignoresOption = shouldApplyUserFilesAndIgnores
        ? configOptions.ignores ||
          (areConfigFilesAndIgnoresNotSpecified
            ? internalOptions.inheritFilesAndIgnoresFrom?.ignores
            : undefined)
        : undefined;

      const ignoresDefault = internalOptions.ignoresDefault || [];

      const ignoresWhenFn =
        typeof ignoresOption === 'function'
          ? ignoresOption({ignoresDefault: [...ignoresDefault], ignoresImplicit: ignoresInternal})
          : undefined;

      const ignoresFromUser = typeof ignoresOption === 'function' ? undefined : ignoresOption;

      const languagesIgnoredWhileParsed =
        ignoresInternalOption === false
          ? []
          : getLanguagesIgnoredWhileParsed(
              new Set([...(parseWithInfo ? [parseWithInfo.language] : []), ...languagesLintedToo]),
            );

      const ignoresBeforeUserFn = [
        ...ignoresInternal,
        ...(!ignoresFromUser || internalOptions.ignoresDefaultMergedWithUserIgnores
          ? ignoresDefault
          : []),
        ...(ignoresFromUser || []),
      ];

      // A function the user passes as `ignores` may drop the internal ignores. It's never given the
      // placeholders, as users must not see them, so they're dropped if it returned none of the
      // internal ignores it was given
      const areInternalIgnoresKept =
        !ignoresWhenFn ||
        internalOptions.ignoresInternalAlwaysApplied ||
        ignoresWhenFn.some((glob) => ignoresInternal.includes(glob));

      const filesWhenFn =
        typeof filesOption === 'function'
          ? filesOption({filesDefault: [...filesWhenArrayResolved]})
          : undefined;

      const ignoresFinal = [
        ...[
          ...(internalOptions.languagesCrashingRules || []),
          ...(areInternalIgnoresKept ? languagesIgnoredWhileParsed : []),
        ].map((language) => getParsedFilesPlaceholder(language)),
        ...(ignoresWhenFn
          ? internalOptions.ignoresInternalAlwaysApplied
            ? arrayUnique([...ignoresInternal, ...ignoresWhenFn])
            : ignoresWhenFn
          : ignoresBeforeUserFn),
      ];

      return [
        filesWhenFn || filesWhenArrayResolved,
        ignoresFinal,
        filesWhenFn?.length === 0,
      ] as const;
    })();

    // We require the presence of `rules`:
    // - to avoid likely adding it anyway later on
    // - to avoid (most likely accidental) "global ignores" configs
    //   (https://eslint.org/docs/latest/use/configure/configuration-files#globally-ignore-files-with-ignores)
    const configFinal: SetRequired<EslintFlatConfigEntry, 'rules' | 'name'> = {
      ...(files.length > 0 && {files}),
      ...(ignores.length > 0 && {ignores}),
      ...config,
      name: this.generateConfigName(configName),
      rules: {},
      ...(() => {
        const {settings: settingsRaw} = internalOptions;
        if (!settingsRaw) {
          return null;
        }

        const settings = {...settingsRaw};
        const directlyMappedSettings = settings[''];
        delete settings[''];
        if (directlyMappedSettings) {
          Object.assign(
            settings,
            Object.fromEntries(
              Reflect.ownKeys(directlyMappedSettings).map(
                (settingKey): readonly [PropertyKey, unknown] => [
                  settingKey,
                  Reflect.get(directlyMappedSettings, settingKey),
                ],
              ),
            ),
          );
        }

        Reflect.ownKeys(settings).forEach((settingKey) => {
          const value: unknown = Reflect.get(settings, settingKey);
          if (value == null || (typeof value === 'object' && Reflect.ownKeys(value).length === 0)) {
            Reflect.deleteProperty(settings, settingKey);
          }
        });

        if (Reflect.ownKeys(settings).length === 0) {
          return null;
        }

        return {
          settings,
        };
      })(),
    };

    const configMetadata: FlatConfigMetadata = isConfigDisabled
      ? {}
      : this.addFlatConfig(configFinal);

    if (!isConfigDisabled) {
      if (internalOptions.skipTypeInfoSplit || this.context.internalOptions.skipTypeInfoSplit) {
        configMetadata.skipTypeInfoSplit = true;
      }

      processUnOrFlatConfig(this.context, configFinal);

      if (parseWithInfo != null) {
        const {language, dialect} = parseWithInfo;
        this.context.requestParsing(language, {
          config: configFinal,
          dialect,
          kind: 'writtenFor',
          languageOptions: internalOptions.parseWithLanguageOptions,
        });
      }

      internalOptions.parsingIgnoresInheritedFrom?.forEach((language) => {
        this.context.requestParsing(language, {config: configFinal, kind: 'runsOn'});
      });

      savePackagesToLoadFromConfig(this.context, configFinal);
    }

    /* v8 ignore start Only needed in the test mode */
    let currentCategory = '';
    const addedRules: Partial<Record<PluginPrefix, Record<string, string /* Category */>>> | null =
      this.context.isTestMode ? {} : null;
    const duplicateRules: Partial<Record<PluginPrefix, Set<string>>> | null = this.context
      .isTestMode
      ? {}
      : null;
    /* v8 ignore stop */

    const addAnyRule: ConfigEntryChain<DefaultPrefix>['addAnyRule'] = (
      plugin,
      ruleNameUnprefixed,
      severity,
      ruleOptions,
    ) => {
      if (severity == null || isConfigDisabled) {
        // eslint-disable-next-line ts/no-use-before-define -- The callback runs after the chain object is initialized
        return result;
      }

      const severityRaw =
        configOptions.forceSeverity || this.context.rootOptions.forceSeverity || severity;
      const severityResolved = this.context.rootOptions.noWarnings
        ? severityRaw === WARNING
          ? ERROR
          : severityRaw === 'warn'
            ? 'error'
            : severityRaw
        : severityRaw;
      const ruleNameResolved = resolveFullRuleName(this.context, plugin, ruleNameUnprefixed);

      configFinal.rules[ruleNameResolved] =
        ruleOptions?.length &&
        !shouldDropOptionsSetByConfigs(this.context, plugin, ruleNameUnprefixed)
          ? [severityResolved, ...ruleOptions]
          : severityResolved;

      /* v8 ignore start Only needed in the test mode */
      if (addedRules && duplicateRules) {
        if (addedRules[plugin] && ruleNameUnprefixed in addedRules[plugin]) {
          (duplicateRules[plugin] ||= new Set()).add(ruleNameUnprefixed);
        }

        addedRules[plugin] = {
          ...addedRules[plugin],
          [ruleNameUnprefixed]: currentCategory,
        };
      }
      /* v8 ignore stop */

      if (severityResolved === OFF) {
        // If the rule is disabled, disable its autofix counterpart rule as well
        if (
          // TODO is it even possible to encounter disable-autofix rule here?
          !ruleNameResolved.startsWith(DISABLE_AUTOFIX_WITH_SLASH) &&
          this.context.fixableRulesPerPlugin[plugin]?.[ruleNameUnprefixed]
        ) {
          configFinal.rules[`${DISABLE_AUTOFIX_WITH_SLASH}${ruleNameResolved}`] = OFF;
        }
      } else {
        this.context.registerUsedPlugin(plugin);
      }

      this.setConfigMetadataForRule(configMetadata, {
        plugin,
        ruleName: ruleNameUnprefixed,
        ruleEntryName: ruleNameResolved,
        severity: eslintToUnRuleSeverity(severityResolved),
      });

      // eslint-disable-next-line ts/no-use-before-define -- The callback runs after the chain object is initialized
      return result;
    };

    const result: ConfigEntryChain<DefaultPrefix> = {
      config: configFinal,

      addRule: (ruleName, severity, ruleOptions) => {
        invariant(this.pluginPrefix != null, 'Cannot use `addRule` when `pluginPrefix` is `null`');
        // Inferred type arguments make TS compare the options of every rule, taking seconds, so
        // we're setting them manually
        return addAnyRule<DefaultPrefix & PluginPrefix, typeof ruleName>(
          this.pluginPrefix,
          ruleName,
          severity,
          ruleOptions,
        );
      },

      addAnyRule,

      disableAnyRule: (plugin, ruleNameUnprefixed) => {
        if (isConfigDisabled) {
          return result;
        }

        const ruleNameResolved = resolveFullRuleName(this.context, plugin, ruleNameUnprefixed);

        configFinal.rules[ruleNameResolved] = OFF;
        if (this.context.fixableRulesPerPlugin[plugin]?.[ruleNameUnprefixed]) {
          configFinal.rules[`${DISABLE_AUTOFIX_WITH_SLASH}${ruleNameResolved}`] = OFF;
        }

        return result;
      },

      addOverrides: (options) => {
        if (isConfigDisabled) {
          return result;
        }

        processUnOrFlatConfig(this.context, configFinal, {
          overrides: options?.onlyAny ? {} : this.options.overrides,
          configBuilderToModify: this,
        });
        processUnOrFlatConfig(this.context, configFinal, {
          overrides: this.options.overridesAny,
          configBuilderToModify: this,
        });
        return result;
      },

      addBulkRules: (rules) => {
        if (isConfigDisabled) {
          return result;
        }

        processUnOrFlatConfig(this.context, configFinal, {
          overrides: rules || {},
          configBuilderToModify: this,
        });
        return result;
      },

      disableBulkRules: (rules) => {
        if (!isConfigDisabled && rules && rules.length > 0) {
          const newRuleEntries = Object.fromEntries(
            rules.flatMap((ruleName) => {
              const {pluginPrefixCanonical, ruleNameUnprefixed} =
                getRuleNameAndPluginPrefixByFullName(this.context, ruleName);
              const entries: (readonly [string, typeof OFF])[] = [[ruleName, OFF]];
              if (this.context.fixableRulesPerPlugin[pluginPrefixCanonical]?.[ruleNameUnprefixed]) {
                entries.push([`${DISABLE_AUTOFIX_WITH_SLASH}${ruleName}`, OFF]);
              }

              return entries;
            }),
          );

          processUnOrFlatConfig(this.context, configFinal, {
            overrides: newRuleEntries,
            configBuilderToModify: this,
          });
        }

        return result;
      },

      markCategory: (name) => {
        currentCategory = name;
        return result;
      },

      enableConfigTesterForPlugin: (pluginPrefixToTest, options = {}) => {
        const {includeDeprecated = false, allowUnsorted, rulesToSkipInConfig} = options;
        /* v8 ignore start Only needed in the test mode */
        if (!isConfigDisabled && this.context.isTestMode) {
          this.context.tests.push(({plugins}) => {
            const commonErrorMessagePrefix = `[config:${styleConfigName(configName)}] [plugin:${styleText('blue', pluginPrefixToTest)}]`;

            const plugin =
              plugins[pluginPrefixToTest] ||
              (pluginPrefixToTest.length === 0 && eslintPluginVanillaRules);
            if (!plugin) {
              return `${commonErrorMessagePrefix} Plugin not loaded`;
            }

            const addedRulesForPlugin = Object.entries(
              // eslint-disable-next-line ts/no-non-null-assertion, ts/no-unnecessary-condition -- The test mode initializes these records before the callback runs
              addedRules![pluginPrefixToTest]! || {},
            );

            const [activePluginRules, deprecatedPluginRules] = arrayMap(
              arrayPartition(Object.entries(plugin.rules || {}), ([, {meta}]) => !meta?.deprecated),
              (rules) => new Set(rules.map(([ruleName]) => ruleName)),
            );

            const errorMessages: ConfigTestMessage[] = [];

            if (includeDeprecated === false) {
              const includedDeprecatedRules = addedRulesForPlugin.filter(([addedRuleName]) =>
                deprecatedPluginRules.has(addedRuleName),
              );
              if (includedDeprecatedRules.length > 0) {
                errorMessages.push(
                  `⛔ Deprecated rules must not be added: ${styleRuleNames(includedDeprecatedRules.map(([ruleName]) => ruleName))}`,
                );
              }
            }

            if (includeDeprecated === 'allow' && deprecatedPluginRules.size === 0) {
              errorMessages.push({
                message: 'Deprecated rules were allowed, but there are none in the plugin',
                severity: 'warn',
              });
            }

            const addedRulesForPluginNamesSet = new Set(
              addedRulesForPlugin.map(([ruleName]) => ruleName),
            );

            const notIncludedRules = (
              includeDeprecated === true
                ? [...activePluginRules, ...deprecatedPluginRules]
                : [...activePluginRules]
            ).filter(
              (ruleName) =>
                !addedRulesForPluginNamesSet.has(ruleName) &&
                !(
                  rulesToSkipInConfig &&
                  (typeof rulesToSkipInConfig === 'function'
                    ? rulesToSkipInConfig(ruleName)
                    : rulesToSkipInConfig.includes(ruleName))
                ),
            );
            if (notIncludedRules.length > 0) {
              errorMessages.push(
                `➕ Rules to add to the config: ${styleRuleNames(notIncludedRules)}`,
              );
            }

            const duplicateRulesForPlugin =
              // eslint-disable-next-line ts/no-non-null-assertion -- The test mode initializes this record before the callback runs
              duplicateRules![pluginPrefixToTest] || new Set();
            if (duplicateRulesForPlugin.size > 0) {
              errorMessages.push(
                `⚠️ Duplicate rules: ${styleRuleNames([...duplicateRulesForPlugin])}`,
              );
            }

            const extraneousRules = addedRulesForPlugin
              .filter(([addedRuleName]) => plugin.rules && !(addedRuleName in plugin.rules))
              .map(([ruleName]) => ruleName);
            if (extraneousRules.length > 0) {
              errorMessages.push(
                `🔴 Rules not found in the plugin: ${styleRuleNames(extraneousRules)}`,
              );
            }

            if (!allowUnsorted) {
              Object.entries(
                Object.groupBy(addedRulesForPlugin, ([, categoryName]) => categoryName),
              ).forEach(([groupName, rulesGroup = []]) => {
                const rulesToSwapPositionsOf = findArrayInversions(
                  rulesGroup.map(([ruleName]) => ruleName),
                  (a, b) => a.localeCompare(b),
                  true,
                );
                if (rulesToSwapPositionsOf.size === 0) {
                  return;
                }

                const rulesToSwapNormalized = Array.from(
                  keyedBy(rulesToSwapPositionsOf, ([, rights]) => rights.at(-1) || ''),
                  ([right, [left]]) => [left, right] satisfies NonEmptyTuple<string>,
                );
                errorMessages.push(
                  `↔️ Rules out of order${groupName ? ` in group ${styleText('cyan', groupName)}` : ''}:\n${rulesToSwapNormalized
                    .map(([left, right]) => `${styleRuleName(left)} <-> ${styleRuleName(right)}`)
                    .join('\n')}`,
                );
              });
            }

            return errorMessages.map(
              (errorMessage) =>
                `${commonErrorMessagePrefix} ${typeof errorMessage === 'string' ? errorMessage : errorMessage.message}`,
            );
          });
        }

        /* v8 ignore stop */
        return result;
      },
    };

    return result;
  }

  getConfig(name: string) {
    return this.configs.get(name);
  }

  getAllConfigs() {
    return Array.from(this.configs.values(), ([config]) => config);
  }

  resolveAllConfigs() {
    const {
      mode: typeInfoMode,
      ignores: typeInfoIgnores,
      parserOptions: globalParserOptions,
      typeAwareParsing,
    } = this.context.typeInfoRulesResolved;

    return [...this.configs.values()].flatMap(
      ([config, {rulesRequiringTypeInfo, skipTypeInfoSplit}]) => {
        if (
          typeInfoIgnores?.length &&
          ((skipTypeInfoSplit && rulesRequiringTypeInfo?.size) ||
            doesConfigRequestTypeInformation(config))
        ) {
          config.ignores = [...(config.ignores || []), ...typeInfoIgnores];
        }

        if (!rulesRequiringTypeInfo?.size) {
          return config;
        }

        const typeInfoModeResolved =
          typeInfoMode === 'disabled' ? 'disabled' : skipTypeInfoSplit ? 'asIs' : typeInfoMode;

        if (typeInfoModeResolved === 'asIs') {
          return config;
        }

        if (typeInfoModeResolved === 'disabled') {
          rulesRequiringTypeInfo.forEach((rule, ruleEntryName) => {
            if (doesRuleThrowWithoutTypeInfo(this.context, rule) && config.rules) {
              config.rules[ruleEntryName] = OFF;
            }
          });

          return config;
        }

        const shouldConfigureParser = typeInfoModeResolved === 'standalone';

        // Rules working without type information are only copied, and only in `standalone` mode,
        // where the split config is what sets up the parser for them
        const rulesToSplit = [...rulesRequiringTypeInfo].filter(
          ([, rule]) => shouldConfigureParser || doesRuleThrowWithoutTypeInfo(this.context, rule),
        );
        if (rulesToSplit.length === 0) {
          return config;
        }

        // The parser `standalone` mode sets up would replace the one framework files need
        const typeAwareParsingResolved =
          (typeInfoModeResolved === 'splitOnly' && typeAwareParsing) || TYPE_AWARE_PARSING_DEFAULT;
        const possibleFiles = new Set(typeAwareParsingResolved.files);
        let extraFileExtensions: Set<string> | undefined;
        const rulesEntries = rulesToSplit.map(([ruleEntryName, rule]) => {
          // The entry must be read before it's deleted from the original config
          const ruleEntry = config.rules?.[ruleEntryName];
          if (doesRuleThrowWithoutTypeInfo(this.context, rule)) {
            Reflect.deleteProperty(config.rules || {}, ruleEntryName);
          }

          const pluginInfo = this.context.ruleTraits.requiresTypeInfo[rule.plugin];
          pluginInfo?.extraPatterns?.forEach((pattern) => {
            possibleFiles.add(pattern);
          });
          pluginInfo?.extraFileExtensions?.forEach((extraExtension) => {
            (extraFileExtensions ||= new Set()).add(extraExtension);
          });

          return [ruleEntryName, ruleEntry] as const;
        });

        const originalParserOptions = config.languageOptions?.['parserOptions'];

        const splitExtraFileExtensions = [
          ...(globalParserOptions?.extraFileExtensions || []),
          ...(extraFileExtensions || []),
        ];
        const doesGlobalSetUpProjectService =
          globalParserOptions?.projectService != null || globalParserOptions?.project != null;

        const configForTypeInformation: SetRequired<EslintFlatConfigEntry, 'name'> = {
          ...config,
          name: `${config.name}/@type-information`,
          files: config.files?.length
            ? intersectParentConfigFilesWithProvidedFiles(config.files, [...possibleFiles])
            : [...possibleFiles],
          ignores: [
            ...(config.ignores || []),
            ...typeAwareParsingResolved.ignores,
            ...(typeInfoIgnores || []),
          ],
          languageOptions: {
            ...config.languageOptions,
            parserOptions: {
              ...(typeof originalParserOptions === 'object' &&
                originalParserOptions != null &&
                originalParserOptions),
              ...(shouldConfigureParser && {
                ...globalParserOptions,
                ...(splitExtraFileExtensions.length > 0 && {
                  extraFileExtensions: arrayUnique(splitExtraFileExtensions),
                }),
                ...(!doesGlobalSetUpProjectService && {projectService: true}),
              }),
            },
          },
          rules: Object.fromEntries<EslintRuleEntry | undefined>(rulesEntries),
        };

        this.addFlatConfig(configForTypeInformation);

        // The parent's `ignores` may still grow afterwards (for example, when `parsing.*.ignores`
        // is set), and the copied config should follow along - so we copy the parent's request too
        this.context.parsingRequests.forEach((requests, language) => {
          const parentRequest = requests.find(({config: registered}) => registered === config);
          if (parentRequest) {
            this.context.requestParsing(language, {
              ...parentRequest,
              config: configForTypeInformation,
              kind: 'splitOff',
            });
          }
        });

        if (shouldConfigureParser) {
          mapGetOrInsert(this.context.usedPackages, 'typescriptEslintParser', []).push({
            config: configForTypeInformation,
            path: 'languageOptions',
            info: {package: 'typescriptEslintParser', property: 'parser'},
          });

          this.context.recordPackageRequester('package', 'typescriptEslintParser');
        }

        return [config, configForTypeInformation];
      },
    );
  }
}
