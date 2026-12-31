import type {
  ConfigObject as EslintConfigObject,
  Plugin as EslintPlugin,
  Severity as EslintSeverity,
  RuleDefinition,
} from '@eslint/core';
import type {TSESLint} from '@typescript-eslint/utils';
import type * as Eslint from 'eslint';
import type {ExtraPluginsType} from '../config-un/shared';
import type {FixableRuleNames as UnFixableRuleNames} from '../eslint-types-fixable-only.gen';
import type {RuleOptionsPerPlugin as UnRuleOptionsByPlugin} from '../eslint-types-per-plugin.gen';
import type {RuleOptions as UnRulesConfig} from '../eslint-types.gen';
import type {PluginPrefix} from '../loaders';
import type {
  ObjectValues,
  OmitIndexSignature,
  PickKeysNotStartingWith,
  Prettify,
  ReadonlyDeep,
  UnionToIntersection,
} from '../types';
import type {MaybeFn} from '../utils';

// #region 🟠 eslint-config-un specific types

// TODO report false positive
// eslint-disable-next-line unicorn/prefer-export-from -- The imported types are also used locally
export type {UnRulesConfig, UnRuleOptionsByPlugin, UnFixableRuleNames};

export type UnAllRuleNames = keyof UnRulesConfig;

/**
 * The name of a plugin's rule together with the prefix of the plugin, like `unicorn/no-null`.
 * Any rule of any plugin by default, which `Prefix` narrows down to the rules of one plugin, and
 * `RuleName` to the given rules
 */
export type EslintFullRuleName<
  Prefix extends string = string,
  RuleName extends string = string,
> = `${Prefix}/${RuleName}`;

/**
 * `files` and `ignores` accepting the patterns only, i.e. with no support for the function form
 */
export interface UnFilesAndIgnoresPatterns {
  files?: string[];
  ignores?: string[];
}

interface UnFlatConfigEntryFilesOnly {
  /**
   * If the config has "sub-configs", most of the time they WON'T be disabled unless otherwise
   * stated in the config docs.
   * A good example of the config which doesn't follow this rule is `ts`, which disables
   * type-aware sub-config too if `files` is empty array and no files are passed explicitly to the
   * sub-config.
   *
   * Pass an empty array to disable the config, but keep sub-configs intact (if any).
   *
   * Can also be a function receiving the patterns this option would resolve to if not passed.
   * The returned patterns completely replace them, unless `undefined` is returned.
   * An empty array has the same effect as passing it directly.
   *
   * Called for every ESLint config this config generates, as well as whenever the patterns are
   * resolved earlier, e.g. when they are passed to another config
   */
  files?: MaybeFn<
    string[] | undefined,
    readonly [params: {readonly filesDefault: readonly string[]}]
  >;
}

/**
 * Similar to ESLint's flat config entry type, but with eslint-config-un specific JSDoc comments
 */
export interface UnFlatConfigEntryFilesAndIgnores extends UnFlatConfigEntryFilesOnly {
  /**
   * Can also be a function receiving the patterns this option would be resolved to if it was not
   * passed, split into the config's own defaults (`ignoresDefault`) and the globs of the file types
   * the config is not meant to lint (`ignoresImplicit`).
   * The returned patterns completely replace both, unless `undefined` is returned.
   *
   * Called for every ESLint config this config generates, as well as whenever the patterns are
   * resolved earlier (e.g. when they are passed to another config), in which case `ignoresImplicit`
   * is empty
   */
  ignores?: MaybeFn<
    string[] | undefined,
    readonly [
      params: {
        readonly ignoresDefault: readonly string[];
        readonly ignoresImplicit: readonly string[];
      },
    ]
  >;
}

interface DisabledAutofixOption {
  /**
   * Disables autofix for this rule only for this config with a caveat that the rule name will be
   * prepended with `disable-autofix/`.
   *
   * If you'd like to disable autofix without changing the rule name, it's only currently possible
   * to do so globally (for all configs at once), and not for ESLint's own rules.
   * For that, please use `autofixDisabledGloballyFor` root option
   */
  disableAutofix?: boolean;
}

export type UnFlatConfigEntryOverridesEntry<
  RuleName extends string = string,
  Options extends readonly unknown[] = readonly unknown[],
> = MaybeFn<
  | ReadonlyDeep<EslintRuleEntry<Options>>
  | Prettify<
      {
        severity: EslintSeverity;
        options?: Options;

        files?: string[];
        ignores?: string[];
      } & (RuleName extends UnFixableRuleNames
        ? DisabledAutofixOption
        : string extends RuleName
          ? DisabledAutofixOption
          : unknown)
    >,
  readonly [severity: EslintSeverity & number, options?: Options]
>;

export type UnFlatConfigEntryOverridesType<Rules> = {
  [RuleName in keyof Rules]?: Rules[RuleName] & {} extends EslintRuleEntry<infer Options>
    ? UnFlatConfigEntryOverridesEntry<RuleName & string, ReadonlyDeep<Options>>
    : never;
};

export type UnExtraPluginsRules<ExtraPlugins extends ExtraPluginsType> = ObjectValues<{
  [PluginKey in keyof ExtraPlugins & string]: EslintFullRuleName<
    PluginKey,
    keyof ((Awaited<
      ExtraPlugins[PluginKey] extends () => infer Plugin ? Plugin : ExtraPlugins[PluginKey]
    > & {rules?: unknown})['rules'] & {}) &
      string
  >;
}>;

export type UnExtraPluginsRulesConfig<ExtraPlugins extends ExtraPluginsType> = Partial<
  Record<UnExtraPluginsRules<ExtraPlugins>, UnFlatConfigEntryOverridesEntry>
>;

type PluginAndPrefixToFullRuleName<
  Prefix extends PluginPrefix,
  RuleName extends string,
> = Prefix extends '' ? RuleName : EslintFullRuleName<Prefix, RuleName>;

type UnRulesConfigRelaxed = Record<string, EslintRuleEntry> & UnRulesConfig;

export type UnRulesConfigPartial<
  PrefixOrRules extends null | PluginPrefix | UnRulesConfigRelaxed = PluginPrefix,
> = PrefixOrRules extends PluginPrefix
  ? {
      [
        RuleName in keyof OmitIndexSignature<
          UnRuleOptionsByPlugin[PrefixOrRules]
        > as PluginAndPrefixToFullRuleName<PrefixOrRules, RuleName>
      ]?: UnRuleOptionsByPlugin[PrefixOrRules][RuleName] extends unknown[]
        ? EslintRuleEntry<UnRuleOptionsByPlugin[PrefixOrRules][RuleName]>
        : never;
    }
  : PrefixOrRules extends UnRulesConfigRelaxed
    ? OmitIndexSignature<EslintFlatConfigEntry<PrefixOrRules>['rules'] & {}>
    : never;

/**
 * An interface that any Un Config must implement
 */
export interface UnFlatConfigEntryBase<
  ExtraPlugins extends ExtraPluginsType = never,
  PrefixOrRules extends null | PluginPrefix | UnRulesConfig = UnRulesConfig,
> extends UnFlatConfigEntryFilesAndIgnores {
  overrides?: UnFlatConfigEntryOverridesType<
    UnionToIntersection<UnRulesConfigPartial<PrefixOrRules>>
  >;

  overridesAny?: UnFlatConfigEntryOverridesType<UnRulesConfig> &
    UnExtraPluginsRulesConfig<ExtraPlugins>;

  /**
   * Force non-zero severity of all the rules to be `error` or `warning`.
   * The severity forced here will take precedence over the severity forced on the root level
   */
  forceSeverity?: Exclude<EslintSeverity, 0 | 'off'>;
}

// #endregion

// #region 🟠 Vanilla ESLint types

/**
 * A convenient alias of `ConfigObject` from `@eslint/core`
 */
export type EslintFlatConfigEntry<Rules extends UnRulesConfigRelaxed = UnRulesConfigRelaxed> =
  EslintConfigObject<
    // @ts-expect-error A few plugins augment `RulesConfig` with rule option types they generate
    // themselves, using `json-schema-to-typescript-lite` where we use `json-schema-to-typescript`
    // (the former is an old-ish fork of the latter; the latter is now better in terms of
    // correctness)
    // The two compilers disagree often enough (most visibly on whether an index signature also
    // admits `undefined`) that such types no longer structurally match ours
    Rules
  >;

export type EslintRuleEntry<Options extends readonly unknown[] = readonly unknown[]> =
  Eslint.Linter.RuleEntry<
    // @ts-expect-error "The type 'readonly unknown[]' is 'readonly' and cannot be assigned to the mutable type 'any[]'" - this is fine, options are not mutated by ESLint
    Options
  >;

export type EslintRuleMetaWithLanguages = Prettify<
  NonNullable<NonNullable<EslintPlugin['rules']>[string]['meta']> & {languages?: readonly string[]}
>;

export type PluginTypedByEslintCoreOrTsEslint = EslintPlugin | TSESLint.FlatConfig.Plugin;

/**
 * A JavaScript rule whose visitor takes the nodes ESLint types know nothing about, like TypeScript
 * or JSON ones
 */
export type JsRuleDefinitionWithNodes<
  VisitedNode,
  RuleOptions extends unknown[] = [],
> = RuleDefinition<{
  LangOptions: Eslint.Linter.LanguageOptions;
  Code: Eslint.SourceCode;
  RuleOptions: RuleOptions;
  Visitor: Record<string, ((node: VisitedNode) => void) | undefined>;
  // ESLint only reads the location of a reported node
  Node: {loc: Eslint.AST.SourceLocation};
  MessageIds: string;
  ExtRuleDocs: Record<string, unknown>;
}>;

// TODO report false positive
// eslint-disable-next-line unicorn/prefer-export-from -- The imported types are also used locally
export type {EslintPlugin, EslintSeverity};

// #endregion

// #region 🟠 Auxiliary types

export type GetRuleOptions<
  Prefix extends PluginPrefix,
  RuleName extends keyof UnRuleOptionsByPlugin[Prefix] = keyof UnRuleOptionsByPlugin[Prefix],
  Index extends
    | (keyof UnRuleOptionsByPlugin[Prefix][RuleName] & number)
    | 0
    | 'all'
    | 'allUnwrapped' = 0,
  _AllOptions = UnRuleOptionsByPlugin[Prefix][RuleName],
> = Exclude<
  Index extends 'all'
    ? _AllOptions & unknown[]
    : Index extends 'allUnwrapped'
      ? Prettify<_AllOptions & readonly unknown[]>
      : _AllOptions extends readonly unknown[]
        ? Index extends keyof _AllOptions & number
          ? _AllOptions[Index]
          : never
        : _AllOptions,
  undefined
>;

export type GetRuleNamesInPlugin<Prefix extends PluginPrefix | null> = Prefix extends null
  ? keyof UnRuleOptionsByPlugin[keyof UnRuleOptionsByPlugin]
  : keyof OmitIndexSignature<UnRuleOptionsByPlugin[Prefix & keyof UnRuleOptionsByPlugin]>;

export type BuiltinEslintRules = PickKeysNotStartingWith<UnRulesConfig, `${string}/`>;

// #endregion
