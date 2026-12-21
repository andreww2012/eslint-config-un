import {deriveEnabledByCondition} from '../../../scripts/src/generation/configs';
import type {ConfigEnabledBy} from '../../../src/config-un/define-config';
import {CONFIG_NAMES} from '../../src/data/config-names';
import type {EnabledState} from '../../src/data/enabled-states';
import {configKeyToSlug} from '../../src/data/slug';
import {type LinkTargets, createCodeSpanLinker, subConfigLinkKey} from './code-span-links';
import {getEnabledState, renderEnabledMarker} from './enabled-states';
import {getIconUrl, renderIcon} from './icons';
import {
  type DefaultTag,
  type JsDoc,
  type LinkResolver,
  type MarkdownContext,
  jsDocMarkdown,
  parseDefaultTags,
} from './jsdoc';
import {
  anchorLink,
  anchoredHeading,
  capitalize,
  codeBlock,
  codeSpan,
  escapeHtml,
  frontmatter,
  markdownToPlainText,
  resolveAnchors,
} from './markdown';
import type {ConfigOptionsDoc, SubConfigDoc} from './options';
import {npmxUrl} from './packages';
import {type PluginInfo, getConfigPlugin, parseMainPluginLine, renderPlugin} from './plugins';
import {assertKnownTags, renderJsDocBody, renderOption} from './render-options';

export interface ConfigSource {
  key: string;
  enabledBy: ConfigEnabledBy | undefined;
  supportsMultipleConfigs: boolean;
  jsDoc: JsDoc;
  options: ConfigOptionsDoc;
  notes: string | null;
}

export interface RenderedConfigPage {
  key: string;
  slug: string;
  markdown: string;

  /**
   * The first sentence of the description, as Markdown
   */
  summary: string;
  enabledShort: string;
  enabledState: EnabledState;
  plugin: PluginInfo | null;
  subConfigs: readonly {path: string; anchor: string}[];
}

/**
 * The full paths of the Sub-configs, nested ones included, in the order they are documented
 */
export const collectSubConfigPaths = (
  subConfigs: readonly SubConfigDoc[],
  parentPath: string,
): string[] =>
  subConfigs.flatMap((subConfig) => {
    const subConfigPath = `${parentPath}/${subConfig.name}`;
    return [subConfigPath, ...collectSubConfigPaths(subConfig.subConfigs, subConfigPath)];
  });

const MAX_PACKAGES_IN_SHORT_STATUS = 2;

const renderPackageList = (packageNames: readonly string[]) => {
  const names = packageNames.map((specifier) => {
    // Strips the version range from `zod@^3||^4`, keeping the scope of `@scope/name`
    const versionIndex = specifier.indexOf('@', 1);
    const packageName = versionIndex === -1 ? specifier : specifier.slice(0, versionIndex);
    return `[${codeSpan(packageName)}](${npmxUrl(packageName)})`;
  });
  return names.length > MAX_PACKAGES_IN_SHORT_STATUS + 1
    ? `${names.slice(0, MAX_PACKAGES_IN_SHORT_STATUS).join(', ')} or one of ${names.length - MAX_PACKAGES_IN_SHORT_STATUS} more packages is`
    : `${[names.slice(0, -1).join(', '), names.at(-1)].filter(Boolean).join(' or ')} is`;
};

const CODE_SPAN_REGEX = /`([^`]+)`/g;

/**
 * Turns the code spans of a short label into HTML, for the places where Markdown is not read
 */
const codeSpansToHtml = (text: string) =>
  text.replaceAll(CODE_SPAN_REGEX, (_, code: string) => `<code>${escapeHtml(code)}</code>`);

interface Fact {
  label: string;

  /**
   * Inline Markdown, or a Markdown list
   */
  value: string;
}

const resolveRootOptionLink =
  (rootOptions: ReadonlySet<string>): LinkResolver =>
  (target) =>
    rootOptions.has(target) ? `/reference/root-options#${target.toLowerCase()}` : null;

type FactKind = 'files' | 'ignores' | 'mainPlugin' | 'multipleConfigs';

/**
 * Lines of the JSDoc of a Config that hold facts shown in the "at a glance" block
 */
const FACT_MARKERS: ReadonlyMap<FactKind, RegExp> = new Map([
  ['files', /^📁 /],
  ['ignores', /^❌ Default/],
  ['mainPlugin', /^🧩 Main plugin:/],
  ['multipleConfigs', /^📚 /],
]);

/**
 * Splits the description into the prose and the facts marked with emoji
 */
const extractFacts = (lines: readonly string[], where: string) => {
  const prose: string[] = [];
  const facts = new Map<FactKind, string[]>();
  let currentFact: string[] | null = null;

  lines.forEach((line) => {
    const kind = [...FACT_MARKERS].find(([, marker]) => marker.test(line))?.[0];
    if (kind) {
      if (facts.has(kind)) {
        throw new Error(`${where}: the ${kind} fact is given twice`);
      }

      currentFact = [line];
      facts.set(kind, currentFact);
      return;
    }

    if (line.trim().length === 0) {
      currentFact = null;
    }

    (currentFact || prose).push(line);
  });

  return {
    // Taking the facts out leaves runs of empty lines behind
    prose: prose.filter((line, index) => line.trim().length > 0 || prose[index - 1]?.trim()),
    facts,
  };
};

const LIST_LINE_REGEX = /^\s*- /;

/**
 * Turns `📁 Default \`files\`: all files` into a label and a value
 */
const parseFact = (lines: readonly string[], context: MarkdownContext, where: string): Fact => {
  const [first = '', ...rest] = lines;
  // The line starts with an emoji followed by a space
  const withoutMarker = first.slice(first.indexOf(' ') + 1);
  const colonIndex = withoutMarker.indexOf(':');
  if (colonIndex === -1) {
    throw new Error(`${where}: could not read the fact \`${first}\``);
  }

  const label = withoutMarker.slice(0, colonIndex).trim();
  const firstValue = withoutMarker.slice(colonIndex + 1).trim();
  const valueLines = [firstValue, ...rest].filter((line) => line.trim().length > 0);
  const isList = valueLines.some((line) => LIST_LINE_REGEX.test(line));
  const value = jsDocMarkdown(isList ? valueLines : [valueLines.join(' ')], context);

  return {label, value: isList ? value : capitalize(value)};
};

/**
 * The facts as a table with a header cell in every row. The blank lines around a value make it
 * Markdown instead of raw HTML
 */
const renderFacts = (facts: readonly Fact[], subject: string) =>
  [
    '<table class="at-a-glance">',
    `<caption class="sr-only">${subject} at a glance</caption>`,
    '<tbody>',
    ...facts.flatMap(({label, value}) => [
      '<tr>',
      `<th scope="row">${codeSpansToHtml(label)}</th>`,
      '<td>',
      '',
      value,
      '',
      '</td>',
      '</tr>',
    ]),
    '</tbody>',
    '</table>',
  ].join('\n');

const MISC_GROUP_TEXT = "`defaultConfigsStatus: 'misc-enabled'`";
const MISC_GROUP_LINK = '/concepts/configs#changing-many-defaults-at-once';

/**
 * The enabled-by-default status of a top-level Config, as Markdown
 */
const renderEnabledByDefault = (
  enabledBy: ConfigEnabledBy | undefined,
  context: MarkdownContext,
) => {
  if (enabledBy == null) {
    return 'Yes';
  }

  if (typeof enabledBy === 'boolean') {
    return enabledBy ? 'Yes' : 'No';
  }

  if ('group' in enabledBy) {
    return `No (yes with [${MISC_GROUP_TEXT}](${MISC_GROUP_LINK}))`;
  }

  const condition = jsDocMarkdown(
    [
      [enabledBy.text || deriveEnabledByCondition(enabledBy), enabledBy.textAddendum]
        .filter(Boolean)
        .join(' '),
    ],
    context,
  );
  if ('default' in enabledBy) {
    const status = enabledBy.default ? 'Yes' : 'No';
    return condition ? `${status} (${condition})` : status;
  }

  return `Yes, when ${condition}`;
};

/**
 * The enabled-by-default status in a few words, for the catalog
 */
const renderEnabledShort = (enabledBy: ConfigEnabledBy = true) => {
  if (typeof enabledBy === 'boolean') {
    return enabledBy ? 'Yes' : 'No';
  }

  if ('default' in enabledBy) {
    return enabledBy.default ? 'Yes' : 'No';
  }

  if ('group' in enabledBy) {
    return 'No (yes with `misc-enabled`)';
  }

  if ('package' in enabledBy) {
    return `Yes, when ${renderPackageList([enabledBy.package])} installed`;
  }

  if ('packages' in enabledBy) {
    return `Yes, when ${renderPackageList(enabledBy.packages)} installed`;
  }

  if ('packageAbsent' in enabledBy) {
    return `Yes, when ${renderPackageList([enabledBy.packageAbsent])} not installed`;
  }

  if ('pathExists' in enabledBy) {
    return `Yes, when ${codeSpan(enabledBy.pathExists)} exists`;
  }

  if ('packageManager' in enabledBy) {
    return `Yes, when ${enabledBy.packageManager} is the package manager`;
  }

  return `Yes, when [${codeSpan(enabledBy.configDisabled)}](/configs/${configKeyToSlug(enabledBy.configDisabled)}) is disabled`;
};

const BOOLEAN_STATUSES: Readonly<Record<string, string>> = {true: 'Yes', false: 'No'};

const BLANK_LINES_REGEX = /\n{3,}/g;

/**
 * The status of a Sub-config, read from its `@default` tags: `true`, `false`, one of them followed
 * by its condition, or a description
 */
const renderSubConfigEnabledByDefault = (tags: readonly DefaultTag[], where: string) => {
  const [first, second] = tags;
  if (first?.kind === 'description') {
    return capitalize(first.markdown);
  }

  const tag = second || first;
  const status = tag?.kind === 'value' ? BOOLEAN_STATUSES[tag.value] : null;
  if (second != null || status == null || tag?.kind !== 'value') {
    throw new Error(`${where}: could not read the Sub-config status from its \`@default\` tag`);
  }

  return tag.condition == null ? status : `${status}, when ${tag.condition}`;
};

const FIRST_SENTENCE_REGEX = /^[\s\S]*?[!.?](?=\s|$)/;

const getFirstSentence = (markdown: string) => {
  const firstParagraph = (markdown.split('\n\n', 1)[0] || '').replaceAll('\n', ' ').trim();

  return firstParagraph.match(FIRST_SENTENCE_REGEX)?.[0] || firstParagraph;
};

const renderUsage = (configKey: string, enabledBy: ConfigEnabledBy = true) => {
  const isAlwaysOn = enabledBy === true;
  const isConditional =
    typeof enabledBy === 'object' && !('default' in enabledBy) && !('group' in enabledBy);
  const comment = isConditional
    ? 'Turns it on even when the condition above is not met'
    : `${isAlwaysOn ? 'On' : 'Off'} by default, this turns it ${isAlwaysOn ? 'off' : 'on'}`;
  return [
    '## Usage',
    codeBlock(
      [
        "import {eslintConfig} from 'eslint-config-un';",
        '',
        'export default eslintConfig({',
        '  configs: {',
        `    // ${comment}`,
        `    ${configKey}: ${!isAlwaysOn},`,
        '  },',
        '});',
      ].join('\n'),
    ),
    'Pass an object instead of `true` to configure the Config, see [Configs and Sub-configs](/concepts/configs).',
  ].join('\n\n');
};

const COMMON_OPTIONS_TEXT =
  'Every Config also accepts the common options `files`, `ignores`, `overrides`, `overridesAny` and `forceSeverity`, see [Config options](/reference/config-options).';

export const createConfigPageRenderer = ({
  rootOptions,
  linkTargets,
}: {
  rootOptions: ReadonlySet<string>;
  linkTargets: LinkTargets;
}) => {
  const resolveLink = resolveRootOptionLink(rootOptions);

  const renderSubConfig = (
    subConfig: SubConfigDoc,
    {configKey, parentPath, level}: {configKey: string; parentPath: string; level: number},
  ): string => {
    const subConfigPath = `${parentPath}/${subConfig.name}`;
    const where = `\`${subConfigPath}\``;
    assertKnownTags(subConfig.jsDoc, where);

    const linkCodeSpan = createCodeSpanLinker(linkTargets, {
      subConfigScopes: [subConfigPath, configKey],
      configKey,
    });

    const context: MarkdownContext = {headingLevel: level, resolveLink, linkCodeSpan};
    const {prose, facts} = extractFacts(subConfig.jsDoc.description, where);

    const defaultTags = parseDefaultTags(
      subConfig.jsDoc.tags.filter(({name}) => name === 'default').map(({text}) => text),
      context,
      where,
    );

    const mainPluginLines = facts.get('mainPlugin');

    if (facts.has('multipleConfigs')) {
      throw new Error(`${where}: a Sub-config can't support the array notation`);
    }

    const factsList: Fact[] = [
      {label: 'Full name', value: codeSpan(subConfigPath)},
      {
        label: 'Option key',
        value: `${codeSpan(subConfig.propertyName)} in the options of ${codeSpan(parentPath)}`,
      },
      ...(defaultTags.length === 0
        ? []
        : [
            {
              label: 'Enabled by default',
              value: renderSubConfigEnabledByDefault(defaultTags, where),
            },
          ]),
      ...(mainPluginLines
        ? [{label: 'Plugin', value: renderPlugin(parseMainPluginLine(mainPluginLines.join(' ')))}]
        : []),
      ...(['files', 'ignores'] as const).flatMap((kind) => {
        const lines = facts.get(kind);
        return lines ? [parseFact(lines, context, where)] : [];
      }),
    ];

    const body = renderJsDocBody({...subConfig.jsDoc, description: prose}, context);
    const renderedOptions = subConfig.options.map((option) =>
      renderOption(option, {level: level + 1, resolveLink, linkCodeSpan, where}),
    );
    const nested = subConfig.subConfigs.map((nestedSubConfig) =>
      renderSubConfig(nestedSubConfig, {configKey, parentPath: subConfigPath, level: level + 1}),
    );

    return [
      anchoredHeading(
        level,
        // No space after the icon: the anchor would start with a dash
        `${renderIcon(subConfigPath, 'config-icon heading-icon')}${codeSpan(subConfig.name)}`,
        subConfigLinkKey(subConfigPath),
      ),
      renderFacts(factsList, `The ${subConfigPath} Sub-config`),
      body,
      renderedOptions.length > 0
        ? [`Custom options of ${codeSpan(subConfigPath)}:`, ...renderedOptions].join('\n\n')
        : 'No custom options.',
      nested.length > 0 && [`Sub-configs of ${codeSpan(subConfigPath)}:`, ...nested].join('\n\n'),
    ]
      .filter((part) => typeof part === 'string' && part.length > 0)
      .join('\n\n');
  };

  return (config: ConfigSource): RenderedConfigPage => {
    const {key: configKey} = config;
    const where = `\`${configKey}\` Config`;
    assertKnownTags(config.jsDoc, where);

    const linkCodeSpan = createCodeSpanLinker(linkTargets, {
      subConfigScopes: [configKey],
      configKey,
    });
    const {prose, facts} = extractFacts(config.jsDoc.description, where);
    if (facts.has('mainPlugin')) {
      throw new Error(`${where}: the main plugin line is generated and must not be in the JSDoc`);
    }

    if (facts.has('multipleConfigs') !== config.supportsMultipleConfigs) {
      throw new Error(
        `${where}: the "📚 Supports multiple configs" line does not match the \`supportsMultipleConfigs\` manifest property`,
      );
    }

    const context: MarkdownContext = {headingLevel: 1, resolveLink, linkCodeSpan};
    const plugin = getConfigPlugin(configKey);
    const subConfigPaths = collectSubConfigPaths(config.options.subConfigs, configKey);
    const enabledState = getEnabledState(config.enabledBy);

    const lead = renderJsDocBody({...config.jsDoc, description: prose}, context).replaceAll(
      BLANK_LINES_REGEX,
      '\n\n',
    );

    const factsList: Fact[] = [
      {
        label: 'Enabled by default',
        value: `${renderEnabledMarker(enabledState)} ${renderEnabledByDefault(config.enabledBy, context)}`,
      },
      ...(plugin ? [{label: 'Plugin', value: renderPlugin(plugin)}] : []),
      ...(['files', 'ignores'] as const).flatMap((kind) => {
        const lines = facts.get(kind);
        return lines ? [parseFact(lines, context, where)] : [];
      }),
      ...(subConfigPaths.length > 0
        ? [
            {
              label: 'Sub-configs',
              value: subConfigPaths
                .map(
                  (path) =>
                    `[${codeSpan(path.slice(configKey.length + 1))}](${anchorLink(subConfigLinkKey(path))})`,
                )
                .join(', '),
            },
          ]
        : []),
      ...(config.supportsMultipleConfigs
        ? [
            {
              label: 'Array notation',
              value:
                'Supported, the Config can be configured several times, see [Configs that accept an array](/concepts/configs#configs-that-accept-an-array)',
            },
          ]
        : []),
    ];

    const renderedOptions = config.options.options.map((option) =>
      renderOption(option, {level: 3, resolveLink, linkCodeSpan, where}),
    );
    const subConfigs = config.options.subConfigs.map((subConfig) =>
      renderSubConfig(subConfig, {configKey, parentPath: configKey, level: 3}),
    );

    const body = [
      lead,
      renderFacts(factsList, `The ${configKey} Config`),
      renderUsage(configKey, config.enabledBy),
      config.notes != null && `## Good to know\n\n${config.notes.trim()}`,
      [
        '## Options',
        ...(renderedOptions.length > 0 ? renderedOptions : ['This Config has no custom options.']),
        COMMON_OPTIONS_TEXT,
      ].join('\n\n'),
      subConfigs.length > 0 && ['## Sub-configs', ...subConfigs].join('\n\n'),
    ]
      .filter((part) => typeof part === 'string' && part.length > 0)
      .join('\n\n');

    const summary = getFirstSentence(lead);
    const {markdown, anchors} = resolveAnchors(body);
    const iconUrl = getIconUrl(configKey);
    const name = CONFIG_NAMES[configKey] || configKey;

    return {
      key: configKey,
      slug: configKeyToSlug(configKey),
      markdown: `${frontmatter({
        // Says what the name stands for where it is read on its own, like in a browser tab
        title: `${name} Config`,
        heading: name,
        configKey,
        description: markdownToPlainText(summary),
        ...(iconUrl && {titleIcon: iconUrl}),
        editUrl: false,
      })}\n\n${markdown}\n`,
      summary,
      enabledShort: renderEnabledShort(config.enabledBy),
      enabledState,
      plugin,
      subConfigs: subConfigPaths.map((path) => ({
        path: path.slice(configKey.length + 1),
        anchor: anchors.get(subConfigLinkKey(path)) || '',
      })),
    };
  };
};
