import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [TanStack Query](https://tanstack.com/query/latest) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface TanstackQueryEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'tanstack-query'> {}

export default defineUnConfig<TanstackQueryEslintConfigOptions>('tanstackQuery', {
  enabledBy: {package: '@tanstack/query-core'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'tanstack-query');

  // Legend:
  // 🟢 - in recommended
  // 🟢! - in recommended (strict)
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig('tanstack-query')
    .addRule('exhaustive-deps', ERROR) // 🟢
    .addRule('infinite-query-property-order', ERROR) // 🟢
    .addRule('mutation-property-order', ERROR) // 🟢
    .addRule('no-rest-destructuring', ERROR) // 🟡
    .addRule('no-unfiltered-cache-subscribe', ERROR) // 🟡
    .addRule('no-unstable-deps', ERROR) // 🟢
    .addRule('no-void-query-fn', ERROR) // 🟢
    .addRule('prefer-query-options', OFF) // 🟢!
    .addRule('stable-query-client', ERROR) // 🟢
    .enableConfigTesterForPlugin('tanstack-query')
    .addOverrides();
});
