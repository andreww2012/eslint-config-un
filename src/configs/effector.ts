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
    .addRule('enforce-effect-naming-convention', ERROR) // 🟢
    .addRule('enforce-exhaustive-useUnit-destructuring', ERROR) // ⚛️(warns)
    .addRule('enforce-gate-naming-convention', ERROR) // ⚛️
    .addRule('enforce-store-naming-convention', ERROR) // 🟢
    .addRule('keep-options-order', ERROR) // 🟡
    .addRule('mandatory-scope-binding', reactRenderRulesSeverity) // ⚛️
    .addRule('no-ambiguity-target', ERROR) // 🟡
    .addRule('no-domain-unit-creators', WARNING) // 🔮
    .addRule('no-duplicate-clock-or-source-array-values', ERROR)
    .addRule('no-duplicate-on', ERROR) // 🟢
    .addRule('no-effect-use', WARNING) // 🔮
    .addRule('no-forward', ERROR) // 🟢
    .addRule('no-getState', ERROR) // 🟢
    .addRule('no-guard', ERROR) // 🟢
    .addRule('no-patronum-debug', ERROR) // 🧰
    .addRule('no-units-spawn-in-render', reactRenderRulesSeverity) // ⚛️
    .addRule('no-unnecessary-combination', ERROR) // 🟡
    .addRule('no-unnecessary-duplication', ERROR) // 🟡
    .addRule('no-useless-methods', ERROR) // 🟢
    // Warning as the rule cannot tell debugging, which `.watch` is meant for, from logic
    .addRule('no-watch', WARNING) // 🟡
    .addRule('prefer-useUnit', ERROR) // ⚛️
    // Without the Fork API, adding `pickup` stops the saved value from being restored on start
    .addRule('require-pickup-in-persist', forkApiRulesSeverity) // 🔭
    .addRule('strict-effect-handlers', forkApiRulesSeverity) // 🔭
    .enableConfigTesterForPlugin('effector')
    .addOverrides();
});
