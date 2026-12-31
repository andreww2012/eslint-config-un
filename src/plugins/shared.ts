import type {ConfigKey} from '../configs/index.gen';
import type {EslintFullRuleName, GetRuleNamesInPlugin} from '../eslint/eslint-types';
import type {PluginPrefix} from '../loaders';
import {allUnionMembers} from '../utils';

/**
 * A trait value, optionally carrying the reason behind it.
 * A `false` value records a deliberately rejected candidate and must always say why, so that the
 * decision survives the next time the rule changes upstream
 */
export type MaybeWithReason<Value> = Value | readonly [value: Value | false, reason: string];

/**
 * The value of the `disableInOxlint` trait for the rules that report more without type information
 */
export const REPORTS_MORE_WITHOUT_TYPE_INFO = [
  'typedFiles',
  'without type information, it also reports the cases the types of the values rule out',
] as const;

/**
 * Why a rule is meaningless or misleading in an isolated snippet.
 *
 * - `processorDefault` means the rule is already disabled by the default markdown processor config.
 * - `fileName` means the rule reads the file name or role, which a snippet takes from its Markdown
 * file.
 * - `alternatives` means the rule reports a snippet showing several ways to do the same thing.
 * - `fragment` means the rule judges a whole Markdown document, which a snippet is only a part of.
 * - `typeAware` is for the rules that only degrade without type information: the ones that
 * throw are disabled in code blocks automatically.
 * - `typeStrictness` means the rule requires strict or explicit types, which a snippet nobody
 * type-checks doesn't need
 */
type CodeBlocksReason =
  | 'alternatives'
  | 'emptiness'
  | 'eval'
  | 'fileName'
  | 'fragment'
  | 'imports'
  | 'performance'
  | 'processorDefault'
  | 'runtimeOnly'
  | 'tooStrict'
  | 'typeAware'
  | 'typeStrictness'
  | 'unused';

/**
 * What a rule is known for: the traits decide which of our Configs turn it off, move it or adjust
 * it
 */
// The only list of the traits. The docs of each one are also what the user reads in the `traits`
// option of a rule replacement, so they must not be about the plugin metadata
export interface RuleTraits {
  /**
   * `true` if the rule throws without type information, `'optional'` if it only works worse
   * without it.
   * Such rules are moved into separate configs, see the `typeInfoRules` option
   */
  // Not written in the metadata of a plugin whose rules declare it themselves: the generator reads
  // it from them
  requiresTypeInfo?: MaybeWithReason<true | 'optional'>;

  /**
   * The rule makes network requests, so it is turned off in the offline mode
   */
  requiresNetwork?: MaybeWithReason<true>;

  /**
   * Fixing what the rule reports never changes how the code works.
   * Such rules are turned off by the `noStylisticRules` Config
   */
  stylistic?: MaybeWithReason<true>;

  /**
   * The rule conflicts with Prettier, so the `noPrettierIncompatibleRules` Config turns it off.
   * For a plugin whose language Prettier only formats with a plugin, that Config's `languages`
   * option decides
   */
  prettierIncompatible?: MaybeWithReason<true>;

  /**
   * The rule stays on, but its autofix is disabled by default, see the
   * `autofixDisabledGloballyFor` option
   */
  autofixDisabled?: MaybeWithReason<true>;

  /**
   * The rule is turned off in the code blocks of Markdown files.
   * `requiresTypeInfo: true` implies it
   */
  disableInCodeBlocks?: MaybeWithReason<CodeBlocksReason>;

  /**
   * The rule is turned off in the code compiled from Civet files, as it reports the code the
   * compiler generates.
   * `prettierIncompatible` implies it
   */
  disableInCivetCompiledCode?: MaybeWithReason<true>;

  /**
   * The rule is turned off in test files by the `tests` Config
   */
  disableInTestFiles?: MaybeWithReason<true>;

  /**
   * The rule is turned off in the config generated for oxlint, as it does not work there.
   * For a rule oxlint runs as its own rule, that one is left out.
   * `'componentFiles'` turns it off only in Vue, Svelte and Astro files, where oxlint gives the
   * rules the script parts without the parsers of these frameworks.
   * `'frameworkFiles'` also turns it off in the other files these parsers parse, like
   * `*.svelte.ts`.
   * `'typedFiles'` turns it off only in the files ESLint lints with type information, where the
   * rule reports what type information rules out
   */
  // Not written for the rules throwing without type information, unless oxlint runs them as its own
  // rules: the others are left out of its config anyway.
  // CI fails for a rule with it that oxlint lints as ESLint does, as the rule works there now
  disableInOxlint?: MaybeWithReason<true | 'componentFiles' | 'frameworkFiles' | 'typedFiles'>;

  /**
   * The severity the `cli` Config sets for the rule in the files meant to be run as executables
   */
  cliFiles?: MaybeWithReason<'off' | 'error'>;
}

/**
 * What the metadata of a plugin says about one of its rules: the traits of the rule, and the rule
 * replacing it
 */
export interface RuleMetadata extends RuleTraits {
  /**
   * The full name of a rule of another plugin that implements this one differently.
   * It runs under the name of this rule and takes its traits.
   * The object form with `isOptIn` is for a replacement that is only applied when the user turns
   * it on
   */
  replacedBy?: EslintFullRuleName | {rule: EslintFullRuleName; isOptIn: true};
}

/**
 * The order in which the traits are authored, rendered and reported
 */
export const RULE_TRAITS_ORDERED = allUnionMembers<keyof RuleTraits, {readonly: true}>()([
  'requiresTypeInfo',
  'requiresNetwork',
  'stylistic',
  'prettierIncompatible',
  'autofixDisabled',
  'disableInCodeBlocks',
  'disableInCivetCompiledCode',
  'disableInTestFiles',
  'disableInOxlint',
  'cliFiles',
]);

/**
 * The order in which the keys of a rule's metadata are authored
 */
export const RULE_METADATA_KEY_ORDER = allUnionMembers<keyof RuleMetadata, {readonly: true}>()([
  ...RULE_TRAITS_ORDERED,
  'replacedBy',
]);

export type RuleTrait = keyof RuleTraits;

/**
 * The traits a rule ends up with in the generated tables, without the reasons: a rule is only
 * listed as disabled in code blocks, whatever the reason
 */
export type RuleTraitValues = {
  [Trait in RuleTrait]?: Trait extends 'disableInCodeBlocks'
    ? true
    : Exclude<RuleTraits[Trait], readonly unknown[] | undefined>;
};

/**
 * A rule replaced by another implementation, as the generated table describes it
 */
export interface BuiltinRuleReplacement {
  /**
   * The full name of the replacing rule
   */
  rule: string;

  isOnByDefault: boolean;

  /**
   * The traits the rule has without the replacement, only stored when it is on by default: the
   * generated tables then describe the replacing rule instead
   */
  originalTraits?: RuleTraitValues;
}

export interface RuleDeprecation {
  message?: string;

  /**
   * The rules to use instead, as the plugin itself names them
   */
  replacedBy?: readonly {ruleName: string; pluginName?: string; url?: string}[];
}

export interface RuleMeta {
  description?: string;
  type?: 'problem' | 'suggestion' | 'layout';
  isFixable?: true;
  hasSuggestions?: true;
  hasOptions?: true;

  deprecation?: RuleDeprecation;
}

/**
 * The rules having a trait, keyed by the plugin prefix and then by the rule name, as some of the
 * generated tables list them
 */
export type RulesPerPlugin<Value> = Readonly<
  Partial<Record<string, Readonly<Partial<Record<string, Value>>>>>
>;

/**
 * The rules of a plugin that run in oxlint as the type-aware rules of one of its own plugins
 */
export interface OxlintNativeTypeAwareRules<PluginName extends string = string> {
  /**
   * The name of the plugin of oxlint
   */
  plugin: PluginName;

  /**
   * Whether `oxlint --fix` applies the fixes of each rule
   */
  rules: Partial<Record<string, {isFixable: boolean}>>;
}

/**
 * The generated shape the type-information split reads
 */
export interface TypeInfoRequirement {
  rules: Partial<Record<string, true | 'optional'>>;
  extraPatterns?: readonly string[];
  extraFileExtensions?: readonly `.${string}`[];
}

/**
 * The locations of the docs and the code of a rule
 */
export interface RuleLocations {
  /**
   * The URL of the docs page of the rule.
   * Left out if the rule is only described in the docs of the plugin, and `null` if the plugin
   * gives its rules a one-line description at most
   */
  docs?: string | null;

  /**
   * The URL of the file with the source code of the rule in the repository of the plugin.
   * Several rules may be in one file.
   * An object for a plugin built into this package, with the path of the file from the root of our
   * own repository.
   * `null` if the name of the rule doesn't tell where its file is
   */
  source: string | {isOwn: true; path: string} | null;

  /**
   * The file with the code of the rule in the published package, as a path from its root.
   * Several rules may be in one file.
   * `*` stands for a hash in the name of a file, which is different in every release
   */
  published: string;

  /**
   * The package `published` is about, when the package of the plugin takes the rule from another
   * one
   */
  publishedPackage?: string;
}

interface RuleLocationsContext {
  repoUrl: string;

  /**
   * The branch, tag or commit to link the source code at
   */
  ref: string;

  /**
   * The entry of the rule in `ruleDocsRefs`, `undefined` for a rule documented on the default
   * branch
   */
  docsRef: string | undefined;
}

type PluginDocs = string | {label: string; url: string};

/**
 * The locations of the docs and the code of a plugin and its rules
 */
export interface PluginLocations<Prefix extends PluginPrefix = PluginPrefix> {
  /**
   * The URL of the repository, which the functions below get.
   * `null` for a plugin built into this package
   */
  repoUrl: string | null;

  /**
   * The docs of the plugin itself
   */
  docsUrl?: PluginDocs | ((context: Pick<RuleLocationsContext, 'repoUrl'>) => PluginDocs);

  /**
   * Rules whose docs page is gone from the default branch: the git ref of the last release that had
   * it.
   * `null` for a rule that was never documented, which then links to `docsUrl`
   */
  ruleDocsRefs?: Partial<Record<GetRuleNamesInPlugin<Prefix>, string | null>>;

  /**
   * An object if all the rules have the same locations.
   * `null` only for a plugin without rules
   */
  rules:
    | RuleLocations
    | ((ruleName: string, context: RuleLocationsContext) => RuleLocations)
    | null;
}

export interface PluginMetadata<Prefix extends PluginPrefix = PluginPrefix> {
  /**
   * The Configs this plugin serves.
   * Only the pseudo-plugin holding the rules of ESLint itself serves none
   */
  configs?: readonly ConfigKey[];

  /**
   * Only meaningful for a plugin serving a Config several plugins serve: says which of them the
   * generated `🧩 Main plugin` line of that Config names
   */
  isMainPlugin?: true;

  locations: PluginLocations<Prefix>;

  gitTag?: string | ((version: string) => string | {url: string});

  /**
   * The package this one was forked or renamed from, if its first version already had rules of that
   * package
   */
  predecessorPackage?: string;

  /**
   * The prefix the plugin docs suggest, only set when we register it under a different one.
   * Feeds the renames table of the readme, hence the required reason
   */
  suggestedPrefix?: readonly [prefix: string, reason: string];

  /**
   * The language whose formatting Prettier owns for this plugin's rules
   */
  prettierLanguage?: string;

  /**
   * The plugin of oxlint that has its own versions of the rules of this plugin, by the name oxlint
   * gives it.
   * In oxlint, the rules requiring type information run as these versions
   */
  oxlintNativePlugin?: string;

  /**
   * Every rule of the plugin is stylistic, so none of them is listed individually
   */
  allRulesStylistic?: true;

  /**
   * Why the package stays a direct dependency though every Config it serves is off by default.
   * Providing it when some served Config is enabled by default is reported as an error
   */
  directDependencyReason?: string;

  /**
   * Why the package is an optional peer dependency although it serves a Config of the misc group,
   * which `defaultConfigsStatus: 'misc-enabled'` turns on in one go and would therefore normally
   * require the package to be installed for the user.
   * Providing it when the package is a direct dependency is reported as an error
   */
  optionalPeerDependencyReason?: string;

  /**
   * Extends the reach of the generated type-aware config beyond TypeScript files
   */
  typeInfo?: {
    extraPatterns?: readonly string[];
    extraFileExtensions?: readonly `.${string}`[];
  };

  rules: Partial<Record<GetRuleNamesInPlugin<Prefix>, RuleMetadata>>;
}

export const definePluginMetadata = <const Prefix extends PluginPrefix>(
  prefix: Prefix,
  metadata: PluginMetadata<Prefix>,
) => ({prefix, ...metadata});

/**
 * The order the metadata keys are authored in, the own keys of `locations` and `typeInfo` included
 */
export const PLUGIN_METADATA_KEY_ORDER = allUnionMembers<
  | keyof PluginMetadata
  | keyof PluginLocations
  | keyof RuleLocations
  | keyof NonNullable<PluginMetadata['typeInfo']>,
  {readonly: true}
>()([
  'configs',
  'isMainPlugin',
  'locations',
  'repoUrl',
  'docsUrl',
  'ruleDocsRefs',
  'docs',
  'source',
  'published',
  'publishedPackage',
  'gitTag',
  'predecessorPackage',
  'suggestedPrefix',
  'prettierLanguage',
  'oxlintNativePlugin',
  'allRulesStylistic',
  'directDependencyReason',
  'optionalPeerDependencyReason',
  'typeInfo',
  'extraPatterns',
  'extraFileExtensions',
  'rules',
]);

/**
 * The release of a package is tagged with the version as is
 */
export const gitTagAsVersion = (version: string) => version;

/**
 * The tagging scheme of a package could not be worked out
 */
export const gitTagUnknown = () => '';

/**
 * Turns the name of a rule into the camel case name some plugins give its file
 */
export const ruleNameToCamelCase = (ruleName: string) =>
  ruleName.replaceAll(/-./g, (match) => match.slice(1).toUpperCase());

/**
 * Turns the name of a rule into the Pascal case name some plugins give its file
 */
export const ruleNameToPascalCase = (ruleName: string) => ruleNameToCamelCase(`-${ruleName}`);

const HTML_ESLINT_RULES_WITHOUT_FRAMEWORK_PAGE: ReadonlySet<string> = new Set([
  'id-naming-convention',
  'no-restricted-tags',
  'require-li-container',
]);

/**
 * The docs of the html-eslint framework plugins have no pages for some rules, so those link to the
 * page of the same rule of the HTML plugin
 */
export const getHtmlEslintFrameworkRuleDocsUrl = (framework: string, ruleName: string) =>
  HTML_ESLINT_RULES_WITHOUT_FRAMEWORK_PAGE.has(ruleName)
    ? `https://html-eslint.org/docs/rules/${ruleName}`
    : `https://html-eslint.org/docs/${framework}/rules/${ruleName}`;
