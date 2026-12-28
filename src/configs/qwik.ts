import {ERROR, GLOB_JS_TS_X, OFF} from '../constants';
import {getJsxA11ySettingsForNativeLabels} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Qwik](https://qwik.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface QwikEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'qwik'> {
  /**
   * The directory holding the routes, if it is not the default `src/routes`.
   *
   * Affected rule:
   * - [`qwik/loader-location`](https://qwik.dev/docs/advanced/eslint#loader-location)
   */
  routesDir?: string;
}

export default defineUnConfig<QwikEslintConfigOptions>('qwik', {
  enabledBy: {packages: ['@builder.io/qwik', '@qwik.dev/core']},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const {routesDir} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'qwik');

  // Legend:
  // 🟢 - in recommended
  // 🟣 - in strict

  configBuilder
    ?.addConfig([
      'qwik',
      {
        filesDefault: [GLOB_JS_TS_X],
        settings: {
          'jsx-a11y-x': getJsxA11ySettingsForNativeLabels(context),
        },
      },
    ])
    .addRule('jsx-a', ERROR) // 🟣
    .addRule('jsx-img', OFF) // 🟣
    .addRule('jsx-key', ERROR, [
      {
        checkFragmentShorthand: true, // Default: false
        // checkKeyMustBeforeSpread: true, // Doesn't do anything :)
        warnOnDuplicates: true, // Default: false
      },
    ]) // 🟣
    .addRule('jsx-no-script-url', ERROR) // 🟣
    .addRule('loader-location', ERROR, routesDir == null ? [] : [{routesDir}]) // 🟣
    .addRule('no-async-prevent-default', ERROR) // 🟢🟣 (warns)
    .addRule('no-react-props', ERROR) // 🟢🟣
    .addRule('no-use-visible-task', ERROR) // 🟣
    .addRule('prefer-classlist', ERROR) // 🟣
    // TODO not sure if this is useful - `no-unused-vars` should catch the same problems?
    .addRule('unused-server', ERROR) // 🟢🟣
    .addRule('use-method-usage', ERROR) // 🟢🟣
    .addRule('valid-lexical-scope', ERROR) // 🟢🟣
    .enableConfigTesterForPlugin('qwik')
    .addOverrides();
});
