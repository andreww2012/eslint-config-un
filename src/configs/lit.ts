import {ERROR, OFF} from '../constants';
import type {OmitStrict} from '../types';
import type {JsxA11yEslintConfigOptions} from './jsx-a11y';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-lit-a11y`](https://npmx.dev/eslint-plugin-lit-a11y) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to `settings` object as-is and applied to the resolved `files` and
 * `ignores` of this config
 */
export interface LitA11yPluginSettings {
  /**
   * Set to `true` to make sure only [`lit-html`](https://npmx.dev/lit-html) tagged template
   * literals are linted.
   *
   * If you're importing `lit-html` from a package that re-exports `lit-html`, for example
   * `@apollo-elements/lit-apollo`, you can specify `@apollo-elements/lit-apollo` here
   */
  litHtmlSources?: boolean | readonly string[];
}

/**
 * [`eslint-plugin-lit`](https://npmx.dev/eslint-plugin-lit) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `lit` property of the `settings` flat config option
 */
export interface LitPluginSettings {
  /**
   * Instructs rules to recognize the following classes as sub-classes of `LitElement`
   */
  elementBaseClasses?: readonly string[];
}

interface A11YSubConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'lit-a11y'>,
    OmitStrict<
      JsxA11yEslintConfigOptions,
      | keyof UnFlatConfigEntryBase
      | 'ambiguousWordsForAnchorText'
      | 'customComponents'
      | 'hoverInHandlersRequiringOnFocus'
      | 'hoverOutHandlersRequiringOnBlur'
      | 'labelAttributes'
      | 'tabbableRoles'
    > {}

/**
 * [Lit](https://lit.dev) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface LitEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'lit'> {
  /**
   * A11Y (accessibility) specific rules for Lit components.
   *
   * Since most of the rules are ported from
   * [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y), this config also accepts
   * the same options as `jsxA11y` config.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-lit-a11y`](https://npmx.dev/eslint-plugin-lit-a11y)
   * @default true
   */
  configA11y?: boolean | A11YSubConfigOptions<ExtraPlugins>;
}

export default defineUnConfig<LitEslintConfigOptions>('lit', {enabledBy: {package: 'lit'}})(async (
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'lit');

  const pluginSettings = context.getPluginSettings('lit');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'lit',
      {
        settings: {
          lit: pluginSettings,
        },
      },
    ])
    .addRule('attribute-names', ERROR, [{convention: 'kebab'}])
    .addRule('attribute-value-entities', ERROR)
    .addRule('ban-attributes', OFF)
    .addRule('binding-positions', ERROR)
    .addRule('boolean-property-default-false', ERROR)
    .addRule('lifecycle-super', ERROR)
    .addRule('missing-accessor-keyword', OFF)
    .addRule(
      'no-classfield-shadowing', // cspell:disable-line
      ERROR,
    )
    .addRule('no-duplicate-template-bindings', ERROR)
    .addRule('no-invalid-escape-sequences', ERROR)
    .addRule('no-invalid-html', ERROR)
    .addRule('no-legacy-imports', ERROR)
    .addRule('no-legacy-template-syntax', ERROR)
    .addRule('no-native-attributes', ERROR)
    .addRule('no-private-properties', ERROR)
    .addRule('no-property-change-update', ERROR)
    .addRule('no-template-arrow', ERROR)
    .addRule('no-template-bind', ERROR)
    .addRule('no-template-map', OFF)
    .addRule('no-this-assign-in-render', ERROR)
    .addRule('no-useless-template-literals', ERROR)
    .addRule('no-value-attribute', ERROR)
    .addRule('prefer-nothing', ERROR)
    .addRule('prefer-query-decorators', ERROR)
    .addRule('prefer-static-styles', ERROR)
    .addRule('quoted-expressions', ERROR, ['never'])
    .addRule('require-id-localization-msg', OFF)
    .addRule('require-localized-annotation', OFF)
    .addRule('state-visibility', OFF)
    .addRule('value-after-constraints', ERROR)
    .enableConfigTesterForPlugin('lit')
    .addOverrides();

  const {files: parentConfigFiles, ignores: parentConfigIgnores, configA11y} = optionsResolved;
  if (configA11y === false) {
    return;
  }

  const {buildJsxA11yConfigs} = await import('./jsx-a11y');
  buildJsxA11yConfigs(context, undefined, {
    prefix: 'lit',
    options: {
      files: parentConfigFiles,
      ignores: parentConfigIgnores,
      ...(typeof configA11y === 'object' && configA11y),
    },
  });
});
