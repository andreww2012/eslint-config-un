import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF} from '../constants';
import type {SetRequired} from '../types';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@antebudimir/eslint-plugin-vanilla-extract`](https://npmx.dev/@antebudimir/eslint-plugin-vanilla-extract)
 * plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `vanilla-extract` property of the `settings` flat config option.
 *
 * Only the property ordering rules read them
 * @see https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#global-settings-recommended-for-shared-wrappers
 */
export interface VanillaExtractPluginSettings {
  /**
   * Names of the functions wrapping `style`, whose calls are checked like `style` calls
   */
  style?: readonly string[];

  /**
   * Names of the functions wrapping `recipe`, whose calls are checked like `recipe` calls
   */
  recipe?: readonly string[];
}

/**
 * [vanilla-extract](https://vanilla-extract.style) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.css.?([cm])[jt]s?(x)</code>
 */
export interface VanillaExtractEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'vanilla-extract'> {
  /**
   * Enforces a consistent order of properties:
   * - `concentric`: [Concentric CSS](https://github.com/brandon-rhodes/Concentric-CSS), from
   *   positioning through the box model to typography;
   * - `alphabetical`;
   * - an object: the listed
   *   [groups](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#concentric-css-model)
   *   come first, in this order, and the rest of the properties are sorted alphabetically, unless
   *   `sortRemainingProperties` is `concentric`.
   *
   * `true` is the same as `concentric`, `false` disables the check.
   *
   * Affected rules:
   * - [`vanilla-extract/alphabetical-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractalphabetical-order)
   * - [`vanilla-extract/concentric-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractconcentric-order)
   * - [`vanilla-extract/custom-order`](https://github.com/antebudimir/eslint-plugin-vanilla-extract/blob/HEAD/README.md#vanilla-extractcustom-order)
   * @default true
   */
  propertyOrder?:
    | boolean
    | 'concentric'
    | 'alphabetical'
    | SetRequired<GetRuleOptions<'vanilla-extract', 'custom-order'>, 'groupOrder'>;
}

export default defineUnConfig<VanillaExtractEslintConfigOptions>('vanillaExtract', {
  enabledBy: {package: '@vanilla-extract/css'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {propertyOrder: true});

  const {propertyOrder} = optionsResolved;

  const pluginSettings = context.getPluginSettings('vanilla-extract');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'vanilla-extract');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'vanilla-extract',
      {
        filesDefault: [`**/*.css.${GLOB_JS_TS_X_EXTENSION}`],
        settings: {
          'vanilla-extract': pluginSettings,
        },
      },
    ])
    .addRule(
      'alphabetical-order',
      propertyOrder === 'alphabetical' ? ERROR : OFF,
    ) /** @since 1.0.1 */
    .addRule(
      'concentric-order',
      propertyOrder === true || propertyOrder === 'concentric' ? ERROR : OFF,
    ) /** @since 1.0.1 */ // 🟢
    .addRule(
      'custom-order',
      typeof propertyOrder === 'object' ? ERROR : OFF,
      typeof propertyOrder === 'object' ? [propertyOrder] : [],
    ) /** @since 1.0.1 */
    .addRule('no-empty-style-blocks', ERROR) /** @since 1.6.0 */ // 🟢
    .addRule('no-px-unit', OFF) /** @since 1.13.0 */
    .addRule('no-trailing-zero', ERROR) /** @since 1.12.0 */ // 🟢
    .addRule('no-unitless-values', OFF) /** @since 1.16.0 */
    .addRule('no-unknown-unit', ERROR) /** @since 1.9.0 */ // 🟢
    .addRule('no-zero-unit', ERROR) /** @since 1.8.0 */ // 🟢
    .addRule('prefer-logical-properties', OFF) /** @since 1.14.0 */
    .addRule('prefer-theme-tokens', OFF) /** @since 1.15.0 */
    .enableConfigTesterForPlugin('vanilla-extract')
    .addOverrides();
});
