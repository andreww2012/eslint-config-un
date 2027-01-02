import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {
  type NoOnlyTestsSubConfigDisabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
  generateIgnoresOfOtherTestRunners,
} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [QUnit](https://qunitjs.com) specific rules.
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
export interface QunitEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'qunit'>,
    NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins> {}

export default defineUnConfig<QunitEslintConfigOptions>('qunit', {enabledBy: {package: 'qunit'}})((
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: false, // has `qunit/no-only` rule
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'qunit');

  const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION);

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'qunit',
      {
        filesDefault: configFilesFallback,
        ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'unit', optionsRaw),
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule('assert-args', ERROR) // 🟢
    .addRule('literal-compare-order', ERROR) // 🟢
    .addRule('no-arrow-tests', OFF)
    .addRule('no-assert-equal', ERROR) // 🟢
    .addRule('no-assert-equal-boolean', ERROR) // 🟢
    .addRule('no-assert-logical-expression', ERROR) // 🟢
    .addRule('no-assert-ok', WARNING)
    .addRule('no-async-in-loops', ERROR) // 🟢
    .addRule('no-async-module-callbacks', ERROR) // 🟢
    .addRule('no-async-test', ERROR) // 🟢
    .addRule('no-commented-tests', WARNING) // 🟢
    .addRule('no-compare-relation-boolean', ERROR) // 🟢
    .addRule('no-conditional-assertions', ERROR) // 🟢
    .addRule('no-early-return', ERROR) // 🟢
    .addRule('no-global-assertions', ERROR) // 🟢
    .addRule('no-global-expect', ERROR) // 🟢
    .addRule('no-global-module-test', ERROR) // 🟢
    .addRule('no-global-stop-start', ERROR) // 🟢
    .addRule('no-hooks-from-ancestor-modules', ERROR) // 🟢
    .addRule('no-identical-names', ERROR) // 🟢
    .addRule('no-init', ERROR) // 🟢
    .addRule(
      'no-jsdump', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule('no-loose-assertions', WARNING)
    .addRule('no-negated-ok', ERROR) // 🟢
    .addRule('no-nested-tests', ERROR) // 🟢
    .addRule('no-ok-equality', ERROR) // 🟢
    .addRule('no-only', ERROR) // 🟢
    .addRule('no-qunit-push', ERROR) // 🟢
    .addRule('no-qunit-start-in-tests', ERROR) // 🟢
    .addRule('no-qunit-stop', ERROR) // 🟢
    .addRule('no-reassign-log-callbacks', ERROR) // 🟢
    .addRule('no-reset', ERROR) // 🟢
    .addRule('no-setup-teardown', ERROR) // 🟢
    .addRule('no-skip', ERROR)
    .addRule('no-test-expect-argument', ERROR) // 🟢
    .addRule('no-throws-string', ERROR) // 🟢
    .addRule('require-expect', ERROR) // 🟢
    .addRule(
      'require-object-in-propequal', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule('resolve-async', ERROR) // 🟢
    .enableConfigTesterForPlugin('qunit')
    .addOverrides();

  const {configNoOnlyTests} = optionsResolved;
  generateConfigNoOnlyTests(context, 'qunit', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'unit',
      optionsRaw,
      configNoOnlyTests,
    ),
  });
});
