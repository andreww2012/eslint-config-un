import {
  ERROR,
  GLOB_CSS,
  GLOB_HTML_SCRIPTS,
  GLOB_HTM_HTML,
  GLOB_JSON,
  GLOB_JSON5,
  GLOB_JSONC,
  GLOB_MARKDOWN,
  GLOB_MDX,
  GLOB_SOML,
  GLOB_SVELTE,
  GLOB_TOML,
  GLOB_VUE,
  GLOB_YML_YAML,
  OFF,
  WARNING,
} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import type {MergeObjects, OmitIndexSignature, OmitStrict, Prettify} from '../types';
import {
  arrayIncludes,
  arrayPartition,
  isArray,
  isNonEmptyArray,
  objectEntriesUnsafe,
  objectKeysUnsafe,
  resolveArrayOrBooleanRecord,
} from '../utils';
import type {ConfigKey} from './index.gen';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

const RULE_CATEGORIES_PER_LANGUAGE = RULE_CATEGORIES_PER_PLUGIN.unicorn;

type LanguageSubConfig<
  ExtraPlugins extends ExtraPluginsType,
  LanguageCategory extends keyof typeof RULE_CATEGORIES_PER_LANGUAGE,
> =
  | boolean
  | UnFlatConfigEntryBase<
      ExtraPlugins,
      Pick<
        UnRulesConfigPartial<'unicorn'>,
        `unicorn/${(typeof RULE_CATEGORIES_PER_LANGUAGE)[LanguageCategory][number]}`
      >
    >;

type ConsistentBooleanNameRawOptions = GetRuleOptions<
  'unicorn',
  'consistent-boolean-name',
  'allUnwrapped'
>;
type ConsistentBooleanNameOptions = MergeObjects<
  OmitIndexSignature<GetRuleOptions<'unicorn', 'consistent-boolean-name'>>,
  {
    /**
     * Patterns of the names that are not checked; strings are treated as regular expressions
     */
    ignore?: (string | RegExp)[]; // Vanilla property, but strictly typed

    /**
     * Boolean name prefixes to allow (`true`) or disallow (`false`).
     * - *object*: merged with the default prefixes;
     * - *array*: completely replaces the default prefixes.
     *
     * An empty resulting list disables the check
     * @default {is: true, are: true, was: true, were: true, has: true, have: true, had: true,
     * can: true, cannot: true, should: true, must: true, may: true, does: true, did: true,
     * will: true, needs: true, requires: true, allows: true, supports: true, contains: true,
     * includes: true}
     */
    prefixes?: ArrayOrBooleanRecord;

    /**
     * Names of the types wrapping a boolean value and the members providing that value, for
     * example `{Ref: 'value'}` will make the rule treat `Ref<boolean>` variables as booleans.
     *
     * Shallow-merged with the default wrappers, which depend on the enabled Configs:
     * - `vue` config is enabled: `{Ref,ShallowRef,ComputedRef,WritableComputedRef,ModelRef}.value`;
     * - `qwik`: `{Signal,ReadonlySignal}.value`;
     * - `rxjs`: `BehaviorSubject.value`;
     * - `mobx`: `IObservableValue.get`.
     *
     * Specify `false` as a value to drop the corresponding default wrapper.
     *
     * ⚠️ Only works for the files provided with type information
     */
    wrappers?: Partial<Record<string, string | false>>;
  }
>;

type ConsistentCompoundWordsOptions = GetRuleOptions<
  'unicorn',
  'consistent-compound-words',
  'allUnwrapped'
>;

type NumberPropertiesStyle = 'global' | 'namespace';

/**
 * An ESLint plugin with various rules.
 *
 * 📁 Default `files`: all files
 */
export interface UnicornEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  OmitStrict<
    UnRulesConfigPartial<'unicorn'>,
    `unicorn/${(typeof RULE_CATEGORIES_PER_LANGUAGE.anyLanguage)[number]}`
  >
> {
  /**
   * A handful of rules are not limited to JavaScript and declare that they also understand *any*
   * file type.
   * This Sub-config applies them everywhere, and is not restricted to any file type as a result.
   *
   * 📁 Default `files`: all files
   *
   * Affected rules:
   * - [`unicorn/comment-content`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/comment-content.md)
   * - [`unicorn/filename-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/filename-case.md)
   * - [`unicorn/no-abusive-eslint-disable`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-abusive-eslint-disable.md)
   * - [`unicorn/prefer-https`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-https.md)
   * @default true
   */
  configAnyLanguage?: LanguageSubConfig<ExtraPlugins, 'anyLanguage'>;

  /**
   * Applies the rules declaring support for CSS to CSS files.
   * CSS-only rules of the same author are in the `css/unicorn` Sub-config.
   *
   * ⚠️ Enabled by default only if the `css` Config is enabled, because something must teach ESLint
   * how to parse these files.
   * Force-enabling it otherwise will make ESLint fail to parse every CSS file.
   *
   * 📁 Default `files`: <code>**&#47;*.css</code>
   * @default true // if `css` config is enabled
   */
  configCss?: LanguageSubConfig<ExtraPlugins, 'css'>;

  /**
   * Applies the rules declaring support for HTML to HTML files.
   *
   * ⚠️ Enabled by default only if the `html` Config is enabled (see the `css` sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.htm?(l)</code>
   * @default true // if `html` config is enabled
   */
  configHtml?: LanguageSubConfig<ExtraPlugins, 'html'>;

  /**
   * Applies the rules declaring support for JSON to JSON files.
   *
   * ⚠️ Enabled by default only if the `json` or the `jsonc` Config is enabled (see the `css`
   * sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.json</code>, <code>**&#47;*.jsonc</code>,
   * <code>**&#47;*.json5</code>
   * @default true // if `json` or `jsonc` config is enabled
   */
  configJson?: LanguageSubConfig<ExtraPlugins, 'json'>;

  /**
   * Applies the rules declaring support for Markdown to Markdown files.
   *
   * ⚠️ Enabled by default only if the `markdown`, `markdownLinks` or `markdownPreferences` Config
   * is enabled (see the `css` sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.md</code>, <code>**&#47;*.mdx</code>
   * @default true // if `markdown`, `markdownLinks` or `markdownPreferences` config is enabled
   */
  configMarkdown?: LanguageSubConfig<ExtraPlugins, 'markdown'>;

  /**
   * Applies the rules declaring support for [SOML](https://soml.sh) to SOML files.
   *
   * ⚠️ Enabled by default only if the `soml` Config is enabled (see the `css` sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.soml</code>
   * @default true // if `soml` config is enabled
   */
  configSoml?: LanguageSubConfig<ExtraPlugins, 'soml'>;

  /**
   * Applies the rules declaring support for TOML to TOML files.
   *
   * ⚠️ Enabled by default only if the `toml` Config is enabled (see the `css` sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.toml</code>
   * @default true // if `toml` config is enabled
   */
  configToml?: LanguageSubConfig<ExtraPlugins, 'toml'>;

  /**
   * Applies the rules declaring support for YAML to YAML files.
   *
   * ⚠️ Enabled by default only if the `yaml` Config is enabled (see the `css` sub-config warning).
   *
   * 📁 Default `files`: <code>**&#47;*.y?(a)ml</code>
   * @default true // if `yaml` config is enabled
   */
  configYaml?: LanguageSubConfig<ExtraPlugins, 'yaml'>;

  /**
   * Current and extended class references in class static methods can be either accessed with
   * `this` and `super` respectively, or using direct class references.
   *
   * This option enforces the accessing style:
   * - `thisAndSuper`: enforce `this` and `super`;
   * - `identifiers`: enforce identifiers in both cases;
   * - `true`: use the default style;
   * - `false`: do not enforce any style;
   * - object: configure rule options directly (allows you to configure different styles for
   *   current and extended classes).
   *
   * Affected rule:
   * - [`unicorn/class-reference-in-static-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/class-reference-in-static-methods.md)
   * @default 'thisAndSuper'
   */
  classReferenceInStaticMethodsStyle?:
    | boolean
    | 'thisAndSuper'
    | 'identifiers'
    | GetRuleOptions<'unicorn', 'class-reference-in-static-methods'>;

  /**
   * Forces compound words like `password` in identifier names (and possibly, in other places) to be
   * treated as a single word:
   * - `true`: enables the corresponding rule with default options;
   * - `false`: disables it;
   * - `Record<string, string | false>`: Keys are words in the form that should be reported, and
   *   values are either:
   *   - *Non-empty string* representing the suggested replacement.
   *     For example, `passWord: 'password'`.
   *   - *Empty string* instructing to ignore this spelling at all.
   *     This might be used to override
   *     [the default replacements list](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/de64ab65b513dbdfe45b8f09d3b12f63f96fb0a3/rules/consistent-compound-words.js#L27).
   *   - `false`: treats the key as a full identifier name and ignores the corresponding identifier
   *     completely.
   *     Corresponds to the
   *     [`allowList` rule option](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/consistent-compound-words.md#allowlist).
   * - `array`: ESLint-like format of the options, allowing you to specify rule options directly.
   *   Is an array to distinguish from the object form.
   *
   * Affected rule:
   * - [`unicorn/consistent-compound-words`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-compound-words.md)
   * @default true
   */
  compoundWordsSuggestedReplacements?:
    | boolean
    | Record<string, string | false>
    | ConsistentCompoundWordsOptions;

  /**
   * What DOM API to enforce when working with `data-` attributes:
   * - `dataset`: use
   *   [the `.dataset` API](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset);
   * - `attributes`: use `{get,set,remove,has}Attribute`;
   * - `true`: same as the default value;
   * - `false`: do not enforce the style.
   *
   * Affected rule:
   * - [`unicorn/dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/dom-node-dataset.md)
   * @default 'dataset'
   */
  domDataAttributesStyle?: boolean | 'dataset' | 'attributes';

  /**
   * Enforce that boolean variables, parameters, functions, and optionally object properties have
   * one of the allowed prefixes.
   *
   * Possible options:
   * - `true`: use the default options;
   * - `false`: do not enforce anything;
   * - *object*: the rule options, shallow-merged with the default ones.
   *   `prefixes` and `wrappers` are merged with their own defaults too, see their documentation;
   * - *array*: the rule options as ESLint accepts them, passed as-is.
   *
   * Affected rule:
   * - [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md)
   * @default {checkFunctions: 'prohibit', prefixes: {is: true, are: true, was: true, were: true,
   * has: true, have: true, had: true, can: true, cannot: true, should: true, must: true, may: true,
   * does: true, did: true, will: true, needs: true, requires: true, allows: true, supports: true,
   * contains: true, includes: true}}
   */
  enforcePrefixForBooleanNames?:
    | boolean
    | ConsistentBooleanNameOptions
    | ConsistentBooleanNameRawOptions;

  /**
   * Enforces `utf8`/`utf-8` and `ascii` for UTF-8 and ASCII encodings respectively in function
   * arguments, such as `fs.readFile(file, 'utf8')`.
   * - `'no-dash'`: enforce lower case and the dash-less variant for UTF-8 encoding.
   * - `'dash'`: enforce lower case and the variant with a dash for UTF-8 encoding.
   * - `true`: same as the default value.
   * - `false`: do not enforce anything.
   *
   * Affected rule:
   * - [`unicorn/text-encoding-identifier-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/text-encoding-identifier-case.md)
   * @default 'no-dash'
   */
  enforceTextEncodingCaseAndNotation?: boolean | 'no-dash' | 'dash';

  /**
   * Enforce or disallow explicit `setTimeout`/`setInterval` delay (the second parameter), even if
   * it would be redundant (`0`).
   *
   * Setting to `true` is equivalent to the default value.
   *
   * Set to `false` to not enforce.
   *
   * Affected rule:
   * - [`unicorn/explicit-timer-delay`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/explicit-timer-delay.md)
   * @default 'always'
   */
  explicitTimersDelay?: boolean | GetRuleOptions<'unicorn', 'explicit-timer-delay'>;

  /**
   * Only allow variables with callable or constructable values to have the following prefixes.
   *
   * Possible options:
   * - `true`: use the default prefixes list;
   * - `false`: do not enforce prefixes;
   * - object form will be merged with the default value;
   * - array form completely overrides the default value.
   *
   * An empty resulting list disables the rule.
   *
   * Affected rule:
   * - [`unicorn/no-non-function-verb-prefix`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-non-function-verb-prefix.md)
   * @default {get: true, set: true, unset: true, delete: true, add: true, remove: true,
   * destroy: true, create: true}
   */
  functionPrefixesToDisallowForCallables?: boolean | ArrayOrBooleanRecord;

  /**
   * Limits the number of `nested(functions(calls()))`.
   *
   * Not enforced by default.
   *
   * Specifying values below 1 *disables* the affected rule.
   *
   * Affected rule:
   * - [`unicorn/max-nested-calls`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/max-nested-calls.md)
   * @default 0
   */
  maxNestedCalls?: number;

  /**
   * Whether comparing the same expression to different values multiple times should be reported:
   * - `value === 'a' || value === 'b' || value === 'c'` -> `['a', 'b', 'c'].includes(value)`.
   *
   * Specifying values below 2 *disables* the affected rule.
   *
   * Affected rule:
   * - [`unicorn/prefer-includes-over-repeated-comparisons`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-includes-over-repeated-comparisons.md)
   * @default 3
   */
  minComparisonsToPreferArrayIncludes?: number;

  /**
   * Whether multiple consecutive whitespace characters should be reported and autofixed to
   * `'<character>'.repeat(<times>)`:
   * - `const indentation = ' ';` -> `const indentation = ' '.repeat(4);`.
   *
   * Specifying values below 2 *disables* the affected rule.
   *
   * Affected rule:
   * - [`unicorn/prefer-string-repeat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-repeat.md)
   * @default 3
   */
  minWhitespaceRepetitionsToPreferStringRepeat?: number;

  /**
   * Several `Number` methods and constants may be used directly as globals or from the `Number`
   * object.
   *
   * This option enforces the single style of usage for all of them.
   * The following table contains all such pairs and the style enforced for each of them by default:
   * | Global | `Number` property | Behavior different? | Default style |
   * | - | - | - | - |
   * | `NaN` | `NaN` | 🟢 No | `namespace` |
   * | `Infinity` | `POSITIVE_INFINITY` | 🟢 No | `namespace` |
   * | `-Infinity` | `NEGATIVE_INFINITY` | 🟢 No | `namespace` |
   * | `parseInt` | `parseInt` | 🟢 No | `namespace` |
   * | `parseFloat` | `parseFloat` | 🟢 No | `namespace` |
   * | `isNaN` | `isNaN` | 🔴 Yes, the namespace version is stricter | `namespace` |
   * | `isFinite` | `isFinite` | 🔴 Yes, the namespace version is stricter | `namespace` |
   *
   * Any custom value except `boolean` overrides the defaults.
   * `true` is the same as not setting the option at all.
   * `false` stops any enforcements.
   *
   * ⚠️ Note there are limitations on how the affected rules can be configured:
   * - It is possible to enforce the `global` style only for `NaN` and both of the infinities;
   * - It is not possible to enforce the namespace style for `NaN` and the infinities:
   *    - Without also enforcing the same style for methods (though the opposite of the latter is
   *      unlikely to be what you want);
   *    - Giving up the ability to enforce the `global` style for other constants if you only
   *      enforced the `namespace` style for some.
   *
   * Affected rules:
   * - [`unicorn/prefer-global-number-constants`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-global-number-constants.md)
   * - [`unicorn/prefer-number-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-properties.md)
   * @default 'namespace'
   */
  numberProperties?:
    | boolean
    | 'namespace'
    | {
        /**
         * The style enforced for `NaN` and `Infinity`, either for both at once or per constant
         */
        constants?:
          | NumberPropertiesStyle
          | Prettify<Partial<Record<'nan' | 'positiveAndNegativeInfinity', 'namespace'>>>;

        /**
         * The style enforced for `parseInt` and `parseFloat`
         */
        methods?: 'namespace';
      };

  /**
   * Enforces named character references like `&copy;` over numeric ones like `&#169;`, in
   * JavaScript and in the Sub-configs of all the other languages the rule supports.
   *
   * Possible options:
   * - `true`: use the default options;
   * - `false`: do not enforce anything;
   * - *object*: the rule options, shallow-merged with the default ones.
   *
   * To change the rule for only one language, use `overrides` of the corresponding Sub-config.
   *
   * Affected rule:
   * - [`unicorn/prefer-named-character-references`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-named-character-references.md)
   * @default {checkStrings: true}
   */
  preferNamedCharacterReferences?:
    | boolean
    | GetRuleOptions<'unicorn', 'prefer-named-character-references'>;
}

// ⚠️ DO NOT FORGET to sync this list with the corresponding option's jsdoc
const DEFAULT_ALLOWED_BOOLEAN_PREFIXES: Readonly<Partial<Record<string, boolean>>> = {
  is: true,
  are: true,
  was: true,
  were: true,
  has: true,
  have: true,
  had: true,
  can: true,
  cannot: true,
  should: true,
  must: true,
  may: true,
  does: true,
  // No `do`: names like `doWork()` are mostly actions, and would be reported as non-booleans
  did: true,
  will: true,
  needs: true,
  requires: true,
  allows: true,
  supports: true,
  contains: true,
  includes: true,
};

// ⚠️ Must be in sync with the plugin's rule source
const DEFAULT_PLUGIN_ALLOWED_BOOLEAN_PREFIXES: ReadonlySet<string> = new Set([
  'is',
  'are',
  'has',
  'have',
  'can',
  'should',
  'was',
  'were',
  'does',
  'did',
  'will',
  'requires',
]);

// ⚠️ DO NOT FORGET to sync this list with the corresponding option's jsdoc
const DEFAULT_BOOLEAN_VALUE_WRAPPERS = {
  vue: {
    Ref: 'value',
    ShallowRef: 'value',
    ComputedRef: 'value',
    WritableComputedRef: 'value',
    ModelRef: 'value',
  },
  qwik: {
    Signal: 'value',
    ReadonlySignal: 'value',
  },
  rxjs: {
    BehaviorSubject: 'value',
  },
  mobx: {
    IObservableValue: 'get',
  },
} as const satisfies Partial<Record<ConfigKey, Record<string, string>>>;

// ⚠️ DO NOT FORGET to sync this list with the corresponding option's jsdoc
const DEFAULT_CALLABLE_OR_CONSTRUCTABLE_PREFIXES: readonly string[] = [
  'get',
  'set',
  'unset',
  'delete',
  'add',
  'remove',
  'destroy',
  'create',
];

const DEFAULT_NUMBER_PROPERTIES: Readonly<UnicornEslintConfigOptions['numberProperties']> =
  'namespace';

export default defineUnConfig<UnicornEslintConfigOptions>(
  'unicorn',
  true,
)((context, optionsRaw) => {
  const {configsMeta} = context;

  const optionsResolved = assignDefaults(optionsRaw, {
    configAnyLanguage: true,
    configCss: configsMeta.css.enabled,
    configHtml: configsMeta.html.enabled,
    configJson: configsMeta.json.enabled || configsMeta.jsonc.enabled,
    configMarkdown:
      configsMeta.markdown.enabled ||
      configsMeta.markdownLinks.enabled ||
      configsMeta.markdownPreferences.enabled,
    configSoml: configsMeta.soml.enabled,
    configToml: configsMeta.toml.enabled,
    configYaml: configsMeta.yaml.enabled,
    classReferenceInStaticMethodsStyle: 'thisAndSuper',
    compoundWordsSuggestedReplacements: true,
    domDataAttributesStyle: 'dataset',
    enforcePrefixForBooleanNames: true,
    enforceTextEncodingCaseAndNotation: 'no-dash',
    explicitTimersDelay: 'always',
    functionPrefixesToDisallowForCallables: true,
    numberProperties: true,
    maxNestedCalls: 0,
    minComparisonsToPreferArrayIncludes: 3,
    minWhitespaceRepetitionsToPreferStringRepeat: 3,
    preferNamedCharacterReferences: true,
  });

  const {
    configAnyLanguage,
    configCss,
    configHtml,
    configJson,
    configMarkdown,
    configSoml,
    configToml,
    configYaml,
    classReferenceInStaticMethodsStyle,
    compoundWordsSuggestedReplacements,
    domDataAttributesStyle,
    enforcePrefixForBooleanNames,
    enforceTextEncodingCaseAndNotation,
    explicitTimersDelay,
    functionPrefixesToDisallowForCallables: functionPrefixesToDisallowForCallablesInitial,
    maxNestedCalls,
    minComparisonsToPreferArrayIncludes,
    minWhitespaceRepetitionsToPreferStringRepeat,
    preferNamedCharacterReferences,
  } = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'unicorn');

  const consistentBooleanNameOptions = ((): ConsistentBooleanNameRawOptions => {
    if (!enforcePrefixForBooleanNames) {
      return [];
    }

    if (Array.isArray(enforcePrefixForBooleanNames)) {
      return enforcePrefixForBooleanNames;
    }

    const {prefixes, wrappers, ...restOptions}: ConsistentBooleanNameOptions =
      enforcePrefixForBooleanNames === true ? {} : enforcePrefixForBooleanNames;

    const defaultWrappers = objectEntriesUnsafe(DEFAULT_BOOLEAN_VALUE_WRAPPERS).flatMap(
      ([configName, configWrappers]) =>
        configsMeta[configName].enabled ? Object.entries(configWrappers) : [],
    );

    const wrappersResolved = Object.entries({
      ...Object.fromEntries(defaultWrappers),
      ...wrappers,
    }).flatMap(([wrapperName, memberName]) =>
      memberName ? [[wrapperName, memberName] as const] : [],
    );

    return [
      {
        checkFunctions: 'prohibit',
        ...restOptions,
        prefixes: isArray(prefixes)
          ? Object.fromEntries([
              ...Array.from(
                DEFAULT_PLUGIN_ALLOWED_BOOLEAN_PREFIXES,
                (defaultPrefix) => [defaultPrefix, false] as const,
              ),
              ...prefixes.map((prefix) => [prefix, true] as const),
            ])
          : {...DEFAULT_ALLOWED_BOOLEAN_PREFIXES, ...prefixes},
        ...(isNonEmptyArray(wrappersResolved) && {wrappers: Object.fromEntries(wrappersResolved)}),
      },
    ];
  })();

  const functionPrefixesToDisallowForCallables = functionPrefixesToDisallowForCallablesInitial
    ? resolveArrayOrBooleanRecord(
        functionPrefixesToDisallowForCallablesInitial === true
          ? undefined
          : functionPrefixesToDisallowForCallablesInitial,
        DEFAULT_CALLABLE_OR_CONSTRUCTABLE_PREFIXES,
      )
    : null;

  const compoundWordsOptions: ConsistentCompoundWordsOptions = Array.isArray(
    compoundWordsSuggestedReplacements,
  )
    ? compoundWordsSuggestedReplacements
    : typeof compoundWordsSuggestedReplacements === 'object'
      ? (() => {
          const [replacementsArray, allowListArray] = arrayPartition(
            Object.entries(compoundWordsSuggestedReplacements),
            ([, value]) => value !== false,
          );
          return [
            {
              ...(replacementsArray.length > 0 && {
                replacements: Object.fromEntries(
                  replacementsArray.map(([key, value]) => [key, value || false]),
                ),
              }),
              ...(allowListArray.length > 0 && {
                allowList: Object.fromEntries(allowListArray.map(([key]) => [key, true])),
              }),
            },
          ];
        })()
      : [];
  const compoundWordsSeverity = compoundWordsSuggestedReplacements ? ERROR : OFF;

  // Legend:
  // 🔴 - NOT in recommended & unopinionated
  // 🟣 - NOT in unopinionated
  // 🟡 - only making sense for plain JS (functionality ~fully covered by TS)

  const mainConfig = configBuilder?.addConfig('unicorn');

  mainConfig
    ?.addRule('better-dom-traversing', ERROR)
    .addRule('catch-error-name', WARNING) // 🟣
    .addRule(
      'class-reference-in-static-methods',
      classReferenceInStaticMethodsStyle ? ERROR : OFF,
      classReferenceInStaticMethodsStyle
        ? [
            classReferenceInStaticMethodsStyle === 'thisAndSuper' ||
            classReferenceInStaticMethodsStyle === true
              ? {preferThis: true, preferSuper: true}
              : classReferenceInStaticMethodsStyle === 'identifiers'
                ? {preferThis: false, preferSuper: false}
                : classReferenceInStaticMethodsStyle,
          ]
        : [],
    ) // 🟣
    .addRule('consistent-arrow-return-style', OFF) // 🔴
    .addRule('consistent-assert', WARNING) // 🟣
    .addRule(
      'consistent-boolean-name',
      enforcePrefixForBooleanNames ? ERROR : OFF,
      consistentBooleanNameOptions,
    ) // 🟣
    .addRule('consistent-class-member-order', OFF) // 🟣
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('consistent-conditional-object-spread', ERROR) // 🟣
    .addRule('consistent-date-clone', ERROR)
    .addRule('consistent-destructuring', OFF) // 🔴
    .addRule('consistent-empty-array-spread', ERROR) // 🟣
    .addRule('consistent-existence-index-check', ERROR)
    .addRule('consistent-export-decorator-position', ERROR) // 🟣
    // TODO
    .addRule('consistent-function-scoping', ERROR) // 🟣
    .addRule('consistent-function-style', OFF) // 🔴
    .addRule('consistent-json-file-read', ERROR) // 🟣
    .addRule('consistent-optional-chaining', ERROR) // 🟡
    .addRule('consistent-template-literal-escape', ERROR) // 🟣
    .addRule('consistent-tuple-labels', ERROR) // 🟣
    .addRule('custom-error-definition', ERROR) // 🔴
    .addRule('default-export-style', ERROR) // 🟣
    .addRule(
      'dom-node-dataset',
      domDataAttributesStyle ? ERROR : OFF,
      domDataAttributesStyle ? [{preferAttributes: domDataAttributesStyle === 'attributes'}] : [],
    )
    .addRule('empty-brace-spaces', OFF) // 🟣
    .addRule('error-message', ERROR)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('explicit-length-check', ERROR) // 🟣
    .addRule(
      'explicit-timer-delay',
      explicitTimersDelay === false ? OFF : ERROR,
      explicitTimersDelay === false ? [] : [explicitTimersDelay === 'never' ? 'never' : 'always'],
    )
    .addRule('id-match', OFF) // 🔴
    .addRule('import-style', ERROR)
    .addRule('isolated-functions', OFF)
    .addRule('iteration-fallback-style', OFF) // 🔴
    .addRule('logical-assignment-operators', OFF) // 🟣
    .addRule(
      'max-nested-calls',
      maxNestedCalls > 0 ? ERROR : OFF,
      maxNestedCalls > 0 ? [{max: maxNestedCalls}] : [],
    ) // 🟣
    // TODO consider enable and/or make configurable in future
    .addRule('name-replacements', OFF) // 🟣
    .addRule('new-for-builtins', ERROR)
    .addRule('no-accessor-recursion', ERROR)
    .addRule('no-accidental-bitwise-operator', ERROR)
    .addRule('no-adjacent-block-comments', ERROR) // 🟣
    .addRule('no-anonymous-default-export', OFF) // Note: there's the same rule in import plugin
    .addRule('no-array-callback-reference', OFF) /** @aka no-fn-reference-in-iterator */ // 🟣
    .addRule('no-array-concat-in-loop', ERROR) // 🟣
    .addRule('no-array-fill-with-reference-type', ERROR)
    .addRule('no-array-from-fill', ERROR)
    .addRule('no-array-front-mutation', OFF) // 🔴
    .addRule('no-array-method-this-argument', ERROR)
    .addRule('no-array-reduce', OFF) /** @aka no-reduce */ // 🟣
    .addRule('no-array-reverse', ERROR)
    .addRule('no-array-sort', ERROR)
    .addRule('no-array-sort-for-min-max', ERROR)
    .addRule('no-array-splice', ERROR) // 🟣
    .addRule('no-asterisk-prefix-in-documentation-comments', OFF) // 🟣
    .addRule('no-async-iterator-callback', ERROR)
    // Also reports async cleanup that handles its own errors
    .addRule('no-async-promise-finally', OFF) // 🔴
    .addRule('no-await-expression-member', OFF) // 🟣
    .addRule('no-await-in-promise-methods', ERROR)
    .addRule('no-barrel-files', OFF) // 🔴
    .addRule('no-blob-to-file', ERROR)
    .addRule('no-boolean-sort-comparator', ERROR)
    .addRule('no-break-in-nested-loop', ERROR) // 🟣
    .addRule('no-canvas-to-image', ERROR)
    .addRule('no-caught-error-message-rewrite', ERROR) // 🔴
    .addRule('no-chained-comparison', ERROR)
    .addRule('no-collection-bracket-access', ERROR)
    .addRule('no-computed-property-existence-check', OFF) // 🟣
    .addRule('no-conflicting-constraints', ERROR)
    .addRule('no-confusing-array-splice', ERROR) // 🟣
    .addRule('no-confusing-array-with', ERROR) // 🟣
    .addRule('no-console-spaces', ERROR)
    .addRule('no-constant-zero-expression', ERROR)
    .addRule('no-declarations-before-early-exit', ERROR)
    .addRule('no-document-cookie', ERROR)
    .addRule('no-double-comparison', ERROR)
    .addRule('no-duplicate-if-branches', ERROR) // 🟣
    .addRule('no-duplicate-logical-operands', ERROR)
    .addRule('no-duplicate-loops', ERROR) // 🟣
    .addRule('no-duplicate-set-values', ERROR) // 🟣
    .addRule('no-empty-file', ERROR)
    .addRule('no-error-property-assignment', ERROR)
    .addRule('no-exports-in-scripts', ERROR)
    .addRule('no-for-each', OFF) /** @aka no-array-for-each */
    .addRule('no-for-loop', OFF) // 🟣
    .addRule('no-global-object-property-assignment', OFF) // 🟡
    .addRule('no-immediate-mutation', ERROR)
    .addRule('no-impossible-length-comparison', ERROR)
    .addRule('no-incomplete-accessor-override', ERROR)
    .addRule('no-incorrect-query-selector', ERROR) // 🟣
    .addRule('no-incorrect-template-string-interpolation', ERROR)
    .addRule('no-ineffective-csp-directives', ERROR)
    .addRule('no-instanceof-builtins', ERROR)
    .addRule('no-invalid-argument-count', ERROR)
    .addRule('no-invalid-boolean-attribute-value', ERROR)
    .addRule('no-invalid-character-comparison', ERROR)
    .addRule('no-invalid-dom-token', ERROR)
    .addRule('no-invalid-fetch-options', ERROR)
    .addRule('no-invalid-file-input-accept', ERROR)
    .addRule('no-invalid-integrity', ERROR)
    .addRule('no-invalid-intl-options', ERROR)
    .addRule('no-invalid-property-descriptor', ERROR)
    .addRule('no-invalid-remove-event-listener', ERROR)
    .addRule('no-invalid-response-options', ERROR)
    .addRule('no-invalid-style-set-property', ERROR)
    .addRule('no-invalid-temporal-arithmetic', ERROR)
    .addRule('no-invalid-url-protocol-comparison', ERROR)
    .addRule('no-invalid-well-known-symbol-methods', ERROR)
    .addRule('no-keyword-prefix', OFF) // 🔴
    .addRule('no-late-current-target-access', ERROR) // 🟣
    .addRule('no-late-event-control', ERROR) // 🟣
    .addRule('no-lonely-if', ERROR)
    .addRule('no-loop-iterable-mutation', ERROR) // 🟣
    // Passing `Infinity` doesn't work great with TypeScript
    .addRule('no-magic-array-flat-depth', OFF)
    .addRule('no-magic-escape-sequences', ERROR) // 🟣
    .addRule('no-manually-wrapped-comments', OFF) // 🟣
    .addRule('no-mismatched-map-key', ERROR) // 🟣
    .addRule(
      'no-misrefactored-assignment', // cspell:disable-line
      ERROR,
    )
    .addRule('no-missing-local-resource', OFF) // 🔴
    .addRule('no-multiple-promise-resolver-calls', ERROR)
    .addRule('no-named-default', ERROR)
    .addRule('no-negated-array-predicate', ERROR)
    .addRule('no-negated-comparison', ERROR)
    // "This is an improved version of the no-negated-condition ESLint rule that makes it
    // automatically fixable" - Unicorn docs
    .addRule('no-negated-condition', ERROR)
    .disableAnyRule('', 'no-negated-condition')
    .addRule('no-negation-in-equality-check', ERROR)
    .addRule('no-nested-ternary', OFF) // 🟣
    .addRule('no-new-array', ERROR)
    .addRule('no-new-buffer', ERROR)
    .addRule(
      'no-non-function-verb-prefix',
      functionPrefixesToDisallowForCallables?.length ? ERROR : OFF,
      functionPrefixesToDisallowForCallables?.length
        ? [{verbs: functionPrefixesToDisallowForCallables}]
        : [],
    ) // 🟣
    .addRule('no-nonstandard-builtin-properties', ERROR) // 🟡
    .addRule('no-null', OFF) // 🟣
    .addRule('no-object-as-default-parameter', ERROR)
    .addRule('no-object-methods-with-collections', ERROR) // 🟣
    .addRule('no-optional-chaining-on-undeclared-variable', ERROR) // 🟣🟡
    .addRule('no-prevent-default-in-passive-listener', ERROR)
    .addRule('no-process-exit', OFF) // Used in `node` config
    .addRule('no-redundant-comparison', ERROR)
    .addRule('no-repeated-call-wrappers', ERROR) // 🔴
    .addRule('no-return-array-push', ERROR) // 🟣
    .addRule('no-selector-as-dom-name', ERROR) // 🟣
    .addRule('no-shorthand-property-overrides', ERROR)
    .addRule('no-single-promise-in-promise-methods', ERROR)
    .addRule('no-static-only-class', ERROR)
    .addRule('no-subtraction-comparison', ERROR)
    .addRule('no-thenable', ERROR)
    .addRule('no-this-assignment', ERROR)
    .addRule('no-this-outside-of-class', OFF) // 🟣
    .addRule('no-top-level-assignment-in-function', OFF) // 🟣
    .addRule('no-top-level-side-effects', ERROR) // 🟣
    .addRule('no-transition-all', ERROR)
    .addRule('no-two-element-array-literal-loop', OFF) // 🔴
    .addRule('no-typeof-undefined', ERROR)
    .addRule('no-uncalled-method', ERROR) // 🟣
    .addRule('no-undeclared-class-members', ERROR) // 🟣🟡
    .addRule('no-unnecessary-array-flat-depth', ERROR)
    .addRule('no-unnecessary-array-flat-map', ERROR) // 🟣
    .addRule('no-unnecessary-array-splice-count', ERROR)
    .addRule('no-unnecessary-await', ERROR)
    .addRule('no-unnecessary-boolean-comparison', ERROR) // 🟣
    .addRule('no-unnecessary-default-arguments', ERROR) // 🔴
    .addRule('no-unnecessary-fetch-options', ERROR)
    .addRule('no-unnecessary-global-this', ERROR)
    .addRule('no-unnecessary-nested-ternary', ERROR)
    .addRule('no-unnecessary-parameters', ERROR) // 🟣
    .addRule('no-unnecessary-polyfills', ERROR)
    .addRule('no-unnecessary-slice-end', ERROR) /** @aka no-length-as-slice-end */
    .addRule('no-unnecessary-splice', ERROR) // 🟣
    .addRule('no-unnecessary-string-trim', ERROR)
    .addRule('no-unreadable-array-destructuring', OFF)
    .addRule('no-unreadable-for-of-expression', OFF) // 🟣
    .addRule('no-unreadable-iife', ERROR)
    .addRule('no-unreadable-new-expression', OFF) // 🔴
    .addRule('no-unreadable-object-destructuring', OFF)
    .addRule('no-unsafe-buffer-conversion', ERROR)
    .addRule('no-unsafe-dom-html', OFF) // 🔴
    .addRule('no-unsafe-json-serialization', ERROR) // 🟣
    .addRule('no-unsafe-promise-all-settled-values', ERROR)
    .addRule('no-unsafe-property-key', ERROR) // 🟣🟡
    .addRule('no-unsafe-sqlite-interpolation', ERROR)
    .addRule('no-unsafe-string-replacement', ERROR) // 🟣
    .addRule('no-unused-builtin-method-return', ERROR)
    .addRule('no-unused-iterator-helper', ERROR)
    .addRule('no-unused-properties', OFF) // 🔴
    .addRule('no-url-in-search-params', ERROR)
    .addRule('no-useless-boolean-cast', ERROR)
    .addRule('no-useless-coercion', ERROR)
    .addRule('no-useless-collection-argument', ERROR)
    .addRule('no-useless-compound-assignment', ERROR)
    .addRule('no-useless-concat', ERROR)
    .addRule('no-useless-continue', ERROR)
    .addRule('no-useless-delete-check', ERROR)
    .addRule('no-useless-else', ERROR) // 🟣
    .addRule('no-useless-error-capture-stack-trace', ERROR)
    .addRule('no-useless-fallback-in-spread', ERROR)
    .addRule('no-useless-iterator-to-array', ERROR)
    .addRule('no-useless-length-check', ERROR)
    .addRule('no-useless-logical-operand', ERROR)
    .addRule('no-useless-override', ERROR)
    .addRule('no-useless-promise-resolve-reject', ERROR)
    .addRule('no-useless-re-export', ERROR)
    .addRule('no-useless-recursion', ERROR) // 🟣
    .addRule('no-useless-set-construction', ERROR)
    .addRule('no-useless-spread', ERROR)
    .addRule('no-useless-switch-case', ERROR)
    .addRule('no-useless-template-literals', ERROR)
    .addRule('no-useless-undefined', ERROR, [
      {checkArguments: false, checkArrowFunctionBody: false},
    ])
    .addRule('no-using-resource-escape', ERROR)
    .addRule('no-xor-as-exponentiation', ERROR)
    .addRule('no-zero-fractions', ERROR)
    .addRule('number-literal-case', OFF) // 🟣
    .addRule('numeric-separators-style', ERROR, [{onlyIfContainsSeparator: true}])
    .addRule('operator-assignment', OFF); // 🟣

  const numberProperties =
    optionsResolved.numberProperties === true
      ? DEFAULT_NUMBER_PROPERTIES
      : optionsResolved.numberProperties || null;

  const textEncodingSeverity = enforceTextEncodingCaseAndNotation ? ERROR : OFF;

  const textEncodingOptions: GetRuleOptions<'unicorn', 'text-encoding-identifier-case', 'all'> =
    enforceTextEncodingCaseAndNotation
      ? [{withDash: enforceTextEncodingCaseAndNotation === 'dash'}]
      : [];

  const namedReferencesSeverity = preferNamedCharacterReferences ? ERROR : OFF;

  const namedReferencesOptions: GetRuleOptions<
    'unicorn',
    'prefer-named-character-references',
    'all'
  > = preferNamedCharacterReferences
    ? [
        {
          checkStrings: true,
          ...(preferNamedCharacterReferences !== true && preferNamedCharacterReferences),
        },
      ]
    : [];

  mainConfig
    ?.addRule('prefer-abort-signal-any', ERROR) // 🟣
    .addRule('prefer-abort-signal-timeout', ERROR) // 🟣
    .addRule('prefer-add-event-listener', ERROR)
    .addRule('prefer-add-event-listener-options', ERROR)
    .addRule('prefer-aggregate-error', ERROR)
    .addRule('prefer-array-find', ERROR)
    .addRule('prefer-array-flat', ERROR)
    .addRule('prefer-array-flat-map', ERROR) /** @aka prefer-flat-map */
    .addRule('prefer-array-from-async', ERROR) // 🟣
    .addRule('prefer-array-from-map', ERROR)
    .addRule('prefer-array-from-range', ERROR)
    .addRule('prefer-array-index-of', ERROR)
    .addRule('prefer-array-iterable-methods', ERROR) // 🟣
    .addRule('prefer-array-last-methods', ERROR)
    .addRule('prefer-array-slice', ERROR) // 🟣
    .addRule('prefer-array-some', ERROR)
    .addRule('prefer-at', ERROR)
    .addRule('prefer-await', OFF)
    .addRule('prefer-bigint-literals', ERROR)
    .addRule('prefer-blob-reading-methods', ERROR)
    .addRule('prefer-block-statement-over-iife', ERROR)
    .addRule('prefer-boolean-return', ERROR)
    .addRule('prefer-class-fields', ERROR)
    .addRule('prefer-classlist-toggle', ERROR)
    .addRule('prefer-code-point', ERROR)
    .addRule('prefer-combined-guards', ERROR) // 🟣
    .addRule('prefer-continue', ERROR) // 🟣
    .addRule('prefer-date-now', ERROR)
    .addRule('prefer-default-parameters', ERROR)
    .addRule('prefer-direct-iteration', ERROR)
    // TODO consider enabling by default once `using` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using
    .addRule('prefer-dispose', OFF) // 🔴
    .addRule('prefer-dom-node-append', ERROR) /** @aka prefer-node-append */
    .addRule('prefer-dom-node-html-methods', OFF) // 🔴
    .addRule('prefer-dom-node-remove', ERROR) /** @aka prefer-node-remove */
    .addRule('prefer-dom-node-replace-children', ERROR)
    .addRule('prefer-dom-node-text-content', OFF) /** @aka prefer-text-content */
    .addRule('prefer-early-return', ERROR, [{checkShortBodies: true /* Default: false */}])
    .addRule('prefer-else-if', OFF) // 🟣
    // TODO consider enabling by default once `Error.isError` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/isError
    .addRule('prefer-error-is-error', OFF) // 🔴
    .addRule('prefer-escaped-irregular-whitespace', ERROR)
    .addRule('prefer-event-target', ERROR)
    .addRule('prefer-export-from', ERROR) // 🟣
    .addRule('prefer-flat-math-min-max', ERROR)
    .addRule('prefer-get-or-insert-computed', ERROR) // 🟣
    .addRule(
      'prefer-global-number-constants',
      typeof numberProperties === 'object' && numberProperties?.constants === 'global'
        ? ERROR
        : OFF,
    )
    .addRule('prefer-global-this', OFF)
    .addRule('prefer-group-by', OFF)
    .addRule('prefer-has-check', ERROR)
    .addRule('prefer-hoisting-branch-code', ERROR) // 🟣
    .addRule('prefer-identifier-import-export-specifiers', ERROR)
    .addRule('prefer-import-meta-properties', ERROR) // 🔴
    .addRule('prefer-includes', ERROR)
    .addRule(
      'prefer-includes-over-repeated-comparisons',
      minComparisonsToPreferArrayIncludes > 1 ? ERROR : OFF,
      minComparisonsToPreferArrayIncludes > 1
        ? [{minimumComparisons: minComparisonsToPreferArrayIncludes}]
        : [],
    )
    .addRule('prefer-iterable-in-constructor', ERROR)
    .addRule('prefer-iterator-concat', OFF) // 🔴
    .addRule('prefer-iterator-helpers', ERROR)
    // TODO consider enabling by default once `Iterator#toArray` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/toArray
    .addRule('prefer-iterator-to-array', OFF) // 🟣
    .addRule('prefer-iterator-to-array-at-end', ERROR)
    // TODO consider enabling by default once `Iterator.zip` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/zip
    .addRule('prefer-iterator-zip', OFF) // 🟣
    .addRule('prefer-json-import', OFF) // 🔴
    .addRule('prefer-keyboard-event-key', ERROR) /** @aka prefer-event-key */
    .addRule('prefer-literal-ascii', ERROR)
    .addRule('prefer-location-assign', ERROR) // 🟣
    .addRule('prefer-logical-operator-over-ternary', ERROR)
    .addRule('prefer-map-from-entries', ERROR)
    .addRule('prefer-map-get', ERROR) // 🟣
    .addRule('prefer-math-abs', ERROR)
    .addRule('prefer-math-constants', ERROR)
    .addRule('prefer-math-min-max', ERROR)
    .addRule('prefer-math-trunc', ERROR)
    .addRule('prefer-minimal-ternary', ERROR)
    .addRule('prefer-modern-dom-apis', ERROR)
    .addRule('prefer-modern-math-apis', ERROR)
    .addRule('prefer-module', OFF)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions) // 🟣
    .addRule('prefer-native-coercion-functions', ERROR)
    .addRule('prefer-negative-index', ERROR)
    .addRule('prefer-node-protocol', OFF) // `n/prefer-node-protocol` seems to be better as it checks supported node versions
    .addRule('prefer-number-coercion', OFF)
    .addRule('prefer-number-is-safe-integer', ERROR) // 🟣
    .addRule(
      'prefer-number-properties',
      numberProperties === 'namespace' ||
        numberProperties?.methods === 'namespace' ||
        numberProperties?.constants === 'namespace' ||
        (typeof numberProperties?.constants === 'object' &&
          Object.values(numberProperties.constants).some(
            (style) =>
              // eslint-disable-next-line ts/no-unnecessary-condition -- Only a single value is supported for now
              style === 'namespace',
          ))
        ? ERROR
        : OFF,
      numberProperties
        ? [
            {
              ...((numberProperties === 'namespace' ||
                numberProperties.constants === 'namespace' ||
                (typeof numberProperties.constants === 'object' &&
                  numberProperties.constants.positiveAndNegativeInfinity === 'namespace')) && {
                checkInfinity: true,
              }),
              ...((numberProperties === 'namespace' ||
                numberProperties.constants === 'namespace' ||
                (typeof numberProperties.constants === 'object' &&
                  numberProperties.constants.nan === 'namespace')) && {
                checkNaN: true,
              }),
            },
          ]
        : [],
    )
    .addRule('prefer-object-define-properties', ERROR)
    .addRule('prefer-object-destructuring-defaults', ERROR) // 🟣
    .addRule('prefer-object-from-entries', ERROR)
    .addRule('prefer-object-iterable-methods', ERROR)
    .addRule('prefer-observer-apis', ERROR) // 🟣
    .addRule('prefer-optional-catch-binding', ERROR)
    .addRule('prefer-options-parameter', ERROR) // 🟣
    .addRule('prefer-path2d', ERROR)
    .addRule('prefer-private-class-fields', ERROR) // 🟣
    .addRule('prefer-promise-static-methods', ERROR)
    // TODO enable when becomes baseline widely available or close to that:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try
    .addRule('prefer-promise-try', OFF) // 🟣
    .addRule('prefer-promise-with-resolvers', ERROR)
    .addRule('prefer-prototype-methods', ERROR)
    .addRule('prefer-query-selector', OFF) // 🟣
    .addRule('prefer-queue-microtask', ERROR)
    .addRule('prefer-reflect-apply', ERROR)
    // TODO enable when becomes baseline widely available or close to that:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape
    .addRule('prefer-regexp-escape', OFF) // 🔴
    // Off like the rules of the same name in the `regexp`, `sonar` and `ts` configs
    .addRule('prefer-regexp-exec', OFF) // 🟣
    .addRule('prefer-regexp-test', ERROR)
    .addRule('prefer-response-static-json', ERROR)
    .addRule('prefer-scoped-selector', ERROR) // 🟣
    .addRule('prefer-set-has', ERROR)
    .addRule('prefer-set-methods', ERROR) // 🟣
    .addRule('prefer-set-size', ERROR)
    .addRule('prefer-short-arrow-method', ERROR) // 🟣
    .addRule('prefer-short-escape-sequences', ERROR)
    .addRule('prefer-simple-condition-first', ERROR)
    .addRule('prefer-simple-sort-comparator', ERROR)
    .addRule('prefer-simplified-conditions', ERROR)
    .addRule('prefer-single-array-predicate', ERROR)
    .addRule('prefer-single-call', ERROR) /** @aka no-array-push-push */
    .addRule('prefer-single-object-destructuring', ERROR) // 🟣
    .addRule('prefer-single-replace', ERROR)
    .addRule('prefer-smaller-scope', ERROR) // 🟣
    .addRule('prefer-split-limit', ERROR)
    .addRule('prefer-spread', ERROR) // 🟣
    .addRule('prefer-string-coercion', ERROR) // 🟣
    .addRule('prefer-string-match-all', ERROR)
    .addRule('prefer-string-pad-start-end', ERROR)
    .addRule('prefer-string-raw', ERROR)
    .addRule(
      'prefer-string-repeat',
      minWhitespaceRepetitionsToPreferStringRepeat > 1 ? ERROR : OFF,
      minWhitespaceRepetitionsToPreferStringRepeat > 1
        ? [{minimumRepetitions: minWhitespaceRepetitionsToPreferStringRepeat}]
        : [],
    )
    .addRule('prefer-string-replace-all', ERROR) /** @aka prefer-replace-all */
    .addRule('prefer-string-slice', ERROR)
    .addRule('prefer-string-starts-ends-with', ERROR) /** @aka prefer-starts-ends-with */
    .addRule('prefer-string-trim-start-end', ERROR) /** @aka prefer-trim-start-end */
    .addRule('prefer-structured-clone', ERROR)
    .addRule('prefer-switch', ERROR, [{minimumCases: 4, emptyDefaultCase: 'do-nothing-comment'}])
    .addRule('prefer-temporal', OFF) // 🔴
    .addRule('prefer-temporal-conversion', ERROR)
    .addRule('prefer-ternary', ERROR, [
      // A multi-line ternary replacing an early return guard reads worse than the guard
      'only-single-line',
    ])
    .addRule('prefer-then-catch', ERROR) // 🟣
    .addRule('prefer-toggle-attribute', OFF)
    .addRule('prefer-top-level-await', OFF)
    .addRule('prefer-type-error', ERROR)
    .addRule('prefer-type-literal-last', OFF)
    // TODO consider enabling by default once `Uint8Array#toBase64` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64
    .addRule('prefer-uint8array-base64', OFF)
    // TODO consider enabling by default once `Uint8Array#toHex` is Baseline widely available:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex
    .addRule('prefer-uint8array-hex', OFF) // 🔴
    .addRule('prefer-unary-minus', ERROR)
    .addRule('prefer-unicode-code-point-escapes', ERROR)
    .addRule('prefer-url-can-parse', ERROR)
    .addRule('prefer-url-href', ERROR)
    .addRule('prefer-url-search-parameters', ERROR)
    .addRule('prefer-while-loop-condition', ERROR)
    .addRule('relative-url-style', ERROR, ['always'])
    .addRule('require-array-join-separator', ERROR)
    .addRule('require-array-sort-compare', OFF)
    .addRule('require-css-escape', ERROR)
    .addRule('require-frontmatter-fields', ERROR) // 🔴
    .addRule('require-module-attributes', ERROR)
    .addRule('require-module-specifiers', ERROR)
    .addRule('require-number-to-fixed-digits-argument', ERROR)
    .addRule('require-passive-events', ERROR)
    .addRule('require-post-message-target-origin', OFF) // 🔴
    .addRule('require-proxy-trap-boolean-return', ERROR)
    .addRule('require-spread-parentheses', ERROR) // 🟣
    .addRule('require-text-decoder-streaming', ERROR)
    .addRule('single-line-block-comment-style', OFF) // 🔴
    .addRule('string-content', OFF) // 🔴
    .addRule('switch-case-braces', ERROR) // 🟣
    .addRule('switch-case-break-position', ERROR) // 🟣
    .addRule('template-indent', ERROR) // 🟣
    .addRule('text-encoding-identifier-case', textEncodingSeverity, textEncodingOptions)
    .addRule('throw-new-error', ERROR)
    .addRule('try-complexity', OFF) // 🔴
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        objectKeysUnsafe(RULE_CATEGORIES_PER_LANGUAGE).some(
          (languageId) =>
            languageId !== 'js' &&
            arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE[languageId], ruleName),
        ),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderAnyLanguage = context.createConfigBuilder(configAnyLanguage, 'unicorn');
  configBuilderAnyLanguage
    ?.addConfig([
      'unicorn/any-language',
      {
        ignoresInternal: false,
      },
    ])
    .addRule('comment-content', OFF) // 🔴
    .addRule('filename-case', OFF) // 🟣
    .addRule('no-abusive-eslint-disable', ERROR)
    .addRule('no-leading-empty-lines', ERROR) // 🟣
    .addRule('prefer-https', OFF) // 🟣
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.anyLanguage, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderCss = context.createConfigBuilder(configCss, 'unicorn');
  configBuilderCss
    ?.addConfig([
      'unicorn/css',
      {
        filesDefault: [GLOB_CSS],
        parseWith: 'css',
        // `no-transition-all` optionally uses type information, which CSS files never have
        skipTypeInfoSplit: true,
      },
    ])
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('empty-brace-spaces', OFF)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('id-match', OFF)
    .addRule('indent', OFF) // 🔴
    .addRule('name-replacements', OFF)
    .addRule('no-adjacent-block-comments', ERROR)
    .addRule('no-asterisk-prefix-in-documentation-comments', OFF)
    .addRule('no-conflicting-constraints', ERROR)
    .addRule('no-empty-file', ERROR)
    .addRule('no-loss-of-precision', ERROR) // 🔴
    .addRule('no-manually-wrapped-comments', OFF)
    .addRule('no-missing-local-resource', OFF)
    .addRule('no-shorthand-property-overrides', ERROR)
    .addRule('no-transition-all', ERROR)
    .addRule('no-zero-fractions', ERROR)
    .addRule('number-literal-case', OFF)
    .addRule('prefer-literal-ascii', ERROR)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('relative-url-style', ERROR, ['always'])
    .addRule('single-line-block-comment-style', OFF)
    .addRule('string-content', OFF)
    .addRule('text-encoding-identifier-case', textEncodingSeverity, textEncodingOptions)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.css, ruleName),
    })
    .addOverrides();

  const configBuilderHtml = context.createConfigBuilder(configHtml, 'unicorn');
  configBuilderHtml
    ?.addConfig([
      'unicorn/html',
      {
        filesDefault: [GLOB_HTM_HTML],
        parseWith: 'html',
      },
    ])
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('id-match', OFF)
    .addRule('name-replacements', OFF)
    .addRule('no-conflicting-constraints', ERROR)
    .addRule('no-empty-file', ERROR)
    .addRule('no-ineffective-csp-directives', ERROR)
    .addRule('no-invalid-file-input-accept', ERROR)
    .addRule('no-invalid-integrity', ERROR)
    .addRule('no-missing-local-resource', OFF)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('relative-url-style', ERROR, ['always'])
    .addRule('text-encoding-identifier-case', textEncodingSeverity, textEncodingOptions)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.html, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderJson = context.createConfigBuilder(configJson, 'unicorn');
  configBuilderJson
    ?.addConfig([
      'unicorn/json',
      {
        filesDefault: [GLOB_JSON, GLOB_JSONC, GLOB_JSON5],
        parsingIgnoresInheritedFrom: ['json', 'jsonc'],
      },
    ])
    .addRule('comma-spacing', OFF) // 🔴
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('empty-brace-spaces', OFF)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('indent', OFF) // 🔴
    .addRule('key-name-casing', OFF) // 🔴
    .addRule('name-replacements', OFF)
    .addRule('no-adjacent-block-comments', ERROR)
    .addRule('no-asterisk-prefix-in-documentation-comments', OFF)
    .addRule('no-empty-file', ERROR)
    .addRule('no-loss-of-precision', ERROR) // 🔴
    .addRule('no-manually-wrapped-comments', OFF)
    .addRule('no-zero-fractions', ERROR)
    .addRule('number-literal-case', OFF)
    .addRule('prefer-escaped-irregular-whitespace', ERROR)
    .addRule('prefer-literal-ascii', ERROR)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('prefer-short-escape-sequences', ERROR)
    .addRule('single-line-block-comment-style', OFF)
    .addRule('string-content', OFF)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.json, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderMarkdown = context.createConfigBuilder(configMarkdown, 'unicorn');
  configBuilderMarkdown
    ?.addConfig([
      'unicorn/markdown',
      {
        filesDefault: [GLOB_MARKDOWN, GLOB_MDX],
        parsingIgnoresInheritedFrom: ['markdown', 'mdx'],
      },
    ])
    .addRule('expiring-todo-comments', ERROR)
    .addRule('name-replacements', OFF)
    .addRule('no-empty-file', ERROR)
    .addRule('no-empty-link-text', ERROR) // 🔴
    .addRule('no-javascript-url', ERROR) // 🔴
    .addRule('no-missing-local-resource', OFF)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('relative-url-style', ERROR, ['always'])
    .addRule('require-frontmatter-fields', ERROR)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.markdown, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderSoml = context.createConfigBuilder(configSoml, 'unicorn');
  configBuilderSoml
    ?.addConfig([
      'unicorn/soml',
      {
        filesDefault: [GLOB_SOML],
        parsingIgnoresInheritedFrom: ['soml'],
      },
    ])
    .addRule('comma-spacing', OFF) // 🔴
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('empty-brace-spaces', OFF)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('key-name-casing', OFF) // 🔴
    .addRule('name-replacements', OFF)
    .addRule('no-adjacent-block-comments', ERROR)
    .addRule('no-asterisk-prefix-in-documentation-comments', OFF)
    // Covered by `soml/no-loss-of-precision`
    .addRule('no-loss-of-precision', OFF) // 🔴
    .addRule('no-manually-wrapped-comments', OFF)
    // Covered by `soml/no-float-trailing-zeros`, also suggesting a string for `3.10`-like versions
    .addRule('no-zero-fractions', OFF)
    .addRule('number-literal-case', OFF)
    // Covered by `soml/numeric-separators-style`
    .addRule('numeric-separators-style', OFF)
    // Covered by `soml/no-invisible-characters`
    .addRule('prefer-escaped-irregular-whitespace', OFF)
    .addRule('prefer-literal-ascii', ERROR)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('prefer-short-escape-sequences', ERROR)
    .addRule('single-line-block-comment-style', OFF)
    .addRule('string-content', OFF)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.soml, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderToml = context.createConfigBuilder(configToml, 'unicorn');
  configBuilderToml
    ?.addConfig([
      'unicorn/toml',
      {
        filesDefault: [GLOB_TOML],
        parsingIgnoresInheritedFrom: ['toml'],
      },
    ])
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('empty-brace-spaces', OFF)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('key-name-casing', OFF) // 🔴
    .addRule('name-replacements', OFF)
    .addRule('no-empty-file', ERROR)
    .addRule('no-loss-of-precision', ERROR) // 🔴
    .addRule('no-manually-wrapped-comments', OFF)
    .addRule('no-zero-fractions', ERROR)
    .addRule('number-literal-case', OFF)
    .addRule('numeric-separators-style', ERROR, [{onlyIfContainsSeparator: true}])
    .addRule('prefer-escaped-irregular-whitespace', ERROR)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('prefer-short-escape-sequences', ERROR)
    .addRule('string-content', OFF)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.toml, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderYaml = context.createConfigBuilder(configYaml, 'unicorn');
  configBuilderYaml
    ?.addConfig([
      'unicorn/yaml',
      {
        filesDefault: [GLOB_YML_YAML],
        parsingIgnoresInheritedFrom: ['yaml'],
      },
    ])
    .addRule('consistent-compound-words', compoundWordsSeverity, compoundWordsOptions)
    .addRule('empty-brace-spaces', OFF)
    .addRule('escape-case', ERROR)
    .addRule('expiring-todo-comments', ERROR)
    .addRule('key-name-casing', OFF) // 🔴
    .addRule('name-replacements', OFF)
    // Covered by `yaml/no-empty-document`, which also reports empty and comment-only files
    .addRule('no-empty-file', OFF)
    .addRule('no-manually-wrapped-comments', OFF)
    // Unquoted `3.10` is the float `3.1`, so the fix would hide a version meant to be a string
    .addRule('no-zero-fractions', OFF)
    .addRule('number-literal-case', OFF)
    .addRule('prefer-named-character-references', namedReferencesSeverity, namedReferencesOptions)
    .addRule('string-content', OFF)
    .enableConfigTesterForPlugin('unicorn', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(RULE_CATEGORIES_PER_LANGUAGE.yaml, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  // In components, `</script>` ends the script even inside of a string, and the fixes of these rules
  // would undo the usual ways to avoid that, like `'</scr' + 'ipt>'` and `'\x3C/script>'`
  const componentFiles = [
    ...(configsMeta.svelte.enabled ? [GLOB_SVELTE] : []),
    ...(configsMeta.vue.enabled ? [GLOB_VUE] : []),
  ];
  const configBuilderComponents = context.createConfigBuilder(componentFiles.length > 0, 'unicorn');
  configBuilderComponents
    ?.addConfig([
      'unicorn/components',
      {
        filesDefault: componentFiles,
      },
    ])
    .addRule('no-useless-concat', OFF)
    .addRule('prefer-literal-ascii', OFF);

  // Each `<script>` tag is linted as a file of its own, so an empty one would be reported
  const configBuilderHtmlScripts = context.createConfigBuilder(
    configsMeta.htmlScripts.enabled,
    'unicorn',
  );
  configBuilderHtmlScripts
    ?.addConfig([
      'unicorn/html-scripts',
      {
        filesDefault: [GLOB_HTML_SCRIPTS],
      },
    ])
    .addRule('no-empty-file', OFF);
});
