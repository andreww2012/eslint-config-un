// cspell:ignore describedby popovertarget
import {
  type DiscoveredPlugin,
  collectRuleReplacements,
  getPluginDocs,
  isRuleUndocumented,
} from '../../../scripts/shared/plugin-metadata';
import {
  type RuleFirstVersions,
  readRulesFirstVersions,
} from '../../../scripts/shared/rule-first-versions';
import {collectTraitTables} from '../../../scripts/src/generation/plugins';
import {prefixRuleName} from '../../../src/eslint/eslint-utils';
import {RULES_META_PER_PLUGIN} from '../../../src/eslint-rules-meta.gen';
import type {PluginPrefix} from '../../../src/loaders';
import type {RuleDeprecation, RuleMeta, RuleTrait} from '../../../src/plugins/shared';
import {
  arrayPartition,
  arrayWithoutFalsy,
  objectEntriesUnsafe,
  objectKeysUnsafe,
  pluralize,
} from '../../../src/utils';
import {type CatalogCategory, TOPIC_CATEGORIES} from '../../src/data/catalog';
import {CONFIG_NAMES} from '../../src/data/config-names';
import {
  PLUGIN_FEATURE_ICON_LABELS,
  PLUGIN_FEATURE_LABELS,
  PLUGIN_FEATURE_PARAMETERS,
  type PluginFeature,
  type PluginFeatureIcon,
  type RuleFeature,
  getFeatureIcons,
} from '../../src/data/plugin-features';
import {RULES_SORT_LABELS} from '../../src/data/rules-sorts';
import {configKeyToSlug, pluginPrefixToSlug} from '../../src/data/slug';
import {PLUGIN_FAMILIES} from '../data/plugin-families';
import {FEATURE_ICON_DESCRIPTIONS, RULE_TRAIT_DESCRIPTIONS} from '../data/rule-traits';
import {type LinkTargets, createCodeSpanLinker} from './code-span-links';
import {type Fact, renderFacts} from './facts';
import {getIconUrl, renderIcon} from './icons';
import {type MarkdownContext, jsDocMarkdown, parseDefaultTags, renderDefaultValue} from './jsdoc';
import {
  capitalize,
  codeBlock,
  codeSpan,
  escapeHtml,
  escapeHtmlTags,
  escapeMdx,
  escapeTableCell,
  frontmatter,
  renderCountedHeading,
  renderTable,
  toSearchText,
} from './markdown';
import type {OptionDoc, PluginSettingsDoc} from './options';
import {npmxCodeUrl} from './packages';
import {
  ALL_RULE_NAMES,
  BUILT_IN_PLUGINS,
  DISCOVERED_PLUGINS,
  RULE_DOCS_URLS,
  getPluginDocsUrl,
  getPluginPackage,
  getRuleCodeUrl,
  getRulesVersions,
  renderBadge,
  renderPackageLink,
  renderPluginStatusBadge,
} from './plugins';
import {assertKnownTags, renderJsDocBody, renderOption} from './render-options';

const collator = new Intl.Collator('en');

const IDENTIFIER_REGEX = /^[$a-z_][\w$]*$/i;
const listFormat = new Intl.ListFormat('en-GB');
const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeZone: 'UTC'});

/**
 * ESLint's own rules serve no Config of their own in the metadata
 */
const getConfigKeys = ({prefix, metadata}: DiscoveredPlugin): readonly string[] =>
  prefix === '' ? ['js'] : metadata.configs || [];

const getMainConfigKey = (plugin: DiscoveredPlugin) => {
  const configKey = getConfigKeys(plugin)[0];
  if (configKey == null) {
    throw new Error(`The \`${plugin.prefix}\` plugin serves no Config`);
  }

  return configKey;
};

/**
 * A plugin of a Config of several plugins, like `nuxt`, may have the icon of the Sub-config of the
 * same name
 */
const getIconKey = (plugin: DiscoveredPlugin) => {
  const configKey = getMainConfigKey(plugin);
  const subConfigPath = `${configKey}/${plugin.prefix}`;
  return getIconUrl(subConfigPath) ? subConfigPath : configKey;
};

const ESLINT_TITLE = "ESLint's own rules";

export const getPluginName = (prefix: PluginPrefix) =>
  prefix === ''
    ? ESLINT_TITLE
    : getPluginPackage(prefix)?.packageName ||
      BUILT_IN_PLUGINS.find((plugin) => plugin.prefix === prefix)?.name ||
      prefix;

const renderConfigLinks = (plugin: DiscoveredPlugin) =>
  getConfigKeys(plugin)
    .map((key) => `[${codeSpan(key)}](/configs/${configKeyToSlug(key)})`)
    .join(', ');

const collectFamily = (isMember: (plugin: DiscoveredPlugin) => boolean) =>
  DISCOVERED_PLUGINS.filter(({prefix}) => prefix !== '').filter(isMember);

const getSimilarPlugins = (plugin: DiscoveredPlugin): readonly DiscoveredPlugin[] => {
  if (plugin.prefix === '') {
    return [];
  }

  const families = [
    ...getConfigKeys(plugin).map((key) =>
      collectFamily((candidate) => getConfigKeys(candidate).includes(key)),
    ),
    ...PLUGIN_FAMILIES.map(({configs = [], plugins = []}) =>
      collectFamily(
        (candidate) =>
          plugins.includes(candidate.prefix) ||
          configs.some((key) => getConfigKeys(candidate).includes(key)),
      ),
    ).filter((family) => family.includes(plugin)),
  ];
  return [...new Set(families.flat())]
    .filter((candidate) => candidate !== plugin)
    .sort((a, b) => collator.compare(a.prefix, b.prefix));
};

const TRIMMED_LIST_LENGTH = 3;

/**
 * A button that shows a single item would take as much space as the item
 */
const MIN_TRIMMED_ITEMS = 2;

/**
 * It is HTML, since a Markdown list can't have hidden items
 */
const renderSimilarPlugins = (plugins: readonly DiscoveredPlugin[]) => {
  const trimmedCount = plugins.length - TRIMMED_LIST_LENGTH;
  const isTrimmed = trimmedCount >= MIN_TRIMMED_ITEMS;
  const items = plugins.map(
    ({prefix}, index) =>
      `<li${isTrimmed && index >= TRIMMED_LIST_LENGTH ? ' hidden' : ''}><a href="/plugins/${pluginPrefixToSlug(prefix)}"><code>${escapeHtml(getPluginName(prefix))}</code></a></li>`,
  );
  return [
    '<ul>',
    ...items,
    '</ul>',
    ...(isTrimmed
      ? [
          `<button type="button" class="text-button" data-show-more>Show ${trimmedCount} more</button>`,
        ]
      : []),
  ].join('\n');
};

const PLUGIN_FEATURES_ORDER = Object.keys(PLUGIN_FEATURE_LABELS);

const {tables: TRAIT_TABLES} = collectTraitTables(DISCOVERED_PLUGINS);
const REPLACEMENTS = collectRuleReplacements(DISCOVERED_PLUGINS);
const RULES_FIRST_VERSIONS = await readRulesFirstVersions();

interface FilterButton {
  label: string;
  parameter: string;
}

interface RuleTreatment {
  prefix: string;
  fullRuleName: string;

  /**
   * `null` for the replaced implementation, which is not a trait
   */
  trait: RuleTrait | null;
  feature: RuleFeature;
  icon: PluginFeatureIcon;
  label: string;

  place: string;

  reason: string | null;
}

const RULE_TREATMENTS: readonly RuleTreatment[] = [
  ...REPLACEMENTS.filter(({isOnByDefault}) => isOnByDefault).map(
    ({targetPrefix, target, source}): RuleTreatment => ({
      prefix: targetPrefix,
      fullRuleName: target,
      trait: null,
      feature: 'rulesReplaced',
      icon: 'rulesReplaced',
      label: 'Replaced',
      place: '',
      reason: `runs the implementation of ${codeSpan(source)}`,
    }),
  ),
  ...objectEntriesUnsafe(RULE_TRAIT_DESCRIPTIONS).flatMap(
    ([trait, {title, feature, areReasonsShown, valueLabels, valuePlaces, valueReasons}]) => {
      const labels: Readonly<Partial<Record<string, string>>> = valueLabels || {};
      const places: Readonly<Partial<Record<string, string>>> = valuePlaces || {};
      const reasons: Readonly<Partial<Record<string, string>>> = valueReasons || {};
      return TRAIT_TABLES[trait].map(({prefix, fullRuleName, value, reason}): RuleTreatment => ({
        prefix,
        fullRuleName,
        trait,
        feature,
        icon: trait === 'requiresTypeInfo' && value === 'optional' ? 'typeInfoOptional' : feature,
        label: labels[String(value)] || title,
        place: places[String(value)] || '',
        reason: reasons[String(value)] || (areReasonsShown && reason) || null,
      }));
    },
  ),
].sort(
  (a, b) => PLUGIN_FEATURES_ORDER.indexOf(a.feature) - PLUGIN_FEATURES_ORDER.indexOf(b.feature),
);

const REPLACEMENTS_GUIDE_LINK =
  '[Built-in replacements](/guides/replacing-rules#built-in-replacements)';

const REPLACED_RULES_DESCRIPTION = `These rules run the implementation of another rule under their own name, see ${REPLACEMENTS_GUIDE_LINK}.\nThe other icons of such a rule describe it with the replacement.`;

const getReplacementNotes = (fullRuleName: string) =>
  REPLACEMENTS.flatMap(({source, target, isOnByDefault}) => {
    if (target === fullRuleName && !isOnByDefault) {
      return `Can run the implementation of ${codeSpan(source)}, see ${REPLACEMENTS_GUIDE_LINK}`;
    }

    return source === fullRuleName
      ? `${isOnByDefault ? 'Replaces' : 'Can replace'} the implementation of ${codeSpan(target)}, see ${REPLACEMENTS_GUIDE_LINK}`
      : [];
  });

const FEATURE_FILTER_LABELS: Readonly<Record<PluginFeature, string>> = {
  included: 'No install needed',
  autofixDisabled: 'Autofix disabled',
  rulesReplaced: 'Replaced',
  typeInfo: 'Type information',
  networkRequests: 'Network requests',
  sharedSettings: 'Shared settings',
  stylistic: 'Stylistic',
  codeBlocks: 'Disabled in code blocks',
  other: 'Other special rules',
};

// #region Deprecated rules

const PREFIXES_BY_PLUGIN_NAME: ReadonlyMap<string, string> = new Map(
  DISCOVERED_PLUGINS.flatMap(({prefix, metadata}) =>
    [getPluginPackage(prefix)?.packageName, metadata.suggestedPrefix?.[0], prefix].flatMap((name) =>
      name ? [[name, prefix] as const] : [],
    ),
  ),
);

type RuleToUseInstead = NonNullable<RuleDeprecation['replacedBy']>[number];

/**
 * The plugin may use the prefix it suggests, give the name of its package apart, or do neither
 */
const resolveUpstreamRuleName = (
  {ruleName, pluginName = ''}: RuleToUseInstead,
  deprecatedRule: {prefix: string; fullRuleName: string},
) => {
  const slashIndex = ruleName.lastIndexOf('/');
  const ownPrefix = PREFIXES_BY_PLUGIN_NAME.get(ruleName.slice(0, Math.max(0, slashIndex)));
  const bareName = ownPrefix == null ? ruleName : ruleName.slice(slashIndex + 1);

  return (
    [PREFIXES_BY_PLUGIN_NAME.get(pluginName), ownPrefix, deprecatedRule.prefix, '']
      .flatMap((prefix) => (prefix == null ? [] : prefixRuleName(prefix, bareName)))
      // Rules moved to another plugin or out of one often keep their names
      .find((name) => name !== deprecatedRule.fullRuleName && ALL_RULE_NAMES.has(name)) || null
  );
};

// #endregion

type SettingsPerPlugin = ReadonlyMap<string, PluginSettingsDoc>;

export const getPluginFeatureIcons = (
  prefix: PluginPrefix,
  settingsPerPlugin: SettingsPerPlugin,
): readonly PluginFeatureIcon[] => {
  const status = getPluginPackage(prefix)?.status;
  const ruleIcons = new Set(
    RULE_TREATMENTS.filter((treatment) => treatment.prefix === prefix).map(({icon}) => icon),
  );
  return arrayWithoutFalsy([
    status !== 'peer' && 'included',
    ruleIcons.has('autofixDisabled') && 'autofixDisabled',
    ruleIcons.has('rulesReplaced') && 'rulesReplaced',
    ruleIcons.has('typeInfo') && 'typeInfo',
    ruleIcons.has('typeInfoOptional') && 'typeInfoOptional',
    ruleIcons.has('networkRequests') && 'networkRequests',
    settingsPerPlugin.has(prefix) && 'sharedSettings',
    ruleIcons.has('stylistic') && 'stylistic',
    ruleIcons.has('codeBlocks') && 'codeBlocks',
    ruleIcons.has('other') && 'other',
  ]);
};

const getRulesMeta = (prefix: string) =>
  Object.entries(RULES_META_PER_PLUGIN[prefix] || {})
    .map(([ruleName, meta = {}]) => ({ruleName, meta}))
    .sort((a, b) => collator.compare(a.ruleName, b.ruleName));

const renderVersions = (prefix: PluginPrefix, packageName: string, supported: string) => {
  const renderVersion = (version: string) =>
    `[${codeSpan(version)}](${npmxCodeUrl(packageName, version)})`;
  const {current, older} = getRulesVersions(prefix, packageName);
  if (supported === current) {
    return renderVersion(current);
  }

  const removedRules = older == null ? '' : `, and the removed ones from ${renderVersion(older)}`;
  return `${codeSpan(supported)} (the rules below are from ${renderVersion(current)}${removedRules})`;
};

const renderPackageFacts = (
  {prefix, metadata: {predecessorPackage}}: DiscoveredPlugin,
  docs: {label: string; url: string} | undefined,
): Fact[] => {
  const pluginPackage = getPluginPackage(prefix);
  if (!pluginPackage) {
    return [
      {
        label: 'npm package',
        value: `${codeSpan('eslint-config-un')} itself ${renderPluginStatusBadge('built-in')}`,
      },
    ];
  }

  const {packageName, status, versions} = pluginPackage;
  const versionNote = {
    dependency:
      ', the exact version installed with `eslint-config-un`. [How to use another one](/concepts/plugins#replacing-a-plugin)',
    inlined:
      ', whose code is [a part of `eslint-config-un`](/help/troubleshooting#some-dependencies-are-inlined-into-the-package-code). [How to use another one](/concepts/plugins#replacing-a-plugin)',
    peer: '',
    'built-in': '',
  }[status];
  return [
    {
      label: 'npm package',
      value: [
        renderPackageLink(packageName),
        docs && ` ([${docs.label}](${docs.url}))`,
        // ESLint is the only peer dependency that is not optional
        prefix !== '' && ` ${renderPluginStatusBadge(status)}`,
      ]
        .filter(Boolean)
        .join(''),
    },
    {
      label: status === 'peer' ? 'Supported versions' : 'Supported version',
      value: `${renderVersions(prefix, packageName, versions)}${versionNote}`,
    },
    ...(predecessorPackage
      ? [
          {
            label: 'Predecessor',
            value: `${renderPackageLink(predecessorPackage)}, forked or renamed into this plugin`,
          },
        ]
      : []),
  ];
};

interface RuleMark {
  emoji: string;
  label: string;

  pluginLabel: string;

  filter: FilterButton;
  isShown: (meta: RuleMeta) => boolean | undefined;
}

const RULE_MARKS: readonly RuleMark[] = [
  {
    emoji: '🔧',
    label: 'Has an autofix',
    pluginLabel: 'Has rules with an autofix',
    filter: {label: 'Autofix', parameter: 'fix'},
    isShown: ({isFixable}) => isFixable,
  },
  {
    emoji: '💡',
    label: 'Has suggestions',
    pluginLabel: 'Has rules with suggestions',
    filter: {label: 'Suggestions', parameter: 'suggestions'},
    isShown: ({hasSuggestions}) => hasSuggestions,
  },
  {
    emoji: '⚙️',
    label: 'Configurable',
    pluginLabel: 'Has configurable rules',
    filter: {label: 'Configurable', parameter: 'configurable'},
    isShown: ({hasOptions}) => hasOptions,
  },
];

const renderRuleMark = ({emoji}: RuleMark, label: string) =>
  `<span role="img" aria-label="${label}" title="${label}">${emoji}</span>`;

const DEPRECATED_PARAMETER = 'deprecated';

const renderFilterButton = (
  {label, parameter}: FilterButton,
  {icon, attribute}: {icon: string; attribute: string},
) =>
  `<button type="button" ${attribute} data-parameter="${parameter}" data-state="">${icon} <span data-label>${label}</span><span class="sr-only" data-description></span></button>`;

const renderPopup = (id: string, paragraphs: readonly string[]) =>
  [
    `<div class="help-popup" data-pagefind-ignore id="${id}" popover="auto">`,
    ...paragraphs,
    '</div>',
  ].join('\n\n');

const getPopupId = (feature: PluginFeature) => `about-${PLUGIN_FEATURE_PARAMETERS[feature]}`;

const renderFeatureIcon = (icon: PluginFeatureIcon, label?: string) => {
  const meaning =
    label == null ? 'aria-hidden="true"' : `role="img" aria-label="${label}" title="${label}"`;
  return `<span class="plugin-feature" data-plugin-feature="${icon}" ${meaning}></span>`;
};

const getUsedIcons = (feature: RuleFeature, treatments: readonly RuleTreatment[]) =>
  getFeatureIcons(feature).filter((icon) =>
    treatments.some((treatment) => treatment.icon === icon),
  );

const renderFeatureFilter = (feature: PluginFeature, icons: readonly PluginFeatureIcon[]) => {
  const label = FEATURE_FILTER_LABELS[feature];
  return [
    '<span class="split-button">',
    renderFilterButton(
      {label, parameter: PLUGIN_FEATURE_PARAMETERS[feature]},
      {
        icon: icons.map((icon) => renderFeatureIcon(icon)).join(' '),
        attribute: `data-feature="${feature}"`,
      },
    ),
    `<button type="button" aria-label="What it means: ${label}" popovertarget="${getPopupId(feature)}" title="What it means">?</button>`,
    '</span>',
  ].join('');
};

const renderFeaturePopup = (feature: RuleFeature, treatments: readonly RuleTreatment[]) => {
  const traits = [
    ...new Set(
      treatments.filter((treatment) => treatment.feature === feature).map(({trait}) => trait),
    ),
  ];
  return renderPopup(getPopupId(feature), [
    ...traits.map((trait) => {
      if (trait == null) {
        return REPLACED_RULES_DESCRIPTION;
      }

      const {title, description} = RULE_TRAIT_DESCRIPTIONS[trait];
      return feature === 'other' ? `**${title}**<br />${description}` : description;
    }),
    ...getUsedIcons(feature, treatments).flatMap((icon) => {
      const description = FEATURE_ICON_DESCRIPTIONS[icon];
      return description ? `${renderFeatureIcon(icon)} ${description}` : [];
    }),
  ]);
};

const renderMarkFilters = (
  label: string,
  {marks, hasDeprecatedRules}: {marks: readonly RuleMark[]; hasDeprecatedRules: boolean},
) =>
  [
    `<div aria-label="${label}" class="mark-filters" role="group">`,
    ...marks.map(({emoji, filter}, index) =>
      renderFilterButton(filter, {
        icon: `<span aria-hidden="true">${emoji}</span>`,
        attribute: `data-column="${index + 1}"`,
      }),
    ),
    hasDeprecatedRules &&
      renderFilterButton(
        {label: 'Deprecated', parameter: DEPRECATED_PARAMETER},
        {icon: '<span aria-hidden="true">❌</span>', attribute: 'data-deprecated'},
      ),
    '</div>',
  ]
    .filter(Boolean)
    .join('');

/**
 * The input is the same as in the filter of the catalogs, which is a component and so can't be used
 * in Markdown
 */
const renderRulesFilter = ({
  marks,
  hasDeprecatedRules,
  features,
  treatments,
}: {
  marks: readonly RuleMark[];
  hasDeprecatedRules: boolean;
  features: readonly RuleFeature[];
  treatments: readonly RuleTreatment[];
}) =>
  [
    '<div class="filter-box not-content" data-pagefind-ignore>',
    '<label for="rules-filter-input">Filter the rules</label>',
    '<div class="filter-input">',
    '<input aria-describedby="rules-filter-status" autocomplete="off" data-noun="rules" id="rules-filter-input" placeholder="Name or description" spellcheck="false" type="search" />',
    '<button type="button" aria-label="Clear the text" title="Clear the text"></button>',
    '</div>',
    ...(hasDeprecatedRules || marks.length > 0
      ? [renderMarkFilters('What the plugin says about the rules', {marks, hasDeprecatedRules})]
      : []),
    ...(features.length > 0
      ? [
          '<div aria-label="How the rules are treated by default" class="feature-filters mark-filters" role="group">',
          ...features.map((feature) =>
            renderFeatureFilter(feature, getUsedIcons(feature, treatments)),
          ),
          '</div>',
        ]
      : []),
    '<div class="filter-summary">',
    '<p aria-live="polite" class="filter-status" id="rules-filter-status" role="status"></p>',
    `<div class="rules-sort"><span id="rules-sort-label">Sort by</span> <select aria-labelledby="rules-sort-label" autocomplete="off">${objectEntriesUnsafe(
      RULES_SORT_LABELS,
    )
      .map(([sort, label]) => `<option value="${sort}">${label}</option>`)
      .join('')}</select> <button type="button" data-direction="asc"></button></div>`,
    '</div>',
    '</div>',
  ].join('\n');

const TRAILING_DOT_REGEX = /(?<!\.)\.$/;

const DEPRECATED_LABEL_REGEX = /^deprecated: /i;

const collectOptionNames = (options: readonly OptionDoc[]): string[] =>
  options.flatMap(({name, members}) => [name, ...collectOptionNames(members)]);

const renderTreatments = (
  treatments: readonly RuleTreatment[],
  renderReason: (reason: string) => string,
) => {
  const render = ({icon, label, place, reason}: RuleTreatment) =>
    `<span class="rule-treatment">${renderFeatureIcon(icon)} <strong>${label}</strong>${place && ` ${place}`}${reason ? `: ${renderReason(reason)}` : ''}</span>`;
  const [withReason, withoutReason] = arrayPartition(treatments, ({reason}) => reason != null);
  return [
    withoutReason.length > 0 &&
      `<span class="rule-treatments">${withoutReason.map(render).join(' ')}</span>`,
    ...withReason.map(render),
  ];
};

// A real one would end the row of the Markdown table
const HTML_NEWLINE = '&NewLine;';

const formatDate = (date: string) => dateFormat.format(new Date(date));

const renderEarlierVersions = ({first, stable, origin}: RuleFirstVersions) => {
  const originRelease = origin?.first || origin?.stable;
  return arrayWithoutFalsy([
    first &&
      stable &&
      `${origin ? 'Appeared' : 'First appeared'} in the prerelease ${codeSpan(`v${first.version}`)} (${formatDate(first.date)})`,
    origin &&
      originRelease &&
      [
        'Originally',
        origin.rule && ` named ${codeSpan(origin.rule)}`,
        origin.package && ` in ${codeSpan(origin.package)}`,
        `, since ${codeSpan(`v${originRelease.version}`)} (${formatDate(originRelease.date)})`,
      ]
        .filter(Boolean)
        .join(''),
  ]).join(HTML_NEWLINE);
};

const renderFirstVersion = (prefix: string, ruleName: string) => {
  const versions = RULES_FIRST_VERSIONS[prefix]?.rules[ruleName];
  const release = versions?.stable || versions?.first;
  // A rule of our own is only recorded after it is released
  if (!versions || !release) {
    return null;
  }

  const version = `v${release.version}`;
  const earlierVersions = renderEarlierVersions(versions);
  const versionWithTooltip = earlierVersions
    ? `<button type="button" class="has-tooltip" title="${earlierVersions}">${version}</button>`
    : version;
  return `<span class="rule-version">since ${versionWithTooltip} (<time datetime="${release.date}">${formatDate(release.date)}</time>)</span>`;
};

const PREFIX_POPUP_ID = 'about-prefix';

const renderDocsWarning = (plugin: DiscoveredPlugin, ruleNames: readonly string[]) => {
  const {prefix, metadata} = plugin;
  // The rules built into the package have their docs on this site
  const isBuiltIn = getPluginPackage(prefix) == null;
  if (
    isBuiltIn ||
    ruleNames.some((ruleName) => RULE_DOCS_URLS.has(prefixRuleName(prefix, ruleName)))
  ) {
    return null;
  }

  if (ruleNames.every((ruleName) => isRuleUndocumented(metadata, ruleName))) {
    return `:::danger[No docs]\nThe plugin has no documentation for its ${ruleNames.length === 1 ? 'only rule' : 'rules'}.\n:::`;
  }

  const docsUrl = getPluginDocsUrl(plugin);
  return `:::caution\nThe rules have no docs pages of their own, the plugin describes them on ${docsUrl ? `[a shared page](${docsUrl})` : 'a shared page'}.\n:::`;
};

export const createPluginPageRenderer = (
  linkTargets: LinkTargets,
  settingsPerPlugin: SettingsPerPlugin,
) => {
  const linkCodeSpan = createCodeSpanLinker(linkTargets);
  const context: MarkdownContext = {headingLevel: 2, resolveLink: () => null, linkCodeSpan};

  const renderRule = (fullRuleName: string, hiddenPrefix = '') => {
    // The word after the name tells the linker that a name like `curly` is a rule
    const link = linkCodeSpan(fullRuleName, ' rule');
    const name = codeSpan(
      hiddenPrefix && fullRuleName.startsWith(`${hiddenPrefix}/`)
        ? fullRuleName.slice(hiddenPrefix.length + 1)
        : fullRuleName,
    );
    return link ? `[${name}](${link})` : name;
  };

  const renderInline = (text: string) => jsDocMarkdown([escapeHtmlTags(text)], context).trim();

  const renderNote = (text: string) => capitalize(renderInline(text));

  const renderDeprecation = (
    {message, replacedBy = []}: RuleDeprecation,
    {
      prefix,
      fullRuleName,
      description = '',
    }: {prefix: string; fullRuleName: string; description?: string},
  ) => {
    if (replacedBy.length === 0) {
      const note = message ? renderNote(message.replace(TRAILING_DOT_REGEX, '')) : null;
      return note === description ? null : note;
    }

    const replacements = replacedBy.map((replacement) => {
      const knownName = resolveUpstreamRuleName(replacement, {prefix, fullRuleName});
      if (knownName) {
        // Without a prefix, it would look like a rule of the plugin itself
        const isEslintRule = prefix.length > 0 && RULES_META_PER_PLUGIN['']?.[knownName] != null;
        return {link: renderRule(knownName), suffix: isEslintRule ? ' of ESLint itself' : ''};
      }

      const name = codeSpan(replacement.ruleName);
      return {link: replacement.url ? `[${name}](${replacement.url})` : name, suffix: ''};
    });
    return replacements.every(({link}) => description.includes(link))
      ? null
      : `use ${listFormat.format(replacements.map(({link, suffix}) => `${link}${suffix}`))}`;
  };

  const renderAllRules = (plugin: DiscoveredPlugin) => {
    const {prefix, metadata} = plugin;
    const rules = getRulesMeta(prefix);
    if (rules.length === 0) {
      return ['This plugin has no rules.'];
    }

    const ruleNames = rules.map(({ruleName}) => ruleName);
    // Without any docs, the banner replaces the labels of the rules
    const hasRuleDocs = ruleNames.some((ruleName) => !isRuleUndocumented(metadata, ruleName));
    const docsWarning = renderDocsWarning(plugin, ruleNames);
    const treatments = RULE_TREATMENTS.filter((treatment) => treatment.prefix === prefix);
    const treatmentsPerRule = Map.groupBy(treatments, ({fullRuleName}) => fullRuleName);
    const features = [...new Set(treatments.map(({feature}) => feature))];
    const marks = RULE_MARKS.filter(({isShown}) => rules.some(({meta}) => isShown(meta)));
    const rows = rules.map(({ruleName, meta}) => {
      // The other lines are notes and links to the docs
      const summary = meta.description?.split('\n', 1)[0]?.trim().replace(TRAILING_DOT_REGEX, '');
      const summaryText = summary && renderNote(summary);
      // Only tells why the rule is deprecated, which has a place of its own
      const isDeprecationReason =
        meta.deprecation != null && summaryText != null && DEPRECATED_LABEL_REGEX.test(summaryText);
      const description = isDeprecationReason ? undefined : summaryText;
      const fullRuleName = prefixRuleName(prefix, ruleName);
      const deprecationReason = isDeprecationReason
        ? summaryText.replace(DEPRECATED_LABEL_REGEX, '')
        : meta.deprecation &&
          renderDeprecation(meta.deprecation, {prefix, fullRuleName, description});
      const heading = arrayWithoutFalsy([
        renderRule(fullRuleName, prefix),
        hasRuleDocs &&
          isRuleUndocumented(metadata, ruleName) &&
          renderBadge('No docs', 'no-docs', 'The plugin has no documentation for this rule'),
        meta.type && `<span class="rule-type">${meta.type}</span>`,
      ]).join(' ');
      const notes = arrayWithoutFalsy([
        meta.deprecation &&
          `<span><strong class="rule-deprecated">Deprecated</strong>${deprecationReason ? `: ${deprecationReason}` : ''}</span>`,
        ...renderTreatments(treatmentsPerRule.get(fullRuleName) || [], renderInline),
        ...getReplacementNotes(fullRuleName).map((note) => `<span>${renderInline(note)}</span>`),
      ]);
      const facts = arrayWithoutFalsy([
        renderFirstVersion(prefix, ruleName),
        `<span class="rule-source">[source](${getRuleCodeUrl(plugin, ruleName)})</span>`,
      ]);
      return [
        escapeTableCell(
          arrayWithoutFalsy([
            `<span class="rule-heading">${heading}</span>`,
            description && `<span class="rule-description">${description}</span>`,
            notes.length > 0 && `<span class="rule-notes">${notes.join('')}</span>`,
            `<span class="rule-facts">${facts.join(' ')}</span>`,
          ]).join(''),
        ),
        ...marks.map((mark) => (mark.isShown(meta) ? renderRuleMark(mark, mark.label) : '')),
      ];
    });
    const fromPlugin = arrayWithoutFalsy([
      rules.some(({meta}) => meta.type) && 'the rule type in gray',
      rules.some(({meta}) => meta.description) && 'the description',
      marks.length > 0 && 'the marks on the right',
    ]);
    return [
      renderCountedHeading('All rules', rules.length),
      arrayWithoutFalsy([
        fromPlugin.length > 0 &&
          `${capitalize(listFormat.format(fromPlugin))} ${fromPlugin.length > 1 ? 'come' : 'comes'} from the [metadata](https://eslint.org/docs/latest/extend/custom-rules#rule-structure) that ${prefix.length === 0 ? 'ESLint' : 'the plugin'} gives its rules.`,
        treatments.length > 0 &&
          'The icons show how `eslint-config-un` treats the rules by default.',
        marks.some(({label}) => label === 'Has suggestions') &&
          'Unlike an autofix, a suggestion is only applied when you choose it in your editor.',
      ]).join('\n'),
      ...(docsWarning ? [docsWarning] : []),
      '<div class="all-rules">',
      ...(rules.length > 1
        ? [
            renderRulesFilter({
              marks,
              hasDeprecatedRules: rules.some(({meta}) => meta.deprecation),
              features,
              treatments,
            }),
            ...features.map((feature) => renderFeaturePopup(feature, treatments)),
          ]
        : []),
      renderTable(['Rule', ...marks.map((mark) => renderRuleMark(mark, mark.label))], rows),
      '</div>',
    ];
  };

  const renderSettings = (prefix: string) => {
    const docs = settingsPerPlugin.get(prefix);
    if (!docs) {
      return [];
    }

    const {jsDoc, type, settings} = docs;
    const where = `Shared settings of the \`${prefix}\` plugin`;
    assertKnownTags(jsDoc, where);
    // A setting may be named like a package
    const linkSettingCodeSpan = createCodeSpanLinker({
      ...linkTargets,
      ambiguousNames: new Set([...linkTargets.ambiguousNames, ...collectOptionNames(settings)]),
    });
    const defaultValue = renderDefaultValue(
      parseDefaultTags(
        jsDoc.tags.filter(({name}) => name === 'default').map(({text}) => text),
        context,
        where,
      ),
    );
    return [
      '## <span class="heading-icon plugin-feature" data-plugin-feature="sharedSettings" aria-hidden="true"></span>Shared settings {#shared-settings}',
      `Set them in \`plugins${IDENTIFIER_REGEX.test(prefix) ? `.${prefix}` : `['${prefix}']`}.settings\`, see [Plugin settings](/concepts/plugins#plugin-settings).`,
      renderJsDocBody(jsDoc, context),
      ...(type ? [`**Type:**\n\n${codeBlock(type)}`] : []),
      ...(defaultValue ? [`**Default:** ${defaultValue}`] : []),
      ...settings.map((setting) =>
        renderOption(setting, {
          level: 3,
          resolveLink: () => null,
          linkCodeSpan: linkSettingCodeSpan,
          where,
        }),
      ),
    ].filter((part) => part.length > 0);
  };

  const renderPrefix = ({prefix, metadata}: DiscoveredPlugin) => {
    if (prefix === '') {
      return 'None';
    }

    const ours = codeSpan(prefix);
    if (!metadata.suggestedPrefix) {
      const isBuiltIn = getPluginPackage(prefix) == null;
      return isBuiltIn ? ours : `${ours} (the plugin suggests the same one)`;
    }

    const [suggestedPrefix, reason] = metadata.suggestedPrefix;
    const suggested = codeSpan(suggestedPrefix);
    const label = 'Why we use this prefix';
    return [
      `${ours} <button type="button" class="help-button" aria-label="${label}" popovertarget="${PREFIX_POPUP_ID}" title="${label}">?</button> (the plugin suggests ${suggested})`,
      renderPopup(PREFIX_POPUP_ID, [
        `**Why we use ${ours} instead of ${suggested}**<br>${renderNote(reason)}`,
      ]),
    ].join('\n\n');
  };

  return (plugin: DiscoveredPlugin) => {
    const {prefix, metadata} = plugin;
    const title = getPluginName(prefix);
    const pluginDocs = getPluginDocs(metadata);
    const docs = typeof pluginDocs === 'string' ? {label: 'docs', url: pluginDocs} : pluginDocs;
    const titleIcon = getIconUrl(getIconKey(plugin));
    const similarPlugins = getSimilarPlugins(plugin);

    return [
      frontmatter({
        ...(prefix === ''
          ? {title}
          : {title: `${title} ESLint plugin`, heading: title, pluginPrefix: prefix}),
        description:
          prefix === ''
            ? "What eslint-config-un knows about ESLint's own rules: the stylistic, type-aware and deprecated ones, the ones turned off in some files and more."
            : `The ${title} ESLint plugin in eslint-config-un: supported versions, rule prefix, and its stylistic, type-aware, deprecated and other special rules.`,
        ...(titleIcon && {titleIcon}),
        editUrl: false,
      }),
      renderFacts(
        [
          ...renderPackageFacts(plugin, docs),
          {label: 'Default prefix', value: renderPrefix(plugin)},
          {
            label: getConfigKeys(plugin).length > 1 ? 'Configs' : 'Config',
            value: renderConfigLinks(plugin),
          },
          ...(similarPlugins.length > 0
            ? [
                {
                  label: 'Similar plugins',
                  value: renderSimilarPlugins(similarPlugins),
                },
              ]
            : []),
        ],
        title,
      ),
      ...renderAllRules(plugin),
      ...renderSettings(prefix),
    ].join('\n\n');
  };
};

// #region List of all plugins

export const PLUGIN_CATEGORIES: readonly {
  category: CatalogCategory;
  plugins: readonly DiscoveredPlugin[];
}[] = TOPIC_CATEGORIES.map((category) => ({
  category,
  plugins: DISCOVERED_PLUGINS.filter((plugin) =>
    category.configs.includes(getMainConfigKey(plugin)),
  ).sort((a, b) => collator.compare(pluginPrefixToSlug(a.prefix), pluginPrefixToSlug(b.prefix))),
})).filter(({plugins}) => plugins.length > 0);

const getRulesListUrl = (prefix: PluginPrefix, parameter?: string) => {
  // A single rule has no filters
  const hasFilters = getRulesMeta(prefix).length > 1;
  const query = parameter && hasFilters ? `?${parameter}=true` : '';
  return `/plugins/${pluginPrefixToSlug(prefix)}${query}#all-rules`;
};

const renderRuleCounts = (prefix: PluginPrefix, icons: readonly PluginFeatureIcon[]) => {
  const rules = getRulesMeta(prefix);
  if (rules.length === 0) {
    return ['<p class="catalog-item-rule-counts">No rules</p>'];
  }

  const renderCount = (text: string, parameter?: string, label?: string) =>
    `[${text}](${getRulesListUrl(prefix, parameter)}${label ? ` "${label}"` : ''})`;

  const deprecatedCount = rules.filter(({meta}) => meta.deprecation).length;
  const metadataCounts = [
    renderCount(`${rules.length} ${pluralize(rules.length, 'rule')}`),
    ...(deprecatedCount > 0
      ? [
          renderCount(
            `<span class="deprecated-count">${deprecatedCount} deprecated</span>`,
            DEPRECATED_PARAMETER,
          ),
        ]
      : []),
    ...RULE_MARKS.flatMap((mark) => {
      const count = rules.filter(({meta}) => mark.isShown(meta)).length;
      return count > 0
        ? renderCount(
            `${renderRuleMark(mark, mark.pluginLabel)} ${count}`,
            mark.filter.parameter,
            mark.pluginLabel,
          )
        : [];
    }),
  ];

  const treatments = RULE_TREATMENTS.filter((treatment) => treatment.prefix === prefix);
  const featureCounts = icons.flatMap((icon) => {
    const iconTreatments = treatments.filter((treatment) => treatment.icon === icon);
    const feature = iconTreatments[0]?.feature;
    if (!feature) {
      return [];
    }

    const label = PLUGIN_FEATURE_ICON_LABELS[icon];
    const count = new Set(iconTreatments.map(({fullRuleName}) => fullRuleName)).size;
    return renderCount(
      `${renderFeatureIcon(icon, label)} ${count}`,
      PLUGIN_FEATURE_PARAMETERS[feature],
      label,
    );
  });

  return [metadataCounts, featureCounts]
    .filter((counts) => counts.length > 0)
    .map((counts) => `<p class="catalog-item-rule-counts">${counts.join(' ')}</p>`);
};

const renderItem = (plugin: DiscoveredPlugin, settingsPerPlugin: SettingsPerPlugin) => {
  const {prefix, metadata} = plugin;
  const slug = pluginPrefixToSlug(prefix);
  const name = getPluginName(prefix);
  const pluginPackage = getPluginPackage(prefix);
  const suggestedPrefix = metadata.suggestedPrefix?.[0];
  const status = pluginPackage?.status || 'built-in';
  const configKeys = getConfigKeys(plugin);
  const featureIcons = getPluginFeatureIcons(prefix, settingsPerPlugin);
  const featureIconNames: ReadonlySet<string> = new Set(featureIcons);
  const rules = getRulesMeta(prefix);
  const filters = [
    ...RULE_MARKS.filter(({isShown}) => rules.some(({meta}) => isShown(meta))).map(
      ({filter}) => filter.parameter,
    ),
    ...(rules.some(({meta}) => meta.deprecation) ? [DEPRECATED_PARAMETER] : []),
    ...objectEntriesUnsafe(PLUGIN_FEATURE_PARAMETERS)
      .filter(([feature]) => getFeatureIcons(feature).some((icon) => featureIconNames.has(icon)))
      .map(([, parameter]) => parameter),
  ];
  const searchText = toSearchText([
    name,
    prefix,
    pluginPackage?.packageName,
    suggestedPrefix,
    ...configKeys.flatMap((key) => [key, CONFIG_NAMES[key]]),
  ]);
  const facts = [
    // The other cards have the name of the package as the title
    pluginPackage &&
      pluginPackage.packageName !== name && [
        'npm package',
        renderPackageLink(pluginPackage.packageName),
      ],
    pluginPackage && [
      status === 'peer' ? 'Supported versions' : 'Supported version',
      codeSpan(pluginPackage.versions),
    ],
    suggestedPrefix != null && ['Prefix suggested by the plugin', codeSpan(suggestedPrefix)],
    [configKeys.length > 1 ? 'Configs' : 'Config', renderConfigLinks(plugin)],
  ].filter((fact) => Array.isArray(fact));

  return [
    `<li class="catalog-item" data-catalog-item="${slug}" data-filters="${filters.join(' ')}" data-search="${searchText}">`,
    `<p class="catalog-item-title">${renderIcon(getIconKey(plugin))}<span class="catalog-item-name">[${escapeMdx(name)}](/plugins/${slug})${prefix && ` <code class="config-key">${prefix}</code>`}</span></p>`,
    // ESLint is the only peer dependency that is not optional
    prefix !== '' && `<p class="catalog-item-fact">${renderPluginStatusBadge(status)}</p>`,
    ...facts.map(
      ([label, value]) =>
        `<p class="catalog-item-fact"><span class="catalog-item-label">${label}:</span> ${value}</p>`,
    ),
    featureIcons.includes('sharedSettings') &&
      `<p class="catalog-item-fact">${renderFeatureIcon('sharedSettings')} [${PLUGIN_FEATURE_LABELS.sharedSettings}](/plugins/${slug}#shared-settings)</p>`,
    ...renderRuleCounts(prefix, featureIcons),
    '</li>',
  ]
    .filter((line) => typeof line === 'string')
    .join('\n');
};

const PLUGIN_ONLY_FEATURE_DESCRIPTIONS: Readonly<
  Record<Exclude<PluginFeature, RuleFeature>, string>
> = {
  included:
    'These plugins are installed together with `eslint-config-un`.\nThe others you [install yourself](/getting-started/installation#plugins-you-install-yourself).',
  sharedSettings:
    'These plugins have settings that several of their rules use, see [Plugin settings](/concepts/plugins#plugin-settings).',
};

const renderPluginFilters = () =>
  [
    renderMarkFilters('What the plugins say about their rules', {
      marks: RULE_MARKS,
      hasDeprecatedRules: true,
    }),
    '<div aria-label="Features of the plugins" class="feature-filters mark-filters" role="group">',
    ...objectKeysUnsafe(PLUGIN_FEATURE_LABELS).map((feature) =>
      renderFeatureFilter(feature, getFeatureIcons(feature)),
    ),
    '</div>',
  ].join('');

const renderPluginFilterPopups = () =>
  objectKeysUnsafe(PLUGIN_FEATURE_LABELS).map((feature) =>
    feature === 'included' || feature === 'sharedSettings'
      ? renderPopup(getPopupId(feature), [PLUGIN_ONLY_FEATURE_DESCRIPTIONS[feature]])
      : renderFeaturePopup(feature, RULE_TREATMENTS),
  );

export const renderPluginsIndexPage = (intro: string, settingsPerPlugin: SettingsPerPlugin) =>
  [
    frontmatter({
      title: 'All plugins',
      headingCount: DISCOVERED_PLUGINS.length,
      description:
        'Every ESLint plugin eslint-config-un supports, with its npm package, supported versions and rule prefix.',
      editUrl: false,
    }),
    "import CatalogFilter from '../../../components/catalog-filter.astro';",
    intro.trim(),
    `<CatalogFilter label="Filter the plugins" noun="plugins" placeholder="Prefix, npm package or Config">${renderPluginFilters()}</CatalogFilter>`,
    ...renderPluginFilterPopups(),
    ...PLUGIN_CATEGORIES.map(({category: {title}, plugins}) =>
      [
        '<section class="catalog-section" data-catalog-section>',
        renderCountedHeading(title, plugins.length),
        '<ul class="catalog-list">',
        ...plugins.map((plugin) => renderItem(plugin, settingsPerPlugin)),
        '</ul>',
        '</section>',
      ].join('\n\n'),
    ),
  ].join('\n\n');

// #endregion
