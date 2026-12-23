import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Unhead](https://unhead.unjs.io) specific rules, catching library misuse, type-narrowing issues
 * and v2-to-v3 migration problems.
 *
 * 📁 Default `files`: all files
 */
export interface UnheadEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'unhead'> {}

export default defineUnConfig<UnheadEslintConfigOptions>('unhead', {
  // The plugin imports from `unhead/validate`, which older versions lack
  enabledBy: {package: 'unhead@>=3.4.3'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'unhead');

  // Legend:
  // 🔴 - not in `recommended`

  configBuilder
    ?.addConfig('unhead')
    .addRule('defer-on-module-script', ERROR)
    .addRule('empty-meta-content', ERROR)
    .addRule('invalid-input-shape', ERROR)
    .addRule('no-deprecated-props', ERROR)
    .addRule('no-html-in-title', ERROR)
    .addRule('no-unknown-meta', ERROR)
    .addRule('non-absolute-canonical', ERROR)
    .addRule('numeric-tag-priority', ERROR)
    // Only meant to be enabled during a v2 to v3 migration
    .addRule('prefer-define-helpers', OFF) // 🔴
    .addRule('preload-font-crossorigin', ERROR)
    .addRule('preload-missing-as', ERROR)
    .addRule('robots-conflict', ERROR)
    .addRule('script-src-with-content', ERROR)
    .addRule('twitter-handle-missing-at', ERROR)
    .addRule('viewport-user-scalable', ERROR)
    .enableConfigTesterForPlugin('unhead')
    .addOverrides();
});
