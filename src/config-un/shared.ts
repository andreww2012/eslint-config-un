import type {ParserOptions as TsEslintParserOptions} from '@typescript-eslint/parser';
import type {ConsolaInstance} from 'consola';
import type {ReadGitignoreOptions} from 'gitignore-reader-x';
import type {Debugger} from 'obug';
import type {detect as detectPackageManager} from 'package-manager-detector/detect';
import type {UnConfigs} from '../configs';
import type {ConfigKey, UnConfigsSupportingArraysGenerated} from '../configs/index.gen';
import {DISABLE_AUTOFIX_WITH_SLASH, OFF, type PACKAGES_TO_GET_INFO_FOR} from '../constants';
import type {
  EslintFlatConfigEntry,
  EslintPlugin,
  EslintRuleEntry,
  EslintSeverity,
  GetRuleOptions,
  PluginTypedByEslintCoreOrTsEslint,
  UnAllRuleNames,
  UnExtraPluginsRules,
  UnExtraPluginsRulesConfig,
  UnFilesAndIgnoresPatterns,
  UnFixableRuleNames,
  UnFlatConfigEntryOverridesEntry,
  UnFlatConfigEntryOverridesType,
  UnRulesConfig,
} from '../eslint/eslint-types';
import {
  eslintToUnRuleSeverity,
  getRuleNameAndPluginPrefixByFullName,
  getRuleSeverityFromEslintRuleEntry,
} from '../eslint/eslint-utils';
import type {TypescriptNativeBackendName} from '../eslint/typescript-native-backend';
import type {
  LoadablePackagePrefix,
  LoadablePluginPrefix,
  PackageToLoadInfo,
  ParserPrefix,
  PluginPrefix,
  pluginsLoaders,
} from '../loaders';
import type {CodeBlocksDisabledRules} from '../plugins.gen';
import type {
  MaybePromise,
  Nullable,
  OmitStrict,
  OverrideProperties,
  Prettify,
  SetRequired,
} from '../types';
import {
  type MaybeFn,
  type MaybeReadonlyArray,
  allUnionMembers,
  arrayify,
  callAll,
  cartesianProduct,
  castToWritableUnsafe,
  maybeCall,
} from '../utils';
import type {fetchPackageInfo} from '../utils/package-detection';
import type {createConfigBuilder} from './config';
import type {ConfigEntryBuilder} from './config-entry-builder';
import type {getPluginSettings, recordPackageRequester, registerUsedPlugin} from './config-utils';
import type {ResolvedGitignore} from './gitignore';
import type {ImportPluginReplaceableRules} from './import-integrity';
import type {NuxtAutoImportsResult} from './nuxt';
import type {ParsingLanguages, ParsingOptions, ParsingRequest} from './parsing';
import type {PluginSettingsMap} from './plugin-settings';
import type {RuleReplacementResolved} from './rule-replacements';
import type {RuleTraitTables} from './rule-trait-tables';

export type ExtraPluginsType = Record<
  string,
  MaybeFn<MaybePromise<PluginTypedByEslintCoreOrTsEslint>>
>;

export type Environment = 'ci' | 'editor' | 'default';
export const ENVIRONMENTS = allUnionMembers<Environment, {readonly: true}>()([
  'ci',
  'editor',
  'default',
]);

/**
 * Why a package might need to be loaded: a Config requested it, a root option did, or another
 * package tried to load it as a dependency of its own
 */
export type PackageRequester =
  // The requesters are strings, so that they can be deduplicated and stored in the cache as is
  | `config:${ConfigKey}`
  | `option:${Extract<keyof EslintConfigUnOptions, string>}`
  | `package:${string}`;

type ReplaceRuleEntries<RulesRecord, Entries> = RulesRecord extends object
  ? {
      [RuleName in keyof RulesRecord]: RuleName extends keyof Entries
        ? Entries[RuleName]
        : RulesRecord[RuleName];
    }
  : RulesRecord;

type StripWarnSeverity<Severity> = Exclude<Severity, 1 | 'warn'>;

type StripWarnRuleEntry<Entry> = Entry extends readonly [infer Severity, ...infer Rest]
  ? readonly [StripWarnSeverity<Severity>, ...Rest]
  : StripWarnSeverity<Entry>;

type StripWarnOverrideEntryValue<Value> = Value extends {severity: EslintSeverity}
  ? Prettify<OmitStrict<Value, 'severity'> & {severity: StripWarnSeverity<Value['severity']>}>
  : StripWarnRuleEntry<Value>;

type StripWarnOverrideEntry<Entry> = Entry extends (
  ...arguments_: infer FunctionParameters
) => infer Return
  ? (...arguments_: StripWarnRuleEntry<FunctionParameters>) => StripWarnOverrideEntryValue<Return>
  : StripWarnOverrideEntryValue<Entry>;

type StripWarnRulesRecord<RulesRecord> = RulesRecord extends object
  ? {[RuleName in keyof RulesRecord]: StripWarnOverrideEntry<RulesRecord[RuleName]>}
  : RulesRecord;

type SubConfigDepth = readonly [never, 0, 1, 2, 3, 4];

type StripWarnFromConfig<Config, Depth extends number = 4> = Config extends (
  ...arguments_: never[]
) => unknown
  ? Config
  : Config extends object
    ? {
        [Key in keyof Config]: Key extends 'forceSeverity' | 'reportUnusedDisableDirectives'
          ? StripWarnSeverity<Config[Key]>
          : Key extends 'overrides' | 'overridesAny' | 'rules'
            ? StripWarnRulesRecord<Config[Key]>
            : Key extends `config${string}`
              ? Depth extends 0
                ? Config[Key]
                : StripWarnFromConfig<Config[Key], SubConfigDepth[Depth]>
              : Config[Key];
      }
    : Config;

/**
 * A bag of options whose values influence the *types* of other options: `noWarnings` and the
 * entry types of the rules `plugins.<pluginName>.replacements` replaced
 */
interface TypeAffectingOptionsType {
  noWarnings?: boolean;
  replacedRuleEntries?: Record<string, unknown>;
}

type NoWarningsEnabled<TypeAffectingOptions extends TypeAffectingOptionsType> =
  TypeAffectingOptions extends {
    noWarnings: true;
  }
    ? true
    : false;

type MaybeStripWarningSeverity<Config, TypeAffectingOptions extends TypeAffectingOptionsType> =
  NoWarningsEnabled<TypeAffectingOptions> extends true ? StripWarnFromConfig<Config> : Config;

type ReplacedRuleEntriesOf<TypeAffectingOptions extends TypeAffectingOptionsType> =
  TypeAffectingOptions extends {replacedRuleEntries: infer Entries} ? Entries : never;

// Visits the same surfaces as `StripWarnFromConfig`, for the same reasons
type ReplaceRuleEntriesInConfig<Config, Entries, Depth extends number = 4> = Config extends (
  ...arguments_: never[]
) => unknown
  ? Config
  : Config extends object
    ? {
        [Key in keyof Config]: Key extends 'overrides' | 'overridesAny' | 'rules'
          ? ReplaceRuleEntries<Config[Key], Entries>
          : Key extends `config${string}`
            ? Depth extends 0
              ? Config[Key]
              : ReplaceRuleEntriesInConfig<Config[Key], Entries, SubConfigDepth[Depth]>
            : Config[Key];
      }
    : Config;

// `StripWarnFromConfig` removes the `warning` (`1`/`'warn'`) severity from every severity-typed
// surface of a config option object: `forceSeverity`, `reportUnusedDisableDirectives`,
// `overrides`/`overridesAny` entries and the `rules` of raw flat configs (`extraConfigs`).
// Severity surfaces only live at the top level of a config and inside nested sub-configs (which all
// follow the `config*` key naming convention), so recursion is restricted to those keys:
// descending into every property (huge rule-option/settings objects) would be prohibitively
// expensive for the type checker
type EslintSeverityNoWarn = Exclude<EslintSeverity, 1 | 'warn'>;

type EslintSeverityWithTypeAffectingOptions<TypeAffectingOptions extends TypeAffectingOptionsType> =
  NoWarningsEnabled<TypeAffectingOptions> extends true ? EslintSeverityNoWarn : EslintSeverity;

type ApplyTypeAffectingOptions<
  Config,
  TypeAffectingOptions extends TypeAffectingOptionsType,
> = MaybeStripWarningSeverity<
  [ReplacedRuleEntriesOf<TypeAffectingOptions>] extends [never]
    ? Config
    : [keyof ReplacedRuleEntriesOf<TypeAffectingOptions>] extends [never]
      ? Config
      : ReplaceRuleEntriesInConfig<Config, ReplacedRuleEntriesOf<TypeAffectingOptions>>,
  TypeAffectingOptions
>;

// Lets every Sub-config at any depth be set to a string, the shorthand for its file patterns.
// Kept a plain homomorphic mapped type and applied before the type-affecting options: a
// conditional type on Config options that are still generic makes checking them much slower
type WithSubConfigFilesShorthand<Config, Depth extends number = 4> = {
  [Key in keyof Config]: Key extends `config${string}`
    ? Depth extends 0
      ? Config[Key]
      : string | WithSubConfigFilesShorthand<Config[Key], SubConfigDepth[Depth]>
    : Config[Key];
};

type UnFlagConfigEntry<ExtraPlugins extends ExtraPluginsType = never> = Prettify<
  OmitStrict<EslintFlatConfigEntry, 'rules'> & {
    /**
     * Same as the flat config `rules` property, but the rule names and their options are typed
     */
    rules?: UnFlatConfigEntryOverridesType<UnRulesConfig> & UnExtraPluginsRulesConfig<ExtraPlugins>;
  }
>;

type ValueOrEslintConfigWithValue<Value> =
  | Value
  | MaybeReadonlyArray<
      Prettify<
        UnFilesAndIgnoresPatterns & {
          /**
           * The value to apply to the matched files
           */
          value?: Value;
        }
      >
    >;

type TypeInfoMode = 'standalone' | 'splitOnly' | 'asIs' | 'disabled';

export interface EslintConfigUnOptions<
  ExtraPlugins extends ExtraPluginsType = never,
  TypeAffectingOptions extends TypeAffectingOptionsType = TypeAffectingOptionsType,
> {
  // #region 🟠 FREQUENTLY USED OPTIONS

  /**
   * Enables, disables and configures the individual Configs.
   * A Config or Sub-config set to a string is a shorthand for its `files` with only this pattern.
   * The Configs supporting the array notation may be configured several times
   * @example
   * {configs: {node: 'backend/**'}} // Same as `{configs: {node: {files: ['backend/**']}}}`
   */
  configs?: {
    [Key in keyof UnConfigs<ExtraPlugins>]?:
      | boolean
      | string
      | ApplyTypeAffectingOptions<
          WithSubConfigFilesShorthand<UnConfigs<ExtraPlugins>[Key]>,
          TypeAffectingOptions
        >
      | (Key extends UnConfigsSupportingArraysGenerated
          ? [
              ApplyTypeAffectingOptions<
                WithSubConfigFilesShorthand<UnConfigs<ExtraPlugins>[Key]>,
                TypeAffectingOptions
              >,
              ...ApplyTypeAffectingOptions<
                WithSubConfigFilesShorthand<UnConfigs<ExtraPlugins>[Key]>,
                TypeAffectingOptions
              >[],
            ]
          : never);
  };

  /**
   * The single place where every non-JS file type is taught how to be parsed.
   *
   * Every key produces one flat config entry per dialect the enabled Configs requested,
   * plus one per element when the array form is used.
   *
   * Keys accept:
   * - `false` - never parse anything as this language.
   *   The Configs whose rules target it stop matching any file;
   * - `true` - set the language up even when no enabled Config targets it, using its default
   *   `files`;
   * - an entry object, or an array of them, each supporting `files`, `ignores`, `dialect` and the
   *   `languageOptions` the language or its parser accepts.
   *
   * `files` defaults to the union of the `files` of every enabled Config targeting the language.
   *
   * `ignores` is also added to the `ignores` of each of those Configs
   * @example
   * {parsing: {css: {ignores: ['foo\/**\/*.css']}}}
   */
  parsing?: ParsingOptions;

  /**
   * **Global** ignore patterns.
   * By default will be merged with our ignore patterns, unless the object notation is used and
   * `override` option is set to `true`
   */
  ignores?:
    | EslintFlatConfigEntry['ignores']
    | {
        /**
         * The patterns themselves
         */
        files: readonly string[];

        /**
         * Use only these patterns instead of merging them with ours
         * @default false
         */
        override?: boolean;
      };

  /**
   * **Global** files patterns.
   * When non-empty, a dedicated flat config entry is created with only these `files` (no rules, no
   * other keys), which tells ESLint that the matched files are meant to be linted.
   * This is useful to prevent the `File ignored because no matching configuration was supplied`
   * error for files with extensions that none of the enabled configs target
   */
  files?: EslintFlatConfigEntry['files'];

  /**
   * Allows you to provide additional ESLint plugins.
   * Their prefixes and possibly rule names will appear in configs' `rules` property type.
   * They will be lazy-loaded only if used.
   *
   * Note that their prefixes must not match the built-in/known ones (like `ts` or `unicorn`) or
   * even prefixes you've set via `plugins.<pluginName>.prefix`
   */
  extraPlugins?: ExtraPlugins;

  // #endregion

  // #region 🟠 ESLINT FLAT CONFIG OPTIONS

  /**
   * Sets
   * [`linterOptions.noInlineConfig`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects:~:text=noInlineConfig)
   * globally or more granularly.
   *
   * ⚠️ Special case: If only non-empty `ignores` is specified, the option will be set to `false`
   * *for the ignored paths*, i.e. `{ignores: [...]}` is actually a shorthand for
   * `{files: [...], value: false}`
   */
  linterOptionsNoInlineConfig?: ValueOrEslintConfigWithValue<boolean>;

  /**
   * Sets
   * [`linterOptions.reportUnusedDisableDirectives`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects:~:text=reportUnusedDisableDirectives)
   * globally or more granularly.
   *
   * ⚠️ Special case: If only non-empty `ignores` is specified, the option will be set to `off` *for
   * the ignored paths*, i.e. `{ignores: [...]}` is actually a shorthand for
   * `{files: [...], value: 'off'}`.
   *
   * The rules reporting the same for the code ESLint does not see the directives in
   * ([`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html),
   * [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive))
   * inherit this severity, but only from the entries applying to every file, since a rule severity
   * cannot vary per file.
   * Both Configs have a `reportUnusedDisableDirectives` option of their own to override it.
   *
   * The `markdown/codeBlocks` Sub-config sets it to `off` for the Markdown files whose code blocks
   * it lints, regardless of this option, so in these files it only applies to the code blocks
   * @default 'warn'
   * @default 'error' // if `noWarnings` is `true`
   */
  linterOptionsReportUnusedDisableDirectives?: ValueOrEslintConfigWithValue<
    EslintSeverityWithTypeAffectingOptions<TypeAffectingOptions>
  >;

  /**
   * Sets
   * [`linterOptions.reportUnusedInlineConfigs`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects:~:text=reportUnusedInlineConfigs)
   * globally or more granularly.
   *
   * ⚠️ Special case: If only non-empty `ignores` is specified, the option will be set to `off` *for
   * the ignored paths*, i.e. `{ignores: [...]}` is actually a shorthand for
   * `{files: [...], value: 'off'}`
   */
  linterOptionsReportUnusedInlineConfigs?: ValueOrEslintConfigWithValue<
    EslintSeverityWithTypeAffectingOptions<TypeAffectingOptions>
  >;

  // #endregion

  // #region 🟠 CONFIGS RELATED OPTIONS

  /**
   * User provided flat configs.
   * They still support plugin renaming, but besides that, will be put as-is after all the
   * eslint-config-un's configs, and before the config which disables Prettier incompatible rules
   * for all files
   */
  extraConfigs?: readonly ApplyTypeAffectingOptions<
    UnFlagConfigEntry<ExtraPlugins>,
    TypeAffectingOptions
  >[];

  /**
   * This option overrides if certain configs are enabled or disabled by default.
   * - `all-disabled`: consider all top level configs disabled unless explicitly enabled.
   * - `misc-enabled`: consider some configs disabled by default, conversely enabled:
   *   - `e18e`
   *   - `jsonSchemaValidator`
   *   - `lockfile`
   *   - `nodeDependencies`
   *   - `security`
   *   - `sonar`
   *   - `toml`
   *   - `yaml`
   */
  defaultConfigsStatus?: 'all-disabled' | 'misc-enabled';

  /**
   * Type of your project.
   * Depending on the value, will affect the following rules:
   * - [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md):
   *   importing from `devDependencies` will be forbidden in `lib` mode
   * - [`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md)
   *   and
   *   [`node/no-unpublished-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unpublished-require.md):
   *   only enabled in `lib` mode
   * @default 'app'
   */
  mode?: 'app' | 'lib';

  /**
   * Force non-zero severity of all the rules to be `error` or `warning`.
   * This can also be configured per-config.
   *
   * When `noWarnings` is enabled, `warning` is no longer accepted here
   */
  forceSeverity?: Exclude<EslintSeverityWithTypeAffectingOptions<TypeAffectingOptions>, 0 | 'off'>;

  /**
   * "Zero warnings tolerance" mode.
   * When enabled:
   * - the `warning` (`1`/`'warn'`) severity becomes unexpressible at the type level across all
   *   severity-typed options (`forceSeverity`, `reportUnusedDisableDirectives`,
   *   `overrides`/`overridesAny`, `extraConfigs` rules and the `linterOptions*` options);
   * - every `warning` severity `eslint-config-un` would otherwise set by default is rewritten to
   *   `error` at runtime (including the implicit `linterOptions.reportUnusedDisableDirectives`
   *   default).
   *
   * Note that rules that are turned `off` stay `off`: this only promotes warnings to errors
   * @default false
   */
  noWarnings?: boolean;

  // #endregion

  // #region 🟠 PLUGINS RELATED OPTIONS

  /**
   * Per-plugin settings, keyed by the "canonical" plugin prefix
   * @example
   * To make all the rules from `eslint-react` plugin have `react-x` prefix:
   * ```ts
   * {'eslint-react': {prefix: 'react-x'}}
   * ```
   */
  plugins?: {
    [Plugin in Exclude<PluginPrefix, ''>]?: Prettify<
      {
        /**
         * Allows you to change the prefix the plugin is registered under.
         * Cannot be an empty string (or it will be ignored anyway).
         *
         * You have to still use the **canonical** prefix in `overrides`, and the rules will be
         * automatically renamed
         */
        prefix?: string;

        /**
         * Allows you to override the plugin implementation.
         * This can be useful when this config is used to lint a repository of one of the built-in
         * plugins to provide development version of that plugin
         */
        plugin?: MaybeFn<
          MaybePromise<
            Plugin extends keyof typeof pluginsLoaders
              ? Awaited<
                  ReturnType<(typeof pluginsLoaders)[Plugin]>
                >['module'] & {} extends infer Module
                ? // Widen only if the loader has no type more precise than `EslintPlugin`
                  [EslintPlugin] extends [Module]
                  ? PluginTypedByEslintCoreOrTsEslint
                  : Module
                : never
              : PluginTypedByEslintCoreOrTsEslint
          >
        >;

        /**
         * Replaces the implementations of the plugin's rules, which keep their names.
         * Keyed by the rule names without the prefix.
         *
         * - `false` turns off all the built-in replacements of the plugin, `true` keeps them.
         * - A `boolean` for a rule turns its built-in replacement on or off.
         * - The full name of another rule (with the canonical prefix), a rule object, or a function
         *   returning a rule (may be async, for lazy loading) replaces the rule.
         *   A function declaring a parameter gets the plugin's own rule, for example to wrap it.
         * - The object form adds `traits` and `dropOptionsSetByConfigs` to any of the above.
         *
         * The types of the rule options in `overrides`, `overridesAny` and `extraConfigs` follow
         * the replacement.
         * If the object contains a function whose parameter would be untyped, build it with
         * `defineRuleReplacements` first.
         *
         * The replacements that are on by default are not applied to a plugin provided via
         * `plugin`, but the explicit entries and `useImportIntegrity` still are
         * @example
         * {unicorn: {replacements: {'no-null': 'my-plugin/no-null'}}}
         */
        // The precise type only lives in the signature of `eslintConfig`: computing it for every
        // plugin here would make type checking several times slower
        replacements?: unknown;
      } & (Plugin extends keyof PluginSettingsMap
        ? {
            /**
             * The plugin's
             * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings).
             *
             * Only applied when at least one Config using the plugin is enabled
             */
            settings?: PluginSettingsMap[Plugin];
          }
        : unknown)
    >;
  };

  /**
   * Whether ESLint plugins will be loaded if they are actually used.
   *
   * If an object is used, all plugins except the ones specified in `alwaysLoad` will be
   * lazy-loaded
   * @default true
   */
  loadPluginsOnDemand?:
    | boolean
    | {
        /**
         * These plugins will always be loaded.
         * This can be useful if you enable certain plugin rules only by using
         * [configuration comments](https://eslint.org/docs/latest/use/configure/rules#use-configuration-comments)
         */
        alwaysLoad: readonly LoadablePluginPrefix[];
      };

  // #endregion

  // #region 🟠 RULES RELATED OPTIONS

  /**
   * Defines for which rules and/or plugins autofix will be disabled globally.
   *
   * The rules keep their names, except for ESLint's own ones: ESLint doesn't allow replacing them,
   * so they become `disable-autofix/<rule name>`, like `disable-autofix/prefer-const`.
   *
   * If you set `plugins.<pluginName>: false` (default), all the fixable plugin's rules will remain
   * autofixable, except for the ones set to `true` in `rules`.
   *
   * If you set `plugins.<pluginName>: true`, all the fixable plugin's rules will stop being
   * autofixable, except for the ones set to `false` in `rules`.
   *
   * `rules` object will be merged with the default value, which disables autofix for these rules:
   * - `case-police/string-check`
   * - `e18e/prefer-array-at`
   * - `e18e/prefer-array-from-map`
   * - `e18e/prefer-array-some`
   * - `e18e/prefer-array-to-reversed`
   * - `e18e/prefer-array-to-sorted`
   * - `e18e/prefer-includes-over-regex-test`
   * - `e18e/prefer-nullish-coalescing`
   * - `e18e/prefer-spread-syntax`
   * - `e18e/prefer-timer-args`
   * - [`github-actions/action-name-casing`](https://eslint-plugin-github-action.ntnyq.com/rules/action-name-casing.html)
   * - [`html/head-order`](https://html-eslint.org/docs/rules/head-order)
   * - [`jest/prefer-lowercase-title`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-lowercase-title.md)
   * - [`jest/prefer-mock-promise-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-promise-shorthand.md)
   * - [`jest/prefer-mock-return-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md)
   * - [`jest/valid-title`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-title.md)
   * - [`markdown-preferences/heading-casing`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/heading-casing.html)
   * - [`markdown-preferences/table-header-casing`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/table-header-casing.html)
   * - [`markdown-preferences/thematic-break-character-style`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/thematic-break-character-style.html)
   * - [`markdown/no-missing-atx-heading-space`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-atx-heading-space.md)
   * - [`markdown/no-space-in-emphasis`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-space-in-emphasis.md)
   * - [`math/abs`](https://ota-meshi.github.io/eslint-plugin-math/rules/abs.html)
   * - [`math/prefer-exponentiation-operator`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-exponentiation-operator.html)
   * - [`math/prefer-math-cbrt`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-cbrt.html)
   * - [`math/prefer-math-hypot`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-hypot.html)
   * - [`math/prefer-math-log10`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-log10.html)
   * - [`math/prefer-math-log10e`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-log10e.html)
   * - [`math/prefer-math-log2`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-log2.html)
   * - [`math/prefer-math-sqrt`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-sqrt.html)
   * - [`math/prefer-math-sqrt1-2`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-sqrt1-2.html)
   * - [`math/prefer-math-sum-precise`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-sum-precise.html)
   * - [`math/prefer-number-is-integer`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-number-is-integer.html)
   * - [`playwright/prefer-lowercase-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/prefer-lowercase-title.md)
   * - [`playwright/valid-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/valid-title.md)
   * - [`postgresql/consistent-current-timestamp-over-now`](https://baseballyama.github.io/eslint-plugin-postgresql/rules/consistent-current-timestamp-over-now)
   * - [`promise/prefer-catch`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/prefer-catch.md)
   * - `react-native/no-deep-imports`
   * - [`react/function-component-definition`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/function-component-definition.md)
   * - [`ts/method-signature-style`](https://typescript-eslint.io/rules/method-signature-style)
   * - [`ts/no-unnecessary-type-arguments`](https://typescript-eslint.io/rules/no-unnecessary-type-arguments)
   * - [`unicorn/catch-error-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/catch-error-name.md)
   * - [`unicorn/explicit-length-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/explicit-length-check.md)
   * - [`unicorn/no-adjacent-block-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-adjacent-block-comments.md)
   * - [`unicorn/prefer-at`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-at.md)
   * - [`unicorn/prefer-default-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-default-parameters.md)
   * - [`unicorn/prefer-private-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-private-class-fields.md)
   * - [`unicorn/prefer-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-spread.md)
   * - [`unicorn/prefer-string-starts-ends-with`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-starts-ends-with.md)
   * - [`vanilla-extract/alphabetical-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractalphabetical-order)
   * - [`vanilla-extract/concentric-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractconcentric-order)
   * - [`vanilla-extract/custom-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractcustom-order)
   * - [`vanilla-extract/no-trailing-zero`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractno-trailing-zero)
   * - [`vanilla-extract/no-zero-unit`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractno-zero-unit)
   * - [`vitest/no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md)
   * - [`vitest/prefer-lowercase-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-lowercase-title.md)
   * - [`vitest/prefer-mock-promise-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-promise-shorthand.md)
   * - [`vitest/prefer-mock-return-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md)
   * - [`vitest/valid-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/valid-title.md)
   * - [`yaml/plain-scalar`](https://ota-meshi.github.io/eslint-plugin-yml/rules/plain-scalar.html)
   *
   * Other special values:
   * - `true`: autofix will be disabled for all the fixable rules of ESLint itself and all the
   * plugins.
   * - `false`: no autofixes will be disabled
   */
  autofixDisabledGloballyFor?:
    | boolean
    | {
        /**
         * Disables autofix for every fixable rule of the listed plugins.
         * An empty string stands for ESLint's own rules
         */
        plugins?: Partial<Record<PluginPrefix, boolean>>;

        /**
         * Disables autofix for the listed rules
         */
        rules?: Partial<Record<UnFixableRuleNames, boolean>>;
      };

  /**
   * Decide which rules should be disabled/enabled in Markdown and MDX "fenced code blocks" (like
   * \```lang ... ```)
   */
  markdownCodeBlocksRules?: {
    /**
     * Setting rule names to `true` in this object will disable them in all embedded code blocks
     */
    additionalDisabledRules?: Partial<
      Record<
        Exclude<UnExtraPluginsRules<ExtraPlugins> | UnAllRuleNames, CodeBlocksDisabledRules>,
        boolean
      >
    >;

    /**
     * All rules available for this option are disabled by default by eslint-config-un in embedded
     * code blocks.
     * Set necessary rules to `true` to avoid disabling them.
     *
     * ⚠️ Some rules are disabled in certain configs
     */
    doNotDisable?: Partial<Record<CodeBlocksDisabledRules, boolean>>;
  };

  /**
   * Replaces the implementation of certain [`import`](https://npmx.dev/eslint-plugin-import-x)
   * plugin rules with implementations from
   * [`import-integrity-lint`](https://npmx.dev/import-integrity-lint).
   *
   * ⚠️ The latter plugin doesn't support the rule options from the former plugin.
   * We make sure they are silently ignored.
   *
   * The list of replaced rules (their names are actually preserved):
   * - `import/no-cycle`
   * - `import/no-named-as-default`
   * - `import/no-unresolved` (replaced with `import-integrity/no-unresolved-imports`)
   * @default false
   */
  useImportIntegrity?:
    | boolean
    | {
        /**
         * Which of the replaceable rules are actually replaced
         */
        replaceRules?: Partial<Record<ImportPluginReplaceableRules, boolean>>;
      };

  /**
   * Controls how rules that require type information are handled.
   *
   * `eslint-config-un` knows which rules from all the plugins require type information (most come
   * from `typescript-eslint`, but a good portion come from other plugins, like
   * `@vitest/eslint-plugin`).
   * Such rules fall into two groups:
   * - those that **throw** when type information is not available;
   * - those that silently do nothing (or only partially work) without it.
   *
   * To minimize the chance of crashes due to missing type information, by default we move every
   * rule of the first group into a separate ESLint config limited to the files that have type
   * information.
   * The rules of the second group stay where they are, so they still run, if only partially, on
   * the other files.
   * The generated config inherits all properties from the original one, except:
   * - `name` gets the `/@type-information` suffix;
   * - `files` is set to the files the `ts` config sets up type information for (by default
   *   <code>**&#47;*.?([cm])ts?(x)</code> and the Astro, Svelte and Vue files it handles), or to
   *   <code>**&#47;*.?([cm])ts?(x)</code> alone if that config is disabled or in `standalone` mode,
   *   [intersected](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-with-an-and-operation)
   *   with the original config's `files`;
   * - the files that never have type information, like `.md(x)` code blocks, are appended to
   *   `ignores`;
   * - [`languageOptions.parserOptions.projectService`](https://typescript-eslint.io/packages/parser#projectservice)
   *   is set to `true` (only in `standalone` mode, and only if the global parser options set
   *   neither `projectService` nor `project`);
   * - any custom file extensions required by the moved rules (like `.svelte`) are added to
   *   [`extraFileExtensions`](https://typescript-eslint.io/packages/parser#extrafileextensions);
   * - `rules` consists solely of the moved entries, plus, in `standalone` mode, copies of the rules
   *   of the second group, so that they get type information there.
   *
   * The string value (or the `mode` property) chooses the strategy:
   * - `standalone`: the split happens and the `typescript-eslint` parser, including
   *   `projectService`, is configured in the generated config.
   *   This is the default when the `ts` config is **disabled**.
   * - `splitOnly`: the split happens, but no parser is configured: the project service is expected
   *   to come from the type-aware parsing entry the `ts` config requests.
   *   This is the default when that config is **enabled**, and is the most commonly used mode.
   * - `asIs`: no split happens; rules are left untouched in their original configs.
   *   You are responsible for making type information available to them.
   * - `disabled`: no split happens, and every rule that *throws* without type information is turned
   *   off everywhere.
   *   Rules that merely degrade without type information are left enabled.
   *
   * ⚠️ The following configs are never split, so for them every mode except `disabled` behaves like
   * `asIs`:
   * - `ts/type-aware/*`, `vitest/ts` and `jest/ts`, which manage type-aware linting themselves;
   * - `unicorn/css`, because CSS files never have type information.
   *
   * The object notation additionally accepts:
   * - `ignores`: glob patterns excluded from type-aware linting.
   *   They are appended to the `ignores` of every generated config, as well as of the never-split
   *   configs listed above.
   *   Useful for TypeScript files that are not part of any `tsconfig.json` (which would otherwise
   *   make `projectService` throw).
   * - `allowDefaultProject` / `parserOptions`: the default parser options for the type-aware
   *   linting `eslint-config-un` sets up (the `standalone` split configs and, as a default, the
   *   type-aware parsing the `ts` config requests).
   *   `allowDefaultProject` is a shortcut for `parserOptions.projectService.allowDefaultProject`
   *   (the most common need, e.g. test files not part of any `tsconfig.json`); `parserOptions` is
   *   the full escape hatch.
   *   They are merged, the shortcut winning if both set it.
   *   These mirror the same-named `ts` config options, which take precedence over them there.
   *
   * NOTE: these are accepted regardless of `mode` (they are orthogonal to it), but they only take
   * effect where a type-aware parser is actually set up:
   * - the `standalone` split configs (i.e. only when the resolved `mode` is `standalone`);
   * - the type-aware parsing the `ts` config requests, whenever it is enabled, independently of
   *   `mode`.
   *
   * Consequently, in `asIs`/`disabled` modes they have an effect only if the `ts` config is enabled
   * (and in `disabled` mode that combination is contradictory, since it both turns off throwing
   * rules and configures type information).
   *
   * In the config `oxlintConfig` generates, `mode` and `ignores` apply to the type-aware rules of
   * oxlint the same way, while `allowDefaultProject` and `parserOptions` have no effect
   * @default 'splitOnly'
   * @default 'standalone' // if the `ts` config is disabled and `typescript` is installed
   */
  typeInfoRules?:
    | TypeInfoMode
    | {
        /**
         * How the rules requiring type information are handled
         */
        mode?: TypeInfoMode;

        /**
         * Glob patterns excluded from type-aware linting
         */
        ignores?: readonly string[];

        /**
         * A shortcut for
         * [`parserOptions.projectService.allowDefaultProject`](https://typescript-eslint.io/packages/parser#allowdefaultproject).
         * Merged into `parserOptions`, winning over the same option set there
         */
        allowDefaultProject?: string[];

        /**
         * Parser options of the type-aware configs
         */
        parserOptions?: TsEslintParserOptions;

        /**
         * ⚠️ Experimental settings: any of them may change or be removed at any time
         */
        experimental?: {
          /**
           * Gets type information from a native implementation of the TypeScript compiler, through
           * one of the `typescript-eslint`'s [experimental backends](https://typescript-eslint.io/packages/parser#experimental-native-backends):
           * - `tsgo`: the compiler of TypeScript 7, written in Go.
           *   It needs `typescript`>=7.1 installed under the `@typescript/native` name, like
           *   `"@typescript/native": "npm:typescript@7.1.2"`;
           * - `tsrs`: [a port](https://github.com/oxc-project/tsrs) of that compiler to Rust.
           *
           * How much faster linting gets, if at all, depends on the project and on how many files
           * are linted, and **more memory may be used**.
           *
           * The classic backend is still used:
           * - for the files not written in JavaScript or TypeScript, like Vue or Svelte ones, even
           *   with `runExternalCode`;
           * - where type information comes from
           *   [`project`](https://typescript-eslint.io/packages/parser#project) or
           *   [`programs`](https://typescript-eslint.io/packages/parser#programs), not from
           *   [`projectService`](https://typescript-eslint.io/packages/parser#projectservice);
           * - for the files that are not part of any `tsconfig.json`;
           * - if the backend cannot be loaded, which is reported with a warning.
           *
           * A type-aware rule that fails with the backend, or uses a part of the TypeScript API
           * missing from it, is skipped, with a warning, in the files where that happens
           * @default // the classic backend
           */
          backend?: TypescriptNativeBackendName;

          /**
           * Lets the `backend` run the external programs that a `tsconfig.json` specifies, like its
           * `contentMappers`, which turn the files in other languages into TypeScript code.
           * With it, JavaScript and TypeScript files get the types of the files in other languages
           * that they import.
           * Those files themselves, like Vue ones, are still linted with the classic backend, which
           * has no content mappers.
           * `typescript-eslint` can't lint them with the native backends [(yet)](https://github.com/typescript-eslint/typescript-eslint/issues/13375)
           * @default false
           */
          runExternalCode?: boolean;

          /**
           * Makes the cache of ESLint ([`--cache`](https://eslint.org/docs/latest/use/command-line-interface#--cache))
           * safe to use with the rules that require type information.
           * ESLint reuses the cached result of a file if the file and its config have not changed,
           * while a report of such a rule may also depend on other files, so the cache goes stale.
           *
           * With this option, the cached result of a file with type information is only reused if
           * none of these have changed either:
           * - the files it imports, directly or not;
           * - the files of the same project with global declarations or module augmentations;
           * - the files of the installed packages that the project gets types from;
           * - the TypeScript configs.
           *
           * The files in other languages, like Vue or Svelte ones, are linted again after a change
           * in any file of their project.
           *
           * This patches the internals of ESLint, so an ESLint update may turn it off, which is
           * reported with a warning
           * @default false
           */
          typeAwareCache?: boolean;
        };
      };

  /**
   * The level of [Baseline](https://web.dev/baseline) availability the features must have to be
   * allowed by every `use-baseline` rule:
   * - `widely`: supported by all the core browsers for at least 30 months;
   * - `newly`: supported by all the core browsers;
   * - a year: became newly available in that year or earlier.
   *
   * Rules suggesting a feature that does not meet it are turned off.
   *
   * Affected rules:
   * - [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md)
   * - [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline)
   * - [`html-angular/use-baseline`](https://html-eslint.org/docs/angular-template/rules/use-baseline)
   * - [`html-react/use-baseline`](https://html-eslint.org/docs/react/rules/use-baseline)
   * - [`html-svelte/use-baseline`](https://html-eslint.org/docs/svelte/rules/use-baseline)
   * - [`cssicorn/prefer-aspect-ratio`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-aspect-ratio.md)
   * - [`cssicorn/prefer-clamp`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-clamp.md)
   * - [`cssicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-explicit-viewport-units.md)
   * - [`cssicorn/prefer-individual-transform-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-individual-transform-properties.md)
   * - [`cssicorn/prefer-light-dark`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-light-dark.md)
   * - [`cssicorn/prefer-media-feature-range-syntax`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-media-feature-range-syntax.md)
   * - [`cssicorn/prefer-nesting`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-nesting.md)
   * - [`cssicorn/prefer-relative-colors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-relative-colors.md)
   * - [`cssicorn/prefer-subgrid`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-subgrid.md)
   * @default 'widely'
   */
  baselineAvailability?: GetRuleOptions<'html', 'use-baseline'>['available'];

  // #endregion

  // #region 🟠 OTHER OPTIONS

  /**
   * The root directory of your project, usually the one your ESLint config file is in.
   *
   * Set it to `import.meta.dirname` if ESLint may run from a different directory, like a
   * subdirectory or the root of a monorepo whose packages have config files of their own.
   * Otherwise some rules report false errors there or stop working, because by default the plugins
   * look for files and packages in the current working directory.
   *
   * We look for your `package.json`, the installed packages, the files ignored by git and the Nuxt
   * config starting from this directory.
   * It is also passed to the plugins and tools that need it, unless you set the respective option
   * yourself:
   * - [`typescript-eslint`](https://typescript-eslint.io/packages/parser#tsconfigrootdir) parser
   *   option `tsconfigRootDir`;
   * - `better-tailwindcss`, `pandacss` and `vue-i18n` plugin setting `cwd`;
   * - `boundaries` plugin setting `rootPath`;
   * - `import-integrity` plugin setting `packageRootDir`, unless `monorepoRootDir` is set;
   * - `nextjs` plugin setting `rootDir`;
   * - `tsResolverOptions` option of `import` config, to use `tsconfig.json` from this directory;
   * - [`markdown-links/no-missing-path`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-path.html)
   *   option `basePath`;
   * - [`storybook/no-uninstalled-addons`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/no-uninstalled-addons.md)
   *   option `packageJsonLocation`;
   * - [`turbo/no-undeclared-env-vars`](https://github.com/vercel/turborepo/blob/HEAD/packages/eslint-plugin-turbo/docs/rules/no-undeclared-env-vars.md)
   *   option `cwd`.
   *
   * Some plugins always use the current working directory, so this option doesn't affect them
   * @default // the current working directory
   * @example
   * {dirname: import.meta.dirname}
   */
  dirname?: string;

  /**
   * `eslint-config-un` checks the presence and versions of certain packages (like the `vue`,
   * `typescript` or `prettier` packages) to decide whether certain configs, sub-configs or rules
   * should be enabled by default.
   *
   * A package declared under a different name, for example with an
   * [npm alias](https://docs.npmjs.com/cli/v11/using-npm/package-spec#aliases) like
   * `"vue3": "npm:vue@^3.5.0"`, is found automatically, unless the project also declares it under
   * its canonical name.
   * Use this option to say which name to look for instead, for example `vue3` when the project
   * has both `vue` and `vue3`.
   *
   * Note that this option is not applicable to ESLint plugins: they are loaded by their canonical
   * names; use `plugins.<pluginName>.plugin` to provide a plugin installed under an alias
   * @example {vue: 'vue3'}
   */
  packageAliases?: Partial<Record<(typeof PACKAGES_TO_GET_INFO_FOR)[number], string>>;

  /**
   * Automatically add gitignore'd files to the global `ignores` array.
   *
   * Every source git reads counts: `.gitignore` files in {@link dirname}, its subdirectories and
   * its parents up to the repository root, `.git/info/exclude`, submodules and nested repositories.
   * The only exception is the global ignore file (`core.excludesFile`), since it differs between
   * machines: set `sources.globalIgnoreFile` to `true` to read it.
   *
   * Passed options are handed to [`gitignore-reader-x`](https://npmx.dev/gitignore-reader-x)
   * @default true // if at least one ignore pattern could be derived
   */
  gitignore?: boolean | ReadGitignoreOptions;

  /**
   * Tells where ESLint is being run: in CI, within an editor, or in neither of these environments
   * (`default`).
   *
   * By default, the environment is detected by [`ci-info`](https://npmx.dev/ci-info) and
   * [`is-in-editor`](https://npmx.dev/is-in-editor) packages, and if both of them report a match,
   * `ci` wins.
   * The function form is passed the detected environment and may return a nullish value to keep it.
   *
   * The resolved environment affects the following:
   * - the default value of {@link cacheConfigs} (enabled in `editor`);
   * - the default value of `hide` setting of `fileProgress` config (enabled unless `default`);
   * - `mode` setting of `importIntegrity` config (set to `editor` in `editor` and to `one-shot`
   * in `ci`);
   * - the configs cache key, i.e. changing the environment invalidates the cache.
   *
   * It can also be set by assigning `ESLINT_CONFIG_UN_ENVIRONMENT` environment variable one of the
   * accepted values, but the explicitly passed value takes precedence
   */
  environment?: MaybeFn<Nullable<Environment>, readonly [detected: Environment]>;

  /**
   * Globally disables all the rules that may perform network requests for validation
   * @default true // if `ESLINT_CONFIG_UN_OFFLINE_MODE` environment variable is non-empty
   */
  offlineMode?: boolean;

  /**
   * Attempt to cache the resolved flat config.
   * This might fail if it contains unserializable data, such as functions.
   * Enabled by default when running in editor.
   *
   * It will be stored in `node_modules/.cache/eslint-config-un/config.json` and considered fresh
   * for 1 hour, unless one of the following is changed:
   * - Current git revision (`git rev-parse HEAD`)
   * - Ignore patterns derived from every file the {@link gitignore} option respects
   * - `package.json`, lockfile contents or package manager
   * - ESLint config file contents
   * - Options passed to this function, with functions compared by their code
   * - Node.js version
   * - Resolved {@link environment}
   * - {@link dirname}, or the current working directory if it is not set
   * @default true // if the resolved {@link environment} is `editor`
   */
  cacheConfigs?: boolean;

  // #endregion
}

/**
 * The `configs` root option with every Config and Sub-config set to a string turned into the
 * object form
 */
export type ConfigsOptionResolved<ExtraPlugins extends ExtraPluginsType = never> = {
  [Key in keyof UnConfigs<ExtraPlugins>]?:
    | boolean
    | UnConfigs<ExtraPlugins>[Key]
    | (Key extends UnConfigsSupportingArraysGenerated
        ? [UnConfigs<ExtraPlugins>[Key], ...UnConfigs<ExtraPlugins>[Key][]]
        : never);
};

export interface EslintConfigUnInternalOptions {
  disableAutofixForAllFixableRulesOnly?: boolean;

  /**
   * - Enables configs testing
   * - Disables console warnings
   */
  testMode?: boolean;

  /**
   * Disables console warnings without enabling the rest of {@link testMode}
   */
  disableWarnings?: boolean;

  /**
   * Forces every config to skip the type-information split (as if it had `skipTypeInfoSplit`),
   * keeping generated configs stable in tests.
   * Does not prevent `disabled` mode from acting
   */
  skipTypeInfoSplit?: boolean;

  /**
   * Keeps `meta.languages` on the registered plugins' rules, which is otherwise removed.
   * Only meant for tooling that needs to read the property
   */
  keepRuleMetaLanguages?: boolean;
}

export type ConfigTestMessage = string | {message: string; severity: 'error' | 'warn'};

/**
 * The root options with every Config and Sub-config set to a string turned into the object form
 */
type EslintConfigUnOptionsResolved<ExtraPlugins extends ExtraPluginsType = never> =
  OverrideProperties<
    EslintConfigUnOptions<ExtraPlugins>,
    {configs?: ConfigsOptionResolved<ExtraPlugins>}
  >;

export interface UnConfigContext<ExtraPlugins extends ExtraPluginsType = ExtraPluginsType> {
  rootOptions: EslintConfigUnOptionsResolved<ExtraPlugins>;
  internalOptions: EslintConfigUnInternalOptions;
  packagesInfo: Record<
    (typeof PACKAGES_TO_GET_INFO_FOR)[number],
    Awaited<ReturnType<typeof fetchPackageInfo>>
  >;
  configsMeta: Record<keyof UnConfigs<ExtraPlugins>, {enabled: boolean}>;
  resolvedConfigs?: Partial<UnConfigs<ExtraPlugins>>;

  /**
   * Resolved form of the `typeInfoRules` option.
   * `mode` is finalized after the `ts` config is loaded: with no mode set by the user, it depends
   * on whether that config is enabled.
   * NOTE: mutable
   */
  typeInfoRulesResolved: {
    mode: TypeInfoMode;
    ignores?: readonly string[];

    /**
     * Normalized global parser options (the `allowDefaultProject` shortcut is folded into
     * `projectService.allowDefaultProject`).
     * Used for `standalone` split configs and as the default for the `ts` type-aware config
     */
    parserOptions?: TsEslintParserOptions;

    /**
     * Where the `ts` config sets up type information, which `splitOnly` split configs are limited
     * to.
     * Set after that config is loaded, and only if it is enabled
     */
    typeAwareParsing?: {
      files: readonly string[];
      ignores: readonly string[];
    };
  };

  /**
   * NOTE: mutable.
   * Rule names must be UNprefixed
   */
  disabledAutofixes: Partial<Record<PluginPrefix, readonly string[]>>;

  /**
   * The active rule replacements, keyed by the full rule name with the canonical prefix
   */
  ruleReplacements: ReadonlyMap<string, RuleReplacementResolved>;

  /**
   * The rules having each trait, the replacements included.
   * Our code reads the traits only from here, never from the generated tables
   */
  ruleTraits: Readonly<RuleTraitTables>;

  /**
   * Maps canonical plugin prefix → unprefixed rule name → whether the rule supports autofix.
   * Used to decide whether a disabled rule has a `disable-autofix/...` counterpart to disable too
   * (the counterpart only exists for fixable rules)
   */
  fixableRulesPerPlugin: Partial<Record<string, Partial<Record<string, boolean>>>>;

  /**
   * NOTE: mutable
   */
  usedPlugins: Set<PluginPrefix | (string & {})>;

  /**
   * Maps a package name to everything that requested it, so that a package which cannot be loaded
   * is reported together with the reasons it was needed.
   *
   * NOTE: mutable
   */
  packageRequesters: Map<string, Set<PackageRequester>>;

  /**
   * Whatever the packages requested through this context are attributed to.
   * Absent on the root context every Config's own context is derived from
   */
  packageRequester?: PackageRequester;

  /**
   * Reads the plugin's shared settings off the `plugins` root option
   */
  getPluginSettings: typeof getPluginSettings;

  /**
   * Marks a plugin as used, which is also what makes it loaded, and remembers what requested it
   */
  registerUsedPlugin: typeof registerUsedPlugin;

  /**
   * The same, for a module that is not a plugin.
   * Only needed where the module is marked as used by hand, since requesting parsing or adding a
   * config records the requester on its own
   */
  recordPackageRequester: typeof recordPackageRequester;

  /**
   * NOTE: mutable
   */
  usedParsers: Map<ParserPrefix, EslintFlatConfigEntry[]>;

  /**
   * How every config relates to each language, one request per relation.
   * Read by the `parsing` root option to work out which languages are actually needed, which files
   * they apply to, and where its `ignores` have to be propagated.
   *
   * NOTE: mutable
   */
  parsingRequests: Map<ParsingLanguages, ParsingRequest[]>;

  /**
   * The only way to add a parsing request.
   *
   * A Config reaches for it when it lints more than the parser can read, where `targetLanguage`
   * would widen the language to every file it lints.
   * Such a `setUpOnly` request lints nothing, so following the `ignores` still needs
   * `targetLanguage` or `inheritParsingIgnoresFrom`
   */
  requestParsing: (language: ParsingLanguages, request: ParsingRequest) => void;

  /**
   * The configs linting the code blocks of the documents matched by `documentsGlob`.
   * Once every language has said which files it parses, their `files` get the blocks it parses too
   *
   * NOTE: mutable
   */
  codeBlocksConfigs: {config: EslintFlatConfigEntry; documentsGlob: string}[];

  /**
   * NOTE: mutable
   */
  usedPackages: Map<
    LoadablePackagePrefix,
    {config: EslintFlatConfigEntry; path: string; info: PackageToLoadInfo}[]
  >;

  /**
   * Maps a package some module failed to import to the packages of the modules that tried to.
   *
   * NOTE: mutable
   */
  missingPackages: Map<string, Set<string>>;

  meta: {
    usedPackageManager: Awaited<ReturnType<typeof detectPackageManager>>;
    environment: Environment;

    /**
     * Whether Node.js runs the `.js` files as CommonJS, judged by the `package.json` closest to the
     * project directory
     */
    isCommonjsPackage: boolean;
  };

  /**
   * The `dirname` option, or the working directory if it is not set
   */
  projectDirectory: string;

  nuxtAutoImports: NuxtAutoImportsResult | null;

  gitignore: ResolvedGitignore | null;

  /**
   * The hash of the ESLint config file nearest to the project directory, only there if the file
   * exists and `cacheConfigs` is on
   */
  eslintConfigFileHash: string | null;

  logger: ConsolaInstance;
  debug: Debugger;
  isTestMode: boolean;
  tests: MaybeFn<
    MaybeReadonlyArray<ConfigTestMessage> | null,
    readonly [
      data: {
        plugins: Partial<Record<PluginPrefix, EslintPlugin>>;
      },
    ]
  >[];
  createConfigBuilder: typeof createConfigBuilder;

  /**
   * Every config builder created through this context, in creation order, which is also the order
   * they are emitted in
   *
   * NOTE: mutable
   */
  configBuilders?: ConfigEntryBuilder<ExtraPlugins>[];
}

export const intersectParentConfigFilesWithProvidedFiles = (
  parentConfigFiles: EslintFlatConfigEntry['files'] & {},
  files: EslintFlatConfigEntry['files'] & {},
) =>
  cartesianProduct(parentConfigFiles, files).map(([configFilesEntry, ourFileEntry]) => [
    ...arrayify(configFilesEntry),
    ...arrayify(ourFileEntry),
  ]);

export const processUnOrFlatConfig = (
  context: UnConfigContext,
  config: SetRequired<EslintFlatConfigEntry | UnFlagConfigEntry, 'name'>,
  {
    overrides = {},
    configBuilderToModify,
  }: {
    overrides?: Record<string, UnFlatConfigEntryOverridesEntry | undefined>;
    // The type isn't the whole builder, because relating a builder to it would compare their
    // (huge) `options` types
    configBuilderToModify?: Pick<
      ConfigEntryBuilder,
      'addFlatConfig' | 'getConfig' | 'setConfigMetadataForRule'
    >;
  } = {},
) => {
  if (config.language) {
    context.registerUsedPlugin(
      getRuleNameAndPluginPrefixByFullName(context, config.language).pluginPrefixCanonical,
    );
  }

  const extraConfigs: SetRequired<EslintFlatConfigEntry, 'name'>[] = [];
  const removedRules: string[] = [];
  const overridesResolved: Record<string, EslintRuleEntry> = Object.fromEntries(
    Object.entries(overrides).flatMap(([ruleNameRaw, ruleOptions]) => {
      if (ruleOptions == null) {
        return [];
      }

      const {
        pluginPrefixCanonical,
        ruleNameUnprefixed: ruleName,
        fullRuleNameWithResolvedPrefix: ruleEntryName,
      } = getRuleNameAndPluginPrefixByFullName(context, ruleNameRaw);

      const existingRuleRecord =
        // eslint-disable-next-line un/no-type-assertion -- Anything but a regular rule entry is ignored below
        (config as EslintFlatConfigEntry).rules?.[ruleEntryName];

      const rawSeverityInitial = Array.isArray(existingRuleRecord)
        ? existingRuleRecord[0]
        : typeof existingRuleRecord === 'string' || typeof existingRuleRecord === 'number'
          ? existingRuleRecord
          : undefined;
      const severityInitial = eslintToUnRuleSeverity(rawSeverityInitial);

      const options = Array.isArray(existingRuleRecord) ? existingRuleRecord.slice(1) : undefined;
      const ruleEntryRaw = maybeCall(ruleOptions, severityInitial, options);
      // eslint-disable-next-line unicorn/consistent-boolean-name -- Fine for ergonomics
      const isRuleEntryRawObject =
        ruleEntryRaw &&
        typeof ruleEntryRaw === 'object' &&
        'severity' in ruleEntryRaw; /* `!Array.isArray(...)` doesn't work */

      const ruleEntryPrimary: EslintRuleEntry = isRuleEntryRawObject
        ? ruleEntryRaw.options == null
          ? ruleEntryRaw.severity
          : [ruleEntryRaw.severity, ...ruleEntryRaw.options]
        : castToWritableUnsafe(ruleEntryRaw);

      let configNameToInsertMetadataTo = config.name;

      const newRuleEntries: (readonly [ruleEntryName: string, ruleEntry: EslintRuleEntry])[] = [];
      const disableAutofix = isRuleEntryRawObject ? ruleEntryRaw.disableAutofix : null;
      // The rule itself is only turned off when its autofix-disabled counterpart takes over
      newRuleEntries.push([ruleEntryName, disableAutofix ? OFF : ruleEntryPrimary]);

      const ruleSeverity = getRuleSeverityFromEslintRuleEntry(ruleEntryPrimary);
      const pluginPrefix =
        // eslint-disable-next-line un/no-type-assertion -- The prefix of an extra plugin is not a `PluginPrefix`, but is stored all the same
        pluginPrefixCanonical as PluginPrefix;
      const insertMetadataFns: (() => void)[] = [
        () => {
          configBuilderToModify?.setConfigMetadataForRule(configNameToInsertMetadataTo, {
            plugin: pluginPrefix,
            ruleName,
            ruleEntryName,
            severity: disableAutofix ? OFF : ruleSeverity,
            hasEnabledDisableAutofixCounterpart: disableAutofix === true && ruleSeverity !== OFF,
          });
        },
      ];

      if (disableAutofix != null) {
        const ruleNameWithDisableAutofixPrefix = `${DISABLE_AUTOFIX_WITH_SLASH}${ruleEntryName}`;

        newRuleEntries.push([
          ruleNameWithDisableAutofixPrefix,
          disableAutofix ? ruleEntryPrimary : OFF,
        ]);

        insertMetadataFns.push(() => {
          configBuilderToModify?.setConfigMetadataForRule(configNameToInsertMetadataTo, {
            plugin: pluginPrefix,
            ruleName,
            ruleEntryName: ruleNameWithDisableAutofixPrefix,
            severity: disableAutofix ? ruleSeverity : OFF,
          });
        });
      }

      if (ruleSeverity !== OFF) {
        context.registerUsedPlugin(pluginPrefix);

        if (disableAutofix) {
          context.disabledAutofixes[pluginPrefix] = [
            ...(context.disabledAutofixes[pluginPrefix] || []),
            ruleName,
          ];
        }
      }

      // eslint-disable-next-line unicorn/consistent-boolean-name -- Fine for ergonomics
      const shouldCreateDistinctConfigForRule =
        isRuleEntryRawObject &&
        (ruleEntryRaw.files?.length || ruleEntryRaw.ignores?.length || 0) > 0 &&
        config.files?.length !== 0;
      if (shouldCreateDistinctConfigForRule) {
        const extraConfig: SetRequired<EslintFlatConfigEntry, 'name'> = {
          name: `${config.name}/@rule/${ruleEntryName}`,
          ...((ruleEntryRaw.files?.length || config.files?.length) && {
            files:
              ruleEntryRaw.files?.length && config.files?.length
                ? intersectParentConfigFilesWithProvidedFiles(config.files, ruleEntryRaw.files)
                : ruleEntryRaw.files || config.files,
          }),
          ...((ruleEntryRaw.ignores?.length || config.ignores?.length) && {
            ignores: [...(config.ignores || []), ...(ruleEntryRaw.ignores || [])],
          }),
          rules: Object.fromEntries(newRuleEntries),
        };

        configNameToInsertMetadataTo = extraConfig.name;
        const extraConfigMetadata = configBuilderToModify?.addFlatConfig(extraConfig);
        if (
          extraConfigMetadata &&
          configBuilderToModify?.getConfig(config.name)?.[1].skipTypeInfoSplit
        ) {
          extraConfigMetadata.skipTypeInfoSplit = true;
        }

        extraConfigs.push(extraConfig);
        removedRules.push(...newRuleEntries.map(([ruleNameToRemove]) => ruleNameToRemove));
      }

      callAll(...insertMetadataFns)();

      return shouldCreateDistinctConfigForRule ? [] : newRuleEntries;
    }),
  );

  if (configBuilderToModify) {
    // `||=` is not used, because its result type compares the two huge `rules` types of the union,
    // taking seconds
    if (!config.rules) {
      config.rules = {};
    }

    Object.assign(config.rules, overridesResolved);
    removedRules.forEach((removedRule) => {
      config.rules && Reflect.deleteProperty(config.rules, removedRule);
    });
  }

  return {
    rules: overridesResolved,
    extraConfigs,
    removedRules,
  };
};
