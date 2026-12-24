import {ERROR, GLOB_JS_TS_X, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@pandacss/eslint-plugin`](https://npmx.dev/@pandacss/eslint-plugin) plugin settings, which
 * are passed to the plugin when it is loaded.
 * They are not assigned to the `settings` flat config option
 */
export interface PandacssPluginSettings {
  /**
   * Path to the Panda config file, from which the rules read the tokens, the recipes, the
   * `include` globs and so on.
   * If not specified, the plugin looks for it on its own, starting from `cwd`.
   * If the file is not found, the plugin throws when it is loaded.
   * It is skipped instead when nothing but `loadPluginsOnDemand: false` requires loading it
   */
  configPath?: string;

  /**
   * The directory relative to which the Panda config file is searched for and resolved
   * @default // the current working directory
   */
  cwd?: string;
}

/**
 * [Panda CSS](https://panda-css.com) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface PandacssEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'pandacss'> {}

export default defineUnConfig<PandacssEslintConfigOptions>('pandacss', {
  enabledBy: {package: '@pandacss/dev'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'pandacss');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig(['pandacss', {filesDefault: [GLOB_JS_TS_X]}])
    .addRule('consistent-property-style', OFF)
    // Why warning: this rule forwards every diagnostic of the Panda compiler under
    // one ESLint severity. Those diagnostics have their own levels (info, warning, error),
    // and the rule drops them. As an error, a plain info note from Panda would fail the lint run
    .addRule('extraction-diagnostics', WARNING) // 🟡
    .addRule('file-not-included', ERROR) // 🟢
    .addRule('no-debug', ERROR) // 🟡
    .addRule('no-deprecated', WARNING) // 🟡
    .addRule('no-descendant-selectors', OFF)
    .addRule('no-dynamic-styling', ERROR) // 🟡
    .addRule('no-important', WARNING)
    .addRule('no-invalid-nesting', ERROR) // 🟢
    .addRule('no-invalid-token-paths', ERROR) // 🟢
    .addRule('no-margin-properties', OFF)
    .addRule('no-physical-properties', OFF)
    .addRule('no-primitive-token', OFF)
    .addRule('no-shorthand-longhand-mix', ERROR)
    .addRule('no-unsafe-token-fn-usage', ERROR) // 🟡
    .addRule('prefer-text-style', OFF)
    .addRule('prefer-token', WARNING, [{categories: ['colors']}]) // 🟡
    .addRule('sort-properties', OFF)
    .enableConfigTesterForPlugin('pandacss')
    .addOverrides();
});
