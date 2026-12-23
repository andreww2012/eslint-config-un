import {ERROR, GLOB_JS_TS_EXTENSION, OFF, WARNING} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import type {ConditionalKeys, NonEmptyTuple} from '../types';
import {
  allUnionMembers,
  arrayIncludes,
  getKeysOfTruthyValues,
  isArray,
  objectFromKeys,
} from '../utils';
import {generateDefaultTestFiles} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-eslint-plugin`](https://npmx.dev/eslint-plugin-eslint-plugin) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `eslint-plugin` property of the `settings` flat config option
 * @see https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/README.md#settings
 */
export interface EslintPluginPluginSettings {
  /**
   * The names allowed for the `RuleTester` constructors.
   * A string must match the whole name, a regular expression is tested against it.
   * Must not be empty, the plugin throws otherwise
   * @default ['RuleTester']
   * @see https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/README.md#ruletesterconstructors
   */
  ruleTesterConstructors?: NonEmptyTuple<string | RegExp>;
}

const ESLINT_PLUGIN_TESTING_RELATED_RULES = RULE_CATEGORIES_PER_PLUGIN['eslint-plugin'].tests;

type SchemaCompletenessCheck = keyof (GetRuleOptions<
  'eslint-plugin',
  'no-incomplete-meta-schema'
>['checks'] & {});

/**
 * An ESLint plugin for linting ESLint plugins.
 *
 * 📁 Default `files`: all files
 */
export interface EslintPluginEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'eslint-plugin'> {
  /**
   * Includes rules for ESLint rule test files.
   *
   * 📁 Default `files`:
   * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s</code>
   * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s</code>
   * @default false
   */
  configRuleTests?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<
          UnRulesConfigPartial<'eslint-plugin'>,
          `eslint-plugin/${(typeof ESLINT_PLUGIN_TESTING_RELATED_RULES)[number]}`
        >
      >;

  /**
   * Enforce or disallow certain `meta` object properties.
   * Will be merged with the default value.
   *
   * Affected rules:
   * - `replacedBy`:
   *   [`eslint-plugin/no-meta-replaced-by`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-meta-replaced-by.md)
   * - `schemaDefaultProperties`:
   *   [`eslint-plugin/no-meta-schema-default`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-meta-schema-default.md)
   * - `defaultOptions`:
   *   [`eslint-plugin/require-meta-default-options`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-default-options.md)
   * - `docsDescription`:
   *   [`eslint-plugin/require-meta-docs-description`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-description.md)
   * - `docsRecommended`:
   *   [`eslint-plugin/require-meta-docs-recommended`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-recommended.md)
   * - `docsUrl`:
   *   [`eslint-plugin/require-meta-docs-url`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-url.md)
   * - `fixable`:
   *   [`eslint-plugin/require-meta-fixable`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-fixable.md)
   * - `hasSuggestions`:
   *   [`eslint-plugin/require-meta-has-suggestions`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-has-suggestions.md)
   * - `languages`:
   *   [`eslint-plugin/require-meta-languages`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-languages.md)
   * - `schema`:
   *   [`eslint-plugin/require-meta-schema`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-schema.md)
   * - `schemaDescriptions`:
   *   [`eslint-plugin/require-meta-schema-description`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-schema-description.md)
   * - `type`:
   *   [`eslint-plugin/require-meta-type`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-type.md)
   * @default {fixable: 'enforce', hasSuggestions: 'enforce', schema: 'enforce', type: 'enforce'}
   */
  metaProperties?: Partial<
    Record<'replacedBy' | 'schemaDefaultProperties', 'disallow' | 'not-disallow'> &
      Record<
        | 'defaultOptions'
        | 'docsDescription'
        | 'docsRecommended'
        | 'docsUrl'
        | 'fixable'
        | 'hasSuggestions'
        | 'languages'
        | 'schema'
        | 'schemaDescriptions'
        | 'type',
        'enforce' | 'not-enforce'
      >
  >;

  /**
   * Which completeness checks to enforce for rule options schemas, i.e. which policies a schema
   * must state explicitly instead of relying on JSON Schema defaults.
   *
   * Possible values:
   * - `true`: enforce the default list of checks;
   * - `false`: do not enforce any check, effectively disabling the rule;
   * - `'all'`: enforce all the checks (the rule's own default);
   * - array form completely overrides the default list, and an empty one is the same as `false`;
   * - object form will be merged with the default list.
   *
   * Affected rule:
   * - [`eslint-plugin/no-incomplete-meta-schema`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-incomplete-meta-schema.md)
   * @default {explicitAdditionalProperties: true}
   */
  schemaCompletenessChecks?: boolean | 'all' | ArrayOrBooleanRecord<SchemaCompletenessCheck>;
}

const SCHEMA_COMPLETENESS_CHECKS = allUnionMembers<SchemaCompletenessCheck, {readonly: true}>()([
  'boundedTuples',
  'explicitAdditionalProperties',
  'explicitItems',
  'typedItems',
]);

// ⚠️ DO NOT FORGET to sync this list with the corresponding option's jsdoc
const DEFAULT_SCHEMA_COMPLETENESS_CHECKS: Readonly<
  Partial<Record<SchemaCompletenessCheck, boolean>>
> = {
  explicitAdditionalProperties: true,
};

export default defineUnConfig<EslintPluginEslintConfigOptions>(
  'eslintPlugin',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configRuleTests: false,
    schemaCompletenessChecks: true,
  });

  const {configRuleTests, metaProperties = {}, schemaCompletenessChecks} = optionsResolved;

  const schemaCompletenessChecksEnabled = new Set<string>(
    schemaCompletenessChecks === 'all'
      ? SCHEMA_COMPLETENESS_CHECKS
      : schemaCompletenessChecks
        ? getKeysOfTruthyValues(
            isArray(schemaCompletenessChecks)
              ? schemaCompletenessChecks
              : {
                  ...DEFAULT_SCHEMA_COMPLETENESS_CHECKS,
                  ...(schemaCompletenessChecks !== true && schemaCompletenessChecks),
                },
          )
        : [],
  );

  const pluginSettings = context.getPluginSettings('eslint-plugin');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'eslint-plugin');

  const getRuleDisallowingMetaPropertySeverity = (
    property: ConditionalKeys<
      EslintPluginEslintConfigOptions['metaProperties'] & {},
      'disallow' | 'not-disallow' | undefined
    >,
  ) => (metaProperties[property] === 'disallow' ? ERROR : OFF);
  const getRuleEnforcingMetaPropertySeverity = (
    property: ConditionalKeys<
      EslintPluginEslintConfigOptions['metaProperties'] & {},
      'enforce' | 'not-enforce' | undefined
    >,
    defaultValue?: 'enforce' | 'not-enforce',
  ) => ((metaProperties[property] || defaultValue) === 'enforce' ? ERROR : OFF);

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'eslint-plugin',
      {
        settings: {
          'eslint-plugin': pluginSettings,
        },
      },
    ])
    .addRule('fixer-return', ERROR) // 🟢
    .addRule('meta-property-ordering', ERROR)
    .addRule('no-deprecated-context-methods', ERROR) // 🟢
    .addRule('no-deprecated-report-api', ERROR) // 🟢
    .addRule(
      'no-incomplete-meta-schema',
      schemaCompletenessChecksEnabled.size > 0 ? ERROR : OFF,
      schemaCompletenessChecksEnabled.size > 0
        ? [
            {
              checks: objectFromKeys(SCHEMA_COMPLETENESS_CHECKS, (check) =>
                schemaCompletenessChecksEnabled.has(check),
              ),
            },
          ]
        : [],
    )
    .addRule('no-incorrect-meta-schema', ERROR)
    .addRule('no-matching-violation-suggest-message-ids', ERROR)
    // `meta.deprecated` supported since ESLint 9.21.0
    .addRule('no-meta-replaced-by', getRuleDisallowingMetaPropertySeverity('replacedBy')) // 🟢(since 7.0.0)
    // `meta.defaultOptions` supported since ESLint 9.15.0
    .addRule(
      'no-meta-schema-default',
      getRuleDisallowingMetaPropertySeverity('schemaDefaultProperties'),
    ) // 🟢(since 7.0.0)
    .addRule('no-missing-message-ids', ERROR) // 🟢
    .addRule('no-missing-placeholders', ERROR) // 🟢
    .addRule('no-property-in-node', ERROR)
    .addRule('no-unused-message-ids', ERROR) // 🟢
    .addRule('no-unused-placeholders', ERROR) // 🟢
    .addRule('no-useless-token-range', ERROR) // 🟢
    .addRule('prefer-message-ids', ERROR) // 🟢
    .addRule('prefer-object-rule', ERROR) // 🟢
    .addRule('prefer-placeholders', ERROR)
    .addRule('prefer-replace-text', ERROR)
    .addRule('report-message-format', ERROR, [`^[A-Z'"\`{]`])
    // ESLint >=9.15.0
    .addRule('require-meta-default-options', getRuleEnforcingMetaPropertySeverity('defaultOptions')) // 🟢(since 7.0.0)
    .addRule(
      'require-meta-docs-description',
      getRuleEnforcingMetaPropertySeverity('docsDescription'),
    )
    .addRule(
      'require-meta-docs-recommended',
      getRuleEnforcingMetaPropertySeverity('docsRecommended'),
    )
    .addRule('require-meta-docs-url', getRuleEnforcingMetaPropertySeverity('docsUrl'))
    .addRule('require-meta-fixable', getRuleEnforcingMetaPropertySeverity('fixable', 'enforce')) // 🟢
    .addRule(
      'require-meta-has-suggestions',
      getRuleEnforcingMetaPropertySeverity('hasSuggestions', 'enforce'),
    ) // 🟢
    .addRule(
      'require-meta-languages',
      getRuleEnforcingMetaPropertySeverity('languages', 'not-enforce'),
    )
    .addRule('require-meta-schema', getRuleEnforcingMetaPropertySeverity('schema', 'enforce')) // 🟢
    .addRule(
      'require-meta-schema-description',
      getRuleEnforcingMetaPropertySeverity('schemaDescriptions'),
    ) // 🟢(since 7.0.0)
    .addRule('require-meta-type', getRuleEnforcingMetaPropertySeverity('type', 'enforce')) // 🟢
    .enableConfigTesterForPlugin('eslint-plugin', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        arrayIncludes(ESLINT_PLUGIN_TESTING_RELATED_RULES, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();

  const configBuilderRuleTests = context.createConfigBuilder(configRuleTests, 'eslint-plugin');

  configBuilderRuleTests
    ?.addConfig([
      'eslint-plugin/rule-tests',
      {
        filesDefault: generateDefaultTestFiles(GLOB_JS_TS_EXTENSION),
        settings: {
          'eslint-plugin': pluginSettings,
        },
      },
    ])
    .addRule('consistent-output', ERROR)
    .addRule('no-identical-tests', ERROR) // 🟢
    .addRule('no-only-tests', ERROR) // 🟢
    .addRule('prefer-output-null', ERROR) // 🟢
    .addRule('require-test-case-name', ERROR, [
      {require: 'objects-with-config'} /** Default: objects-with-config */,
    ])
    .addRule('require-test-error-positions', WARNING)
    .addRule('test-case-property-ordering', ERROR)
    .addRule('test-case-shorthand-strings', ERROR)
    .addRule('unique-test-case-names', ERROR)
    .enableConfigTesterForPlugin('eslint-plugin', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        !arrayIncludes(ESLINT_PLUGIN_TESTING_RELATED_RULES, ruleName),
      /* v8 ignore stop */
    })
    .addOverrides();
});
