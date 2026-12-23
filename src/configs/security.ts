import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin that helps identify potential security issues, but ⚠️ finds a lot of false
 * positives which need triage by a human.
 *
 * 📁 Default `files`: all files
 */
export interface SecurityEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'security'> {}

export default defineUnConfig<SecurityEslintConfigOptions>('security', {
  enabledBy: {group: 'misc'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'security');

  // Legend:
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig('security')
    .addRule('detect-bidi-characters', ERROR) // 🟡
    .addRule('detect-buffer-noassert', ERROR) // 🟡
    .addRule('detect-child-process', WARNING) // 🟡
    .addRule('detect-disable-mustache-escape', ERROR) // 🟡
    .addRule('detect-eval-with-expression', ERROR) // 🟡
    .addRule('detect-invisible-characters', ERROR) // 🟡
    .addRule('detect-new-buffer', ERROR) // 🟡
    .addRule('detect-no-csrf-before-method-override', WARNING) // 🟡
    .addRule('detect-non-literal-fs-filename', OFF) // 🟡
    .addRule('detect-non-literal-regexp', OFF) // 🟡
    .addRule('detect-non-literal-require', OFF) // 🟡
    .addRule('detect-object-injection', OFF) // 🟡
    .addRule('detect-possible-timing-attacks', OFF) // 🟡
    .addRule('detect-pseudoRandomBytes', WARNING) // 🟡
    .addRule('detect-unsafe-regex', OFF) // 🟡
    .enableConfigTesterForPlugin('security')
    .addOverrides();
});
