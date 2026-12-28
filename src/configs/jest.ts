import type {Jest as JestMethods} from '@jest/environment';
import type {AsymmetricMatchers, JestExpect} from '@jest/expect';
import {ERROR, GLOB_JS_TS_X_EXTENSION, GLOB_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import {pluginsLoaders} from '../loaders';
import type {ObjectValues, Prettify} from '../types';
import {isEmptyValue, resolveArrayOrBooleanRecord} from '../utils';
import {
  DEFAULT_ASYNC_MATCHERS,
  type NoOnlyTestsSubConfigDisabledByDefault,
  generateConfigNoOnlyTests,
  generateConsistentTestItOptions,
  generateDefaultTestFiles,
  generateIgnoresOfOtherTestRunners,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type FlatConfigEntryForBuilder,
  type GetRuleNamesInPlugin,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `jest` property and applied to the resolved `files` and `ignores` of
 * this config, as well as to the `typescript` and `jestExtended` sub-configs
 */
export interface JestPluginSettings {
  /**
   * Tell the plugin about any global methods you have aliased
   * @see https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/README.md#aliased-jest-globals
   * @example {describe: ['context']}
   */
  globalAliases?: Record<string, readonly string[]>;

  /**
   * Tell the plugin to treat a different package as the source of Jest globals
   * @see https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/README.md#aliased-jestglobals
   * @example 'bun:test'
   */
  globalPackage?: string;

  /**
   * Tell the plugin which version of Jest is used, if it cannot be detected automatically.
   * A string is accepted too, so that the version can be read from the installed package
   * @see https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/README.md#jest-version-setting
   */
  version?: number | string;
}

type AllJestMatchers = Prettify<keyof ReturnType<JestExpect> | keyof AsymmetricMatchers>;

interface JestExtendedSubConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'jest-extended'> {
  /**
   * Suggests using various methods of the `jest-extended` package instead of some assertion forms.
   *
   * ⚠️ If specified as object, unspecified options will be treated as if they were enabled (set to
   * `true`).
   *
   * Affected rules:
   * - [`jest-extended/prefer-to-be-array`](https://github.com/jest-community/eslint-plugin-jest-extended/blob/HEAD/docs/rules/prefer-to-be-array.md)
   *   (`toBeArray`)
   * - [`jest-extended/prefer-to-be-false`](https://github.com/jest-community/eslint-plugin-jest-extended/blob/HEAD/docs/rules/prefer-to-be-false.md)
   *   (`toBeFalse`)
   * - [`jest-extended/prefer-to-be-object`](https://github.com/jest-community/eslint-plugin-jest-extended/blob/HEAD/docs/rules/prefer-to-be-object.md)
   *   (`toBeObject`)
   * - [`jest-extended/prefer-to-be-true`](https://github.com/jest-community/eslint-plugin-jest-extended/blob/HEAD/docs/rules/prefer-to-be-true.md)
   *   (`toBeTrue`)
   * - [`jest-extended/prefer-to-have-been-called-once`](https://github.com/jest-community/eslint-plugin-jest-extended/blob/HEAD/docs/rules/prefer-to-have-been-called-once.md)
   *   (`toHaveBeenCalledOnce`)
   * @default true
   */
  suggestUsing?:
    | boolean
    | Partial<
        Record<
          'toBeArray' | 'toBeFalse' | 'toBeObject' | 'toBeTrue' | 'toHaveBeenCalledOnce',
          boolean
        >
      >;
}

/**
 * [Jest](https://jestjs.io) related rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 *
 * ❌ Default `ignores`: only if `cypress` or `playwright` config is enabled and `files` are not set
 * - <code>**&#47;{cypress,e2e,playwright}&#47;**&#47;*.?([cm])[jt]s?(x)</code>, except in the `src`
 *   directories inside of `cypress` and `playwright`
 * - <code>**&#47;*.cy.?([cm])[jt]s?(x)</code>
 */
export interface JestEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'jest'>,
    NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins> {
  /**
   * Suggests using the matchers of the `jest-extended` package instead of some assertion forms.
   *
   * 📁 Default `files` and `ignores`: same as the default ones of the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-jest-extended`](https://npmx.dev/eslint-plugin-jest-extended)
   * @default true // if `jest-extended` package is installed
   */
  configJestExtended?: boolean | JestExtendedSubConfigOptions<ExtraPlugins>;

  /**
   * Explicitly specify or ignore files written in TypeScript.
   * Will be used to enable TypeScript-specific rules like
   * [`jest/no-untyped-mock-factory`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-untyped-mock-factory.md)
   * or
   * [`jest/unbound-method`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/unbound-method.md).
   *
   * 📁 Default `files` and `ignores`: the default ones of the parent config, with `files` restricted to
   * TypeScript extensions
   * @default true // if `ts` config is enabled
   */
  configTypescript?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<
          UnRulesConfigPartial<'jest'>,
          `jest/${(typeof JEST_RULES_FOR_TYPESCRIPT_FILES)[number]}`
        >
      >;

  /**
   * Enforces the keyword tests are defined with.
   * Will be merged with the default value.
   * `true` is the same as the default value, `false` disables the rule.
   *
   * When string, will be set for the properties of the object.
   *
   * Affected rule:
   * - [`jest/consistent-test-it`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/consistent-test-it.md)
   * @default {fn: 'it', withinDescribe: 'it'}
   */
  testDefinitionKeyword?:
    | boolean
    | GetRuleOptions<'jest', 'consistent-test-it'>
    | ObjectValues<GetRuleOptions<'jest', 'consistent-test-it'>>;

  /**
   * Enforces the maximum number of assertion calls a test may make.
   *
   * Affected rule:
   * - [`jest/max-expects`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/max-expects.md)
   * @default // not enforced
   */
  maxAssertionCalls?: number;

  /**
   * Enforces the maximum depth of nested `describe` blocks.
   *
   * Affected rule:
   * - [`jest/max-nested-describe`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/max-nested-describe.md)
   * @default // not enforced
   */
  maxNestedDescribes?: number;

  /**
   * Restricts the use of specific Jest methods.
   * "Restrictions are expressed in the form of a map, with the value being either a string message
   * to be shown, or `null` if a generic default message should be used." - from
   * `eslint-plugin-jest` docs
   *
   * Affected rule:
   * - [`jest/no-restricted-jest-methods`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-restricted-jest-methods.md)
   */
  restrictedMethods?: Partial<Record<keyof JestMethods | (string & {}), string | null>>;

  /**
   * Restricts the use of specific Jest matchers.
   * "Bans are expressed in the form of a map, with the value being either a string message to be
   * shown, or `null` if the default rule message should be used." - from `eslint-plugin-jest` docs
   *
   * Affected rule:
   * - [`jest/no-restricted-matchers`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-restricted-matchers.md)
   */
  restrictedMatchers?: Partial<Record<AllJestMatchers | (string & {}), string | null>>;

  /**
   * Enforces padding around Jest functions.
   *
   * ⚠️ If specified as object, unspecified options will be treated as if they were enabled (set to
   * `true`).
   *
   * Affected rules:
   * - [`jest/padding-around-after-all-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-after-all-blocks.md)
   *   (`afterAll`)
   * - [`jest/padding-around-after-each-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-after-each-blocks.md)
   *   (`afterEach`)
   * - [`jest/padding-around-before-all-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-before-all-blocks.md)
   *   (`beforeAll`)
   * - [`jest/padding-around-before-each-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-before-each-blocks.md)
   *   (`beforeEach`)
   * - [`jest/padding-around-describe-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-describe-blocks.md)
   *   (`describe`)
   * - [`jest/padding-around-expect-groups`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-expect-groups.md)
   *   (`expect`)
   * - [`jest/padding-around-test-blocks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/padding-around-test-blocks.md)
   *   (`test`)
   * @default true
   */
  paddingAround?:
    | boolean
    | Partial<
        Record<
          'afterAll' | 'afterEach' | 'beforeAll' | 'beforeEach' | 'describe' | 'expect' | 'test',
          boolean
        >
      >;

  /**
   * Allows specifying which matchers return promises, and so should be considered async when
   * checking if an `expect` should be returned or awaited.
   *
   * By default, this has a list of all the async matchers provided by jest-extended (namely,
   * toResolve and toReject).
   *
   * *(from
   * [`eslint-plugin-jest` docs](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md#asyncmatchers))*
   *
   * An array *replaces* the default list, and an object is *merged* with it, so you can remove a
   * default matcher by setting it to `false`.
   * With an empty list, only the assertions with `.resolves` or `.rejects` are considered async.
   *
   * Affected rule:
   * - [`jest/valid-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md)
   * @default ['toReject', 'toResolve']
   */
  asyncMatchers?: ArrayOrBooleanRecord;

  /**
   * Enforces the minimum and maximum number of arguments that `expect` can take, and is required to
   * take.
   *
   * This is useful when you're using libraries that increase the number of arguments supported by
   * expect, such as [jest-expect-message](https://npmx.dev/jest-expect-message).
   *
   * *(from
   * [`eslint-plugin-jest` docs](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md#minargs--maxargs))*
   *
   * Values less than 0 will be ignored.
   *
   * Affected rule:
   * - [`jest/valid-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md)
   * @default [1, 1]
   */
  minAndMaxExpectArgs?: readonly [min: number | undefined, max: number | undefined];
}

const JEST_RULES_FOR_TYPESCRIPT_FILES = [
  ...RULE_CATEGORIES_PER_PLUGIN.jest.typeAware,
  'no-untyped-mock-factory', // Needs TypeScript syntax, but no type information
] as const satisfies readonly GetRuleNamesInPlugin<'jest'>[];

const JEST_RULES_FOR_TYPESCRIPT_FILES_SET: ReadonlySet<string> = new Set(
  JEST_RULES_FOR_TYPESCRIPT_FILES,
);

export default defineUnConfig<JestEslintConfigOptions>('jest', {
  enabledBy: {package: 'jest'},
  // Turns `ts` rules off
  phase: 'late',
  after: ['ts'],
})(async (context, optionsRaw) => {
  const eslintPluginJest = await pluginsLoaders.jest(context).then(({module}) => module);
  const isJestExtendedInstalled = context.packagesInfo['jest-extended'] != null;

  const optionsResolved = assignDefaults(optionsRaw, {
    configJestExtended: isJestExtendedInstalled,
    configNoOnlyTests: false,
    configTypescript: context.configsMeta.ts.enabled,
    paddingAround: true,
  });

  const defaultJestEslintConfig: FlatConfigEntryForBuilder = {
    languageOptions: {
      // Yes, `globals.globals` is required
      globals: eslintPluginJest?.environments.globals.globals,
    },
  };

  const {
    configJestExtended,
    configNoOnlyTests,
    configTypescript,
    maxAssertionCalls,
    maxNestedDescribes,
    restrictedMethods,
    restrictedMatchers,
    paddingAround,
    asyncMatchers,
    minAndMaxExpectArgs,
  } = optionsResolved;

  const pluginSettings = context.getPluginSettings('jest');
  const defaultJestFiles = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION);
  const hasRestrictedMethods = !isEmptyValue(restrictedMethods);
  const hasRestrictedMatchers = !isEmptyValue(restrictedMatchers);

  const getPaddingAroundSeverity = (key: keyof (typeof paddingAround & object)) =>
    paddingAround === true || (paddingAround && paddingAround[key] !== false) ? ERROR : OFF;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'jest');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🎨 - in style

  configBuilder
    ?.addConfig(
      [
        'jest',
        {
          filesDefault: defaultJestFiles,
          ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'unit', optionsRaw),
          ignoresDefaultMergedWithUserIgnores: true,
          settings: {
            jest: pluginSettings,
          },
        },
      ],
      defaultJestEslintConfig,
    )
    .addRule(
      'consistent-test-it',
      optionsResolved.testDefinitionKeyword === false ? OFF : ERROR,
      generateConsistentTestItOptions(optionsResolved),
    )
    .addRule('expect-expect', ERROR) // 🟡
    .addRule(
      'max-expects',
      maxAssertionCalls == null ? OFF : ERROR,
      maxAssertionCalls == null ? [] : [{max: maxAssertionCalls}],
    )
    .addRule(
      'max-nested-describe',
      maxNestedDescribes == null ? OFF : ERROR,
      maxNestedDescribes == null ? [] : [{max: maxNestedDescribes}],
    )
    .addRule('no-alias-methods', ERROR) // 🟢 🎨
    .addRule('no-commented-out-tests', WARNING) // 🟡
    .addRule('no-conditional-expect', ERROR) // 🟢
    .addRule('no-conditional-in-test', OFF)
    .addRule('no-confusing-set-timeout', ERROR)
    .addRule('no-deprecated-functions', ERROR) // 🟢
    .addRule('no-disabled-tests', WARNING) // 🟡
    .addRule('no-done-callback', ERROR) // 🟢
    .addRule('no-duplicate-hooks', ERROR)
    .addRule('no-export', ERROR) // 🟢
    .addRule('no-focused-tests', ERROR) // 🟢
    .addRule('no-hooks', OFF)
    .addRule('no-identical-title', ERROR) // 🟢
    .addRule('no-interpolation-in-snapshots', ERROR) // 🟢
    .addRule('no-jasmine-globals', ERROR) // 🟢
    .addRule('no-large-snapshots', OFF)
    .addRule('no-mocks-import', ERROR) // 🟢
    .addRule('no-restricted-jest-methods', hasRestrictedMethods ? ERROR : OFF, [
      restrictedMethods || {},
    ])
    .addRule('no-restricted-matchers', hasRestrictedMatchers ? ERROR : OFF, [
      restrictedMatchers || {},
    ])
    .addRule('no-standalone-expect', ERROR) // 🟢
    .addRule('no-test-prefixes', ERROR) // 🟢
    .addRule('no-test-return-statement', ERROR)
    .addRule('no-unneeded-async-expect-function', ERROR)
    .addRule('padding-around-after-all-blocks', getPaddingAroundSeverity('afterAll'))
    .addRule('padding-around-after-each-blocks', getPaddingAroundSeverity('afterEach'))
    .addRule('padding-around-all', OFF)
    .addRule('padding-around-before-all-blocks', getPaddingAroundSeverity('beforeAll'))
    .addRule('padding-around-before-each-blocks', getPaddingAroundSeverity('beforeEach'))
    .addRule('padding-around-describe-blocks', getPaddingAroundSeverity('describe'))
    .addRule('padding-around-expect-groups', getPaddingAroundSeverity('expect'))
    .addRule('padding-around-test-blocks', getPaddingAroundSeverity('test'))
    .addRule('prefer-called-with', OFF)
    .addRule('prefer-comparison-matcher', ERROR)
    .addRule('prefer-each', WARNING)
    .addRule('prefer-ending-with-an-expect', WARNING)
    .addRule('prefer-equality-matcher', ERROR)
    .addRule('prefer-expect-assertions', OFF)
    .addRule('prefer-expect-resolves', ERROR)
    .addRule('prefer-hooks-in-order', ERROR)
    .addRule('prefer-hooks-on-top', ERROR)
    .addRule('prefer-importing-jest-globals', OFF)
    .addRule('prefer-jest-mocked', ERROR)
    .addRule('prefer-lowercase-title', ERROR)
    .addRule('prefer-mock-promise-shorthand', ERROR)
    .addRule('prefer-mock-return-shorthand', ERROR)
    .addRule('prefer-snapshot-hint', OFF)
    .addRule('prefer-spy-on', ERROR)
    .addRule('prefer-strict-equal', WARNING)
    .addRule('prefer-to-be', ERROR) // 🎨
    .addRule('prefer-to-contain', ERROR) // 🎨
    .addRule('prefer-to-have-been-called', OFF)
    .addRule('prefer-to-have-been-called-times', OFF)
    .addRule('prefer-to-have-length', ERROR) // 🎨
    .addRule('prefer-todo', WARNING)
    .addRule('require-hook', WARNING)
    .addRule('require-to-throw-message', OFF)
    .addRule('require-top-level-describe', OFF)
    .addRule('valid-describe-callback', ERROR)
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
    ])
    .addRule('valid-expect-in-promise', ERROR) // 🟢
    .addRule('valid-mock-module-path', ERROR)
    .addRule('valid-title', ERROR) // 🟢
    .enableConfigTesterForPlugin('jest', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => JEST_RULES_FOR_TYPESCRIPT_FILES_SET.has(ruleName),
    })
    .addOverrides();

  generateConfigNoOnlyTests(context, 'jest', configNoOnlyTests, optionsResolved, {
    filesDefault: defaultJestFiles,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'unit',
      optionsRaw,
      configNoOnlyTests,
    ),
  });

  const defaultJestTypescriptFiles = generateDefaultTestFiles(GLOB_TS_X_EXTENSION);
  const configBuilderTypescript = context.createConfigBuilder(configTypescript, 'jest');
  configBuilderTypescript
    ?.addConfig(
      [
        'jest/ts',
        {
          filesDefault: defaultJestTypescriptFiles,
          ignoresDefault: generateIgnoresOfOtherTestRunners(
            context,
            'unit',
            optionsRaw,
            configTypescript,
          ),
          ignoresDefaultMergedWithUserIgnores: true,
          settings: {
            jest: pluginSettings,
          },
          skipTypeInfoSplit: true,
        },
      ],
      defaultJestEslintConfig,
    )
    .addRule('no-error-equal', ERROR)
    .addRule('no-unnecessary-assertion', ERROR)
    // Works only on TS files
    .addRule('no-untyped-mock-factory', ERROR)
    // https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/unbound-method.md#how-to-use
    .addRule('unbound-method', ERROR)
    .disableAnyRule('ts', 'unbound-method')
    .addRule('valid-expect-with-promise', ERROR)
    .enableConfigTesterForPlugin('jest', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !JEST_RULES_FOR_TYPESCRIPT_FILES_SET.has(ruleName),
    })
    .addOverrides();

  const configBuilderJestExtended = context.createConfigBuilder(
    configJestExtended,
    'jest-extended',
  );
  const {suggestUsing = true} = typeof configJestExtended === 'object' ? configJestExtended : {};

  const getSuggestUsingJestExtendedMatcherSeverity = (key: keyof (typeof suggestUsing & object)) =>
    suggestUsing === true || (suggestUsing && suggestUsing[key] !== false) ? ERROR : OFF;

  configBuilderJestExtended
    ?.addConfig(
      [
        'jest/extended',
        {
          filesDefault: defaultJestFiles,
          ignoresDefault: generateIgnoresOfOtherTestRunners(
            context,
            'unit',
            optionsRaw,
            configJestExtended,
          ),
          ignoresDefaultMergedWithUserIgnores: true,
          settings: {
            jest: pluginSettings,
          },
        },
      ],
      defaultJestEslintConfig,
    )
    .addRule('prefer-to-be-array', getSuggestUsingJestExtendedMatcherSeverity('toBeArray'))
    .addRule('prefer-to-be-false', getSuggestUsingJestExtendedMatcherSeverity('toBeFalse'))
    .addRule('prefer-to-be-object', getSuggestUsingJestExtendedMatcherSeverity('toBeObject'))
    .addRule('prefer-to-be-true', getSuggestUsingJestExtendedMatcherSeverity('toBeTrue'))
    .addRule(
      'prefer-to-have-been-called-once',
      getSuggestUsingJestExtendedMatcherSeverity('toHaveBeenCalledOnce'),
    )
    .enableConfigTesterForPlugin('jest-extended')
    .addOverrides();
});
