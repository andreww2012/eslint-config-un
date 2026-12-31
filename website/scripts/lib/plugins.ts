import rootPackageJson from '../../../package.json' with {type: 'json'};
import {PLUGIN_PACKAGES_META} from '../../../scripts/shared/packages-meta';
import {
  type DiscoveredPlugin,
  OLDER_PLUGIN_PACKAGES,
  getPluginDocs,
  getRulePageUrl,
  isRuleUndocumented,
  readPluginMetadata,
} from '../../../scripts/shared/plugin-metadata';
import {findRuleFile} from '../../../scripts/shared/rule-files';
import {resolveMainPlugin} from '../../../scripts/src/generation/configs';
import type {EslintPlugin} from '../../../src/eslint/eslint-types';
import {prefixRuleName} from '../../../src/eslint/eslint-utils';
import {ALL_RULES_PER_PLUGIN} from '../../../src/eslint-rules.gen';
import {type PluginPrefix, pluginsLoaders} from '../../../src/loaders';
import pluginFormat from '../../../src/plugin-format';
import pluginHtmlScripts from '../../../src/plugin-html-scripts';
import pluginUn from '../../../src/plugin-un';
import {ALWAYS_BUNDLED_DEPENDENCIES} from '../../../tsdown.config';
import {pluginPrefixToSlug} from '../../src/data/slug';
import {codeSpan} from './markdown';
import {npmxCodeUrl, npmxUrl} from './packages';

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

/**
 * The metadata of all the plugins, ESLint's own rules included, under the empty prefix
 */
export const DISCOVERED_PLUGINS = await readPluginMetadata();

export interface BuiltInPlugin {
  prefix: string;
  name: string;
  plugin: EslintPlugin;
  configs: readonly string[];
}

const BUILT_IN_PLUGIN_MODULES: Readonly<Record<string, EslintPlugin>> = {
  un: pluginUn,
  format: pluginFormat,
  'html-scripts': pluginHtmlScripts,
};

const readBuiltInPlugins = (): readonly BuiltInPlugin[] => {
  const unknownPrefixes = DISCOVERED_PLUGINS.filter(
    ({prefix}) =>
      prefix !== '' &&
      pluginsLoaders[prefix].packageName === '' &&
      BUILT_IN_PLUGIN_MODULES[prefix] == null,
  ).map(({prefix}) => prefix);
  if (unknownPrefixes.length > 0) {
    throw new Error(
      `Built-in plugins unknown to the docs generator: ${unknownPrefixes.join(', ')}`,
    );
  }

  return Object.entries(BUILT_IN_PLUGIN_MODULES).map(([prefix, plugin]) => {
    const metadata = DISCOVERED_PLUGINS.find(
      (discovered) => discovered.prefix === prefix,
    )?.metadata;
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
  DISCOVERED_PLUGINS.find((plugin) => plugin.prefix === prefix)?.metadata;

const RULE_NAMES_PER_PLUGIN: Readonly<Partial<Record<string, readonly string[]>>> =
  ALL_RULES_PER_PLUGIN;

/**
 * The full names of the rules of all the plugins, like `ts/no-explicit-any` or `no-console`
 */
export const ALL_RULE_NAMES: ReadonlySet<string> = new Set(
  Object.entries(RULE_NAMES_PER_PLUGIN).flatMap(([prefix, ruleNames = []]) =>
    ruleNames.map((ruleName) => prefixRuleName(prefix, ruleName)),
  ),
);

const getRuleNames = (prefix: string): readonly string[] => RULE_NAMES_PER_PLUGIN[prefix] || [];

export const getPluginDocsUrl = ({metadata}: DiscoveredPlugin) => {
  const docs = getPluginDocs(metadata);
  return typeof docs === 'string' ? docs : docs?.url;
};

const findRuleDocsUrl = (plugin: DiscoveredPlugin, ruleName: string) => {
  const {prefix, metadata} = plugin;
  if (isRuleUndocumented(metadata, ruleName)) {
    return null;
  }

  return (
    getRulePageUrl(metadata, ruleName) ||
    // The docs of a plugin with a single rule are about that rule
    (getRuleNames(prefix).length === 1 && getPluginDocsUrl(plugin)) ||
    null
  );
};

/**
 * The rules of a plugin with a single page for all of them are left out
 */
export const RULE_DOCS_URLS: ReadonlyMap<string, string> = new Map(
  DISCOVERED_PLUGINS.filter(({prefix}) => BUILT_IN_PLUGIN_MODULES[prefix] == null).flatMap(
    (plugin) =>
      getRuleNames(plugin.prefix).flatMap((ruleName) => {
        const url = findRuleDocsUrl(plugin, ruleName);
        return url ? [[prefixRuleName(plugin.prefix, ruleName), url] as const] : [];
      }),
  ),
);

const DEPENDENCIES: Readonly<Record<string, string>> = rootPackageJson.dependencies;
const DEV_DEPENDENCIES: Readonly<Record<string, string>> = rootPackageJson.devDependencies;
const PEER_DEPENDENCIES: Readonly<Record<string, string>> = rootPackageJson.peerDependencies;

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

/**
 * `null` for the plugins built into the package
 */
export const getPluginPackage = (prefix: PluginPrefix) => {
  const packageName = prefix === '' ? 'eslint' : pluginsLoaders[prefix].packageName;
  if (!packageName) {
    return null;
  }

  const status = getPackageStatus(packageName);
  const versions = [DEPENDENCIES, PEER_DEPENDENCIES, DEV_DEPENDENCIES]
    .map((dependencies) => dependencies[packageName])
    .find((candidate) => candidate != null);
  if (versions == null) {
    throw new Error(`Could not find the supported versions of \`${packageName}\``);
  }

  return {packageName, status, versions};
};

const STARTS_WITH_DIGIT_REGEX = /^\d/;

const getInstalledVersion = (packageName: string) => {
  const specifier = DEV_DEPENDENCIES[packageName] || DEPENDENCIES[packageName] || '';
  // A package installed under another name has `npm:<name>@<version>` there
  const version = specifier.slice(specifier.lastIndexOf('@') + 1);
  if (!STARTS_WITH_DIGIT_REGEX.test(version)) {
    throw new Error(`\`${packageName}\` is not installed in an exact version`);
  }

  return version;
};

/**
 * Besides the installed version, there is an older one if the list also has the rules removed since
 * then
 */
export const getRulesVersions = (prefix: PluginPrefix, packageName: string) => {
  const olderRelease = OLDER_PLUGIN_PACKAGES[prefix];
  return {
    current: getInstalledVersion(packageName),
    older: olderRelease == null ? null : getInstalledVersion(olderRelease),
  };
};

export const getRuleCodeUrl = (plugin: DiscoveredPlugin, ruleName: string) => {
  const file = findRuleFile(plugin, ruleName);
  if (file.isMissing) {
    throw new Error(`Could not find the code of \`${prefixRuleName(plugin.prefix, ruleName)}\``);
  }

  return npmxCodeUrl(file.packageName, file.version, file.filePath);
};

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

const NPMX_LINK_REGEX = /\[`([^`]+)`\]\(https:\/\/npmx\.dev\/[^)]+\)/;
const DOCS_LINK_REGEX = /\(\[([^\]]+)\]\(([^)]+)\)\)/;

/**
 * The plugin named by the `🧩 Main plugin` line of a Sub-config
 */
export const parseMainPluginLine = (text: string) => {
  const packageName = text.match(NPMX_LINK_REGEX)?.[1];
  if (packageName == null) {
    throw new Error(`Could not read the package from the main plugin line: ${text}`);
  }

  const info = getPackagePluginInfo(packageName);
  const docs = text.match(DOCS_LINK_REGEX);
  return docs ? {...info, docs: {label: docs[1] || 'docs', url: docs[2] || ''}} : info;
};

export const renderPackageLink = (packageName: string) =>
  `[${codeSpan(packageName)}](${npmxUrl(packageName)})`;

export const renderPluginPageLink = ({
  packageName,
  prefix,
}: Pick<PluginInfo, 'packageName' | 'prefix'>) =>
  `[${codeSpan(packageName)}](/plugins/${pluginPrefixToSlug(prefix)})`;

export const renderPlugin = ({packageName, prefix, docs, status}: PluginInfo) =>
  [
    renderPluginPageLink({packageName, prefix}),
    docs ? ` ([${docs.label}](${docs.url}))` : '',
    `, rule prefix ${codeSpan(prefix)} `,
    renderPluginStatusBadge(status),
  ].join('');

// Without ESLint, whose package is much more than its rules
const PREFIXES_BY_PACKAGE: ReadonlyMap<string, string> = new Map(
  DISCOVERED_PLUGINS.flatMap(({prefix}) => {
    const packageName = getPluginPackage(prefix)?.packageName;
    return packageName && prefix.length > 0 ? [[packageName, prefix] as const] : [];
  }),
);

const NPMX_LINK_TARGET_REGEX = /\]\(https:\/\/npmx\.dev\/([^\s)]+)\)/g;

/**
 * Replaces the links to the npm packages of the plugins with the links to their pages, except on
 * the page of the plugin itself
 */
// The JSDoc keeps the original links, which also have to work in editors
export const linkPluginPages = (markdown: string, pagePrefix?: string) =>
  markdown.replaceAll(NPMX_LINK_TARGET_REGEX, (link, packageName: string) => {
    const prefix = PREFIXES_BY_PACKAGE.get(packageName);
    return prefix == null || prefix === pagePrefix
      ? link
      : `](/plugins/${pluginPrefixToSlug(prefix)})`;
  });
