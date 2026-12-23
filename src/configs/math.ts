import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-math`](https://npmx.dev/eslint-plugin-math) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `math` property of the `settings` flat config option
 */
export interface MathPluginSettings {
  /**
   * Makes the rules report the expressions even when they could not determine the type of the
   * object, at the cost of possible false positives.
   * Can also be set per rule via the option of the same name
   * @default false
   */
  aggressive?: boolean;
}

/**
 * ESLint rules related to `Math` and `Number` objects.
 *
 * 📁 Default `files`: all files
 */
export interface MathEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'math'> {
  /**
   * Enforces the method of conversion to absolute values.
   * `true` is the same as the default value, `false` disables the rule.
   *
   * Affected rule:
   * - [`math/abs`](https://ota-meshi.github.io/eslint-plugin-math/rules/abs.html)
   * @default 'Math.abs'
   */
  absoluteValuesConversionMethod?: boolean | GetRuleOptions<'math', 'abs'>['prefer'];
}

export default defineUnConfig<MathEslintConfigOptions>(
  'math',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    absoluteValuesConversionMethod: true,
  });

  const {absoluteValuesConversionMethod} = optionsResolved;

  const pluginSettings = context.getPluginSettings('math');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'math');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'math',
      {
        settings: {
          math: pluginSettings,
        },
      },
    ])
    .addRule(
      'abs',
      absoluteValuesConversionMethod ? ERROR : OFF,
      absoluteValuesConversionMethod
        ? [
            {
              prefer:
                absoluteValuesConversionMethod === true
                  ? 'Math.abs'
                  : absoluteValuesConversionMethod,
            },
          ]
        : [],
    )
    .addRule('no-static-infinity-calculations', ERROR) // 🟢
    .addRule('no-static-nan-calculations', ERROR) // 🟢
    .addRule('prefer-exponentiation-operator', ERROR)
    .disableAnyRule('', 'prefer-exponentiation-operator')
    .addRule('prefer-math-cbrt', ERROR) // 🟢
    .addRule('prefer-math-e', ERROR) // 🟢
    .addRule('prefer-math-hypot', ERROR) // 🟢
    .addRule('prefer-math-ln10', ERROR) // 🟢
    .addRule('prefer-math-ln2', ERROR) // 🟢
    .addRule('prefer-math-log10', ERROR) // 🟢
    .addRule('prefer-math-log10e', ERROR) // 🟢
    .addRule('prefer-math-log2', ERROR) // 🟢
    .addRule('prefer-math-log2e', ERROR) // 🟢
    .addRule('prefer-math-pi', ERROR) // 🟢
    .addRule('prefer-math-sqrt', ERROR) // 🟢
    .addRule('prefer-math-sqrt1-2', ERROR) // 🟢
    .addRule('prefer-math-sqrt2', ERROR) // 🟢
    .addRule('prefer-math-sum-precise', OFF)
    .addRule('prefer-math-trunc', ERROR) // 🟢
    .addRule('prefer-number-epsilon', ERROR) // 🟢
    .addRule('prefer-number-is-finite', ERROR) // 🟢
    .addRule('prefer-number-is-integer', ERROR) // 🟢
    .addRule('prefer-number-is-nan', ERROR) // 🟢
    .addRule('prefer-number-is-safe-integer', ERROR) // 🟢
    .addRule('prefer-number-max-safe-integer', ERROR) // 🟢
    .addRule('prefer-number-max-value', ERROR) // 🟢
    .addRule('prefer-number-min-safe-integer', ERROR) // 🟢
    .addRule('prefer-number-min-value', ERROR) // 🟢
    .enableConfigTesterForPlugin('math')
    .addOverrides();
});
