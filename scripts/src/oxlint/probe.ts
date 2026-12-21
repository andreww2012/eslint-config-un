import {inspect} from 'node:util';
import type * as Eslint from 'eslint';
import {getErrorMessage, mapEntries, mapValues} from 'utilery';
import {
  type OxlintConfigUn,
  type OxlintRuleEntry,
  resolveOxlintConfig,
} from '../../../src/config-un/config-oxlint';
import {
  getOxlintPluginName,
  preparePluginForOxlint,
  registerOxlintPlugins,
  resolveInProcessOptions,
} from '../../../src/config-un/oxlint/plugins';
import type {EslintPluginRule} from '../../../src/eslint/eslint-utils';
import {
  RULES_REQUIRING_TYPE_INFORMATION,
  RULES_TO_DISABLE_IN_OXLINT,
  RULES_WITH_OXLINT_TYPE_AWARE_VERSION,
} from '../../../src/plugins.gen';
import {PLUGINS_BREAKING_THE_PROBE} from '../../shared';
import {PANDACSS_PLUGIN_OPTIONS} from '../../shared/pandacss';

/**
 * Starts the message a probed rule reports instead of throwing
 */
export const PROBE_ERROR_MESSAGE_PREFIX = 'Probe: the rule threw: ';

/**
 * `config` lints with the oxlint config generated with every Config enabled, `everyRule` with every
 * rule of the plugins that config registers, turned on for every file
 */
export type ProbeMode = 'config' | 'everyRule';

/**
 * The rules oxlint would run as its own rules, had `disableInOxlint` not left them out of its
 * config.
 * `ruleId` is the name the rule of the plugin has in oxlint, `nativeRuleId` the one of the rule of
 * oxlint itself
 */
export const NATIVE_RULES_LEFT_OUT = Object.entries(RULES_WITH_OXLINT_TYPE_AWARE_VERSION).flatMap(
  ([pluginPrefix, nativeRules]) =>
    Object.keys(nativeRules?.rules || {}).flatMap((ruleName) =>
      nativeRules && RULES_TO_DISABLE_IN_OXLINT[pluginPrefix]?.[ruleName] === true
        ? {
            pluginPrefix,
            ruleName,
            ruleId: `${getOxlintPluginName(pluginPrefix)}/${ruleName}`,
            nativeRuleId: `${nativeRules.plugin}/${ruleName}`,
          }
        : [],
    ),
);

const describeError = (error: unknown) =>
  (getErrorMessage(error, '') || inspect(error)).split('\n', 1)[0]?.slice(0, 200);

/**
 * Makes the rule report what it throws
 */
// A rule throwing would otherwise hide what the other rules report
const withErrorsReported = (rule: EslintPluginRule): EslintPluginRule => ({
  ...rule,
  create: (context: Eslint.Rule.RuleContext) => {
    const reportError = (error: unknown) => {
      context.report({
        loc: {line: 1, column: 0},
        message: `${PROBE_ERROR_MESSAGE_PREFIX}${describeError(error)}`,
      });
    };

    try {
      return mapEntries(rule.create(context), (key, listener) =>
        typeof listener === 'function'
          ? [
              key,
              (...listenerArguments: unknown[]) => {
                try {
                  listener(...listenerArguments);
                } catch (error) {
                  reportError(error);
                }
              },
            ]
          : undefined,
      );
    } catch (error) {
      reportError(error);
      return {};
    }
  },
});

/**
 * Resolves the oxlint config generated with every Config enabled, and the plugins it registers,
 * with every rule reporting what it throws.
 * In the `everyRule` mode, the plugins have every rule but the ones throwing without type
 * information, which are all turned on for every file instead, with the last options the config
 * gives them, if any.
 * The rules of oxlint itself that `disableInOxlint` leaves out are turned on there too, and ESLint
 * gets the rules of the plugins they stand for.
 * The rules to skip are left out in both modes.
 * For ESLint, the rules see what ESLint gives them, not what they would see in oxlint
 */
export const resolveProbeConfig = async (
  mode: ProbeMode,
  ruleIdsToSkip: readonly string[],
  linter: 'oxlint' | 'eslint' = 'oxlint',
) => {
  const {
    config: oxlintConfig,
    plugins,
    settingsToInject,
  } = await resolveOxlintConfig({plugins: {pandacss: PANDACSS_PLUGIN_OPTIONS}}, {testMode: true});

  const optionsByRuleId = new Map<string, unknown[]>(
    oxlintConfig.overrides.flatMap(({rules = {}}) =>
      Object.entries(rules).flatMap(([ruleId, entry]) =>
        Array.isArray(entry) && entry.length > 1 ? [[ruleId, entry.slice(1)] as const] : [],
      ),
    ),
  );
  const probedPlugins = new Map(
    Array.from(plugins, ([oxlintPluginName, oxlintPlugin]) => {
      const {plugin, pluginPrefix, ruleNames} = oxlintPlugin;
      const ruleNamesToProbe = (
        mode === 'config' || pluginPrefix == null
          ? ruleNames
          : PLUGINS_BREAKING_THE_PROBE.has(pluginPrefix)
            ? []
            : Object.keys(plugin.rules || {}).filter(
                (ruleName) =>
                  RULES_REQUIRING_TYPE_INFORMATION[pluginPrefix]?.rules[ruleName] !== true ||
                  (linter === 'eslint' &&
                    NATIVE_RULES_LEFT_OUT.some(
                      (nativeRule) =>
                        nativeRule.pluginPrefix === pluginPrefix &&
                        nativeRule.ruleName === ruleName,
                    )),
              )
      ).filter((ruleName) => !ruleIdsToSkip.includes(`${oxlintPluginName}/${ruleName}`));
      const preparedPlugin =
        linter === 'oxlint'
          ? preparePluginForOxlint(
              oxlintPluginName,
              {...oxlintPlugin, ruleNames: ruleNamesToProbe},
              settingsToInject,
            )
          : {
              ...plugin,
              rules: Object.fromEntries(
                ruleNamesToProbe.flatMap((ruleName) => {
                  const rule = plugin.rules?.[ruleName];
                  return rule ? [[ruleName, rule] as const] : [];
                }),
              ),
            };
      return [
        oxlintPluginName,
        {
          ...preparedPlugin,
          rules: mapValues(preparedPlugin.rules || {}, (rule, ruleName) =>
            withErrorsReported(
              mode === 'config' || optionsByRuleId.has(`${oxlintPluginName}/${ruleName}`)
                ? rule
                : // A schema requiring options would make ESLint refuse the whole config
                  {...rule, meta: {...rule.meta, schema: false}},
            ),
          ),
        },
      ] as const;
    }),
  );

  return {
    config:
      mode === 'config'
        ? {
            ...oxlintConfig,
            overrides: oxlintConfig.overrides.map(({rules, ...override}) => ({
              ...override,
              ...(rules && {
                rules: Object.fromEntries(
                  Object.entries(rules).filter(([ruleId]) => !ruleIdsToSkip.includes(ruleId)),
                ),
              }),
            })),
          }
        : {
            ...oxlintConfig,
            overrides: [
              // The globals stay, as they are what the rules expect in each file
              ...oxlintConfig.overrides.flatMap(({rules, ...override}) =>
                override.globals ? override : [],
              ),
              {
                files: ['**/*'],
                rules: Object.fromEntries<OxlintRuleEntry>([
                  ...(linter === 'oxlint'
                    ? NATIVE_RULES_LEFT_OUT.map(({nativeRuleId}) => [nativeRuleId, 'warn'] as const)
                    : []),
                  ...[...probedPlugins].flatMap(([oxlintPluginName, plugin]) =>
                    Object.keys(plugin.rules).map((ruleName) => {
                      const ruleId = `${oxlintPluginName}/${ruleName}`;
                      const ruleOptions = optionsByRuleId.get(ruleId) || [];
                      const inProcessOptions = plugins
                        .get(oxlintPluginName)
                        ?.inProcessOptions?.get(ruleName);

                      // ESLint gets the options the rule gets in-process in oxlint
                      const ruleEntry: OxlintRuleEntry = [
                        'warn',
                        ...(linter === 'eslint' && inProcessOptions
                          ? resolveInProcessOptions(inProcessOptions, ruleOptions)
                          : ruleOptions),
                      ];

                      return [ruleId, ruleEntry] as const;
                    }),
                  ),
                ]),
              },
            ] satisfies OxlintConfigUn['overrides'] as OxlintConfigUn['overrides'],
          },
    plugins: probedPlugins,
    settings: settingsToInject,
  };
};

/**
 * The oxlint config the probe lints the fixtures with, to be exported from a config file
 */
export const createProbeConfig = async (mode: ProbeMode, ruleIdsToSkip: readonly string[]) => {
  const {config, plugins} = await resolveProbeConfig(mode, ruleIdsToSkip);
  return {...config, jsPlugins: await registerOxlintPlugins(plugins)};
};
