import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import pathe from 'pathe';
import {prefixRuleName} from '../../src/eslint/eslint-utils';
import type {PluginPrefix} from '../../src/loaders';
import type {
  MaybeWithReason,
  PluginMetadata,
  RuleTrait,
  RuleTraits,
} from '../../src/plugins/shared';
import type {Prettify} from '../../src/types';

export interface DiscoveredPlugin {
  prefix: PluginPrefix;
  fileName: string;
  metadata: PluginMetadata;
}

/**
 * The older releases of the plugins that the lists of their rules take the removed rules from, by the
 * names they are installed under
 */
export const OLDER_PLUGIN_PACKAGES: Readonly<Partial<Record<PluginPrefix, string>>> = {
  angular: 'angular-eslint-plugin18',
  'angular-template': 'angular-eslint-plugin-template15',
};

export const getRuleDocsRef = (metadata: Pick<PluginMetadata, 'locations'>, ruleName: string) => {
  const docsRefs: Partial<Record<string, string | null>> = metadata.locations.ruleDocsRefs || {};
  return docsRefs[ruleName];
};

/**
 * The locations of the docs and the code of a rule, `null` for a plugin without rules
 */
export const getRuleLocations = ({locations}: PluginMetadata, ruleName: string) =>
  typeof locations.rules === 'function'
    ? locations.rules(ruleName, {
        repoUrl: locations.repoUrl || '',
        ref: 'HEAD',
        docsRef: getRuleDocsRef({locations}, ruleName) || undefined,
      })
    : locations.rules;

/**
 * The docs of the plugin itself
 */
export const getPluginDocs = ({locations: {repoUrl, docsUrl}}: PluginMetadata) =>
  typeof docsUrl === 'function' ? docsUrl({repoUrl: repoUrl || ''}) : docsUrl;

export const isRuleUndocumented = (metadata: PluginMetadata, ruleName: string) =>
  getRuleDocsRef(metadata, ruleName) === null ||
  getRuleLocations(metadata, ruleName)?.docs === null;

/**
 * The docs page of a rule, unless the rule has no docs or the plugin documents all its rules on a
 * single page
 */
export const getRulePageUrl = (metadata: PluginMetadata, ruleName: string) =>
  (getRuleDocsRef(metadata, ruleName) !== null && getRuleLocations(metadata, ruleName)?.docs) ||
  undefined;

/**
 * Falls back to `docsUrl` for a rule without a page from {@link getRulePageUrl}
 */
export const getRuleDocsUrl = (metadata: PluginMetadata, ruleName: string) => {
  const pluginDocs = getPluginDocs(metadata);
  return (
    getRulePageUrl(metadata, ruleName) ||
    (typeof pluginDocs === 'string' ? pluginDocs : pluginDocs?.url)
  );
};

/**
 * Renders the rule name in Markdown, as a link when a URL is given
 */
export const renderRuleName = (fullRuleName: string, url: string | undefined) =>
  url ? `[\`${fullRuleName}\`](${url})` : `\`${fullRuleName}\``;

interface TraitEntry {
  value: boolean | string;
  reason: string | null;
}

/**
 * Collapses the terse and the annotated notations into the same pair
 */
export const readTrait = (traits: RuleTraits, trait: RuleTrait): TraitEntry | null => {
  const entry: MaybeWithReason<boolean | string> | undefined = traits[trait];
  if (entry == null) {
    return null;
  }

  return typeof entry === 'object'
    ? {value: entry[0], reason: entry[1]}
    : {value: entry, reason: null};
};

export const ruleEntries = ({prefix, metadata}: DiscoveredPlugin) =>
  Object.entries(metadata.rules).map(([ruleName, traits]) => ({
    ruleName,
    fullRuleName: prefixRuleName(prefix, ruleName),
    traits,
  }));

/**
 * Every rule carrying the trait, with the rejections left out
 */
export const collectTrait = (
  plugins: readonly DiscoveredPlugin[],
  trait: RuleTrait,
  {includeRejections = false} = {},
) =>
  plugins.flatMap((plugin) =>
    ruleEntries(plugin).flatMap(({ruleName, fullRuleName, traits}) => {
      const entry = readTrait(traits, trait);
      return entry == null || (!includeRejections && entry.value === false)
        ? []
        : {prefix: plugin.prefix, ruleName, fullRuleName, value: entry.value, reason: entry.reason};
    }),
  );

/**
 * Returns every rule the metadata declares as replaced by a rule of another plugin, with the names
 * of both rules split into the plugin prefix and the rule name
 */
export const collectRuleReplacements = (plugins: readonly DiscoveredPlugin[]) => {
  // A rule name may contain slashes too, so the prefix of a replacing rule is the longest declared
  // one its name starts with
  const prefixesLongestFirst = plugins
    .map(({prefix}) => prefix)
    .filter((prefix) => prefix.length > 0)
    .sort((left, right) => right.length - left.length);

  return plugins.flatMap(({prefix, metadata}) =>
    Object.entries(metadata.rules).flatMap(([ruleName, {replacedBy}]) => {
      if (replacedBy == null) {
        return [];
      }

      const source = typeof replacedBy === 'string' ? replacedBy : replacedBy.rule;
      const sourcePrefix = prefixesLongestFirst.find((candidate) =>
        source.startsWith(`${candidate}/`),
      );
      return {
        targetPrefix: prefix,
        targetRuleName: ruleName,
        target: prefixRuleName(prefix, ruleName),
        source,
        sourcePrefix,
        sourceRuleName: sourcePrefix == null ? source : source.slice(sourcePrefix.length + 1),
        isOnByDefault: typeof replacedBy === 'string',
      };
    }),
  );
};

export const collectRuleReplacementsOnByDefault = (plugins: readonly DiscoveredPlugin[]) =>
  collectRuleReplacements(plugins).filter(({isOnByDefault}) => isOnByDefault);

const PLUGINS_DIRECTORY = pathe.join(import.meta.dirname, '../../src/plugins');

const NON_METADATA_MODULES: ReadonlySet<string> = new Set(['shared.ts']);

/**
 * Loads every plugin metadata module
 */
export const readPluginMetadata = async () => {
  const fileNames = (await fs.readdir(PLUGINS_DIRECTORY))
    .filter(
      (fileName) =>
        fileName.endsWith('.ts') &&
        !fileName.endsWith('.gen.ts') &&
        !NON_METADATA_MODULES.has(fileName),
    )
    .sort();

  return await Promise.all(
    fileNames.map(async (fileName): Promise<DiscoveredPlugin> => {
      // Windows would otherwise read the drive letter of an absolute path as a URL scheme
      const moduleUrl = pathToFileURL(pathe.join(PLUGINS_DIRECTORY, fileName)).href;
      // Imported dynamically, so that what the modules carry only for the tooling doesn't end up in
      // the published package
      const module =
        // eslint-disable-next-line un/no-type-assertion -- The path comes from the plugins directory
        (await import(moduleUrl)) as {
          default: Prettify<PluginMetadata & {prefix: PluginPrefix}>;
        };
      const {prefix, ...metadata} = module.default;
      return {prefix, fileName, metadata};
    }),
  );
};
