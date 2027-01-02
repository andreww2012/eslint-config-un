import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {pluginsLoaders} from '../loaders';
import {
  type NoOnlyTestsSubConfigEnabledByDefault,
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
 * [Cypress](https://cypress.io) specific rules.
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
 * - If `playwright` config is enabled:
 *   - <code>**&#47;playwright&#47;**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface CypressEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'cypress'>,
    NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins> {}

export default defineUnConfig<CypressEslintConfigOptions>('cypress', {
  enabledBy: {package: 'cypress'},
})(async (context, optionsRaw) => {
  const eslintPluginCypress = await pluginsLoaders.cypress(context).then(({module}) => module);

  const optionsResolved = assignDefaults(optionsRaw, {
    configNoOnlyTests: true,
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'cypress');

  const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION, {
    includeCypressTests: true,
  });

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig(
      [
        'cypress',
        {
          filesDefault: configFilesFallback,
          ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'cypress', optionsRaw),
          ignoresDefaultMergedWithUserIgnores: true,
        },
      ],
      {
        languageOptions: eslintPluginCypress?.configs.globals.languageOptions,
      },
    )
    .addRule('assertion-before-screenshot', WARNING)
    .addRule('no-and', ERROR)
    .addRule('no-assigning-return-values', ERROR) // 🟢
    .addRule('no-async-before', ERROR)
    .addRule('no-async-tests', ERROR) // 🟢
    .addRule('no-chained-get', WARNING)
    .addRule('no-debug', ERROR)
    .addRule('no-force', WARNING)
    .addRule('no-pause', ERROR)
    .addRule('no-unnecessary-assertions', ERROR)
    .addRule('no-unnecessary-waiting', ERROR) // 🟢
    .addRule('prefer-cypress-actions', ERROR)
    .addRule('require-data-selectors', OFF)
    .addRule('unsafe-to-chain-command', ERROR) // 🟢
    .enableConfigTesterForPlugin('cypress')
    .addOverrides();

  const {configNoOnlyTests} = optionsResolved;
  generateConfigNoOnlyTests(context, 'cypress', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
    ignoresDefault: generateIgnoresOfOtherTestRunners(
      context,
      'cypress',
      optionsRaw,
      configNoOnlyTests,
    ),
  });
});
