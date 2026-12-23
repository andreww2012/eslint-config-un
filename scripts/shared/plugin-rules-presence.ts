import {arrayPartition, jsonParse, mapGetOrInsertComputed} from 'utilery';
import type {EslintPlugin} from '../../src/eslint/eslint-types';
import {interopDefault} from '../../src/utils';

type PluginModule = Record<string, unknown>;

/**
 * Imports the plugin package, or a part of it
 */
type ImportPluginModule = (subpath?: string) => Promise<PluginModule>;

const importPlugin = async (importModule: ImportPluginModule) =>
  // eslint-disable-next-line un/no-type-assertion -- The module is a plugin
  (await interopDefault(importModule())) as EslintPlugin;

/**
 * How to load the plugins that don't have all their rules in the `rules` property
 */
const PLUGIN_LOADERS: Readonly<
  Partial<Record<string, (importModule: ImportPluginModule) => Promise<EslintPlugin>>>
> = {
  // The plugin itself only has its own rules, the ones of the plugins it consists of are in the
  // presets
  '@eslint-react/eslint-plugin': async (importModule) => {
    const plugin = await importPlugin(importModule);
    return {
      ...plugin,
      rules: {
        ...Object.fromEntries(
          Object.values(plugin.configs || {}).flatMap((config) =>
            'plugins' in config && config.plugins && !Array.isArray(config.plugins)
              ? Object.entries(config.plugins['@eslint-react']?.rules || {})
              : [],
          ),
        ),
        ...plugin.rules,
      },
    };
  },
  // Since v2, the rules only exist bound to a Panda config, but the module exports all their names
  '@pandacss/eslint-plugin': async (importModule) => {
    const [plugin, module] = await Promise.all([importPlugin(importModule), importModule()]);
    return {
      ...plugin,
      rules:
        plugin.rules ||
        Object.fromEntries(
          Object.entries(module).flatMap(([exportName, value]) =>
            typeof value === 'string' && exportName.endsWith('RuleName')
              ? [[value, {create: () => ({})}]]
              : [],
          ),
        ),
    };
  },
  // The versions before v8 don't export their rules this way and fail to load
  eslint: async (importModule) => {
    const {builtinRules} = await importModule('/use-at-your-own-risk');
    // eslint-disable-next-line un/no-type-assertion -- That's what this export is
    return {rules: Object.fromEntries(builtinRules as ReadonlyMap<string, never>)};
  },
};

/**
 * @knipignore Used by the script that `loadPluginVersions` generates
 */
export const loadPlugin = async (packageName: string, importModule: ImportPluginModule) =>
  await (PLUGIN_LOADERS[packageName] || importPlugin)(importModule);

export const generateEslintPluginsRulesPresence = (
  loadedPlugins: readonly (({plugin: EslintPlugin} | {error: string}) & {
    version: string;
  })[],
) => {
  const ruleVersions = new Map<string, {version: string; deprecated?: boolean}[]>();
  const [failedPlugins, plugins] = arrayPartition(
    loadedPlugins,
    (pluginInfo) => 'error' in pluginInfo,
  );

  plugins.forEach(({plugin, version}) => {
    if (plugin.rules && typeof plugin.rules === 'object') {
      Object.entries(plugin.rules).forEach(([ruleName, rule]) => {
        const isDeprecated =
          // eslint-disable-next-line ts/no-unnecessary-condition -- Third-party plugins can have missing rule definitions at runtime
          rule &&
          typeof rule === 'object' &&
          'meta' in rule &&
          rule.meta &&
          typeof rule.meta === 'object' &&
          'deprecated' in rule.meta &&
          Boolean(rule.meta.deprecated);
        mapGetOrInsertComputed(ruleVersions, ruleName, () => []).push({
          version,
          ...(isDeprecated && {deprecated: true}),
        });
      });
    }
  });

  return {
    rules: Array.from(ruleVersions, ([ruleName, versions]) => ({
      ruleName,
      versions: versions.map(({version}) => version),
      deprecatedVersions: versions.filter(({deprecated}) => deprecated).map(({version}) => version),
    })),
    errors: failedPlugins.map((pluginInfo) => ({
      ...pluginInfo,
      error: jsonParse(pluginInfo.error),
    })),
  };
};
