import {ERROR, OFF} from '../constants';
import {TOML_DEFAULT_FILES} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * TOML specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.toml</code>
 *
 * ❌ Default `ignores`: <code>**&#47;Cargo.lock</code>
 *
 * ⚠️ Will be merged with the user provided `ignores`.
 * Use the function form of `ignores` to replace them instead
 */
export interface TomlEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'toml'> {
  /**
   * Mixed types in array were prohibited in TOML v0.5.0: https://toml.io/en/v0.5.0#array
   *
   * Affected rule:
   * - [`toml/no-mixed-type-in-array`](https://ota-meshi.github.io/eslint-plugin-toml/rules/no-mixed-type-in-array.html)
   * @default false
   */
  noMixedTypeInArray?: boolean;

  /**
   * Will be merged with the default value.
   *
   * Affected rule:
   * - [`toml/no-non-decimal-integer`](https://ota-meshi.github.io/eslint-plugin-toml/rules/no-non-decimal-integer.html)
   * @default {allowHexadecimal: true}
   */
  noNonDecimalIntegerExceptions?: GetRuleOptions<'toml', 'no-non-decimal-integer'>;

  /**
   * "Millisecond precision is required.
   * Further precision of fractional seconds is implementation-specific."
   *
   * Affected rule:
   * - [`toml/precision-of-fractional-seconds`](https://ota-meshi.github.io/eslint-plugin-toml/rules/precision-of-fractional-seconds.html)
   * @default 3
   * @see https://toml.io/en/v1.0.0#local-time
   */
  maxPrecisionOfFractionalSeconds?: number;

  /**
   * The maximum number of bits an integer value may require.
   *
   * Affected rule:
   * - [`toml/precision-of-integer`](https://ota-meshi.github.io/eslint-plugin-toml/rules/precision-of-integer.html)
   * @default 64
   * @see https://toml.io/en/v1.0.0#integer
   */
  maxIntegerPrecisionBits?: number;
}

const CONFIG_DEFAULT_IGNORES = ['**/Cargo.lock'] as const;

export default defineUnConfig<TomlEslintConfigOptions>('toml', {enabledBy: {group: 'misc'}})((
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    maxPrecisionOfFractionalSeconds: 3,
    maxIntegerPrecisionBits: 64,
  });

  const {maxPrecisionOfFractionalSeconds, maxIntegerPrecisionBits} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'toml');

  // Legend:
  // 🟣 = in standard

  configBuilder
    ?.addConfig([
      'toml',
      {
        filesDefault: TOML_DEFAULT_FILES,
        ignoresDefault: CONFIG_DEFAULT_IGNORES,
        ignoresDefaultMergedWithUserIgnores: true,
        parseWith: 'toml',
      },
    ])
    .markCategory('Base rules')
    .addRule('indent', ERROR) // 🟣
    .addRule('keys-order', ERROR) // 🟣
    .addRule('no-mixed-type-in-array', optionsResolved.noMixedTypeInArray ? ERROR : OFF)
    .addRule('no-non-decimal-integer', ERROR, [
      {allowHexadecimal: true, ...optionsResolved.noNonDecimalIntegerExceptions},
    ])
    .addRule('no-space-dots', ERROR) // 🟣
    .addRule('no-unreadable-number-separator', ERROR) // 🟣
    .addRule('padding-line-between-pairs', ERROR) // 🟣
    .addRule('padding-line-between-tables', ERROR) // 🟣
    .addRule('precision-of-fractional-seconds', ERROR, [{max: maxPrecisionOfFractionalSeconds}]) // 🟣
    .addRule('precision-of-integer', ERROR, [{maxBit: maxIntegerPrecisionBits}]) // 🟣
    .addRule('quoted-keys', ERROR) // 🟣
    .addRule('tables-order', ERROR) // 🟣
    .addRule('vue-custom-block/no-parsing-error', ERROR) // 🟣
    .markCategory('Extension rules')
    .addRule('array-bracket-newline', ERROR) // 🟣
    .addRule('array-bracket-spacing', ERROR) // 🟣
    .addRule('array-element-newline', ERROR) // 🟣
    .addRule('comma-style', ERROR) // 🟣
    .addRule('inline-table-curly-newline', ERROR) // 🟣
    .addRule('inline-table-curly-spacing', ERROR) // 🟣
    .addRule('inline-table-key-value-newline', ERROR) // 🟣
    .addRule('key-spacing', ERROR) // 🟣
    .addRule('spaced-comment', ERROR) // 🟣
    .addRule('table-bracket-spacing', ERROR) // 🟣
    .enableConfigTesterForPlugin('toml')
    .addOverrides();
});
