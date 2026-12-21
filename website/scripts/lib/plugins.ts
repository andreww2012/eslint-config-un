import rootPackageJson from '../../../package.json' with {type: 'json'};
import {PLUGIN_PACKAGES_META} from '../../../scripts/shared/packages-meta';
import {getRulePageUrl, readPluginMetadata} from '../../../scripts/shared/plugin-metadata';
import {resolveMainPlugin} from '../../../scripts/src/generation/configs';
import type {EslintPlugin} from '../../../src/eslint/eslint-types';
import {prefixRuleName} from '../../../src/eslint/eslint-utils';
import {ALL_RULES_PER_PLUGIN} from '../../../src/eslint-rules.gen';
import {pluginsLoaders} from '../../../src/loaders';
import pluginFormat from '../../../src/plugin-format';
import pluginHtmlScripts from '../../../src/plugin-html-scripts';
import pluginUn from '../../../src/plugin-un';
import {ALWAYS_BUNDLED_DEPENDENCIES} from '../../../tsdown.config';

const DEPENDENCIES: Readonly<Record<string, string>> = rootPackageJson.dependencies;
const PEER_DEPENDENCIES: Readonly<Record<string, string>> = rootPackageJson.peerDependencies;

const RULE_NAMES_PER_PLUGIN: Readonly<Record<string, readonly string[]>> = ALL_RULES_PER_PLUGIN;

const NPMX_LINK_REGEXP = /\[`([^`]+)`\]\(https:\/\/npmx\.dev\/[^)]+\)/;
const DOCS_LINK_REGEXP = /\(\[([^\]]+)\]\(([^)]+)\)\)/;

/**
 * How a user gets the plugin: `dependency` and `inlined` ones come with the package
 */
export type PluginStatus = 'dependency' | 'inlined' | 'peer' | 'built-in';

export interface PluginInfo {
  /**
   * The npm package, or the name of a plugin built into the package
   */
  packageName: string;
  prefix: string;
  docs: {label: string; url: string} | null;
  status: PluginStatus;
}

const PLUGIN_STATUS_BADGES: Readonly<
  Record<PluginStatus, {label: string; kind: string; title: string}>
> = {
  dependency: {
    label: 'No install needed',
    kind: 'no-install',
    title: 'A direct dependency of eslint-config-un: installed together with it',
  },
  inlined: {
    label: 'No install needed',
    kind: 'no-install',
    title: 'Its code is part of eslint-config-un: installed together with it',
  },
  peer: {
    label: 'Install it yourself',
    kind: 'peer',
    title: 'An optional peer dependency of eslint-config-un: install it when the Config needs it',
  },
  'built-in': {
    label: 'Built-in',
    kind: 'built-in',
    title: 'A plugin of eslint-config-un itself',
  },
};

export const renderBadge = (label: string, kind: string, title?: string) =>
  `<span class="un-badge un-badge-${kind}"${title == null ? '' : ` title="${title}"`}>${label}</span>`;

export const renderPluginStatusBadge = (status: PluginStatus) => {
  const {label, kind, title} = PLUGIN_STATUS_BADGES[status];
  return renderBadge(label, kind, title);
};

const getPackageStatus = (packageName: string): PluginStatus => {
  if (DEPENDENCIES[packageName] != null) {
    return 'dependency';
  }

  // Inlined ones are dev dependencies
  if (ALWAYS_BUNDLED_DEPENDENCIES.includes(packageName)) {
    return 'inlined';
  }

  if (PEER_DEPENDENCIES[packageName] != null) {
    return 'peer';
  }

  throw new Error(`\`${packageName}\` is neither a dependency nor a peer dependency`);
};

const discoveredPlugins = await readPluginMetadata();

const BUILT_IN_PLUGIN_MODULES: Readonly<Record<string, EslintPlugin>> = {
  un: pluginUn,
  format: pluginFormat,
  'html-scripts': pluginHtmlScripts,
};

export interface BuiltInPlugin {
  prefix: string;
  name: string;
  plugin: EslintPlugin;
  configs: readonly string[];
}

const readBuiltInPlugins = (): readonly BuiltInPlugin[] => {
  const unknownPrefixes = discoveredPlugins
    .filter(
      ({prefix}) =>
        prefix !== '' &&
        pluginsLoaders[prefix].packageName === '' &&
        BUILT_IN_PLUGIN_MODULES[prefix] == null,
    )
    .map(({prefix}) => prefix);
  if (unknownPrefixes.length > 0) {
    throw new Error(
      `Built-in plugins unknown to the docs generator: ${unknownPrefixes.join(', ')}`,
    );
  }

  return Object.entries(BUILT_IN_PLUGIN_MODULES).map(([prefix, plugin]) => {
    const metadata = discoveredPlugins.find((discovered) => discovered.prefix === prefix)?.metadata;
    if (!metadata || !plugin.meta?.name) {
      throw new Error(`The built-in \`${prefix}\` plugin has no metadata or no name`);
    }

    return {prefix, name: plugin.meta.name, plugin, configs: metadata.configs || []};
  });
};

/**
 * The plugins built into the package
 */
export const BUILT_IN_PLUGINS = readBuiltInPlugins();

export const getPluginMetadata = (prefix: string) =>
  discoveredPlugins.find((plugin) => plugin.prefix === prefix)?.metadata;

/**
 * The full names of the rules of all the plugins, like `ts/no-explicit-any` or `no-console`
 */
export const ALL_RULE_NAMES: ReadonlySet<string> = new Set(
  Object.entries(RULE_NAMES_PER_PLUGIN).flatMap(([prefix, ruleNames]) =>
    ruleNames.map((ruleName) => prefixRuleName(prefix, ruleName)),
  ),
);

/**
 * The docs pages of the rules of all the plugins that are not built in, by the full rule names.
 * A rule without a page of its own is left out, like the rules of a plugin with a single page for
 * all of them
 */
export const RULE_DOCS_URLS: ReadonlyMap<string, string> = new Map(
  discoveredPlugins
    .filter(({prefix}) => BUILT_IN_PLUGIN_MODULES[prefix] == null)
    .flatMap(({prefix, metadata}) =>
      (RULE_NAMES_PER_PLUGIN[prefix] || []).flatMap((ruleName) => {
        const url = getRulePageUrl(metadata, ruleName);
        return url ? [[prefixRuleName(prefix, ruleName), url] as const] : [];
      }),
    ),
);

const getPackagePluginInfo = (packageName: string): PluginInfo => {
  const meta = PLUGIN_PACKAGES_META[packageName];
  if (!meta) {
    throw new Error(`\`${packageName}\` is not a known plugin package`);
  }

  const {pluginDocsUrl} = meta;
  return {
    packageName,
    prefix: meta.pluginPrefix,
    docs:
      typeof pluginDocsUrl === 'string'
        ? {label: 'docs', url: pluginDocsUrl}
        : pluginDocsUrl || null,
    status: getPackageStatus(packageName),
  };
};

/**
 * The main plugin of a Config, `null` for the Configs not tied to a plugin
 */
export const getConfigPlugin = (configKey: string): PluginInfo | null => {
  const builtIn = BUILT_IN_PLUGINS.find(({configs}) => configs.includes(configKey));
  if (builtIn) {
    return {packageName: builtIn.name, prefix: builtIn.prefix, docs: null, status: 'built-in'};
  }

  const {plugin} = resolveMainPlugin(configKey);
  return plugin ? getPackagePluginInfo(plugin.packageName) : null;
};

/**
 * The plugin named by the `🧩 Main plugin` line of a Sub-config
 */
export const parseMainPluginLine = (text: string) => {
  const packageName = text.match(NPMX_LINK_REGEXP)?.[1];
  if (packageName == null) {
    throw new Error(`Could not read the package from the main plugin line: ${text}`);
  }

  const info = getPackagePluginInfo(packageName);
  const docs = text.match(DOCS_LINK_REGEXP);
  return docs ? {...info, docs: {label: docs[1] || 'docs', url: docs[2] || ''}} : info;
};

export const renderPlugin = ({packageName, prefix, docs, status}: PluginInfo) =>
  [
    status === 'built-in'
      ? `\`${packageName}\``
      : `[\`${packageName}\`](https://npmx.dev/${packageName})`,
    docs ? ` ([${docs.label}](${docs.url}))` : '',
    `, rule prefix \`${prefix}\` `,
    renderPluginStatusBadge(status),
  ].join('');
