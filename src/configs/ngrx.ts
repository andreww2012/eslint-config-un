import {ERROR, GLOB_JS_TS_X} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [NgRx](https://ngrx.io) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface NgrxEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'ngrx'> {}

export default defineUnConfig<NgrxEslintConfigOptions>('ngrx', {
  enabledBy: {package: '@ngrx/store'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'ngrx');

  configBuilder
    ?.addConfig(['ngrx', {filesDefault: [GLOB_JS_TS_X]}])
    .markCategory('Component store')
    .addRule('avoid-combining-component-store-selectors', ERROR)
    .addRule('avoid-mapping-component-store-selectors', ERROR)
    .addRule('require-super-ondestroy', ERROR)
    .addRule('updater-explicit-return-type', ERROR)
    .markCategory('Effects')
    .addRule('avoid-cyclic-effects', ERROR)
    .addRule('no-dispatch-in-effects', ERROR)
    .addRule('no-effects-in-providers', ERROR)
    .addRule('no-multiple-actions-in-effects', ERROR)
    .addRule('prefer-action-creator-in-of-type', ERROR)
    .addRule('prefer-effect-callback-in-block-statement', ERROR)
    .addRule('use-effects-lifecycle-interface', ERROR)
    .markCategory('Operators')
    .addRule('prefer-concat-latest-from', ERROR)
    .markCategory('Signals')
    .addRule('enforce-type-call', ERROR)
    .addRule('prefer-protected-state', ERROR)
    .addRule('signal-state-no-arrays-at-root-level', ERROR)
    .addRule('signal-store-feature-should-use-generic-type', ERROR)
    .addRule('with-state-no-arrays-at-root-level', ERROR)
    .markCategory('Store')
    .addRule('avoid-combining-selectors', ERROR)
    .addRule('avoid-dispatching-multiple-actions-sequentially', ERROR)
    .addRule('avoid-duplicate-actions-in-reducer', ERROR)
    .addRule('avoid-mapping-selectors', ERROR)
    .addRule('good-action-hygiene', ERROR)
    .addRule('no-multiple-global-stores', ERROR)
    .addRule('no-reducer-in-key-names', ERROR)
    .addRule('no-store-subscription', ERROR)
    .addRule('no-typed-global-store', ERROR)
    .addRule('on-function-explicit-return-type', ERROR)
    .addRule('prefer-action-creator', ERROR)
    .addRule('prefer-action-creator-in-dispatch', ERROR)
    .addRule('prefer-inline-action-props', ERROR)
    .addRule('prefer-one-generic-in-create-for-feature-selector', ERROR)
    .addRule('prefer-selector-in-select', ERROR)
    .addRule('prefix-selectors-with-select', ERROR)
    .addRule('select-style', ERROR)
    .addRule('use-consistent-global-store-name', ERROR)
    .enableConfigTesterForPlugin('ngrx')
    .addOverrides();
});
