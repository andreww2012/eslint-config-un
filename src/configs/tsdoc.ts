import {ERROR, GLOB_TS_X} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [TSDoc](https://tsdoc.org) specific rules.
 *
 * Also makes the `jsdoc` rules follow TSDoc in the same files: they prefer `@typeParam` to
 * `@template`, accept `@virtual`, and don't require `@yields` or types in tags.
 * In all files, the properties of destructured parameters don't have to be documented, because
 * TSDoc doesn't allow tags like `@param options.name`.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])ts?(x)</code>
 */
export interface TsdocEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'tsdoc'> {}

export default defineUnConfig<TsdocEslintConfigOptions>(
  'tsdoc',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'tsdoc');

  configBuilder
    ?.addConfig([
      'tsdoc',
      {
        filesDefault: [GLOB_TS_X],
        settings: {
          jsdoc: {
            // The JSDoc names of these tags are not valid in TSDoc
            tagNamePreference: {
              template: 'typeParam',
              virtual: 'virtual',
              ...context.getPluginSettings('jsdoc')?.tagNamePreference,
            },
          },
        },
      },
    ])
    .addRule('syntax', ERROR)
    // TSDoc doesn't allow types in tags
    .disableAnyRule('jsdoc', 'require-next-type')
    .disableAnyRule('jsdoc', 'require-param-type')
    .disableAnyRule('jsdoc', 'require-property-type')
    .disableAnyRule('jsdoc', 'require-returns-type')
    .disableAnyRule('jsdoc', 'require-throws-type')
    .disableAnyRule('jsdoc', 'require-yields-type')
    // TSDoc doesn't have this tag
    .disableAnyRule('jsdoc', 'require-yields')
    .enableConfigTesterForPlugin('tsdoc')
    .addOverrides();
});
