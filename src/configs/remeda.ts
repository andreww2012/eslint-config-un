// cspell:ignore atleast
import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-remeda`](https://npmx.dev/eslint-plugin-remeda) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `remeda` property of the `settings` flat config option
 */
export interface RemedaPluginSettings {
  /**
   * The name of the object the Remeda functions are called on, so that the rules recognize the
   * calls made through it and not only the ones made through the imported functions
   * @example 'R'
   */
  pragma?: string;
}

/**
 * [Remeda](https://remedajs.com) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface RemedaEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'remeda'> {
  /**
   * Enable rules suggesting replacing vanilla JS with Remeda expressions.
   *
   * Affected rules:
   * - [`remeda/prefer-constant`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-constant.md)
   * - [`remeda/prefer-do-nothing`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-do-nothing.md)
   * - [`remeda/prefer-has-atleast`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-has-atleast.md)
   * - [`remeda/prefer-is-empty`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-is-empty.md)
   * - [`remeda/prefer-is-nullish`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-is-nullish.md)
   * - [`remeda/prefer-nullish-coalescing`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-nullish-coalescing.md)
   * - [`remeda/prefer-remeda-typecheck`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/prefer-remeda-typecheck.md)
   * @default false
   */
  suggestJsCodeReplacements?: boolean;
}

export default defineUnConfig<RemedaEslintConfigOptions>('remeda', {
  enabledBy: {package: 'remeda'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    suggestJsCodeReplacements: false,
  });

  const {suggestJsCodeReplacements} = optionsResolved;

  const jsCodeReplacementRuleSeverity = suggestJsCodeReplacements ? ERROR : OFF;

  const pluginSettings = context.getPluginSettings('remeda');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'remeda');

  // Legend:
  // 🔴 - not in `recommended`
  // 🟨 - suggests replacing vanilla JS with Remeda expressions

  configBuilder
    ?.addConfig([
      'remeda',
      {
        settings: {
          remeda: pluginSettings,
        },
      },
    ])
    .addRule('collection-method-value', ERROR)
    .addRule('collection-return', ERROR)
    .addRule('prefer-constant', jsCodeReplacementRuleSeverity) // 🟨
    .addRule('prefer-do-nothing', jsCodeReplacementRuleSeverity) // 🟨
    .addRule('prefer-filter', ERROR)
    .addRule('prefer-find', ERROR)
    .addRule('prefer-flat-map', ERROR)
    .addRule('prefer-has-atleast', jsCodeReplacementRuleSeverity) // 🟨(partially)
    .addRule('prefer-is-empty', jsCodeReplacementRuleSeverity) // 🟨
    .addRule('prefer-is-nullish', jsCodeReplacementRuleSeverity) // 🟨(partially)
    .addRule('prefer-map', ERROR)
    .addRule('prefer-nullish-coalescing', jsCodeReplacementRuleSeverity) // 🟨
    .addRule('prefer-remeda-typecheck', jsCodeReplacementRuleSeverity) // 🟨
    .addRule('prefer-some', ERROR)
    .addRule('prefer-times', ERROR)
    .enableConfigTesterForPlugin('remeda')
    .addOverrides();
});
