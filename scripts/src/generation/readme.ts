import fs from 'node:fs/promises';
import pathe from 'pathe';
import {upperFirst} from 'utilery';
import {pluginsLoaders} from '../../../src/loaders/plugins';
import {capitalize, invariant} from '../../../src/utils';
import {
  type DiscoveredPlugin,
  collectTrait,
  getRuleDocsUrl,
  readPluginMetadata,
  renderRuleName,
} from '../../shared/plugin-metadata';

const README_PATH = pathe.join(import.meta.dirname, '../../../README.md');

const RENAMES_MARKER = 'DEFAULT-RENAMES-TABLE';

const OXLINT_DISABLED_RULES_MARKER = 'OXLINT-DISABLED-RULES-TABLE';

const GENERATED_NOTICE = 'generated, do not edit manually';

const PLUGIN_LOADERS: Readonly<Partial<Record<string, {packageName: string}>>> = pluginsLoaders;

const LINK_REFERENCE_DEFINITION_REGEXP = /^\[([^\]]+)\]: (\S+)$/gm;

const createPackageLinkRenderer = (readme: string) => {
  // The readme defines a reference for some of the packages, and `markdown-preferences` insists on
  // those being used wherever the same URL appears again
  const labelsByUrl = new Map(
    Array.from(readme.matchAll(LINK_REFERENCE_DEFINITION_REGEXP), ([, label, url]) => [url, label]),
  );
  return (packageName: string) => {
    const url = `https://npmx.dev/${packageName}`;
    const label = labelsByUrl.get(url);
    return label == null ? `[\`${packageName}\`](${url})` : `[\`${packageName}\`][${label}]`;
  };
};

const renderTable = (header: readonly string[], rows: readonly (readonly string[])[]) => {
  // The readme is not formatted by Prettier, so the columns are padded here
  const widths = header.map((_, column) =>
    Math.max(...[header, ...rows].map((cells) => cells[column]?.length || 0)),
  );
  const renderRow = (cells: readonly string[]) =>
    `| ${cells.map((cell, column) => cell.padEnd(widths[column] || 0)).join(' | ')} |`;
  return [
    renderRow(header),
    `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |`,
    ...rows.map(renderRow),
  ].join('\n');
};

const escapeCell = (text: string) => text.replaceAll('|', String.raw`\|`);

interface RenameRow {
  packageName: string;
  suggestedPrefix: string;
  prefix: string;
  reason: string;
}

/**
 * Keeps the rows sharing a reason together, with only the first of them spelling it out
 */
const orderRows = (rows: readonly RenameRow[]) =>
  Array.from(
    Map.groupBy(rows, ({reason}) => reason),
    ([reason, group]) => {
      group.sort((a, b) => a.packageName.localeCompare(b.packageName));
      return {reason, group};
    },
  )
    .sort((a, b) => b.group.length - a.group.length || a.reason.localeCompare(b.reason))
    .flatMap(({group}) =>
      group.map((row, index) => ({
        ...row,
        reason: index === 0 ? capitalize(row.reason) : 'Similar reason ^',
      })),
    );

const renderRenamesTable = (rows: readonly RenameRow[], readme: string) => {
  const renderPackageLink = createPackageLinkRenderer(readme);
  return renderTable(
    ['Plugin', 'Suggested prefix', 'Our prefix', 'Reason'],
    orderRows(rows).map(({packageName, suggestedPrefix, prefix, reason}) => [
      renderPackageLink(packageName),
      `\`${suggestedPrefix}\``,
      `\`${prefix}\``,
      escapeCell(reason),
    ]),
  );
};

// In the order of the rows, from where the most files lose the rule
const OXLINT_TURNED_OFF_IN: ReadonlyMap<boolean | string, string> = new Map<
  boolean | string,
  string
>([
  [true, 'Everywhere'],
  ['typedFiles', 'In the files ESLint lints with type information'],
  ['frameworkFiles', 'In Vue, Svelte and Astro files and Svelte runes modules'],
  ['componentFiles', 'In Vue, Svelte and Astro files'],
]);
const OXLINT_TURNED_OFF_ORDER: readonly (boolean | string)[] = [...OXLINT_TURNED_OFF_IN.keys()];

/**
 * Lists the rules turned off in oxlint, the ones turned off in the most files first
 */
const renderOxlintDisabledRulesTable = (plugins: readonly DiscoveredPlugin[]) => {
  const metadataByPrefix = new Map(plugins.map(({prefix, metadata}) => [prefix, metadata]));
  const rows = collectTrait(plugins, 'disableInOxlint').map((row) => {
    const metadata = metadataByPrefix.get(row.prefix);
    return {...row, url: metadata && getRuleDocsUrl(metadata, row.ruleName)};
  });
  rows.sort(
    (a, b) =>
      OXLINT_TURNED_OFF_ORDER.indexOf(a.value) - OXLINT_TURNED_OFF_ORDER.indexOf(b.value) ||
      a.fullRuleName.localeCompare(b.fullRuleName),
  );
  // Only the pages of a single row are linked, as the readme would need a link reference for a
  // repeated link
  const rowsPerUrl = Map.groupBy(rows, ({url}) => url);
  return renderTable(
    ['Rule', 'Turned off', 'Reason'],
    rows.map(({value, fullRuleName, url, reason}) => [
      renderRuleName(fullRuleName, url && rowsPerUrl.get(url)?.length === 1 ? url : undefined),
      OXLINT_TURNED_OFF_IN.get(value) || '',
      escapeCell(upperFirst(reason || '')),
    ]),
  );
};

const replaceBetweenMarkers = (readme: string, marker: string, content: string) => {
  const start = readme.indexOf(`<!-- ${marker}:START`);
  const end = readme.indexOf(`<!-- ${marker}:END -->`);
  invariant(start !== -1 && end !== -1, `The \`${marker}\` markers are missing from the readme`);
  return [
    readme.slice(0, start),
    `<!-- ${marker}:START - ${GENERATED_NOTICE} -->\n`,
    `\n${content}\n\n`,
    readme.slice(end),
  ].join('');
};

export const writeReadmeArtifacts = async () => {
  const plugins = await readPluginMetadata();
  const rows = plugins.flatMap(({prefix, metadata}): readonly RenameRow[] => {
    const packageName = PLUGIN_LOADERS[prefix]?.packageName;
    if (packageName == null || !metadata.suggestedPrefix) {
      return [];
    }

    const [suggestedPrefix, reason] = metadata.suggestedPrefix;
    return [{packageName, suggestedPrefix, prefix, reason}];
  });

  const readme = await fs.readFile(README_PATH, 'utf8');
  const updated = replaceBetweenMarkers(
    replaceBetweenMarkers(readme, RENAMES_MARKER, renderRenamesTable(rows, readme)),
    OXLINT_DISABLED_RULES_MARKER,
    renderOxlintDisabledRulesTable(plugins),
  );
  await fs.writeFile(README_PATH, updated);

  return {renamesCount: rows.length};
};
