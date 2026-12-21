import {allUnionMembers} from 'utilery';
import type {RuleCategorization} from './shared';

type FioriToolsRuleCategory = 'manifestAndAnnotations' | 'tests';

const FIORI_TOOLS_RULE_CATEGORIES = allUnionMembers<FioriToolsRuleCategory, {readonly: true}>()([
  'manifestAndAnnotations',
  'tests',
]);

// The only preset of the plugin that enables all of its rules
const PRESET_WITH_ALL_RULES = 'recommended-for-s4hana';

/**
 * Sorts the rules by whether the preset enables them for the manifest and annotations, for the
 * tests of the app, or for the rest of its code
 */
export const fioriToolsRuleCategorization = {
  categories: FIORI_TOOLS_RULE_CATEGORIES,
  createRuleCategorizer: (plugin, pluginPrefix) => {
    const preset = plugin.configs?.[PRESET_WITH_ALL_RULES];
    if (!Array.isArray(preset)) {
      throw new TypeError(
        `The \`${pluginPrefix}\` plugin no longer has the \`${PRESET_WITH_ALL_RULES}\` preset as an array of flat configs, which its rules are categorized by`,
      );
    }

    // The preset has its own prefix in the rule names, like `@sap-ux/fiori-tools/sap-flex-enabled`
    const presetRulePrefix = `${plugin.meta?.namespace || ''}/`;

    /** What an entry of the preset lints, `appCode` being the code of the app without its tests */
    type FioriToolsRuleTarget = FioriToolsRuleCategory | 'appCode';

    const targetsPerRule = new Map<string, Set<FioriToolsRuleTarget>>();
    preset.forEach((configEntry) => {
      const target: FioriToolsRuleTarget = configEntry.language
        ? 'manifestAndAnnotations'
        : configEntry.files
              ?.flat()
              .some((pattern) => typeof pattern === 'string' && pattern.includes('webapp/test/'))
          ? 'tests'
          : 'appCode';

      Object.keys(configEntry.rules || {})
        .filter((ruleNamePrefixed) => ruleNamePrefixed.startsWith(presetRulePrefix))
        .forEach((ruleNamePrefixed) => {
          const ruleName = ruleNamePrefixed.slice(presetRulePrefix.length);
          const targets = targetsPerRule.get(ruleName) || new Set();
          targetsPerRule.set(ruleName, targets.add(target));
        });
    });

    if (targetsPerRule.size === 0) {
      throw new Error(
        `The \`${PRESET_WITH_ALL_RULES}\` preset of the \`${pluginPrefix}\` plugin no longer enables any rule prefixed with \`${presetRulePrefix}\`, so the prefix probably changed`,
      );
    }

    return ({ruleName}) => {
      const targets = [...(targetsPerRule.get(ruleName) || [])];
      if (targets.length === 0) {
        return {
          categories: [],
          errors: [`is not enabled by the \`${PRESET_WITH_ALL_RULES}\` preset`],
        };
      }

      if (targets.length > 1) {
        return {
          categories: [],
          errors: [
            `is enabled by the \`${PRESET_WITH_ALL_RULES}\` preset for files of different kinds: ${targets.map((target) => `\`${target}\``).join(', ')}`,
          ],
        };
      }

      return {
        categories: targets.filter((target) => target !== 'appCode'),
        errors: [],
      };
    };
  },
} satisfies RuleCategorization<FioriToolsRuleCategory>;
