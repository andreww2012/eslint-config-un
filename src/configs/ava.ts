import {ERROR, GLOB_JS_TS_X_EXTENSION, GLOB_PACKAGE_JSON, OFF, WARNING} from '../constants';
import {
  type NoOnlyTestsSubConfigDisabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
  generateIgnoresOfOtherTestRunners,
} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Ava test runner](https://github.com/avajs/ava) specific rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;test?(s)/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 *
 * ❌ Default `ignores`: only if `cypress` or `playwright` config is enabled and `files` are not set
 * - <code>**&#47;{cypress,e2e,playwright}&#47;**&#47;*.?([cm])[jt]s?(x)</code>, except in the `src`
 *   directories inside of `cypress` and `playwright`
 * - <code>**&#47;*.cy.?([cm])[jt]s?(x)</code>
 */
export interface AvaEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'ava'>,
    NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins> {
  /**
   * If `true`, all assertions will need to have an assertion message.
   * If set to `false`, no assertion may have an assertion message.
   * If omitted, no reports about the assertion message will be made.
   *
   * Affected rule:
   * - [`ava/assertion-arguments`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/assertion-arguments.md)
   */
  enforceAssertionMessage?: boolean;

  /**
   * Enforce a limit on the number of assertions in a test.
   *
   * Affected rule:
   * - [`ava/max-asserts`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/max-asserts.md)
   */
  enforceMaxAssertions?: number;

  /**
   * Enables or specifies the configuration for the sub-config targeting `package.json` files, which
   * requires a JSON parser.
   *
   * 📁 Default `files`: <code>**&#47;package.json</code>
   *
   * Affected rule:
   * - [`ava/no-ava-in-dependencies`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-ava-in-dependencies.md)
   * @default true
   */
  configPackageJson?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'ava'>, 'ava/no-ava-in-dependencies'>
      >;
}

export default defineUnConfig<AvaEslintConfigOptions>('ava', {enabledBy: {package: 'ava'}})((
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: false, // has `ava/no-only-test` rule
    configPackageJson: true,
  });

  const {configNoOnlyTests, configPackageJson, enforceAssertionMessage, enforceMaxAssertions} =
    optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'ava');

  const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION, {
    includeTestDirectories: true,
  });

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig([
      'ava',
      {
        filesDefault: configFilesFallback,
        ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'unit', optionsRaw),
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule(
      'assertion-arguments',
      ERROR,
      enforceAssertionMessage == null
        ? []
        : [{message: enforceAssertionMessage ? 'always' : 'never'}],
    ) // 🟢
    .addRule('failing-test-url', OFF)
    .addRule('hooks-order', ERROR) // 🟢
    .addRule(
      'max-asserts',
      enforceMaxAssertions == null ? OFF : ERROR,
      enforceMaxAssertions == null ? [] : [{max: enforceMaxAssertions}],
    )
    .addRule('no-async-fn-without-await', ERROR) // 🟢
    .addRule('no-commented-tests', WARNING) // 🟡
    .addRule('no-conditional-assertion', ERROR) // 🟢
    .addRule('no-duplicate-hooks', ERROR) // 🟢
    .addRule('no-identical-title', ERROR) // 🟢
    .addRule('no-ignored-test-files', ERROR) // 🟢
    .addRule('no-import-test-files', ERROR) // 🟢
    .addRule('no-incorrect-deep-equal', ERROR) // 🟢
    .addRule('no-inline-assertions', ERROR) // 🟢
    .addRule('no-invalid-modifier-chain', ERROR) // 🟢
    .addRule('no-negated-assertion', ERROR) // 🟢
    .addRule('no-nested-assertions', ERROR) // 🟢
    .addRule('no-nested-tests', ERROR) // 🟢
    .addRule('no-only-test', ERROR) // 🟢
    .addRule('no-skip-assert', ERROR) // 🟢
    .addRule('no-skip-test', ERROR) // 🟢
    .addRule('no-todo-implementation', ERROR) // 🟢
    .addRule('no-todo-test', WARNING) // 🟡
    .addRule('no-useless-t-pass', ERROR) // 🟢
    .addRule('prefer-async-await', ERROR) // 🟢
    .addRule('prefer-power-assert', OFF)
    .addRule('prefer-t-regex', ERROR) // 🟢
    .addRule('prefer-t-throws', ERROR) // 🟢
    .addRule('require-assertion', ERROR) // 🟢
    .addRule('test-title', ERROR) // 🟢
    .addRule('test-title-format', OFF)
    .addRule('use-t', ERROR) // 🟢
    .addRule('use-t-throws-async-well', ERROR) // 🟢
    .addRule('use-t-well', ERROR) // 🟢
    .addRule('use-test', ERROR) // 🟢
    .addRule('use-true-false', ERROR) // 🟢
    .enableConfigTesterForPlugin('ava', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => ruleName === 'no-ava-in-dependencies',
    })
    .addOverrides();

  generateConfigNoOnlyTests(context, 'ava', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'unit',
      optionsRaw,
      configNoOnlyTests,
    ),
  });

  const configBuilderPackageJson = context.createConfigBuilder(configPackageJson, 'ava');
  configBuilderPackageJson
    ?.addConfig([
      'ava/package.json',
      {
        filesDefault: [GLOB_PACKAGE_JSON],
        parseWith: ['json', 'json'],
      },
    ])
    .addRule('no-ava-in-dependencies', ERROR) // 🟢
    .enableConfigTesterForPlugin('ava', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => ruleName !== 'no-ava-in-dependencies',
    })
    .addOverrides();
});
