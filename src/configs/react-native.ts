import {ERROR, GLOB_JS_TS_X, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [React Native](https://reactnative.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface ReactNativeEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'react-native'> {}

export default defineUnConfig<ReactNativeEslintConfigOptions>('reactNative', {
  enabledBy: {package: 'react-native'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'react-native');

  // Legend:
  // 🔴 - NOT in the official `@react-native/eslint-config` config

  configBuilder
    ?.addConfig(['react-native', {filesDefault: [GLOB_JS_TS_X]}])
    .addRule('no-deep-imports', ERROR) /** @since 0.80.0 */
    .addRule('platform-colors', OFF) /** @since 0.72.0 */ // 🔴
    .enableConfigTesterForPlugin('react-native')
    .addOverrides();
});
