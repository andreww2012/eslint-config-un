import type * as Eslint from 'eslint';
import ourPackageJson from '../../package.json' with {type: 'json'};
import type {ExtraPluginsType, UnConfigContext} from '../config-un/shared';
import {ERROR, OFF, type RuleSeverity, WARNING} from '../constants';
import {PLUGIN_PREFIXES_LIST, type PluginPrefix} from '../loaders';
import type {Nullable} from '../types';
import {arrayIncludes, isKeyIn, mapEntries, omit} from '../utils';
import type {
  EslintFlatConfigEntry,
  EslintFullRuleName,
  EslintPlugin,
  EslintRuleEntry,
  EslintRuleMetaWithLanguages,
  EslintSeverity,
} from './eslint-types';

type EslintPluginRules = NonNullable<EslintPlugin['rules']>;
export type EslintPluginRule = EslintPluginRules[string];

export function disableRuleAutofix(rule: Eslint.Rule.RuleModule): Eslint.Rule.RuleModule {
  return {
    ...rule,
    ...(rule.meta && {meta: omit(rule.meta, ['fixable'])}),
    create: (context: Eslint.Rule.RuleContext): Eslint.Rule.RuleListener => {
      const patchedContext = Object.create(context, {
        report: {
          enumerable: true,
          value: (descriptor: Eslint.Rule.ReportDescriptor): void => {
            Reflect.deleteProperty(descriptor, 'fix');
            context.report(descriptor);
          },
        },
      }) as Eslint.Rule.RuleContext; // eslint-disable-line un/no-type-assertion -- Only `report` is replaced
      return rule.create(patchedContext);
    },
  };
}

const ESLINT_TO_UN_SEVERITY: Readonly<Record<EslintSeverity, RuleSeverity>> = {
  off: OFF,
  0: OFF,
  warn: WARNING,
  1: WARNING,
  error: ERROR,
  2: ERROR,
};

export const getRuleUnSeverityAndOptionsFromEntry = <Options extends unknown[]>(
  ruleEntry: Eslint.Linter.RuleEntry<Options>,
  severityOrOptionsOverride?: readonly [RuleSeverity?, Options?],
): readonly [severity: RuleSeverity, options: Options | []] => {
  const severityRaw = Array.isArray(ruleEntry) ? ruleEntry[0] : ruleEntry;
  const severity = severityOrOptionsOverride?.[0] ?? ESLINT_TO_UN_SEVERITY[severityRaw];
  return [
    severity,
    severityOrOptionsOverride?.[1] ||
      (Array.isArray(ruleEntry)
        ? structuredClone(
            // eslint-disable-next-line un/no-type-assertion -- ESLint types the options as partial, as they may be omitted
            ruleEntry.slice(1) as Options,
          )
        : []),
  ];
};

/**
 * Returns the longest leading part of the rule name that is a plugin prefix by the given check,
 * `''` if none is
 */
// Both a prefix and a rule name may contain slashes
export const findPluginPrefixOfRuleName = <Prefix extends string>(
  ruleName: string,
  isPluginPrefix: (candidate: string) => candidate is Prefix,
): Prefix | '' => {
  const segments = ruleName.split('/');
  for (let length = segments.length - 1; length > 0; length--) {
    const candidate = segments.slice(0, length).join('/');
    if (isPluginPrefix(candidate)) {
      return candidate;
    }
  }

  return '';
};

export const resolvePluginPrefix = (
  context: Pick<UnConfigContext, 'rootOptions'>,
  pluginPrefix: PluginPrefix | (string & {}),
) => {
  const {plugins} = context.rootOptions;
  return (
    (plugins && isKeyIn(pluginPrefix, plugins) && plugins[pluginPrefix]?.prefix) || pluginPrefix
  );
};

const getPluginPrefixByFullRuleName = <ExtraPlugins extends ExtraPluginsType>(
  context: Pick<UnConfigContext<ExtraPlugins>, 'rootOptions'>,
  ruleName: string,
) =>
  findPluginPrefixOfRuleName(
    ruleName,
    (candidate): candidate is PluginPrefix | Extract<keyof ExtraPlugins, string> =>
      candidate.length > 0 &&
      (arrayIncludes(PLUGIN_PREFIXES_LIST, candidate) ||
        (context.rootOptions.extraPlugins != null &&
          candidate in context.rootOptions.extraPlugins)),
  );

export const getRuleNameAndPluginPrefixByFullName = (
  context: Pick<UnConfigContext, 'rootOptions'>,
  fullRuleName: string,
) => {
  const pluginPrefixCanonical = getPluginPrefixByFullRuleName(context, fullRuleName);
  const pluginPrefixResolved = resolvePluginPrefix(context, pluginPrefixCanonical);
  const ruleNameUnprefixed = pluginPrefixCanonical
    ? fullRuleName.slice(pluginPrefixCanonical.length + 1 /* `/` character */)
    : fullRuleName;
  const fullRuleNameWithResolvedPrefix =
    pluginPrefixCanonical && pluginPrefixResolved
      ? `${pluginPrefixResolved}/${ruleNameUnprefixed}`
      : fullRuleName;

  return {
    pluginPrefixCanonical,
    pluginPrefixResolved,
    ruleNameUnprefixed,
    fullRuleNameWithResolvedPrefix,
  };
};

/**
 * Builds the full name of a rule: `unicorn` and `no-null` give `unicorn/no-null`.
 * An empty prefix gives the rule name as it is
 */
export const prefixRuleName = (pluginPrefix: string, ruleName: string) =>
  pluginPrefix ? (`${pluginPrefix}/${ruleName}` satisfies EslintFullRuleName) : ruleName;

export const eslintToUnRuleSeverity = (
  maybeEslintSeverity: EslintSeverity | undefined,
  defaultSeverity: RuleSeverity = OFF,
): RuleSeverity =>
  maybeEslintSeverity == null ? defaultSeverity : ESLINT_TO_UN_SEVERITY[maybeEslintSeverity];

export const getRuleSeverityFromEslintRuleEntry = (
  entry: Nullable<EslintRuleEntry>,
): RuleSeverity => eslintToUnRuleSeverity(Array.isArray(entry) ? entry[0] : (entry ?? OFF));

const FLAT_CONFIG_UN_NAME_PREFIX = `${ourPackageJson.name}/`;
export const generateFlatConfigEntryName = (name: string, {isGlobalSetup = false} = {}) =>
  `${FLAT_CONFIG_UN_NAME_PREFIX}${isGlobalSetup ? 'global-setup/' : ''}${name}`;
/* v8 ignore next Every generated config is named */
export const isUnFlatConfigEntry = (flatConfigEntry: EslintFlatConfigEntry) =>
  (flatConfigEntry.name || '').startsWith(FLAT_CONFIG_UN_NAME_PREFIX);

const isDefinedAsGetter = (descriptor: PropertyDescriptor) => 'get' in descriptor;

/**
 * Copies the rules, replacing the given ones with what `mapRule` returns for them.
 * Rules defined as getters, like the ones of `typescript-eslint`, are mapped on first access to keep
 * them lazily loaded
 */
export const mapPluginRules = (
  rules: EslintPluginRules,
  ruleNamesToMap: readonly string[],
  mapRule: (rule: EslintPluginRule, ruleName: string) => EslintPluginRule,
): EslintPluginRules => {
  const descriptors: PropertyDescriptorMap = Object.getOwnPropertyDescriptors(rules);
  ruleNamesToMap.forEach((ruleName) => {
    const descriptor = descriptors[ruleName];
    if (descriptor && isDefinedAsGetter(descriptor)) {
      let mappedRule: EslintPluginRule | undefined;
      descriptors[ruleName] = {
        enumerable: descriptor.enumerable,
        configurable: true,
        get: () => {
          if (!mappedRule) {
            const rule = rules[ruleName];
            /* v8 ignore next The getter returns a rule */
            mappedRule = rule && mapRule(rule, ruleName);
          }

          return mappedRule;
        },
      };
      return;
    }

    const rule = rules[ruleName];
    /* v8 ignore else Only the names of existing rules are passed */
    if (descriptor && rule) {
      descriptor.value = mapRule(rule, ruleName);
    }
  });
  return Object.defineProperties({}, descriptors);
};

const doesRuleDeclareLanguages = (rule: EslintPluginRule | undefined) =>
  rule?.meta != null && 'languages' in rule.meta;

export const removeRuleLanguagesFromPlugin = <Plugin extends EslintPlugin>(
  plugin: Plugin,
): Plugin => {
  const rules = plugin.rules || {};
  // Whether a lazily loaded rule declares languages is only known once it's loaded
  const ruleNamesToPatch = Object.entries(Object.getOwnPropertyDescriptors(rules))
    .filter(
      ([ruleName, descriptor]) =>
        isDefinedAsGetter(descriptor) || doesRuleDeclareLanguages(rules[ruleName]),
    )
    .map(([ruleName]) => ruleName);

  if (ruleNamesToPatch.length === 0) {
    return plugin;
  }

  return {
    ...plugin,
    rules: mapPluginRules(rules, ruleNamesToPatch, (rule) => {
      if (!doesRuleDeclareLanguages(rule)) {
        return rule;
      }

      const meta: EslintRuleMetaWithLanguages = {...rule.meta};
      delete meta.languages;
      return {...rule, meta};
    }),
  };
};

export const disableAutofixForAllRulesInPlugin = <Plugin extends EslintPlugin>(
  pluginNamespace: string,
  plugin: Plugin,
): Plugin['rules'] & {} =>
  mapEntries(
    /* v8 ignore next A plugin whose autofixes are disabled always has rules */ plugin.rules || {},
    (ruleId, ruleImplementation) =>
      ruleImplementation.meta?.fixable
        ? [
            `${pluginNamespace ? `${pluginNamespace}/` : ''}${ruleId}`,
            disableRuleAutofix(ruleImplementation),
          ]
        : undefined,
  );
