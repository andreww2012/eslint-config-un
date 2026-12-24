export type PluginFeature =
  | 'included'
  | 'autofixDisabled'
  | 'rulesReplaced'
  | 'typeInfo'
  | 'networkRequests'
  | 'sharedSettings'
  | 'stylistic'
  | 'codeBlocks'
  | 'other';

export type RuleFeature = Exclude<PluginFeature, 'included' | 'sharedSettings'>;

export type PluginFeatureIcon = PluginFeature | 'typeInfoOptional';

const SEVERAL_FEATURE_ICONS: Readonly<Partial<Record<string, readonly PluginFeatureIcon[]>>> = {
  typeInfo: ['typeInfo', 'typeInfoOptional'],
};

export const getFeatureIcons = <Feature extends string>(feature: Feature) =>
  SEVERAL_FEATURE_ICONS[feature] || [feature];

export const PLUGIN_FEATURE_LABELS: Readonly<Record<PluginFeature, string>> = {
  included: 'No install needed',
  autofixDisabled: 'Has autofixes disabled',
  rulesReplaced: 'Has replaced rules',
  typeInfo: 'Has rules using type information',
  networkRequests: 'Has rules making network requests',
  sharedSettings: 'Has shared settings',
  stylistic: 'Has stylistic rules',
  codeBlocks: 'Has rules disabled in code blocks',
  other: 'Has other special rules',
};

export const PLUGIN_FEATURE_PARAMETERS: Readonly<Record<PluginFeature, string>> = {
  included: 'included',
  autofixDisabled: 'autofix_disabled',
  rulesReplaced: 'replaced',
  typeInfo: 'type_info',
  networkRequests: 'network_requests',
  sharedSettings: 'shared_settings',
  stylistic: 'stylistic',
  codeBlocks: 'code_blocks',
  other: 'other',
};

export const PLUGIN_FEATURE_ICON_LABELS: Readonly<Record<PluginFeatureIcon, string>> = {
  ...PLUGIN_FEATURE_LABELS,
  typeInfo: 'Has rules requiring type information',
  typeInfoOptional: 'Has rules optionally using type information',
};

/**
 * Most plugins with many rules have these, so the menu only shows their icons when the reader turns
 * them on
 */
export const EXTRA_PLUGIN_FEATURES: ReadonlySet<string> = new Set<PluginFeature>([
  'stylistic',
  'codeBlocks',
  'other',
]);
