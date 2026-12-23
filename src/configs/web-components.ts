import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-wc`](https://npmx.dev/eslint-plugin-wc) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `wc` property of the `settings` flat config option
 */
export interface WebComponentsPluginSettings {
  /**
   * Recognize the following classes as custom element base classes
   * @example ['LitElement']
   */
  elementBaseClasses?: readonly string[];
}

/**
 * Web components specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface WebComponentsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'wc'> {}

export default defineUnConfig<WebComponentsEslintConfigOptions>(
  'webComponents',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const pluginSettings = context.getPluginSettings('wc');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'wc');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'web-components',
      {
        settings: {
          wc: pluginSettings,
        },
      },
    ])
    .markCategory('Possible Errors')
    .addRule('no-constructor-attributes', ERROR) // 🟢
    .addRule('no-invalid-element-name', ERROR) // 🟢
    .addRule('no-self-class', ERROR) // 🟢
    .markCategory('Best Practice')
    .addRule('attach-shadow-constructor', ERROR)
    .addRule('guard-super-call', ERROR)
    .addRule(
      'no-child-traversal-in-attributechangedcallback', // cspell:disable-line
      ERROR,
    )
    .addRule(
      'no-child-traversal-in-connectedcallback', // cspell:disable-line
      ERROR,
    )
    .addRule('no-closed-shadow-root', ERROR)
    .addRule('no-constructor-params', ERROR)
    .addRule('no-customized-built-in-elements', ERROR)
    .addRule('no-invalid-extends', ERROR)
    .addRule('no-typos', ERROR)
    .addRule('require-listener-teardown', ERROR)
    .markCategory('Preference/convention')
    .addRule('define-tag-after-class-definition', OFF)
    .addRule('expose-class-on-global', OFF)
    .addRule('file-name-matches-element', OFF)
    .addRule('guard-define-call', OFF)
    .addRule('max-elements-per-file', OFF)
    .addRule('no-constructor', WARNING)
    .addRule('no-exports-with-element', OFF)
    .addRule('no-method-prefixed-with-on', WARNING)
    .addRule('tag-name-matches-class', WARNING)
    .enableConfigTesterForPlugin('wc')
    .addOverrides();
});
