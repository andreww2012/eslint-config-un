// cspell:ignore idential
import {ERROR, GLOB_JS_TS_X_EXTENSION, GLOB_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import {pluginsLoaders} from '../loaders';
import type {Prettify} from '../types';
import {
  allUnionMembers,
  isEmptyValue,
  mergeArrayOrBooleanRecords,
  objectFromKeys,
  resolveArrayOrBooleanRecord,
} from '../utils';
import type {JestEslintConfigOptions} from './jest';
import {
  DEFAULT_ASYNC_MATCHERS,
  type NoOnlyTestsSubConfigDisabledByDefault,
  generateConfigNoOnlyTests,
  generateConsistentTestItOptions,
  generateDefaultTestFiles,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type FlatConfigEntryForBuilder,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@vitest/eslint-plugin`](https://npmx.dev/@vitest/eslint-plugin) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `vitest` property and applied to the resolved `files` and `ignores`
 * of this config, as well as to the `typescript` sub-config
 */
export interface VitestPluginSettings {
  /**
   * You must set this to `true` if you're using
   * [type testing vitest feature](https://vitest.dev/guide/testing-types)
   * @see https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/README.md#enabling-with-type-testing
   */
  typecheck?: boolean;

  /**
   * Tell the plugin about any global methods you have aliased
   * @example {describe: ['context']}
   */
  globalAliases?: Record<string, readonly string[]>;

  /**
   * The modules re-exporting the Vitest API, such as the ones defining custom fixtures.
   * A string matches the module name exactly, a regular expression is tested against it
   * @see https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/README.md#custom-fixtures
   * @example ['@/tests/fixtures', /test-extend$/]
   */
  vitestImports?: readonly (string | RegExp)[];
}

type ConsistentEachForRuleOptions = GetRuleOptions<'vitest', 'consistent-each-for'>;
type EachOrFor = 'each' | 'for';

/**
 * [Vitest](https://vitest.dev) specific rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 * - <code>**&#47;*.{bench,benchmark}.?([cm])[jt]s?(x)</code>
 */
export interface VitestEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'vitest'>,
    NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins> {
  /**
   * Names that will be treated as assertions in addition to the rule defaults (`expect`, `assert`),
   * a shortcut for setting the `assertFunctionNames` option of the affected rule.
   *
   * Using the object notation, you can exclude any of the rule defaults by setting it to `false`.
   *
   * Affected rule:
   * - [`vitest/expect-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/expect-expect.md)
   */
  additionalAssertions?: ArrayOrBooleanRecord;

  /**
   * Names of custom functions that declare groups of tests, like `describe` does.
   * Calls to them are allowed outside of hooks.
   * For method calls, use the full name, like `ruleTester.run`.
   * For functions that define a single test, use `additionalTestFunctions` instead.
   *
   * Affected rule:
   * - [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md)
   */
  additionalSuiteFunctions?: readonly string[];

  /**
   * Names of custom functions that define a single test, like `it` or `test` do.
   * Their callbacks are checked like test bodies: they must have assertions, and `expect` can be
   * called in them.
   * Calls to them are also allowed outside of hooks.
   * For method calls, use the full name, like `helpers.testWithDatabase`.
   *
   * Affected rules:
   * - [`vitest/expect-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/expect-expect.md)
   * - [`vitest/no-standalone-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-standalone-expect.md)
   * - [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md)
   */
  additionalTestFunctions?: readonly string[];

  /**
   * Allows specifying which matchers return promises, and so should be considered async when
   * checking if an `expect` should be returned or awaited.
   *
   * An array *replaces* the default list, and an object is *merged* with it, so you can remove a
   * default matcher by setting it to `false`.
   * With an empty list, only the assertions with `.resolves` or `.rejects` are considered async.
   *
   * Affected rule:
   * - [`vitest/valid-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/valid-expect.md)
   * @default ['toReject', 'toResolve']
   */
  asyncMatchers?: JestEslintConfigOptions<ExtraPlugins>['asyncMatchers'];

  /**
   * Explicitly specify or ignore files written in TypeScript.
   * Will be used to enable TypeScript-specific rules like
   * [`vitest/unbound-method`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/unbound-method.md).
   *
   * 📁 Default `files`: the parent config's default `files`, restricted to TypeScript extensions
   * @default true // if `ts` config is enabled
   */
  configTypescript?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<
          UnRulesConfigPartial<'vitest'>,
          `vitest/${(typeof VITEST_RULES_REQUIRING_TYPE_INFORMATION)[number]}`
        >
      >;

  /**
   * Prefer [`.each`](https://vitest.dev/api/test#test-each) or
   * [`.for`](https://vitest.dev/api/test#test-for).
   * Note these are not the same.
   * Possible options:
   * - `each` or `for`: prefer the specified method in all cases.
   * - object: configure which method to prefer for different test function types (`test`, `it`,
   *   `describe`, `suite`).
   *   You may also set the `default` property to specify the method preferred by default,
   *   otherwise both will be allowed.
   * - `true`: same as the default value.
   * - `false`: no enforcement.
   *
   * Affected rule:
   * - [`vitest/consistent-each-for`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-each-for.md)
   * @default 'each'
   */
  enforceEachOrFor?:
    | boolean
    | EachOrFor
    | Prettify<
        ConsistentEachForRuleOptions & {
          /**
           * The method preferred for the test function types that are not listed explicitly
           */
          default?: EachOrFor;
        }
      >;

  /**
   * - `once`: prefer `toBeCalledOnce()` or `toHaveBeenCalledOnce()` over `toBeCalledTimes(1)` or
   *   `toHaveBeenCalledTimes(1)`.
   * - `times`: prefer the opposite.
   * - `true`: same as the default value.
   * - `false`: do not enforce any style.
   *
   * Affected rules:
   * - [`vitest/prefer-called-once`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-once.md)
   * - [`vitest/prefer-called-times`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-times.md)
   * @default 'once'
   */
  enforceToBeCalledStyle?: boolean | 'once' | 'times';

  /**
   * Enforces the maximum number of assertion calls a test may make.
   *
   * Affected rule:
   * - [`vitest/max-expects`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/max-expects.md)
   * @default // not enforced
   */
  maxAssertionCalls?: number;

  /**
   * Enforces the maximum depth of nested `describe` blocks.
   *
   * Affected rule:
   * - [`vitest/max-nested-describe`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/max-nested-describe.md)
   * @default // not enforced
   */
  maxNestedDescribes?: number;

  /**
   * Enforces the minimum and maximum number of arguments that `expect` can take, and is required to
   * take.
   * This is useful when you're using libraries that increase the number of arguments supported by
   * `expect`.
   *
   * Values less than 0 will be ignored.
   *
   * Affected rule:
   * - [`vitest/valid-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/valid-expect.md)
   * @default [1, 1]
   */
  minAndMaxExpectArgs?: JestEslintConfigOptions<ExtraPlugins>['minAndMaxExpectArgs'];

  /**
   * Enforces padding around Vitest functions.
   *
   * ⚠️ If specified as object, unspecified options will be treated as if they were enabled (set to
   * `true`).
   *
   * Affected rules:
   * - [`vitest/padding-around-after-all-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-after-all-blocks.md)
   *   (`afterAll`)
   * - [`vitest/padding-around-after-each-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-after-each-blocks.md)
   *   (`afterEach`)
   * - [`vitest/padding-around-before-all-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-before-all-blocks.md)
   *   (`beforeAll`)
   * - [`vitest/padding-around-before-each-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-before-each-blocks.md)
   *   (`beforeEach`)
   * - [`vitest/padding-around-describe-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-describe-blocks.md)
   *   (`describe`)
   * - [`vitest/padding-around-expect-groups`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-expect-groups.md)
   *   (`expect`)
   * - [`vitest/padding-around-test-blocks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/padding-around-test-blocks.md)
   *   (`test`)
   * @default true
   */
  paddingAround?: JestEslintConfigOptions<ExtraPlugins>['paddingAround'];

  /**
   * Restricts the use of specific Vitest matchers.
   * Bans are expressed in the form of a map, with the value being either a string message to be
   * shown, or `null` if the default rule message should be used.
   *
   * Affected rule:
   * - [`vitest/no-restricted-matchers`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-restricted-matchers.md)
   */
  restrictedMatchers?: JestEslintConfigOptions<ExtraPlugins>['restrictedMatchers'];

  /**
   * Restricts the use of specific `vi` methods.
   * Restrictions are expressed in the form of a map, with the value being either a string message
   * to be shown, or `null` if a generic default message should be used.
   *
   * Affected rule:
   * - [`vitest/no-restricted-vi-methods`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-restricted-vi-methods.md)
   */
  restrictedMethods?: JestEslintConfigOptions<ExtraPlugins>['restrictedMethods'];

  /**
   * Enforces the keyword tests are defined with.
   * Will be merged with the default value.
   * `true` is the same as the default value, `false` disables the rule.
   *
   * When string, will be set for the properties of the object.
   *
   * Affected rule:
   * - [`vitest/consistent-test-it`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-test-it.md)
   * @default {fn: 'it', withinDescribe: 'it'}
   */
  testDefinitionKeyword?: JestEslintConfigOptions<ExtraPlugins>['testDefinitionKeyword'];

  /**
   * Whether to use [global Vitest APIs](https://vitest.dev/config/globals) (`describe`, `it`,
   * `expect` and so on) instead of importing them from `vitest`.
   *
   * Possible values:
   * - `never`: the APIs must be imported, which matches Vitest's default;
   * - `always`: the APIs must not be imported (Vitest's `globals` option must be on for that);
   * - `optional`: both styles are allowed.
   *
   * Affected rules:
   * - [`vitest/no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md)
   * - [`vitest/prefer-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-importing-vitest-globals.md)
   * @default 'never'
   */
  useGlobalApis?: 'always' | 'never' | 'optional';
}

const VITEST_RULES_REQUIRING_TYPE_INFORMATION = RULE_CATEGORIES_PER_PLUGIN.vitest.typeAware;

const FUNCTIONS_WITH_EACH_OR_FOR = allUnionMembers<
  keyof ConsistentEachForRuleOptions,
  {readonly: true}
>()(['describe', 'it', 'suite', 'test']);

// Mirrors `defaultOptions` of `vitest/expect-expect`. The `typecheck`-conditional
// `expectTypeOf`/`assertType` are appended by the rule itself based on settings.
// Source: https://github.com/vitest-dev/eslint-plugin-vitest/blob/9cca3c31e355d41e615964dcf7ffd7a9df338ab6/src/rules/expect-expect.ts
const EXPECT_EXPECT_DEFAULT_ASSERT_FUNCTION_NAMES = ['expect', 'assert'] as const;

const VITEST_RULES_REQUIRING_TYPE_INFORMATION_SET: ReadonlySet<string> = new Set(
  VITEST_RULES_REQUIRING_TYPE_INFORMATION,
);

export default defineUnConfig<VitestEslintConfigOptions>('vitest', {
  enabledBy: {package: 'vitest'},
  // Turns `ts` rules off
  phase: 'late',
  after: ['ts'],
})(async (context, optionsRaw) => {
  const eslintPluginVitest = await pluginsLoaders.vitest(context).then(({module}) => module);

  context.registerUsedPlugin('vitest');
  /* v8 ignore start Tests always have the plugin installed */
  if (!eslintPluginVitest) {
    return;
  }
  /* v8 ignore stop */

  const isTsConfigEnabled = context.configsMeta.ts.enabled;

  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: false,
    configTypescript: isTsConfigEnabled,
    enforceEachOrFor: true,
    enforceToBeCalledStyle: true,
    useGlobalApis: 'never',
    paddingAround: true,
  });

  const {
    configNoOnlyTests,
    configTypescript,
    additionalAssertions,
    additionalSuiteFunctions = [],
    additionalTestFunctions,
    enforceEachOrFor: enforceEachOrForRaw,
    enforceToBeCalledStyle: enforceToBeCalledStyleRaw,
    maxAssertionCalls,
    maxNestedDescribes,
    restrictedMethods,
    restrictedMatchers,
    asyncMatchers,
    minAndMaxExpectArgs,
    useGlobalApis,
    paddingAround,
  } = optionsResolved;

  const pluginSettings = context.getPluginSettings('vitest');
  const defaultVitestFiles = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION, {
    includeVitestBenchmarkFiles: true,
  });
  const enforceEachOrFor = enforceEachOrForRaw === true ? 'each' : enforceEachOrForRaw;
  const enforceToBeCalledStyle =
    enforceToBeCalledStyleRaw === true ? 'once' : enforceToBeCalledStyleRaw;
  const vitestMajorVersion = context.packagesInfo.vitest?.versions.major;

  const defaultVitestEslintConfig: FlatConfigEntryForBuilder = {
    languageOptions: {
      // TODO why `eslint-plugin-vitest-globals` is used instead of this?
      globals: eslintPluginVitest.environments.env.globals,
    },
  };

  const hasRestrictedMethods = !isEmptyValue(restrictedMethods);
  const hasRestrictedMatchers = !isEmptyValue(restrictedMatchers);

  const expectExpectOptions = {
    ...(!isEmptyValue(additionalAssertions) && {
      assertFunctionNames: mergeArrayOrBooleanRecords<string>(
        EXPECT_EXPECT_DEFAULT_ASSERT_FUNCTION_NAMES,
        additionalAssertions,
      ),
    }),
    ...(additionalTestFunctions?.length && {
      additionalTestBlockFunctions: [...additionalTestFunctions],
    }),
  };
  const requireHookAllowedFunctionCalls = [
    ...additionalSuiteFunctions,
    ...(additionalTestFunctions || []),
  ];

  const getPaddingAroundSeverity = (key: keyof (typeof paddingAround & object)) =>
    paddingAround === true || (paddingAround && paddingAround[key] !== false) ? ERROR : OFF;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'vitest');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  // TODO sync settings with `jest` config?
  configBuilder
    ?.addConfig(
      [
        'vitest',
        {
          filesDefault: defaultVitestFiles,
          settings: {
            vitest: pluginSettings,
          },
        },
      ],
      defaultVitestEslintConfig,
    )
    .addRule(
      'consistent-each-for',
      enforceEachOrFor === false ? OFF : ERROR,
      enforceEachOrFor === false
        ? []
        : [
            objectFromKeys(FUNCTIONS_WITH_EACH_OR_FOR, (fnName) =>
              typeof enforceEachOrFor === 'string'
                ? enforceEachOrFor
                : enforceEachOrFor[fnName] || enforceEachOrFor.default,
            ),
          ],
    ) /** @since 1.4.4 */ // (warns in all)
    .addRule('consistent-test-filename', OFF) /** @since 0.0.47 */
    .addRule(
      'consistent-test-it',
      optionsResolved.testDefinitionKeyword === false ? OFF : ERROR,
      optionsResolved.testDefinitionKeyword === false
        ? []
        : generateConsistentTestItOptions(optionsResolved),
    ) /** @since 0.0.29 */
    .addRule('consistent-vitest-vi', ERROR) /** @since 1.2.5 */ // (warns in all)
    .addRule(
      'expect-expect',
      ERROR,
      isEmptyValue(expectExpectOptions) ? [] : [expectExpectOptions],
    ) /** @since 0.0.17 */ // 🟢
    .addRule('hoisted-apis-on-top', ERROR) /** @since 1.3.7 */ // (warns in all)
    .addRule(
      'max-expects',
      maxAssertionCalls == null ? OFF : ERROR,
      maxAssertionCalls == null ? [] : [{max: maxAssertionCalls}],
    ) /** @since 0.0.49 */
    .addRule(
      'max-nested-describe',
      maxNestedDescribes == null ? OFF : ERROR,
      maxNestedDescribes == null ? [] : [{max: maxNestedDescribes}],
    ) /** @since 0.0.8 */
    .addRule('no-alias-methods', ERROR) /** @since 0.0.49 */ // (warns in all)
    .addRule('no-commented-out-tests', WARNING) /** @since 0.0.49 */ // 🟢
    .addRule('no-conditional-expect', ERROR, [
      {expectAssertions: true /** @since 1.6.5 */},
    ]) /** @since 0.0.49 */ // 🟢(since 1.5.0)
    .addRule('no-conditional-in-test', OFF) /** @since 0.0.8 */ // (warns in all) Maybe got removed and re-added in 0.0.49
    .addRule('no-conditional-tests', ERROR) /** @since 0.0.16 */ // (warns in all)
    .addRule('no-disabled-tests', WARNING) /** @since 0.0.49 */ // 🟡(since 1.5.0)
    .addRule('no-duplicate-hooks', ERROR) /** @since 0.0.49 */ // (warns in all)
    .addRule('no-focused-tests', ERROR, [{fixable: false}]) /** @since 0.0.13 */ // 🟢(since 1.5.0)
    .addRule('no-hooks', OFF) /** @since 0.0.35 */ // (warns in all)
    .addRule('no-identical-title', ERROR) /** @since 0.0.8 */ /** @aka no-idential-title */ // 🟢
    .addRule('no-import-node-test', ERROR) /** @since 0.3.14 */ // 🟢
    .addRule(
      'no-importing-vitest-globals',
      useGlobalApis === 'always' ? ERROR : OFF,
    ) /** @since 1.2.3 */ // (warns in all)
    .addRule('no-interpolation-in-snapshots', ERROR) /** @since 0.0.54 */ // 🟢(since 1.5.0)
    .addRule('no-large-snapshots', OFF) /** @since 0.0.54 */ // (warns in all)
    .addRule('no-mocks-import', ERROR) /** @since 0.0.54 */ // 🟢(since 1.5.0)
    .addRule(
      'no-restricted-matchers',
      hasRestrictedMatchers ? ERROR : OFF,
      hasRestrictedMatchers ? [restrictedMatchers] : [],
    ) /** @since 0.0.54 */
    .addRule(
      'no-restricted-vi-methods',
      hasRestrictedMethods ? ERROR : OFF,
      hasRestrictedMethods ? [restrictedMethods] : [],
    ) /** @since 0.0.43 */
    .addRule(
      'no-standalone-expect',
      ERROR,
      additionalTestFunctions?.length
        ? [{additionalTestBlockFunctions: [...additionalTestFunctions]}]
        : [],
    ) /** @since 0.0.54 */ // 🟢(since 1.5.0)
    .addRule('no-test-prefixes', ERROR) /** @since 0.0.54 */ // (warns in all)
    .addRule('no-test-return-statement', ERROR) /** @since 0.0.54 */ // (warns in all)
    .addRule('no-unneeded-async-expect-function', ERROR) /** @since 1.5.3 */ // 🟢
    .addRule(
      'padding-around-after-all-blocks',
      getPaddingAroundSeverity('afterAll'),
    ) /** @since 1.1.0 */ // (warns in all)
    .addRule(
      'padding-around-after-each-blocks',
      getPaddingAroundSeverity('afterEach'),
    ) /** @since 1.1.0 */ // (warns in all)
    .addRule('padding-around-all', OFF) /** @since 1.1.0 */ // (warns in all)
    .addRule(
      'padding-around-before-all-blocks',
      getPaddingAroundSeverity('beforeAll'),
    ) /** @since 1.1.0 */ // (warns in all)
    .addRule(
      'padding-around-before-each-blocks',
      getPaddingAroundSeverity('beforeEach'),
    ) /** @since 1.1.0 */ // (warns in all)
    .addRule(
      'padding-around-describe-blocks',
      getPaddingAroundSeverity('describe'),
    ) /** @since 1.1.0 */ // (warns in all)
    .addRule('padding-around-expect-groups', getPaddingAroundSeverity('expect')) /** @since 1.1.0 */ // (warns in all)
    .addRule('padding-around-test-blocks', getPaddingAroundSeverity('test')) /** @since 1.1.0 */ // (warns in all)
    .addRule(
      'prefer-called-exactly-once-with',
      (vitestMajorVersion || 0) >= 3 ? ERROR : OFF,
    ) /** @since 0.3.18 */ // 🟢 Maybe got removed and re-added in 1.3.14
    .addRule(
      'prefer-called-once',
      enforceToBeCalledStyle === 'once' ? ERROR : OFF,
    ) /** @since 1.3.3 */ // (off in all)
    .addRule(
      'prefer-called-times',
      enforceToBeCalledStyle === 'times' ? ERROR : OFF,
    ) /** @since 1.3.3 */ // (warns in all)
    .addRule('prefer-called-with', OFF) /** @since 0.0.54 */ // (warns in all)
    .addRule('prefer-comparison-matcher', ERROR) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-describe-function-title', OFF) /** @since 1.1.41 */
    .addRule('prefer-each', WARNING) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-equality-matcher', ERROR) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-expect-assertions', OFF) /** @since 0.3.18 */ // (warns in all)
    .addRule('prefer-expect-resolves', ERROR) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-expect-type-of', ERROR) /** @since 1.3.6 */ // (warns in all)
    .addRule('prefer-hooks-in-order', ERROR) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-hooks-on-top', ERROR) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-import-in-mock', ERROR, [
      {fixable: false /** @since 1.6.3 */},
    ]) /** @since 1.3.15 */ // (warns in all)
    .addRule(
      'prefer-importing-vitest-globals',
      useGlobalApis === 'never' ? ERROR : OFF,
    ) /** @since 1.2.3 */ // (warns in all)
    .addRule('prefer-lowercase-title', ERROR) /** @since 0.0.5 */ /** @aka lower-case-title */ // (warns in all)
    .addRule(
      'prefer-mock-promise-shorthand',
      ERROR,
    ) /** @since 0.1.0 */ /** @aka preferMockPromiseShorthand */ // (warns in all)
    .addRule('prefer-mock-return-shorthand', ERROR) /** @since 1.6.4 */
    .addRule('prefer-snapshot-hint', OFF) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-spy-on', ERROR) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-strict-boolean-matchers', OFF) /** @since 1.1.26 */
    .addRule('prefer-strict-equal', WARNING) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-to-be', ERROR) /** @since 0.0.32 */ // (warns in all)
    .addRule('prefer-to-be-falsy', OFF) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-to-be-object', ERROR) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-to-be-truthy', OFF) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-to-contain', ERROR) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-to-have-been-called-times', ERROR) /** @since 1.6.1 */ // (warns in all)
    .addRule('prefer-to-have-length', ERROR) /** @since 0.0.57 */ // (warns in all)
    .addRule('prefer-todo', WARNING) /** @since 0.1.0 */ // (warns in all)
    .addRule('prefer-vi-mocked', OFF) /** @since 1.1.6 */ // (warns in all)
    .addRule('require-awaited-expect-poll', WARNING) /** @since 1.4.2 */ // (warns in all)
    .addRule(
      'require-hook',
      WARNING,
      requireHookAllowedFunctionCalls.length > 0
        ? [{allowedFunctionCalls: requireHookAllowedFunctionCalls}]
        : [],
    ) /** @since 0.1.0 */ // (warns in all)
    .addRule('require-local-test-context-for-concurrent-snapshots', ERROR) /** @since 0.3.13 */ // 🟢
    .addRule('require-mock-type-parameters', WARNING) /** @since 1.1.27 */
    .addRule('require-test-timeout', OFF) /** @since 1.6.6 */
    .addRule('require-to-throw-message', OFF) /** @since 0.1.0 */ // (warns in all)
    .addRule('require-top-level-describe', OFF) /** @since 0.1.0 */ // (warns in all)
    .addRule('valid-describe-callback', ERROR) /** @since 0.1.0 */ // 🟢
    .addRule('valid-expect', ERROR, [
      {
        alwaysAwait: true, // Default: false
        ...(asyncMatchers && {
          asyncMatchers: resolveArrayOrBooleanRecord(asyncMatchers, DEFAULT_ASYNC_MATCHERS),
        }),
        ...(minAndMaxExpectArgs?.[0] != null &&
          minAndMaxExpectArgs[0] >= 0 && {
            minArgs: minAndMaxExpectArgs[0],
          }),
        ...(minAndMaxExpectArgs?.[1] != null &&
          minAndMaxExpectArgs[1] >= 0 && {
            maxArgs: minAndMaxExpectArgs[1],
          }),
      },
    ]) /** @since 0.0.55 */ // 🟢
    .addRule('valid-expect-in-promise', ERROR) /** @since 1.1.9 */ // 🟢(since 1.5.0)
    .addRule('valid-title', ERROR) /** @since 0.0.54 */ // 🟢
    .addRule('warn-todo', WARNING) /** @since 1.3.3 */
    .enableConfigTesterForPlugin('vitest', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => VITEST_RULES_REQUIRING_TYPE_INFORMATION_SET.has(ruleName),
    })
    .addOverrides();

  const defaultVitestTypescriptFiles = generateDefaultTestFiles(GLOB_TS_X_EXTENSION, {
    includeVitestBenchmarkFiles: true,
  });
  const configBuilderTypescript = context.createConfigBuilder(configTypescript, 'vitest');
  configBuilderTypescript
    ?.addConfig(
      [
        'vitest/ts',
        {
          filesDefault: defaultVitestTypescriptFiles,
          settings: {
            vitest: pluginSettings,
          },
          skipTypeInfoSplit: true,
        },
      ],
      defaultVitestEslintConfig,
    )
    .addRule('unbound-method', ERROR) /** @since 1.6.13 */ // (warns in all)
    .disableAnyRule('ts', 'unbound-method')
    .enableConfigTesterForPlugin('vitest', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !VITEST_RULES_REQUIRING_TYPE_INFORMATION_SET.has(ruleName),
    })
    .addOverrides();

  generateConfigNoOnlyTests(context, 'vitest', configNoOnlyTests, optionsResolved, {
    filesDefault: defaultVitestFiles,
  });
});
