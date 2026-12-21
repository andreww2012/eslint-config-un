import {
  CATALOG_CATEGORIES,
  CATALOG_ICONS,
  ESSENTIALS,
  ESSENTIAL_CONFIG_KEYS,
  ESSENTIAL_LABEL,
  TOPIC_CATEGORIES,
} from '../../src/data/catalog';
import {CONFIG_NAMES} from '../../src/data/config-names';
import type {RenderedConfigPage} from './config-pages';
import {renderEnabledMarker} from './enabled-states';
import {renderIcon} from './icons';
import {codeSpan, frontmatter, markdownToPlainText} from './markdown';
import {type PluginInfo, renderPluginStatusBadge} from './plugins';

const CODE_SPAN_SPLIT_REGEXP = /(`+[^`]*`+)/;
const MDX_SPECIAL_CHARACTERS_REGEXP = /[<>{}]/g;
const QUOTE_REGEXP = /"/g;
const WHITESPACE_REGEXP = /\s+/g;

/**
 * Escapes the characters MDX would read as JSX, except inside code spans
 */
const escapeMdx = (markdown: string) =>
  markdown
    .split(CODE_SPAN_SPLIT_REGEXP)
    .map((part, index) =>
      index % 2 === 1
        ? part
        : part.replaceAll(MDX_SPECIAL_CHARACTERS_REGEXP, (char) => `\\${char}`),
    )
    .join('');

const renderPluginShort = ({packageName, prefix, status}: PluginInfo) =>
  `${status === 'built-in' ? codeSpan(packageName) : `[${codeSpan(packageName)}](https://npmx.dev/${packageName})`}, prefix ${codeSpan(prefix)} ${renderPluginStatusBadge(status)}`;

/**
 * The star of an essential Config, for the places where it is listed under its topic category
 */
const ESSENTIAL_STAR = `<span class="essential-star" role="img" aria-label="${ESSENTIAL_LABEL}"></span>`;

const renderItem = (page: RenderedConfigPage, isStarred: boolean) => {
  const name = CONFIG_NAMES[page.key] || page.key;
  const searchText = [
    name,
    page.key,
    ESSENTIAL_CONFIG_KEYS.has(page.key) && ESSENTIAL_LABEL,
    markdownToPlainText(page.summary),
    page.plugin?.packageName,
    page.plugin?.prefix,
    ...page.subConfigs.map(({path}) => path),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replaceAll(QUOTE_REGEXP, '')
    .replaceAll(WHITESPACE_REGEXP, ' ');
  const href = `/configs/${page.slug}`;

  return [
    `<li class="catalog-item" data-catalog-item="${page.key}" data-search="${searchText}">`,
    `<p class="catalog-item-title">${renderIcon(page.key)}<span class="catalog-item-name">[${escapeMdx(name)}](${href}) <code class="config-key">${page.key}</code></span>${isStarred ? ESSENTIAL_STAR : ''}</p>`,
    `<p class="catalog-item-summary">${escapeMdx(page.summary)}</p>`,
    `<p class="catalog-item-fact">${renderEnabledMarker(page.enabledState)} <span class="catalog-item-label">Enabled by default:</span> ${escapeMdx(page.enabledShort)}</p>`,
    page.plugin &&
      `<p class="catalog-item-fact"><span class="catalog-item-label">Plugin:</span> ${renderPluginShort(page.plugin)}</p>`,
    page.subConfigs.length > 0 &&
      `<p class="catalog-item-fact"><span class="catalog-item-label">Sub-configs:</span> ${page.subConfigs
        .map(({path, anchor}) => {
          const icon = renderIcon(`${page.key}/${path}`);
          const link = `[${codeSpan(path)}](${href}#${anchor})`;
          return icon ? `<span class="catalog-sub-config">${icon}${link}</span>` : link;
        })
        .join(', ')}</p>`,
    '</li>',
  ]
    .filter((line) => typeof line === 'string')
    .join('\n');
};

const findDuplicates = (keys: readonly string[]) =>
  keys.filter((key, index) => keys.indexOf(key) !== index);

/**
 * Checks that every Config is listed in exactly one topic category and has a name, that Essentials
 * lists real Configs once each, and that every name and icon belongs to a Config
 */
const validateCatalog = (pages: readonly RenderedConfigPage[]) => {
  const knownKeys = new Set(pages.map(({key}) => key));
  const knownIconKeys = new Set(
    pages.flatMap(({key, subConfigs}) => [key, ...subConfigs.map(({path}) => `${key}/${path}`)]),
  );
  const topicKeys = TOPIC_CATEGORIES.flatMap(({configs}) => configs);
  const errors = [
    ...[...knownKeys]
      .filter((key) => !topicKeys.includes(key))
      .map((key) => `\`${key}\` is in no topic category`),
    ...findDuplicates(topicKeys).map(
      (key) => `\`${key}\` is listed in the topic categories more than once`,
    ),
    ...topicKeys
      .filter((key) => !knownKeys.has(key))
      .map((key) => `\`${key}\` is listed in a topic category, but there is no such Config`),
    ...findDuplicates(ESSENTIALS.configs).map(
      (key) => `\`${key}\` is listed in Essentials more than once`,
    ),
    ...ESSENTIALS.configs
      .filter((key) => !knownKeys.has(key))
      .map((key) => `\`${key}\` is listed in Essentials, but there is no such Config`),
    ...[...knownKeys]
      .filter((key) => CONFIG_NAMES[key] == null)
      .map((key) => `\`${key}\` has no name`),
    ...Object.keys(CONFIG_NAMES)
      .filter((key) => !knownKeys.has(key))
      .map((key) => `the name of \`${key}\` belongs to no Config`),
    ...Object.keys(CATALOG_ICONS)
      .filter((key) => !knownIconKeys.has(key))
      .map((key) => `the icon of \`${key}\` belongs to no Config or Sub-config`),
  ];
  if (errors.length > 0) {
    throw new Error(`Invalid catalog:\n${errors.map((error) => `- ${error}`).join('\n')}`);
  }
};

export const renderCatalogPage = (pages: readonly RenderedConfigPage[], intro: string) => {
  validateCatalog(pages);
  const pagesByKey = new Map(pages.map((page) => [page.key, page]));

  const sections = CATALOG_CATEGORIES.map(({id, title, description, configs}) => {
    const isEssentials = id === ESSENTIALS.id;
    return [
      `<section class="catalog-section" data-catalog-section data-category="${id}">`,
      `## ${title}`,
      description,
      '<ul class="catalog-list">',
      ...configs.flatMap((key) => {
        const page = pagesByKey.get(key);
        return page ? renderItem(page, !isEssentials && ESSENTIAL_CONFIG_KEYS.has(key)) : [];
      }),
      '</ul>',
      '</section>',
    ].join('\n\n');
  });

  return [
    frontmatter({
      title: 'All configs',
      description: 'Every Config and Sub-config of eslint-config-un, grouped by topic.',
      editUrl: false,
    }),
    "import CatalogFilter from '../../../components/catalog-filter.astro';",
    "import CatalogLegend from '../../../components/catalog-legend.astro';",
    intro.trim(),
    '<CatalogFilter />',
    '<CatalogLegend />',
    ...sections,
    '<p class="catalog-empty" data-catalog-empty hidden>No Config matches the filter.</p>',
  ].join('\n\n');
};
