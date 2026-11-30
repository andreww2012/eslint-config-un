// cspell:ignore rxstate
import {ERROR, GLOB_JS_TS_X, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [RxAngular](https://www.rx-angular.io) specific rules, which also help to keep an Angular app
 * ready to run without Zone.js.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface RxAngularEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'rx-angular'> {
  /**
   * Report the APIs patched by Zone.js, like `setTimeout` or RxJS schedulers, which trigger change
   * detection in the whole app.
   * Useful for an app that still runs on Zone.js and is being prepared to drop it.
   *
   * Affected rules:
   * - [`rx-angular/no-zone-critical-browser-apis`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-critical-browser-apis)
   * - [`rx-angular/no-zone-critical-lodash-apis`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-critical-lodash-apis)
   * - [`rx-angular/no-zone-critical-rxjs-creation-apis`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-critical-rxjs-creation-apis)
   * - [`rx-angular/no-zone-critical-rxjs-operators`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-critical-rxjs-operators)
   * - [`rx-angular/no-zone-critical-rxjs-schedulers`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-critical-rxjs-schedulers)
   * - [`rx-angular/no-zone-run-apis`](https://www.rx-angular.io/docs/packages/eslint-plugin/reference/no-zone-run-apis) (warns if `false`)
   * @default false
   */
  reportZonePatchedApis?: boolean;
}

export default defineUnConfig<RxAngularEslintConfigOptions>('rxAngular', {
  enabledBy: {
    packages: ['@rx-angular/cdk', '@rx-angular/state', '@rx-angular/template'],
  },
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    reportZonePatchedApis: false,
  });

  const {reportZonePatchedApis} = optionsResolved;

  const zoneCriticalRulesSeverity = reportZonePatchedApis ? ERROR : OFF;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'rx-angular');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // ⚡ - in zoneless

  configBuilder
    ?.addConfig(['rx-angular', {filesDefault: [GLOB_JS_TS_X]}])
    .addRule('no-explicit-change-detection-apis', ERROR) /** @since 1.0.0 */ // 🟢⚡
    .addRule('no-rxstate-imperative-in-reactive', ERROR) /** @since 1.0.0 */ // 🟢
    .addRule('no-rxstate-subscriptions-outside-constructor', ERROR) /** @since 1.0.0 */ // 🟢
    .addRule('no-zone-critical-browser-apis', zoneCriticalRulesSeverity) /** @since 1.0.0 */ // ⚡
    .addRule('no-zone-critical-lodash-apis', zoneCriticalRulesSeverity) /** @since 1.0.0 */ // ⚡
    .addRule('no-zone-critical-rxjs-creation-apis', zoneCriticalRulesSeverity) /** @since 1.0.0 */ // ⚡
    .addRule('no-zone-critical-rxjs-operators', zoneCriticalRulesSeverity) /** @since 1.0.0 */ // ⚡
    .addRule('no-zone-critical-rxjs-schedulers', zoneCriticalRulesSeverity) /** @since 1.0.0 */ // ⚡
    .addRule('no-zone-run-apis', reportZonePatchedApis ? ERROR : WARNING) /** @since 1.0.0 */ // 🟡⚡
    .addRule('prefer-no-layout-sensitive-apis', ERROR) /** @since 1.0.0 */ // 🟢⚡
    .addRule('prefer-no-lodash-clone-deep', ERROR) /** @since 1.0.0 */ // 🟢⚡
    .addRule('prefer-no-lodash-is-equal', ERROR) /** @since 1.0.0 */ // 🟢⚡
    .enableConfigTesterForPlugin('rx-angular')
    .addOverrides();
});
