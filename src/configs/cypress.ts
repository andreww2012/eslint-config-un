import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {pluginsLoaders} from '../loaders';
import {
  type NoOnlyTestsSubConfigEnabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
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
 * The globals of Cypress are also defined in the `cypress` directory
 * (<code>**&#47;cypress&#47;**&#47;*.?([cm])[jt]s?(x)</code>), where the support files are.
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

  configBuilder?.addConfig(['cypress/globals', {applyUserFilesAndIgnores: false}], {
    files: [`**/cypress/**/*.${GLOB_JS_TS_X_EXTENSION}`],
    languageOptions: eslintPluginCypress?.configs.globals.languageOptions,
  });

  const {configNoOnlyTests} = optionsResolved;
  generateConfigNoOnlyTests(context, 'cypress', configNoOnlyTests, optionsResolved, {
    filesDefault: configFilesFallback,
  });
});
