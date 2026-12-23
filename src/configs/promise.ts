import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin enforcing best practices for promise handling.
 *
 * 📁 Default `files`: all files
 */
export interface PromiseEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'promise'> {}

export default defineUnConfig<PromiseEslintConfigOptions>(
  'promise',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'promise');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig('promise')
    .addRule('always-return', ERROR, [{ignoreLastCallback: true}]) // 🟢
    .addRule('avoid-new', OFF)
    .addRule('catch-or-return', ERROR, [{allowThenStrict: true, allowFinally: true}]) // 🟢
    .addRule('no-callback-in-promise', ERROR) // 🟡
    .addRule('no-multiple-resolved', WARNING)
    .addRule('no-native', OFF)
    .addRule('no-nesting', WARNING) // 🟡
    .addRule('no-new-statics', ERROR) // 🟢
    .addRule('no-promise-in-callback', WARNING) // 🟡
    .addRule('no-return-in-finally', ERROR) // 🟡
    .addRule('no-return-wrap', ERROR, [{allowReject: true}]) // 🟢
    .addRule('param-names', ERROR) // 🟢
    .addRule('prefer-await-to-callbacks', OFF)
    .addRule('prefer-await-to-then', OFF)
    .addRule('prefer-catch', ERROR)
    .addRule('spec-only', ERROR)
    .addRule('valid-params', ERROR) // 🟡
    .enableConfigTesterForPlugin('promise')
    .addOverrides();
});
