import {GLOB_JS_TS_X, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Anthony Fu](https://antfu.me)'s personal collection of rules.
 *
 * ⚠️ WARNING: all rules are disabled by default.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface AntfuEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'antfu'> {}

export default defineUnConfig<AntfuEslintConfigOptions>(
  'antfu',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'antfu');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'antfu',
      {
        filesDefault: [GLOB_JS_TS_X],
      },
    ])
    .addRule('consistent-chaining', OFF)
    .addRule('consistent-list-newline', OFF)
    .addRule('curly', OFF)
    .addRule('if-newline', OFF)
    .addRule('import-dedupe', OFF)
    .addRule('indent-unindent', OFF)
    .addRule('no-import-dist', OFF)
    .addRule('no-import-node-modules-by-path', OFF)
    .addRule('no-top-level-await', OFF)
    .addRule('no-ts-export-equal', OFF)
    .addRule('reasonable-newline', OFF)
    .addRule('top-level-function', OFF)
    .enableConfigTesterForPlugin('antfu')
    .addOverrides();
});
