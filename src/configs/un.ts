import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * Rules not included in any other plugins, provided by us and collected under `un` prefix.
 *
 * 📁 Default `files`: all files
 *
 * 🧩 Plugins: built-in `eslint-plugin-un`
 */
export interface UnEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'un'> {}

export default defineUnConfig<UnEslintConfigOptions>(
  'un',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'un');

  configBuilder
    ?.addConfig('un')
    .addRule('consistent-empty-string-check', OFF)
    .addRule('consistent-nullish-comparison', OFF)
    .addRule('no-array-reverse', OFF)
    .addRule('no-array-sort', OFF)
    .addRule('no-array-splice', OFF)
    .addRule('no-distributive-never-check', ERROR)
    .addRule('no-multiple-consecutive-spaces', ERROR)
    .addRule('no-type-assertion', OFF)
    .addRule('no-typeof-like-comparisons', WARNING)
    .addRule('prefer-array-for-each', OFF)
    .addRule('prefer-logical-or', ERROR)
    .enableConfigTesterForPlugin('un', {
      // Added in the `vue` config
      rulesToSkipInConfig: (ruleName) => ruleName.startsWith('vue-'),
    })
    .addOverrides();
});
