import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * Enforces arrow function return style.
 *
 * 📁 Default `files`: all files
 */
export interface ArrowReturnStyleEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'arrow-return-style'> {}

export default defineUnConfig<ArrowReturnStyleEslintConfigOptions>(
  'arrowReturnStyle',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'arrow-return-style');

  // Legend:
  // 🔴 - not in recommended

  configBuilder
    ?.addConfig('arrow-return-style')
    .addRule('arrow-return-style', OFF)
    .addRule('no-export-default-arrow', ERROR)
    .enableConfigTesterForPlugin('arrow-return-style')
    .addOverrides();
});
