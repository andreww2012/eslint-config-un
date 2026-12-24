import fs from 'node:fs/promises';
import GithubSlugger from 'github-slugger';
import type {JSONSchema4} from 'json-schema';
import pathe from 'pathe';
import {collectTrait, readPluginMetadata} from '../../../scripts/shared/plugin-metadata';
import * as globs from '../../../src/globs';
import {pluginsLoaders} from '../../../src/loaders';
import type {RuleMetadata} from '../../../src/plugins/shared';
import {arrayWithoutFalsy} from '../../../src/utils';
import {
  ROOT_OPTIONS_GROUPS,
  ROOT_OPTION_GUIDES,
  ROOT_OPTION_TYPES,
} from '../../src/data/root-options';
import {configKeyToSlug} from '../../src/data/slug';
import {ruleLinkKey} from './code-span-links';
import {type CodeSpanLinker, type MarkdownContext, jsDocMarkdown} from './jsdoc';
import {
  anchoredHeading,
  capitalize,
  codeBlock,
  codeSpan,
  escapeTableCell,
  frontmatter,
  renderTable,
  resolveAnchors,
} from './markdown';
import type {OptionDoc} from './options';
import {BUILT_IN_PLUGINS, getPluginMetadata, renderBadge, renderPluginPageLink} from './plugins';
import {renderOption} from './render-options';

const collator = new Intl.Collator('en');

const GLOBS_EXPORT_BLOCK_REGEX = /export\s*\{([^}]*)\}\s*from/;
const GLOBS_GROUP_SEPARATOR = '// --';
const MAX_INLINE_JSON_LENGTH = 60;

const page = (fields: {title: string; description: string}, body: string) =>
  `${frontmatter({...fields, editUrl: false})}\n\n${body.trim()}\n`;

// #region Root options

export const renderRootOptionsPage = (
  options: readonly OptionDoc[],
  intro: string,
  linkCodeSpan: CodeSpanLinker,
) => {
  const optionsByName = new Map(options.map((option) => [option.name, option]));
  const groupedNames = ROOT_OPTIONS_GROUPS.flatMap((group) => group.options);
  const errors = [
    ...options
      .filter(({name}) => !groupedNames.includes(name))
      .map(({name}) => `\`${name}\` is missing from the root option groups`),
    ...groupedNames
      .filter((name, index) => groupedNames.indexOf(name) !== index)
      .map((name) => `\`${name}\` is listed in the root option groups more than once`),
    ...[...groupedNames, ...Object.keys(ROOT_OPTION_GUIDES), ...Object.keys(ROOT_OPTION_TYPES)]
      .filter((name) => !optionsByName.has(name))
      .map((name) => `\`${name}\` is not a root option`),
  ];
  if (errors.length > 0) {
    throw new Error(
      `Invalid root option groups:\n${errors.map((error) => `- ${error}`).join('\n')}`,
    );
  }

  const resolveLink = (target: string) =>
    optionsByName.has(target) ? `#${target.toLowerCase()}` : null;
  const getOption = (name: string) => {
    const option = optionsByName.get(name);
    if (!option) {
      throw new Error(`\`${name}\` is not a root option`);
    }

    return option;
  };

  const body = [
    intro.trim(),
    ...ROOT_OPTIONS_GROUPS.map(({title, description, options: names}) =>
      [
        // Without an explicit ID, the group would take the anchor of the option sharing its name,
        // like `plugins`
        `## ${title} {#options-${new GithubSlugger().slug(title)}}`,
        description,
        ...names.map((name) => {
          const guide = ROOT_OPTION_GUIDES[name];
          return [
            renderOption(getOption(name), {
              level: 3,
              resolveLink,
              linkCodeSpan,
              where: 'Root options',
              anchorKey: `option:${name}`,
              type: ROOT_OPTION_TYPES[name],
            }),
            guide && `**Guide:** [${guide.label}](${guide.link})`,
          ]
            .filter(Boolean)
            .join('\n\n');
        }),
      ].join('\n\n'),
    ),
  ].join('\n\n');

  const {markdown, anchors} = resolveAnchors(body);
  // The other pages link to the options by their lowercased names
  anchors.forEach((anchor, key) => {
    const name = key.slice('option:'.length);
    if (anchor !== name.toLowerCase()) {
      throw new Error(
        `The anchor of the \`${name}\` root option is \`${anchor}\`, not \`${name.toLowerCase()}\``,
      );
    }
  });

  return page(
    {title: 'Root options', description: 'Everything you can pass to eslintConfig().'},
    markdown,
  );
};

// #endregion

// #region Built-in rules

const IDENTIFIER_REGEX = /^[$a-z_][\w$]*$/i;

/**
 * A value written the way it would be in a config file
 */
const toJsLiteral = (value: unknown): string => {
  if (typeof value === 'string') {
    return `'${value.replaceAll("'", String.raw`\'`)}'`;
  }

  if (Array.isArray(value)) {
    return `[${value.map(toJsLiteral).join(', ')}]`;
  }

  if (value != null && typeof value === 'object') {
    return `{${Object.entries(value)
      .map(
        ([key, item]) =>
          `${IDENTIFIER_REGEX.test(key) ? key : toJsLiteral(key)}: ${toJsLiteral(item)}`,
      )
      .join(', ')}}`;
  }

  return typeof value === 'number' || typeof value === 'boolean' || value == null
    ? String(value)
    : JSON.stringify(value);
};

const describeSchemaType = (schema: JSONSchema4): string => {
  if (schema.enum) {
    return schema.enum.map((value) => toJsLiteral(value)).join(' | ');
  }

  const variants = schema.anyOf || schema.oneOf;
  if (variants) {
    return variants.map(describeSchemaType).join(' | ');
  }

  if (schema.type === 'array') {
    const items = Array.isArray(schema.items) ? schema.items : [schema.items];
    const itemType = items.map((item) => (item ? describeSchemaType(item) : 'unknown')).join(' | ');
    return itemType.includes(' ') ? `(${itemType})[]` : `${itemType}[]`;
  }

  if (Array.isArray(schema.type)) {
    return schema.type.join(' | ');
  }

  return typeof schema.type === 'string' ? schema.type : 'unknown';
};

const renderValue = (value: unknown) => {
  const literal = toJsLiteral(value);
  return literal.length <= MAX_INLINE_JSON_LENGTH
    ? ` ${codeSpan(literal)}`
    : `\n\n${codeBlock(JSON.stringify(value, null, 2), 'json')}`;
};

const getPathValue = (value: unknown, path: readonly string[]): unknown =>
  path.reduce<unknown>(
    (acc, key) =>
      acc != null && typeof acc === 'object'
        ? Object.entries(acc).find(([entryKey]) => entryKey === key)?.[1]
        : undefined,
    value,
  );

const flattenProperties = (
  schema: JSONSchema4,
  path: readonly string[] = [],
): {path: readonly string[]; schema: JSONSchema4}[] =>
  Object.entries(schema.properties || {}).flatMap(([name, propertySchema]) => {
    const propertyPath = [...path, name];
    return [
      {path: propertyPath, schema: propertySchema},
      ...(propertySchema.properties ? flattenProperties(propertySchema, propertyPath) : []),
    ];
  });

const ORDINALS = ['First', 'Second', 'Third'] as const;

const renderRuleOptions = (
  schemas: readonly JSONSchema4[],
  defaultOptions: readonly unknown[],
  linkCodeSpan: CodeSpanLinker,
) => {
  if (schemas.length === 0) {
    return 'This rule has no options.';
  }

  const context: MarkdownContext = {headingLevel: 4, resolveLink: () => null, linkCodeSpan};
  return schemas
    .map((schema, index) => {
      const label =
        schemas.length > 1 ? `**${ORDINALS[index] || `#${index + 1}`} option:** ` : '**Options:** ';
      const defaultValue = defaultOptions[index];
      if (!schema.properties) {
        return [
          `${label}${codeSpan(describeSchemaType(schema))}`,
          defaultValue !== undefined && `, default ${codeSpan(toJsLiteral(defaultValue))}`,
          schema.additionalProperties === true && ', its properties are not validated by the rule',
          '.',
          schema.description && ` ${jsDocMarkdown([schema.description], context)}`,
        ]
          .filter((part) => typeof part === 'string')
          .join('');
      }

      const rows = flattenProperties(schema).map(({path, schema: propertySchema}) => {
        const propertyDefault = getPathValue(defaultValue, path);
        return [
          codeSpan(path.join('.')),
          escapeTableCell(codeSpan(describeSchemaType(propertySchema))),
          propertyDefault === undefined
            ? null
            : escapeTableCell(codeSpan(toJsLiteral(propertyDefault))),
          propertySchema.description
            ? escapeTableCell(jsDocMarkdown([propertySchema.description], context))
            : null,
        ];
      });
      // A column with no values at all is left out
      const columns = ['Property', 'Type', 'Default', 'Description']
        .map((title, columnIndex) => ({title, columnIndex}))
        .filter(({columnIndex}) => rows.some((cells) => cells[columnIndex] != null));
      return `${label}an object with these properties:\n\n${renderTable(
        columns.map(({title}) => title),
        rows.map((cells) => columns.map(({columnIndex}) => cells[columnIndex] ?? '-')),
      )}`;
    })
    .join('\n\n');
};

const TYPE_INFO_BADGES = {
  true: renderBadge('Requires type information', 'type-info'),
  optional: renderBadge('Uses type information if available', 'type-info'),
} as const;

/**
 * The page of the built-in rules, and the anchors of their sections by {@link ruleLinkKey}
 */
export const renderBuiltInRulesPage = (intro: string, linkCodeSpan: CodeSpanLinker) => {
  const sections = BUILT_IN_PLUGINS.map(({prefix, name, plugin, configs}) => {
    const rulesMetadata: Readonly<Partial<Record<string, RuleMetadata>>> =
      getPluginMetadata(prefix)?.rules || {};
    const rules = Object.entries(plugin.rules || {}).sort(([a], [b]) => collator.compare(a, b));
    return [
      `## ${codeSpan(prefix)}`,
      `The ${codeSpan(name)} plugin, used by the ${configs
        .map((key) => `[${codeSpan(key)}](/configs/${configKeyToSlug(key)})`)
        .join(', ')} Config.`,
      ...rules.map(([ruleName, rule]) => {
        const meta = rule.meta || {};
        const description = meta.docs?.description;
        if (!description) {
          throw new Error(`The \`${prefix}/${ruleName}\` rule has no description`);
        }

        const typeInfo = rulesMetadata[ruleName]?.requiresTypeInfo;
        // A tuple carries the reason for the value
        const typeInfoValue = typeof typeInfo === 'object' ? typeInfo[0] : typeInfo;

        const badges = [
          meta.deprecated && renderBadge('Deprecated', 'deprecated'),
          meta.fixable && renderBadge('Fixable', 'fixable'),
          meta.hasSuggestions && renderBadge('Has suggestions', 'suggestions'),
          typeInfoValue === true && TYPE_INFO_BADGES.true,
          typeInfoValue === 'optional' && TYPE_INFO_BADGES.optional,
        ].filter((badge) => typeof badge === 'string');

        const schemas = Array.isArray(meta.schema) ? meta.schema : arrayWithoutFalsy([meta.schema]);
        const fullName = `${prefix}/${ruleName}`;
        // A rule is not linked in its own section
        const linkOtherCodeSpan: CodeSpanLinker = (code, following) =>
          code === fullName ? null : linkCodeSpan(code, following);

        return [
          anchoredHeading(3, codeSpan(fullName), ruleLinkKey(fullName)),
          badges.length > 0 && badges.join(' '),
          jsDocMarkdown([description], {
            headingLevel: 3,
            resolveLink: () => null,
            linkCodeSpan: linkOtherCodeSpan,
          }),
          meta.type && `**Rule type:** ${codeSpan(meta.type)}`,
          meta.defaultOptions && `**Default options:**${renderValue(meta.defaultOptions)}`,
          renderRuleOptions(schemas, meta.defaultOptions || [], linkOtherCodeSpan),
        ]
          .filter((part) => typeof part === 'string' && part.length > 0)
          .join('\n\n');
      }),
    ].join('\n\n');
  });

  const {markdown, anchors} = resolveAnchors([intro, ...sections].join('\n\n'));
  return {
    markdown: page(
      {
        title: 'Built-in rules',
        description: 'The rules of the three plugins built into eslint-config-un.',
      },
      markdown,
    ),
    anchors,
  };
};

// #endregion

// #region Plugin prefixes

interface PrefixRename {
  packageName: string;
  suggestedPrefix: string;
  prefix: string;
  reason: string;
}

/**
 * Keeps the renames sharing a reason together, the largest groups first
 */
const groupByReason = (renames: readonly PrefixRename[]) =>
  Array.from(
    Map.groupBy(renames, ({reason}) => reason),
    ([reason, group]) => {
      group.sort((a, b) => collator.compare(a.packageName, b.packageName));
      return {reason, group};
    },
  )
    .sort((a, b) => b.group.length - a.group.length || collator.compare(a.reason, b.reason))
    .flatMap(({group}) => group);

export const renderPluginPrefixesPage = async (intro: string) => {
  const renames = (await readPluginMetadata()).flatMap(({prefix, metadata}): PrefixRename[] => {
    const packageName = prefix === '' ? null : pluginsLoaders[prefix].packageName;
    if (!packageName || !metadata.suggestedPrefix) {
      return [];
    }

    const [suggestedPrefix, reason] = metadata.suggestedPrefix;
    return [{packageName, suggestedPrefix, prefix, reason}];
  });

  const table = renderTable(
    ['Plugin', 'Suggested prefix', 'Our prefix', 'Reason'],
    groupByReason(renames).map(({packageName, suggestedPrefix, prefix, reason}) => [
      renderPluginPageLink({packageName, prefix}),
      codeSpan(suggestedPrefix),
      codeSpan(prefix),
      escapeTableCell(capitalize(reason)),
    ]),
  );

  return page(
    {
      title: 'Default plugin prefixes',
      description: 'The plugins registered under a prefix other than the one their docs suggest.',
    },
    [intro, table].join('\n\n'),
  );
};

// #endregion

// #region Globs

// In the order of the rows, from where the most files lose the rule
const OXLINT_TURNED_OFF_IN: ReadonlyMap<boolean | string, string> = new Map<
  boolean | string,
  string
>([
  [true, 'Everywhere'],
  ['typedFiles', 'In files that ESLint lints with type information'],
  ['frameworkFiles', 'In Vue, Svelte and Astro files and Svelte runes modules'],
  ['componentFiles', 'In Vue, Svelte and Astro files'],
]);

/**
 * Lists the rules turned off in oxlint, grouped by the files they are turned off in
 */
export const renderOxlintDisabledRulesPage = async (
  intro: string,
  linkCodeSpan: CodeSpanLinker,
) => {
  const rules = collectTrait(await readPluginMetadata(), 'disableInOxlint').toSorted((a, b) =>
    collator.compare(a.fullRuleName, b.fullRuleName),
  );
  const unknownPlace = rules.find(({value}) => !OXLINT_TURNED_OFF_IN.has(value));
  if (unknownPlace) {
    throw new Error(
      `No heading for the files where \`${unknownPlace.fullRuleName}\` is turned off in oxlint`,
    );
  }

  const sections = OXLINT_TURNED_OFF_IN.entries().flatMap(([place, heading]) => {
    const rows = rules
      .filter(({value}) => value === place)
      .map(({fullRuleName, reason}) => {
        const link = linkCodeSpan(fullRuleName, '');
        return [
          link ? `[${codeSpan(fullRuleName)}](${link})` : codeSpan(fullRuleName),
          escapeTableCell(capitalize(reason || '')),
        ];
      });
    return rows.length > 0 ? [`## ${heading}`, renderTable(['Rule', 'Reason'], rows)] : [];
  });

  return page(
    {
      title: 'Rules turned off in oxlint',
      description: 'The rules that the config generated for oxlint turns off, where and why.',
    },
    [intro, ...sections].join('\n\n'),
  );
};

export const renderGlobsPage = async (rootDirectory: string, intro: string) => {
  const globsPath = pathe.join(rootDirectory, 'src/globs.ts');
  const exportBlock = (await fs.readFile(globsPath, 'utf8')).match(GLOBS_EXPORT_BLOCK_REGEX)?.[1];
  if (exportBlock == null) {
    throw new Error('Could not find the export list of the globs entrypoint');
  }

  const groups = exportBlock
    .split(GLOBS_GROUP_SEPARATOR)
    .map((group) =>
      group
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name.length > 0),
    )
    .filter((group) => group.length > 0);

  const globValues: Readonly<Record<string, unknown>> = globs;
  const exportedNames = Object.keys(globValues);
  const listedNames = groups.flat();
  if (
    exportedNames.length !== listedNames.length ||
    exportedNames.some((name) => !listedNames.includes(name))
  ) {
    throw new Error('The globs read from the export list differ from the exported ones');
  }

  const renderGlobValue = (value: unknown): string => {
    if (typeof value === 'string') {
      return escapeTableCell(codeSpan(value));
    }

    if (Array.isArray(value)) {
      return value.map(renderGlobValue).join('<br>');
    }

    throw new Error(`Unexpected glob value: ${JSON.stringify(value)}`);
  };

  const tables = groups.map((names) =>
    renderTable(
      ['Name', 'Value'],
      names.map((name) => [codeSpan(name), renderGlobValue(globValues[name])]),
    ),
  );

  return page(
    {
      title: 'Globs',
      description: 'The glob patterns exported from eslint-config-un/globs, with their values.',
    },
    [intro, ...tables].join('\n\n'),
  );
};

// #endregion
