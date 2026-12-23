import type {Immutability, TypeSpecifier} from 'is-immutable-type';
import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

interface OverridesSetting {
  /**
   * The type the override applies to
   */
  type: TypeSpecifier;

  /**
   * The immutability the matched type is treated as having
   */
  to: Immutability | keyof typeof Immutability;

  /**
   * Only override the type when it would otherwise have this immutability
   */
  from?: Immutability | keyof typeof Immutability;
}

/**
 * [`eslint-plugin-functional`](https://npmx.dev/eslint-plugin-functional) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `immutability` property of the `settings` flat config option
 * @see https://github.com/eslint-functional/eslint-plugin-functional/tree/HEAD/docs/rules/settings
 */
export interface FunctionalPluginSettings {
  /**
   * Overrides for how the immutability of types is determined using
   * [`is-immutable-type`](https://npmx.dev/is-immutable-type).
   *
   * Note: When providing custom overrides, the default ones (for `Map`, `Set`, `Date`, `URL`,
   * `URLSearchParams`) will not be applied.
   * Include them manually via `getDefaultOverrides()` from `is-immutable-type` if needed
   */
  overrides?:
    | readonly OverridesSetting[]
    | {
        /**
         * Keep the default overrides instead of replacing them
         */
        keepDefault?: boolean;

        /**
         * The overrides themselves
         */
        values?: readonly OverridesSetting[];
      };
}

/**
 * Rules enforcing functional programming patterns.
 *
 * 📁 Default `files`: all files
 */
export interface FunctionalEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'functional'> {}

export default defineUnConfig<FunctionalEslintConfigOptions>(
  'functional',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const pluginSettings = context.getPluginSettings('functional');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'functional');

  // Legend:
  // 🟢 - in `recommended` and `strict`
  // 🔵 - in `strict` only
  // 🎨 - in `stylistic`
  // 🪶 - in `lite`
  // 📋 - in the specified domain specific preset(s)

  configBuilder
    ?.addConfig([
      'functional',
      {
        settings: {
          immutability: pluginSettings,
        },
      },
    ])
    .addRule('functional-parameters', ERROR) // 🟢🪶 📋 currying
    .addRule('immutable-data', ERROR) // 🟢🪶 📋 noMutations
    .addRule('no-class-inheritance', ERROR) // 🟢🪶 📋 noOtherParadigms
    .addRule('no-classes', OFF) // 🟢
    .addRule('no-conditional-statements', OFF) // 🟢 📋 noStatements
    .addRule('no-expression-statements', OFF) // 🟢 📋 noStatements
    .addRule('no-let', ERROR) // 🟢🪶 📋 noMutations
    .addRule('no-loop-statements', ERROR) // 🟢🪶 📋 noStatements
    .addRule('no-mixed-types', ERROR) // 🟢🪶 📋 noOtherParadigms
    .addRule('no-promise-reject', OFF)
    .addRule('no-return-void', ERROR) // 🟢🪶 📋 noStatements
    .addRule('no-this-expressions', OFF) // 🔵 📋 noOtherParadigms
    .addRule('no-throw-statements', ERROR) // 🟢🪶 📋 noExceptions
    .addRule('no-try-statements', OFF) // 🔵 📋 noExceptions
    .addRule('prefer-immutable-types', ERROR) // 🟢🪶 📋 noMutations
    .addRule('prefer-property-signatures', OFF) // 🎨
    .addRule('prefer-tacit', OFF) // 🎨(warns)
    .addRule('readonly-type', ERROR) // 🎨
    .addRule('type-declaration-immutability', ERROR) // 🟢🪶 📋 noMutations
    .enableConfigTesterForPlugin('functional')
    .addOverrides();
});
