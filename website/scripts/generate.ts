import fs from 'node:fs/promises';
import pathe from 'pathe';
import {discoverConfigs} from '../../scripts/src/generation/configs-reader';
import {pluginsLoaders} from '../../src/loaders';
import {allKeyed, mapValues} from '../../src/utils';
import {CATALOG_ICONS} from '../src/data/catalog';
import {configKeyToSlug, pluginPrefixToSlug} from '../src/data/slug';
import {renderCatalogPage} from './lib/catalog-page';
import {
  type LinkTargets,
  createCodeSpanLinker,
  resolveDeferredLinks,
  subConfigLinkKey,
} from './lib/code-span-links';
import {
  type ConfigSource,
  collectSubConfigPaths,
  createConfigPageRenderer,
} from './lib/config-pages';
import {ICONS_PATH, getIconUrl} from './lib/icons';
import {type OptionDoc, type SubConfigDoc, createOptionsReader} from './lib/options';
import {PACKAGE_NAMES} from './lib/packages';
import {
  PLUGIN_CATEGORIES,
  createPluginPageRenderer,
  getPluginFeatureIcons,
  getPluginName,
  renderPluginsIndexPage,
} from './lib/plugin-pages';
import {
  ALL_RULE_NAMES,
  BUILT_IN_PLUGINS,
  DISCOVERED_PLUGINS,
  RULE_DOCS_URLS,
  linkPluginPages,
} from './lib/plugins';
import {
  renderBuiltInRulesPage,
  renderGlobsPage,
  renderOxlintDisabledRulesPage,
  renderPluginPrefixesPage,
  renderRootOptionsPage,
} from './lib/reference-pages';

const DOCS_DIRECTORY = pathe.join(import.meta.dirname, '..');
const CONTENT_DIRECTORY = pathe.join(DOCS_DIRECTORY, 'src/content/docs');
const CONFIGS_PAGES_DIRECTORY = pathe.join(CONTENT_DIRECTORY, 'configs');
const PLUGINS_PAGES_DIRECTORY = pathe.join(CONTENT_DIRECTORY, 'plugins');
const NOTES_DIRECTORY = pathe.join(DOCS_DIRECTORY, 'src/config-notes');
const PARTIALS_DIRECTORY = pathe.join(DOCS_DIRECTORY, 'src/partials');
const ASSETS_DIRECTORY = pathe.join(DOCS_DIRECTORY, 'src/assets');
const ICONS_DIRECTORY = pathe.join(DOCS_DIRECTORY, 'public', ICONS_PATH);
// These two are read by the site config, which builds the sidebar without the package source
const ENABLED_STATES_PATH = pathe.join(DOCS_DIRECTORY, 'src/data/config-enabled-states.json');
const PLUGINS_BY_CATEGORY_PATH = pathe.join(DOCS_DIRECTORY, 'src/data/plugins-by-category.json');
// Read by the Markdown plugin that puts the icons of the Configs into the links to them
const CONFIG_LINK_ICONS_PATH = pathe.join(DOCS_DIRECTORY, 'src/data/config-link-icons.json');
const ROOT_DIRECTORY = pathe.join(DOCS_DIRECTORY, '..');

const ROOT_OPTIONS_SOURCE_PATH = pathe.join(ROOT_DIRECTORY, 'src/config-un/shared.ts');
const PLUGIN_SETTINGS_SOURCE_PATH = pathe.join(ROOT_DIRECTORY, 'src/config-un/plugin-settings.ts');

const {configs, errors, program} = await discoverConfigs();
if (errors.length > 0) {
  throw new Error(`Could not read the Configs:\n${errors.map((error) => `- ${error}`).join('\n')}`);
}

const optionsReader = createOptionsReader(program);
const rootOptions = optionsReader.readInterfaceMembers(
  ROOT_OPTIONS_SOURCE_PATH,
  'EslintConfigUnOptions',
);

/**
 * The hand-written notes of the Configs, by Config key.
 * A note file is named after the page slug
 */
const readNotes = async (knownKeys: readonly string[]) => {
  const keysBySlug = new Map(knownKeys.map((key) => [configKeyToSlug(key), key]));
  const fileNames = await fs.readdir(NOTES_DIRECTORY);
  const unknown = fileNames.filter((fileName) => !keysBySlug.has(pathe.basename(fileName, '.md')));
  if (unknown.length > 0) {
    throw new Error(`Notes for unknown Configs: ${unknown.join(', ')}`);
  }

  return new Map(
    await Promise.all(
      fileNames.map(
        async (fileName) =>
          [
            keysBySlug.get(pathe.basename(fileName, '.md')),
            await fs.readFile(pathe.join(NOTES_DIRECTORY, fileName), 'utf8'),
          ] as const,
      ),
    ),
  );
};

const notes = await readNotes(configs.map(({key}) => key));

const collectOptionNames = (options: readonly OptionDoc[]): string[] =>
  options.flatMap(({name, members}) => [name, ...collectOptionNames(members)]);

/**
 * The names of the Sub-configs, their option keys and the names of their options, nested ones
 * included
 */
const collectSubConfigNames = (subConfigs: readonly SubConfigDoc[]): string[] =>
  subConfigs.flatMap(({name, propertyName, options, subConfigs: nested}) => [
    name,
    propertyName,
    ...collectOptionNames(options),
    ...collectSubConfigNames(nested),
  ]);

const configSources = configs.map((config): ConfigSource => ({
  key: config.key,
  enabledBy: config.manifest.enabledBy,
  supportsMultipleConfigs: config.manifest.supportsMultipleConfigs === true,
  jsDoc: optionsReader.readInterfaceJsDoc(config.filePath, config.optionsInterfaceName),
  options: optionsReader.readConfigOptions(config.filePath, config.optionsInterfaceName),
  notes: notes.get(config.key) || null,
}));

const configKeys = new Set(configSources.map(({key}) => key));
const subConfigPaths = new Set(
  configSources.flatMap(({key, options}) => collectSubConfigPaths(options.subConfigs, key)),
);
const linkTargets: LinkTargets = {
  configKeys,
  subConfigPaths,
  builtInRuleNames: new Set(
    BUILT_IN_PLUGINS.flatMap(({prefix, plugin}) =>
      Object.keys(plugin.rules || {}).map((ruleName) => `${prefix}/${ruleName}`),
    ),
  ),
  ruleDocsUrls: RULE_DOCS_URLS,
  packageNames: PACKAGE_NAMES,
  ambiguousNames: new Set([
    ...configKeys,
    ...subConfigPaths,
    ...configSources.flatMap(({options}) => [
      ...collectOptionNames(options.options),
      ...collectSubConfigNames(options.subConfigs),
    ]),
    ...collectOptionNames(rootOptions),
    ...Object.keys(pluginsLoaders),
    ...ALL_RULE_NAMES,
  ]),
};

const renderConfigPage = createConfigPageRenderer({
  rootOptions: new Set(rootOptions.map(({name}) => name)),
  linkTargets,
});
const configPages = configSources.map(renderConfigPage);

const linkCodeSpan = createCodeSpanLinker(linkTargets);

const readPartial = async (name: string) =>
  (await fs.readFile(pathe.join(PARTIALS_DIRECTORY, `${name}.md`), 'utf8')).trim();

const {
  configsIntro,
  pluginsIntro,
  rootOptionsIntro,
  builtInRulesIntro,
  pluginPrefixesIntro,
  globsIntro,
  oxlintDisabledRulesIntro,
} = await allKeyed(
  mapValues(
    {
      configsIntro: 'configs-index',
      pluginsIntro: 'plugins-index',
      rootOptionsIntro: 'root-options',
      builtInRulesIntro: 'built-in-rules',
      pluginPrefixesIntro: 'plugin-prefixes',
      globsIntro: 'globs',
      oxlintDisabledRulesIntro: 'oxlint-disabled-rules',
    },
    (partialName) => readPartial(partialName),
  ),
);

const builtInRulesPage = renderBuiltInRulesPage(builtInRulesIntro, linkCodeSpan);

const pluginSettings = optionsReader.readPluginSettings(
  PLUGIN_SETTINGS_SOURCE_PATH,
  'PluginSettingsMap',
);
const renderPluginPage = createPluginPageRenderer(linkTargets, pluginSettings);

const getPluginPagePath = (prefix: string) => `plugins/${pluginPrefixToSlug(prefix)}.md`;

const pluginPrefixesByPath: ReadonlyMap<string, string> = new Map(
  DISCOVERED_PLUGINS.map(({prefix}) => [getPluginPagePath(prefix), prefix]),
);

const generatedFiles = new Map<string, string>([
  ...configPages.map(({slug, markdown}) => [`configs/${slug}.md`, markdown] as const),
  ['configs/index.mdx', renderCatalogPage(configPages, configsIntro)],
  ...DISCOVERED_PLUGINS.map(
    (plugin) => [getPluginPagePath(plugin.prefix), renderPluginPage(plugin)] as const,
  ),
  ['plugins/index.mdx', renderPluginsIndexPage(pluginsIntro, pluginSettings)],
  ['reference/root-options.md', renderRootOptionsPage(rootOptions, rootOptionsIntro, linkCodeSpan)],
  ['reference/built-in-rules.md', builtInRulesPage.markdown],
  ['reference/plugin-prefixes.md', await renderPluginPrefixesPage(pluginPrefixesIntro)],
  ['reference/globs.md', await renderGlobsPage(ROOT_DIRECTORY, globsIntro)],
  [
    'reference/oxlint-disabled-rules.md',
    await renderOxlintDisabledRulesPage(oxlintDisabledRulesIntro, linkCodeSpan),
  ],
]);

await Promise.all(
  [CONFIGS_PAGES_DIRECTORY, PLUGINS_PAGES_DIRECTORY].map(async (directory) => {
    await fs.rm(directory, {recursive: true, force: true});
    await fs.mkdir(directory, {recursive: true});
  }),
);

const writeJson = (path: string, value: unknown) =>
  fs.writeFile(path, `${JSON.stringify(value, null, 2)}\n`);

const LOGO_FILE_NAME = 'eslint-config-un.svg';

const copyAssets = async () => {
  await fs.rm(ICONS_DIRECTORY, {recursive: true, force: true});
  await Promise.all(
    [ICONS_DIRECTORY, ASSETS_DIRECTORY].map((directory) => fs.mkdir(directory, {recursive: true})),
  );
  await Promise.all([
    ...new Set(Object.values(CATALOG_ICONS))
      .values()
      .map((fileName) =>
        fs.copyFile(
          pathe.join(ROOT_DIRECTORY, 'assets', fileName),
          pathe.join(ICONS_DIRECTORY, fileName),
        ),
      ),
    fs.copyFile(
      pathe.join(ROOT_DIRECTORY, 'assets', LOGO_FILE_NAME),
      pathe.join(ASSETS_DIRECTORY, LOGO_FILE_NAME),
    ),
  ]);
};

// The URLs of the sections that the code spans of the JSDoc are linked to
const sectionUrls = new Map([
  ...configPages.flatMap(({key, slug, subConfigs}) =>
    subConfigs.map(
      ({path, anchor}) =>
        [subConfigLinkKey(`${key}/${path}`), `/configs/${slug}#${anchor}`] as const,
    ),
  ),
  ...Array.from(
    builtInRulesPage.anchors,
    ([key, anchor]) => [key, `/reference/built-in-rules#${anchor}`] as const,
  ),
]);

await Promise.all([
  ...Array.from(generatedFiles, ([path, content]) =>
    fs.writeFile(
      pathe.join(CONTENT_DIRECTORY, path),
      linkPluginPages(resolveDeferredLinks(content, sectionUrls), pluginPrefixesByPath.get(path)),
    ),
  ),
  writeJson(
    ENABLED_STATES_PATH,
    Object.fromEntries(configPages.map(({key, enabledState}) => [key, enabledState])),
  ),
  writeJson(
    PLUGINS_BY_CATEGORY_PATH,
    PLUGIN_CATEGORIES.map(({category, plugins}) => ({
      title: category.title,
      plugins: plugins.map((plugin) => ({
        name: getPluginName(plugin.prefix),
        prefix: plugin.prefix,
        slug: pluginPrefixToSlug(plugin.prefix),
        featureIcons: getPluginFeatureIcons(plugin.prefix, pluginSettings),
      })),
    })),
  ),
  // The icon of every link target, `null` for a Config without an icon
  writeJson(
    CONFIG_LINK_ICONS_PATH,
    Object.fromEntries(
      configPages.flatMap(({key, slug, subConfigs}) => [
        [`/configs/${slug}`, getIconUrl(key)],
        ...subConfigs.map(({path, anchor}) => [
          `/configs/${slug}#${anchor}`,
          getIconUrl(`${key}/${path}`) || getIconUrl(key),
        ]),
      ]),
    ),
  ),
  copyAssets(),
]);

console.log(`Generated ${generatedFiles.size} pages`);
