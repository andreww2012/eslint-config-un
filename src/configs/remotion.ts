import {ERROR, GLOB_JS_TS_X, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Remotion](https://remotion.dev) specific rules.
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
    .addRule('deterministic-randomness', ERROR)
    .addRule('duration-in-frames', ERROR)
    .addRule('even-dimensions', ERROR)
    .addRule('from-0', ERROR)
    .addRule('no-background-image', ERROR)
    // Warning as the rule reports any `Video` component, wherever it is imported from
    .addRule('no-object-fit-on-media-video', WARNING)
    .addRule('no-string-assets', ERROR)
    // Warning as the rule reports any `transition` property, even outside of styles
    .addRule('non-pure-animation', WARNING)
    .addRule('slow-css-property', OFF) // 🔴
    .addRule('staticfile-no-relative', ERROR)
    .addRule('staticfile-no-remote', ERROR)
    .addRule('use-gif-component', ERROR)
    .addRule('v4-config-import', ERROR)
    .addRule('valid-composition-and-folder-name', ERROR)
    .addRule('valid-tone-frequency', ERROR)
    // The plugin only keeps it for compatibility, it reports nothing
    .addRule('volume-callback', OFF) // 🔴
    .addRule('warn-native-media-tag', ERROR)
    .enableConfigTesterForPlugin('remotion')
    .addOverrides();
});
