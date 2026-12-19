import {ERROR} from '../constants';
import type {MaybeReadonlyArray} from '../utils';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-css`](https://npmx.dev/eslint-plugin-css) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `css.target` property of the `settings` flat config option
 */
export interface CssInJsPluginSettings {
  /**
   * Specifies the attribute name or pattern that uses the style object
   * @see https://ota-meshi.github.io/eslint-plugin-css/settings#target-attributes
   */
  attributes?: readonly string[];

  /**
   * Specifies the function paths that use the style object.
   * Keys are module names, values are the lists of the call paths within that module, where each
   * path is either a single name or an array of the path segments
   * @see https://ota-meshi.github.io/eslint-plugin-css/settings#target-definefunctions
   * @example {'@emotion/react': [['css'], ['default', 'css']]}
   */
  defineFunctions?: Record<string, readonly MaybeReadonlyArray<string>[]>;
}

/**
 * CSS-in-JS specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface CssInJsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'css-in-js'> {
  /**
   * `long` is `#RRGGBB(AA)`, short is `#RGB(A)`.
   *
   * Affected rule:
   * - [`css-in-js/color-hex-style`](https://ota-meshi.github.io/eslint-plugin-css/rules/color-hex-style.html)
   * @default 'long'
   */
  hexColorsStyle?: 'long' | 'short';

  /**
   * Whether to prefer named colors over their hex equivalents (`red` over `#ff0000`) or vice versa.
   *
   * You can also specify property patterns (regexp) that won't be checked.
   *
   * Affected rule:
   * - [`css-in-js/named-color`](https://ota-meshi.github.io/eslint-plugin-css/rules/named-color.html)
   * @default false
   */
  preferNamedColors?:
    | boolean
    | {
        /**
         * `true` prefers named colors, `false` prefers their hex equivalents
         */
        flag: boolean;

        /**
         * Regular expressions of the property names that are not checked
         */
        ignoreProperties?: [string, ...string[]];
      };

  /**
   * Prefer `.5` over `0.5`.
   *
   * Affected rule:
   * - [`css-in-js/number-leading-zero`](https://ota-meshi.github.io/eslint-plugin-css/rules/number-leading-zero.html)
   * @default false
   */
  avoidLeadingZero?: boolean;

  /**
   * Enforce `backgroundColor` or `background-color`.
   *
   * Affected rule:
   * - [`css-in-js/property-casing`](https://ota-meshi.github.io/eslint-plugin-css/rules/property-casing.html)
   * @default 'camelCase'
   */
  propertyCasing?: GetRuleOptions<'css-in-js', 'property-casing'>;
}

export default defineUnConfig<CssInJsEslintConfigOptions>(
  'cssInJs',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    hexColorsStyle: 'long',
    avoidLeadingZero: false,
    propertyCasing: 'camelCase',
  });

  const {
    hexColorsStyle,
    preferNamedColors: preferNamedColorsRaw,
    avoidLeadingZero,
    propertyCasing,
  } = optionsResolved;

  const pluginSettings = context.getPluginSettings('css-in-js');

  const preferNamedColors =
    typeof preferNamedColorsRaw === 'object'
      ? preferNamedColorsRaw
      : {flag: preferNamedColorsRaw ?? false};

  const configBuilder = context.createConfigBuilder(optionsResolved, 'css-in-js');

  // Legend:
  // 🟢 - in recommended and standard
  // 🟣 - in standard

  configBuilder
    ?.addConfig([
      'css-in-js',
      {
        settings: {
          ...(pluginSettings && {css: {target: pluginSettings}}),
        },
      },
    ])
    .addRule('color-hex-style', ERROR, [
      hexColorsStyle === 'long' ? 'RRGGBB' : 'RGB',
    ]) /** @since 0.4.0 */ // 🟣
    .addRule('named-color', ERROR, [
      preferNamedColors.flag ? 'always' : 'never',
      {
        ...(preferNamedColors.ignoreProperties?.length && {
          ignoreProperties: preferNamedColors.ignoreProperties,
        }),
      },
    ]) /** @since 0.4.0 */ //
    .addRule('no-dupe-properties', ERROR) /** @since 0.2.0 */ // 🟢
    .addRule('no-invalid-color-hex', ERROR) /** @since 0.2.0 */ // 🟢
    .addRule('no-length-zero-unit', ERROR) /** @since 0.1.0 */ // 🟣
    .addRule('no-number-trailing-zeros', ERROR) /** @since 0.3.0 */ // 🟣
    .addRule('no-shorthand-property-overrides', ERROR) /** @since 0.3.0 */ // 🟢
    .addRule('no-unknown-property', ERROR) /** @since 0.1.0 */ // 🟢
    .addRule('no-unknown-unit', ERROR) /** @since 0.2.0 */ // 🟢
    .addRule('no-useless-color-alpha', ERROR) /** @since 0.4.0 */ // 🟢
    .addRule('number-leading-zero', ERROR, [
      avoidLeadingZero ? 'never' : 'always',
    ]) /** @since 0.3.0 */ // 🟣
    .addRule('prefer-reduce-shorthand-property-box-values', ERROR) /** @since 0.3.0 */ // 🟣
    .addRule('property-casing', ERROR, [propertyCasing]) /** @since 0.1.0 */ // 🟣
    .enableConfigTesterForPlugin('css-in-js')
    .addOverrides();
});
