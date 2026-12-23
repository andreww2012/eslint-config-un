import {ERROR, GLOB_PACKAGE_JSON, OFF, OPTIONAL_PEER_DEPENDENCIES} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import type {Prettify} from '../types';
import {arrayIncludes} from '../utils';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

const RULE_CATEGORIES = RULE_CATEGORIES_PER_PLUGIN.e18e;

type SubConfigOptions<
  ExtraPlugins extends ExtraPluginsType,
  Category extends keyof typeof RULE_CATEGORIES,
> = UnFlatConfigEntryBase<
  ExtraPlugins,
  Pick<UnRulesConfigPartial<'e18e'>, `e18e/${(typeof RULE_CATEGORIES)[Category][number]}`>
>;

/**
 * An ESLint plugin from the [e18e community](https://e18e.dev) focusing on applying the e18e
 * community's best practices and advice to JavaScript/TypeScript codebases.
 *
 * 📁 Default `files`: ❌ none, sub configs are used instead
 */
export interface E18eEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never> {
  /**
   * "New syntax and APIs which improve code readability and performance" -
   * [plugin docs](https://github.com/e18e/eslint-plugin#overview)
   *
   * 📁 Default `files`: all files
   * @default true
   */
  configModernization?: boolean | SubConfigOptions<ExtraPlugins, 'modernization'>;

  /**
   * "Community recommended alternatives to popular libraries, focused on performance and size" -
   * [plugin docs](https://github.com/e18e/eslint-plugin#overview)
   *
   * 📁 Default `files`: <code>**&#47;package.json</code>
   * @default true
   */
  configModuleReplacements?:
    | boolean
    | Prettify<
        SubConfigOptions<ExtraPlugins, 'moduleReplacements'> & {
          /**
           * Options of
           * [the only rule in this sub-config, `e18e/ban-dependencies`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md#module-replacements).
           *
           * The optional peer dependencies of this package are always added to `allowed`
           */
          options?: GetRuleOptions<'e18e', 'ban-dependencies'>;
        }
      >;

  /**
   * "Patterns that can be optimized for better runtime performance" -
   * [plugin docs](https://github.com/e18e/eslint-plugin#overview)
   *
   * 📁 Default `files`: all files
   * @default true
   */
  configPerformanceImprovements?:
    | boolean
    | SubConfigOptions<ExtraPlugins, 'performanceImprovements'>;
}

export default defineUnConfig<E18eEslintConfigOptions>('e18e', {enabledBy: {group: 'misc'}})((
  context,
  optionsRaw,
) => {
  const {configModernization, configModuleReplacements, configPerformanceImprovements} =
    assignDefaults(optionsRaw, {
      configModernization: true,
      configModuleReplacements: true,
      configPerformanceImprovements: true,
    });

  // Legend:
  // 🔴 - NOT in recommended

  const configBuilderModernization = context.createConfigBuilder(configModernization, 'e18e');

  if (configModernization) {
    configBuilderModernization
      ?.addConfig('e18e/modernization')
      .addRule('prefer-array-at', ERROR)
      .addRule('prefer-array-fill', ERROR)
      .addRule('prefer-array-to-reversed', ERROR)
      .addRule('prefer-array-to-sorted', ERROR)
      .addRule('prefer-array-to-spliced', ERROR)
      .addRule('prefer-exponentiation-operator', ERROR)
      .addRule('prefer-get-or-insert', OFF) // 🔴
      .addRule('prefer-includes', ERROR)
      .addRule('prefer-nullish-coalescing', ERROR)
      .addRule('prefer-object-has-own', ERROR)
      .addRule('prefer-spread-syntax', ERROR)
      .addRule(
        'prefer-url-canparse', // cspell:disable-line
        ERROR,
      )
      .enableConfigTesterForPlugin('e18e', {
        /* v8 ignore next Only called in the test mode */
        rulesToSkipInConfig: (ruleName) => !arrayIncludes(RULE_CATEGORIES.modernization, ruleName),
      })
      .addOverrides();
  }

  const configBuilderModuleReplacements = context.createConfigBuilder(
    configModuleReplacements,
    'e18e',
  );

  if (configModuleReplacements) {
    const {options: banDependenciesOptions} = assignDefaults(configModuleReplacements, {});

    configBuilderModuleReplacements
      ?.addConfig([
        'e18e/module-replacements',
        {
          filesDefault: [GLOB_PACKAGE_JSON],
          parseWith: ['jsonc', 'json'],
        },
      ])
      .addRule('ban-dependencies', ERROR, [
        {
          ...banDependenciesOptions,
          allowed: [
            ...Object.keys(OPTIONAL_PEER_DEPENDENCIES),
            ...(banDependenciesOptions?.allowed || []),
          ],
        },
      ])
      .enableConfigTesterForPlugin('e18e', {
        /* v8 ignore start Only called in the test mode */
        rulesToSkipInConfig: (ruleName) =>
          !arrayIncludes(RULE_CATEGORIES.moduleReplacements, ruleName),
        /* v8 ignore stop */
      })
      .addOverrides();
  }

  const configBuilderPerformanceImprovements = context.createConfigBuilder(
    configPerformanceImprovements,
    'e18e',
  );

  if (configPerformanceImprovements) {
    configBuilderPerformanceImprovements
      ?.addConfig('e18e/performance-improvements')
      .addRule('no-delete-property', OFF) // 🔴
      .addRule('no-indexof-equality', ERROR) // 🔴
      .addRule('no-spread-in-reduce', ERROR) // 🔴
      .addRule('prefer-array-from-map', ERROR)
      .addRule('prefer-array-some', ERROR)
      .addRule(
        'prefer-charcode-at-in-loop', // cspell:disable-line
        ERROR,
      ) // 🔴
      .addRule('prefer-date-now', ERROR)
      .addRule('prefer-flatmap-over-map-flat', ERROR) // 🔴
      .addRule('prefer-includes-over-regex-test', ERROR) // 🔴
      .addRule('prefer-inline-equality', ERROR)
      .addRule('prefer-regex-test', ERROR)
      // Reason for disabling: equivalent operation not requiring an intermediate array either
      // requires an intermediate variable instead, or a cryptic form:
      // `haystack.slice(0, haystack.indexOf(needle) >>> 0)`
      .addRule('prefer-slice-over-split-index', OFF) // 🔴
      .addRule('prefer-static-collator', ERROR) // 🔴
      .addRule('prefer-static-regex', ERROR)
      .addRule('prefer-string-fromcharcode', ERROR)
      .addRule('prefer-throw-if-no-entry', ERROR) // 🔴
      .addRule('prefer-timer-args', ERROR)
      .enableConfigTesterForPlugin('e18e', {
        /* v8 ignore start Only called in the test mode */
        rulesToSkipInConfig: (ruleName) =>
          !arrayIncludes(RULE_CATEGORIES.performanceImprovements, ruleName),
        /* v8 ignore stop */
      })
      .addOverrides();
  }
});
