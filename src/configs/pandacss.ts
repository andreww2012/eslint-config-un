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
   * @default process.cwd()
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
    .addRule('consistent-property-style', OFF) /** @since 2.0.0 */
    // Why warning: this rule forwards every diagnostic of the Panda compiler under
    // one ESLint severity. Those diagnostics have their own levels (info, warning, error),
    // and the rule drops them. As an error, a plain info note from Panda would fail the lint run
    .addRule('extraction-diagnostics', WARNING) /** @since 2.0.0 */ // 🟡
    .addRule('file-not-included', ERROR) /** @since 2.0.0 */ // 🟢
    .addRule('no-debug', ERROR) /** @since 2.0.0 */ // 🟡
    .addRule('no-deprecated', WARNING) /** @since 2.0.0 */ // 🟡
    .addRule('no-descendant-selectors', OFF) /** @since 2.0.0 */
    .addRule('no-dynamic-styling', ERROR) /** @since 2.5.0 */ // 🟡
    .addRule('no-important', WARNING) /** @since 2.0.0 */
    .addRule('no-invalid-nesting', ERROR) /** @since 2.0.0 */ // 🟢
    .addRule('no-invalid-token-paths', ERROR) /** @since 2.0.0 */ // 🟢
    .addRule('no-margin-properties', OFF) /** @since 2.0.0 */
    .addRule('no-physical-properties', OFF) /** @since 2.0.0 */
    .addRule('no-primitive-token', OFF) /** @since 2.0.0 */
    .addRule('no-shorthand-longhand-mix', ERROR) /** @since 2.0.0 */
    .addRule('no-unsafe-token-fn-usage', ERROR) /** @since 2.6.0 */ // 🟡
    .addRule('prefer-text-style', OFF) /** @since 2.0.0 */
    .addRule('prefer-token', WARNING, [{categories: ['colors']}]) /** @since 2.0.0 */ // 🟡
    .enableConfigTesterForPlugin('pandacss')
    .addOverrides();
});
