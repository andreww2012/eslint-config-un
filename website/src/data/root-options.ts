/**
 * How the root options are grouped on the reference page, and which guide explains each of them.
 * Every root option must be listed exactly once
 */
export interface RootOptionsGroup {
  title: string;

  /** One sentence shown under the group heading */
  description: string;
  options: readonly string[];
}

export const ROOT_OPTIONS_GROUPS: readonly RootOptionsGroup[] = [
  {
    title: 'Configs and files',
    description: 'What is linted, and with which Configs.',
    options: [
      'configs',
      'extraConfigs',
      'defaultConfigsStatus',
      'files',
      'ignores',
      'gitignore',
      'parsing',
    ],
  },
  {
    title: 'Plugins',
    description: 'How plugins are loaded, named and extended.',
    options: ['plugins', 'extraPlugins', 'loadPluginsOnDemand'],
  },
  {
    title: 'Rules',
    description: 'Options that change how groups of rules behave.',
    options: [
      'typeInfoRules',
      'autofixDisabledGloballyFor',
      'markdownCodeBlocksRules',
      'useImportIntegrity',
      'baselineAvailability',
      'mode',
    ],
  },
  {
    title: 'Severities and linter options',
    description: 'Severities in bulk, and the linter options of ESLint.',
    options: [
      'forceSeverity',
      'noWarnings',
      'linterOptionsNoInlineConfig',
      'linterOptionsReportUnusedDisableDirectives',
      'linterOptionsReportUnusedInlineConfigs',
    ],
  },
  {
    title: 'Environment and performance',
    description: 'Where ESLint runs, and what is detected or cached.',
    options: ['dirname', 'environment', 'offlineMode', 'cacheConfigs', 'packageAliases'],
  },
];

/** The guide to read for each root option, shown as "Read the guide" under the option */
export const ROOT_OPTION_GUIDES: Readonly<Record<string, {label: string; link: string}>> = {
  configs: {label: 'Configs and Sub-configs', link: '/concepts/configs'},
  extraConfigs: {label: 'Adding your own flat configs', link: '/guides/custom-flat-configs'},
  defaultConfigsStatus: {
    label: 'Changing many defaults at once',
    link: '/concepts/configs#changing-many-defaults-at-once',
  },
  files: {label: 'Global files', link: '/concepts/files-and-ignores#global-files'},
  ignores: {label: 'Global ignores', link: '/concepts/files-and-ignores#global-ignores'},
  gitignore: {
    label: 'Files ignored by Git',
    link: '/concepts/files-and-ignores#files-ignored-by-git',
  },
  parsing: {label: 'Parsing non-JS languages', link: '/guides/parsing'},
  plugins: {label: 'Plugins', link: '/concepts/plugins'},
  extraPlugins: {label: 'Your own plugins', link: '/guides/custom-flat-configs#your-own-plugins'},
  loadPluginsOnDemand: {label: 'Loading on demand', link: '/concepts/plugins#loading-on-demand'},
  typeInfoRules: {label: 'Type-aware linting', link: '/guides/type-aware-linting'},
  autofixDisabledGloballyFor: {
    label: 'Disabling rule autofix',
    link: '/guides/disabling-autofix',
  },
  markdownCodeBlocksRules: {
    label: 'Code blocks in Markdown and MDX',
    link: '/guides/markdown-code-blocks',
  },
  useImportIntegrity: {
    label: 'Faster import rules',
    link: '/guides/replacing-rules#faster-import-rules',
  },
  forceSeverity: {label: 'Severities and warnings', link: '/guides/severity'},
  noWarnings: {label: 'Zero warnings', link: '/guides/severity#zero-warnings'},
  linterOptionsNoInlineConfig: {label: 'Linter options', link: '/guides/severity#linter-options'},
  linterOptionsReportUnusedDisableDirectives: {
    label: 'Linter options',
    link: '/guides/severity#linter-options',
  },
  linterOptionsReportUnusedInlineConfigs: {
    label: 'Linter options',
    link: '/guides/severity#linter-options',
  },
  dirname: {
    label: 'A config file in every package',
    link: '/guides/monorepos#a-config-file-in-every-package',
  },
  environment: {label: 'CI, editors and offline mode', link: '/guides/environments'},
  offlineMode: {label: 'Offline mode', link: '/guides/environments#offline-mode'},
  cacheConfigs: {label: 'Config caching', link: '/guides/environments#config-caching'},
  packageAliases: {
    label: 'How packages are detected',
    link: '/concepts/package-detection#packages-installed-under-another-name',
  },
};

/**
 * Simplified types of the root options, shown instead of the declared ones, which are written
 * with internal helper types and are hard to read.
 * An option missing here is shown with its declared type
 */
export const ROOT_OPTION_TYPES: Readonly<Record<string, string>> = {
  configs: 'Record<ConfigName, boolean | string | object | [object, ...object[]]>',
  extraConfigs: 'object[]',
  files: '(string | string[])[]',
  ignores: 'string[] | {files: string[]; override?: boolean}',
  parsing: 'Record<Language, boolean | object | object[]>',
  plugins: `Record<
  PluginPrefix,
  {
    prefix?: string;
    plugin?: Plugin | Promise<Plugin> | (() => Plugin | Promise<Plugin>);
    replacements?: boolean | Record<RuleName, boolean | string | Rule | (() => Rule) | object>;
    settings?: object;
  }
>`,
  extraPlugins: 'Record<string, Plugin | Promise<Plugin> | (() => Plugin | Promise<Plugin>)>',
  loadPluginsOnDemand: 'boolean | {alwaysLoad: PluginPrefix[]}',
  typeInfoRules: `| 'standalone'
| 'splitOnly'
| 'asIs'
| 'disabled'
| {
    mode?: 'standalone' | 'splitOnly' | 'asIs' | 'disabled';
    ignores?: string[];
    allowDefaultProject?: string[];
    parserOptions?: ParserOptions;
  }`,
  autofixDisabledGloballyFor: `| boolean
| {
    plugins?: Record<PluginPrefix, boolean>;
    rules?: Record<FixableRuleName, boolean>;
  }`,
  markdownCodeBlocksRules: `{
  additionalDisabledRules?: Record<RuleName, boolean>;
  doNotDisable?: Record<RuleName, boolean>;
}`,
  useImportIntegrity: 'boolean | {replaceRules?: Record<RuleName, boolean>}',
  baselineAvailability: "'widely' | 'newly' | number",
  forceSeverity: "'error' | 'warn' | 2 | 1",
  linterOptionsNoInlineConfig: `| boolean
| {files?: string[]; ignores?: string[]; value?: boolean}
| {files?: string[]; ignores?: string[]; value?: boolean}[]`,
  linterOptionsReportUnusedDisableDirectives: `| Severity
| {files?: string[]; ignores?: string[]; value?: Severity}
| {files?: string[]; ignores?: string[]; value?: Severity}[]`,
  linterOptionsReportUnusedInlineConfigs: `| Severity
| {files?: string[]; ignores?: string[]; value?: Severity}
| {files?: string[]; ignores?: string[]; value?: Severity}[]`,
  environment: `| 'ci'
| 'editor'
| 'default'
| ((detected: 'ci' | 'editor' | 'default') => 'ci' | 'editor' | 'default' | null | undefined)`,
  packageAliases: 'Record<PackageName, string>',
};
