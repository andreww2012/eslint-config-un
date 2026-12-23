import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin with rules for module interoperability.
 *
 * 📁 Default `files`: all files
 */
export interface ModuleInteropEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'module-interop'> {}

export default defineUnConfig<ModuleInteropEslintConfigOptions>(
  'moduleInterop',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'module-interop');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig('module-interop')
    .addRule('no-import-cjs', OFF)
    .addRule('no-require-esm', OFF)
    .addRule('prefer-json-modules', ERROR) // 🟢
    .enableConfigTesterForPlugin('module-interop')
    .addOverrides();
});
