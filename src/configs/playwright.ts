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
 * [`eslint-plugin-playwright`](https://npmx.dev/eslint-plugin-playwright) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `playwright` property of the `settings` flat config option
 */
export interface PlaywrightPluginSettings {
  /**
   * "If you import Playwright globals (e.g.
   * `test`, `expect`) with a custom name, you can configure this plugin to be aware of these
   * additional names" - plugin docs
   */
  globalAliases?: {
    /**
     * The names `test` is imported under
     */
    test?: readonly string[];

    /**
     * The names `expect` is imported under
     */
    expect?: readonly string[];
  };

  /**
   * "You can customize the error messages for rules using the `messages` property.
   * This is useful if you would like to increase the verbosity of error messages or provide
   * additional context.
   * Only the message ids you define in this setting will be overridden, so any other messages
   * will use the default message defined by the plugin" - plugin docs
   */
  messages?: Record<string, string>;
}

/**
 * [Playwright](https://playwright.dev) specific rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 *
 * ❌ Default `ignores`: only if `files` are not set
 * - If `ava`, `jest`, `mocha`, `qunit` or `vitest` config is enabled, the files below, except `*.cy.*`
 *   files, files with `e2e` in the name, and directories with `cypress`, `e2e` or `playwright` in the
 *   name:
 *   - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 *   - <code>**&#47;src&#47;**&#47;*[._-]{spec,test}.?([cm])[jt]s?(x)</code>
 * - If `cypress` config is enabled:
 *   - <code>**&#47;cypress&#47;**&#47;*.?([cm])[jt]s?(x)</code>
 *   - <code>**&#47;*.cy.?([cm])[jt]s?(x)</code>
 */
export interface PlaywrightEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'playwright'>,
    NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins> {
  /**
   * Names of functions that should be considered to be asserting functions.
   *
   * Affected rule:
   * - [`playwright/expect-expect`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/expect-expect.md)
   */
  customAssertFunctionNames?: readonly string[];

  /**
   * Names of the custom `expect` matchers which return a promise and so must be awaited
   *
   * Affected rule:
   * - [`playwright/missing-playwright-await`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/missing-playwright-await.md)
   */
  customAsyncExpectMatches?: string[];
}

export default defineUnConfig<PlaywrightEslintConfigOptions>('playwright', {
  enabledBy: {
    // Not `playwright`, which is also used without the test runner, like by Vitest browser mode
    package: '@playwright/test',
  },
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: false,
  });

  const {configNoOnlyTests, customAssertFunctionNames, customAsyncExpectMatches} = optionsResolved;

  const pluginSettings = context.getPluginSettings('playwright');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'playwright');

  const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION);

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig([
      'playwright',
      {
        filesDefault: configFilesFallback,
        ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'playwright', optionsRaw),
        ignoresDefaultMergedWithUserIgnores: true,
        settings: {
          playwright: pluginSettings,
        },
      },
    ])
    .addRule('consistent-spacing-between-blocks', ERROR) // 🟡
    .addRule(
      'expect-expect',
      ERROR,
      customAssertFunctionNames?.length
        ? [
            {
              assertFunctionNames:
                // eslint-disable-next-line un/no-type-assertion -- The generated type wrongly allows a single name only
                customAssertFunctionNames as [string],
            },
          ]
        : [],
    ) // 🟡
    .addRule('max-expects', OFF)
    .addRule('max-nested-describe', WARNING) // 🟡
    .addRule(
      'missing-playwright-await',
      ERROR,
      customAsyncExpectMatches?.length ? [{customMatchers: customAsyncExpectMatches}] : [],
    ) // 🟢
    .addRule('no-action-timeout', ERROR)
    .addRule('no-commented-out-tests', WARNING)
    .addRule('no-conditional-expect', ERROR) // 🟡
    .addRule('no-conditional-in-test', OFF) // 🟡
    .addRule('no-duplicate-hooks', ERROR)
    .addRule('no-duplicate-slow', ERROR) // 🟢
    .addRule('no-element-handle', ERROR) // 🟡
    .addRule('no-eval', WARNING) // 🟡
    .addRule('no-export', ERROR) // 🟢
    .addRule('no-focused-test', ERROR) // 🟢
    .addRule('no-force-option', WARNING) // 🟡
    .addRule('no-get-by-title', WARNING)
    .addRule('no-hooks', OFF)
    .addRule('no-identical-title', ERROR) // 🟢
    .addRule('no-magic-timeouts', WARNING)
    .addRule('no-nested-step', OFF) // 🟡
    .addRule('no-networkidle', ERROR) // 🟢
    .addRule('no-nth-methods', OFF)
    .addRule('no-page-pause', WARNING) // 🟡
    .addRule('no-raw-locators', OFF)
    .addRule('no-restricted-locators', OFF)
    .addRule('no-restricted-matchers', OFF)
    .addRule('no-restricted-roles', OFF)
    .addRule('no-skipped-test', ERROR) // 🟡
    .addRule('no-slowed-test', OFF)
    .addRule('no-standalone-expect', ERROR) // 🟢
    .addRule('no-template-literal-title', ERROR)
    .addRule('no-test-return-statement', ERROR)
    .addRule('no-unnecessary-assertions', ERROR) // 🟢
    .addRule('no-unsafe-references', ERROR) // 🟢
    .addRule('no-unused-locators', ERROR) // 🟢
    .addRule('no-useless-await', ERROR) // 🟡
    .addRule('no-useless-not', ERROR) // 🟡
    .addRule('no-wait-for-navigation', ERROR) // 🟢
    .addRule('no-wait-for-selector', OFF) // 🟡
    .addRule('no-wait-for-timeout', OFF) // 🟡
    .addRule('prefer-comparison-matcher', ERROR)
    .addRule('prefer-ending-with-an-expect', OFF)
    .addRule('prefer-equality-matcher', ERROR)
    .addRule('prefer-hooks-in-order', ERROR)
    .addRule('prefer-hooks-on-top', ERROR)
    .addRule('prefer-locator', WARNING)
    .addRule('prefer-lowercase-title', ERROR)
    .addRule('prefer-native-locators', WARNING)
    .addRule('prefer-strict-equal', WARNING)
    .addRule('prefer-to-be', ERROR)
    .addRule('prefer-to-contain', ERROR)
    .addRule('prefer-to-have-count', ERROR)
    .addRule('prefer-to-have-length', ERROR)
    .addRule('prefer-web-first-assertions', ERROR) // 🟢
    .addRule('require-annotation-reason', ERROR)
    .addRule('require-hook', WARNING)
    .addRule('require-soft-assertions', OFF)
    .addRule('require-tags', OFF)
    .addRule('require-to-pass-timeout', OFF)
    .addRule('require-to-throw-message', OFF)
    .addRule('require-top-level-describe', OFF)
    .addRule('valid-describe-callback', ERROR) // 🟢
    .addRule('valid-expect', ERROR) // 🟢
    .addRule('valid-expect-in-promise', ERROR) // 🟢
    .addRule('valid-test-tags', ERROR) // 🟢
    .addRule('valid-title', ERROR) // 🟢
    .enableConfigTesterForPlugin('playwright')
    .addOverrides();

  generateConfigNoOnlyTests(context, 'playwright', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'playwright',
      optionsRaw,
      configNoOnlyTests,
    ),
  });
});
