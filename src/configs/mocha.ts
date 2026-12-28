import globals from 'globals';
import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {mapKeys} from '../utils';
import {
  type NoOnlyTestsSubConfigEnabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
  generateIgnoresOfOtherTestRunners,
} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
  getRuleUnSeverityAndOptionsFromEntry,
} from './index';

type MochaInterface = 'BDD' | 'TDD' | 'require';

/**
 * [`eslint-plugin-mocha`](https://npmx.dev/eslint-plugin-mocha) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `settings` flat config option with keys transformed to
 * `mocha/<property>` and applied to the resolved `files` and `ignores` of this config
 * @see https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/README.md#plugin-settings
 */
export interface MochaPluginSettings {
  /**
   * Wrappers around the Mocha functions that the rules must recognize as those functions
   */
  additionalCustomNames?: readonly {
    /**
     * The name of the wrapper, which may be a member expression such as `describe.only`
     */
    name: string;

    /**
     * Which kind of Mocha function the wrapper stands for
     */
    type: 'hook' | 'suite' | 'testCase';

    /**
     * The Mocha interface the wrapper belongs to
     */
    interface: MochaInterface;
  }[];

  /**
   * The Mocha interface the linted code uses.
   * With `require`, the rules resolve Mocha functions from named imports instead of globals
   * @default 'BDD'
   */
  interface?: MochaInterface;
}

/**
 * [Mocha](https://mochajs.org) specific rules.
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
export interface MochaEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'mocha'>,
    NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins> {
  /**
   * Enforces the use of a single Mocha interface for the test suites.
   * Not enforced by default.
   *
   * Affected rule:
   * - [`mocha/consistent-interface`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/consistent-interface.md)
   */
  enforceInterface?: GetRuleOptions<'mocha', 'consistent-interface'>['interface'];

  /**
   * Enforce the max number of top-level suites in a single file.
   *
   * Affected rule:
   * - [`mocha/max-top-level-suites`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/max-top-level-suites.md)
   * @default 1
   */
  maxTopLevelSuites?: number;
}

export default defineUnConfig<MochaEslintConfigOptions, readonly ['js']>('mocha', {
  enabledBy: {package: 'mocha'},
  after: ['js'],
  needs: ['js'],
})((context, optionsRaw, {js}) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: true,
    maxTopLevelSuites: 1,
  });

  const {configNoOnlyTests, enforceInterface, maxTopLevelSuites} = optionsResolved;

  const pluginSettings = context.getPluginSettings('mocha');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'mocha');

  const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION, {
    includeTestDirectories: true,
  });

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig(
      [
        'mocha',
        {
          filesDefault: configFilesFallback,
          ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'unit', optionsRaw),
          ignoresDefaultMergedWithUserIgnores: true,
          settings: {
            '': mapKeys(pluginSettings || {}, (_, name) => `mocha/${name}`),
          },
        },
      ],
      {
        languageOptions: {
          globals: globals.mocha,
        },
      },
    )
    .addRule(
      'consistent-interface',
      enforceInterface == null ? OFF : ERROR,
      enforceInterface == null ? [] : [{interface: enforceInterface}],
    )
    .addRule('consistent-spacing-between-blocks', OFF) // 🟢
    .addRule('consistent-structure', ERROR) // 🟢
    .addRule('handle-done-callback', ERROR) // 🟢
    .addRule('limit-retries', OFF)
    .addRule('limit-slow', OFF)
    .addRule('limit-timeout', OFF)
    .addRule('max-top-level-suites', ERROR, [{limit: maxTopLevelSuites}])
    .addRule('no-async-and-done', ERROR) // 🟢
    .addRule('no-async-in-sync-tests', ERROR) // 🟢
    .addRule('no-async-suite', ERROR) // 🟢
    .addRule('no-code-after-done', ERROR) // 🟢
    .addRule('no-conditional-tests', ERROR) // 🟢
    .addRule('no-done-twice', ERROR) // 🟢
    .addRule('no-empty-title', ERROR) // 🟢
    .addRule('no-exclusive-tests', ERROR) // 🟡
    .addRule('no-exports', ERROR) // 🟢
    .addRule('no-hooks', OFF)
    .addRule('no-hooks-for-single-child', WARNING) /** @aka no-hooks-for-single-case */
    .addRule('no-identical-title', ERROR) // 🟢
    .addRule('no-mocha-arrows', ERROR) // 🟢
    .addRule('no-nested-suites', OFF)
    .addRule('no-nested-tests', ERROR) // 🟢
    .addRule('no-pending-tests', ERROR) // 🟡
    .addRule('no-return-and-done', ERROR) /** @aka no-return-and-callback */ // 🟢
    .addRule('no-return-from-async', ERROR)
    .addRule('no-root-hooks', ERROR) /** @aka no-top-level-hooks */ // 🟡
    .addRule('no-setup-in-suite', ERROR) /** @aka no-setup-in-describe */ // 🟢
    .addRule('no-synchronous-tests', OFF)
    .addRule('no-top-level-tests', ERROR) /** @aka no-global-tests */ // 🟢
    // The core rule reports the callbacks that `mocha/no-mocha-arrows` requires
    .addRule(
      'prefer-arrow-callback',
      ...getRuleUnSeverityAndOptionsFromEntry(
        js?.finalFlatConfigRules['prefer-arrow-callback'] ?? OFF,
      ),
    )
    .disableAnyRule('', 'prefer-arrow-callback')
    .addRule('valid-suite-title', OFF)
    .addRule('valid-test-title', OFF)
    .enableConfigTesterForPlugin('mocha')
    .addOverrides();

  generateConfigNoOnlyTests(context, 'mocha', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'unit',
      optionsRaw,
      configNoOnlyTests,
    ),
  });
});
