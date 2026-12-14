// cspell:ignore patronum
import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Effector](https://effector.dev) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface EffectorEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'effector'> {
  /**
   * Enables rules that only matter if the app uses the
   * [Fork API](https://effector.dev/en/advanced/work-with-scope), for example for SSR
   *
   * Affected rules:
   * - [`effector/require-pickup-in-persist`](https://eslint.effector.dev/rules/require-pickup-in-persist)
   * - [`effector/strict-effect-handlers`](https://eslint.effector.dev/rules/strict-effect-handlers)
   * @default true // if `@effector/next` package is installed
   */
  enableForkApiRules?: boolean;
}

export default defineUnConfig<EffectorEslintConfigOptions>('effector', {
  enabledBy: {package: 'effector'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enableForkApiRules: context.packagesInfo['@effector/next'] != null,
  });

  const forkApiRulesSeverity = optionsResolved.enableForkApiRules ? ERROR : OFF;

  // These rules take any `useXxx` function for a React hook, so they misreport Vue composables
  const reactRenderRulesSeverity = context.packagesInfo['effector-react'] == null ? OFF : ERROR;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'effector');

  // Legend:
  // 🟢 - in `recommended`
  // 🟡 - in `recommended` (warns)
  // ⚛️ - in `react`
  // 🔭 - in `scope`
  // 🔮 - in `future` (warns)
  // 🧰 - in `patronum` (warns)

  configBuilder
    ?.addConfig('effector')
    .addRule('enforce-effect-naming-convention', ERROR) /** @since 0.0.3 */ // 🟢
    .addRule('enforce-exhaustive-useUnit-destructuring', ERROR) /** @since 0.19.0 */ // ⚛️(warns)
    .addRule('enforce-gate-naming-convention', ERROR) /** @since 0.5.0 */ // ⚛️
    .addRule('enforce-store-naming-convention', ERROR) /** @since 0.0.2 */ // 🟢
    .addRule('keep-options-order', ERROR) /** @since 0.6.0 */ // 🟡
    .addRule('mandatory-scope-binding', reactRenderRulesSeverity) /** @since 0.8.0 */ // ⚛️
    .addRule('no-ambiguity-target', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-domain-unit-creators', WARNING) /** @since 0.17.0 */ // 🔮
    .addRule('no-duplicate-clock-or-source-array-values', ERROR) /** @since 0.14.0 */
    .addRule('no-duplicate-on', ERROR) /** @since 0.5.0 */ // 🟢
    .addRule('no-effect-use', WARNING) /** @since 0.20.0 */ // 🔮
    .addRule('no-forward', ERROR) /** @since 0.6.0 */ // 🟢
    .addRule('no-getState', ERROR) /** @since 0.0.5 */ // 🟢
    .addRule('no-guard', ERROR) /** @since 0.7.0 */ // 🟢
    .addRule('no-patronum-debug', ERROR) /** @since 0.9.0 */ // 🧰
    .addRule('no-units-spawn-in-render', reactRenderRulesSeverity) /** @since 0.18.0 */ // ⚛️
    .addRule('no-unnecessary-combination', ERROR) /** @since 0.4.0 */ // 🟡
    .addRule('no-unnecessary-duplication', ERROR) /** @since 0.1.1 */ // 🟡
    .addRule('no-useless-methods', ERROR) /** @since 0.3.0 */ // 🟢
    // Warning as the rule cannot tell debugging, which `.watch` is meant for, from logic
    .addRule('no-watch', WARNING) /** @since 0.4.0 */ // 🟡
    .addRule('prefer-useUnit', ERROR) /** @since 0.8.0 */ // ⚛️
    // Without the Fork API, adding `pickup` stops the saved value from being restored on start
    .addRule('require-pickup-in-persist', forkApiRulesSeverity) /** @since 0.15.0 */ // 🔭
    .addRule('strict-effect-handlers', forkApiRulesSeverity) /** @since 0.5.0 */ // 🔭
    .enableConfigTesterForPlugin('effector')
    .addOverrides();
});
