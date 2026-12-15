import {ERROR, GLOB_JS_TS_X, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Remotion](https://www.remotion.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface RemotionEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'remotion'> {}

export default defineUnConfig<RemotionEslintConfigOptions>('remotion', {
  enabledBy: {package: 'remotion'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'remotion');

  // Legend:
  // 🔴 - NOT in `recommended`

  configBuilder
    ?.addConfig(['remotion', {filesDefault: [GLOB_JS_TS_X]}])
    .addRule('deterministic-randomness', ERROR) /** @since 1.4.0 */
    .addRule('duration-in-frames', ERROR) /** @since 2.4.2 */
    .addRule('even-dimensions', ERROR) /** @since 2.3.2 */
    .addRule('from-0', ERROR) /** @since 3.2.36 */
    .addRule('no-background-image', ERROR) /** @since 3.3.35 */
    // Warning as the rule reports any `Video` component, wherever it is imported from
    .addRule('no-object-fit-on-media-video', WARNING) /** @since 4.0.442 */
    .addRule('no-string-assets', ERROR) /** @since 1.4.0 */
    // Warning as the rule reports any `transition` property, even outside of styles
    .addRule('non-pure-animation', WARNING) /** @since 4.0.342 */
    .addRule('slow-css-property', OFF) /** @since 4.0.318 */ // 🔴
    .addRule('staticfile-no-relative', ERROR) /** @since 3.1.11 */
    .addRule('staticfile-no-remote', ERROR) /** @since 3.1.11 */
    .addRule('use-gif-component', ERROR) /** @since 3.1.11 */
    .addRule('v4-config-import', ERROR) /** @since 4.0.0 */
    .addRule('valid-composition-and-folder-name', ERROR) /** @since 4.0.485 */
    .addRule('valid-tone-frequency', ERROR) /** @since 4.0.550 */
    // The plugin only keeps it for compatibility, it reports nothing
    .addRule('volume-callback', OFF) /** @since 2.5.2 */ // 🔴
    .addRule('warn-native-media-tag', ERROR) /** @since 1.0.6 */
    .enableConfigTesterForPlugin('remotion')
    .addOverrides();
});
