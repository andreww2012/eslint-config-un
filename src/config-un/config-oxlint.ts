import {DISABLE_AUTOFIX, DISABLE_AUTOFIX_WITH_SLASH} from '../constants';
import {eslintPluginVanillaRules} from '../eslint/eslint-shared';
import type {
  EslintFlatConfigEntry,
  EslintPlugin,
  EslintRuleEntry,
  EslintSeverity,
  GetRuleOptions,
} from '../eslint/eslint-types';
import {
  findPluginPrefixOfRuleName,
  getRuleSeverityFromEslintRuleEntry,
  prefixRuleName,
  resolvePluginPrefix,
} from '../eslint/eslint-utils';
import {PLUGIN_PREFIXES_LIST} from '../loaders';
import type {RuleTraitValues} from '../plugins/shared';
import {type OxlintNativePluginName, RULES_WITH_OXLINT_TYPE_AWARE_VERSION} from '../plugins.gen';
import type {OmitIndexSignature, OmitStrict} from '../types';
import {
  allUnionMembers,
  arrayUnique,
  cartesianProduct,
  isKeyIn,
  isPlainObject,
  mapGetOrInsert,
  mapValues,
  pluralize,
  setHas,
  styleConfigName,
  stylePluginPrefix,
  styleRuleName,
} from '../utils';
import {createConfigContext, resolveFlatConfigEntries} from './config';
import {
  type EslintRuleOptionsResolver,
  createEslintRuleOptionsResolver,
  describeEslintOptionsError,
} from './oxlint/eslint-rule-options';
import {
  COMPONENT_FILES,
  COMPONENT_LANGUAGES,
  convertEslintConfigEntryIgnoresPatterns,
  convertFilesPatterns,
  convertGlobalIgnoresPatterns,
  getPatternsOfClientScriptsOwners,
  getPatternsOfFilesEslintSkips,
} from './oxlint/globs';
import {createNativeRuleOptionsChecker, isTypeAwareLinterInstalled} from './oxlint/native-rules';
import {
  IN_PROCESS_OPTIONS_KEY,
  type InProcessRuleOptions,
  PARSED_BY_COMPONENT_PARSER_GLOBAL,
  PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL,
  type PluginForOxlint,
  getOxlintPluginName,
  preparePluginForOxlint,
  registerOxlintPlugins,
} from './oxlint/plugins';
import {PARSING_LANGUAGES, type ParsingDialectDefinition, type ParsingLanguages} from './parsing';
import {resolveAutofixDisabledGlobally, resolveConfigAsyncData} from './resolve-config-async-data';
import {registerRuleReplacementSources} from './rule-replacements';
import type {EslintConfigUnInternalOptions, EslintConfigUnOptions, UnConfigContext} from './shared';

type OxlintSeverity = Extract<EslintSeverity, string>;

export type OxlintRuleEntry = OxlintSeverity | [OxlintSeverity, ...unknown[]];

type OxlintGlobalValue = 'readonly' | 'writable' | 'off';

interface OxlintOverride {
  files: string[];
  excludeFiles?: string[];
  globals?: Record<string, OxlintGlobalValue>;
  rules?: Record<string, OxlintRuleEntry>;
}

/**
 * The oxlint config `oxlintConfig` generates
 */
export interface OxlintConfigUn {
  plugins: OxlintNativePluginName[];
  categories: Record<
    'correctness' | 'nursery' | 'pedantic' | 'perf' | 'restriction' | 'style' | 'suspicious',
    'off'
  >;
  jsPlugins: {name: string; specifier: string}[];
  ignorePatterns?: string[];
  settings?: Record<string, unknown>;
  options?: {reportUnusedDisableDirectives?: OxlintSeverity; typeAware?: true};
  overrides: OxlintOverride[];
}

/**
 * Whether the value is `null`, a string, a boolean, a finite number other than `-0`, or an array
 * without holes or a plain object without symbol keys, holding only such values
 */
// Everything oxlint reads from its config goes through JSON, which drops or changes anything else.
// `isJsonValue` of `utilery` is not used, as it takes some of it, like `NaN`, which becomes `null`
const isJsonSafe = (value: unknown): boolean =>
  value === null ||
  typeof value === 'string' ||
  typeof value === 'boolean' ||
  (typeof value === 'number' && Number.isFinite(value) && !Object.is(value, -0)) ||
  (Array.isArray(value)
    ? // `every` skips the holes, while `includes` reads them as `undefined`
      !value.includes(undefined) && value.every((item) => isJsonSafe(item))
    : isPlainObject(value) &&
      Reflect.ownKeys(value).every(
        (key) => typeof key === 'string' && isJsonSafe(Reflect.get(value, key)),
      ));

// The index of each severity is its number
const OXLINT_SEVERITIES = allUnionMembers<OxlintSeverity, {readonly: true}>()([
  'off',
  'warn',
  'error',
]);
const toOxlintSeverity = (eslintRuleEntry: EslintRuleEntry) =>
  OXLINT_SEVERITIES[getRuleSeverityFromEslintRuleEntry(eslintRuleEntry)] || 'off';

const describeEslintConfigEntry = (eslintConfigEntry: EslintFlatConfigEntry) =>
  styleConfigName(eslintConfigEntry.name || '<unnamed>');

/**
 * Returns the warning about a rule entry of the flat config entry that is left out of the oxlint
 * config, for the given reason
 */
const describeLeftOutRuleEntry = (
  fullRuleName: string,
  eslintConfigEntry: EslintFlatConfigEntry,
  reasonToLeaveOut: string,
) =>
  `the ${styleRuleName(fullRuleName)} rule entry of ${describeEslintConfigEntry(eslintConfigEntry)} is left out, so the rule follows its earlier rule entries in the same files, as ${reasonToLeaveOut}`;

const ALL_FILES = '**/*';

/**
 * Converts the `files` and `ignores` of the flat config entry to the `files` and `excludeFiles` of
 * an oxlint override, which are `null` if none of the files it matches is one oxlint lints.
 * A flat config entry for the client scripts alone gets the files of their components, with
 * `isForClientScripts` set.
 * `ownersOfIgnoredClientScripts` are the components whose client scripts the flat config entry
 * ignores
 */
const convertEslintConfigEntryFiles = (eslintConfigEntry: EslintFlatConfigEntry) => {
  const convertedFiles = eslintConfigEntry.files && convertFilesPatterns(eslintConfigEntry.files);
  const ignores = (eslintConfigEntry.ignores || []).filter(
    (pattern) => typeof pattern === 'string',
  );

  const clientScriptsOwners =
    convertedFiles?.patterns.length === 0
      ? getPatternsOfClientScriptsOwners(
          (eslintConfigEntry.files || []).filter((pattern) => typeof pattern === 'string'),
        )
      : [];

  const convertedIgnores = convertEslintConfigEntryIgnoresPatterns(ignores);
  const filesPatterns = convertedFiles
    ? [...convertedFiles.patterns, ...clientScriptsOwners]
    : [ALL_FILES];

  return {
    overrideFiles:
      filesPatterns.length > 0
        ? {
            files: filesPatterns,
            ...(convertedIgnores.patterns.length > 0 && {excludeFiles: convertedIgnores.patterns}),
          }
        : null,
    isForClientScripts: clientScriptsOwners.length > 0,
    ownersOfIgnoredClientScripts: getPatternsOfClientScriptsOwners(ignores),
    unsupportedPatterns: [...(convertedFiles?.unsupported || []), ...convertedIgnores.unsupported],
  };
};

/**
 * Returns the overrides applying the globals or the rule entries to the files of the flat config
 * entries
 */
const createOverridesForFilesOfEslintConfigEntries = (
  eslintConfigEntries: readonly EslintFlatConfigEntry[],
  globalsOrRules: Pick<OxlintOverride, 'globals' | 'rules'>,
): OxlintOverride[] =>
  arrayUnique(eslintConfigEntries).flatMap((eslintConfigEntry) => {
    const {overrideFiles} = convertEslintConfigEntryFiles(eslintConfigEntry);
    return overrideFiles ? {...overrideFiles, ...globalsOrRules} : [];
  });

/**
 * The flat config entry an oxlint override comes from, with the `excludeFiles` of the override
 */
interface OverrideSource {
  eslintConfigEntry: EslintFlatConfigEntry;
  excludeFiles: readonly string[];
}

interface OverrideWithSource {
  source: OverrideSource;
  override: OxlintOverride;
}

/**
 * Returns the rule entries the overrides have for the rules, with their severities and options.
 * The rule entries turning a rule off lose their options
 */
// A later rule entry giving only the severity uses these options, but gets them in its own override
const getOxlintRuleEntriesInOverrides = (
  overridesWithSources: readonly OverrideWithSource[],
  oxlintFullRuleNames: Iterable<string>,
) =>
  [...oxlintFullRuleNames].flatMap((oxlintFullRuleName) =>
    overridesWithSources.flatMap(({source, override}) => {
      const oxlintRuleEntry = override.rules?.[oxlintFullRuleName];
      if (oxlintRuleEntry == null || !override.rules) {
        return [];
      }

      const [severity, ...ruleOptions] = Array.isArray(oxlintRuleEntry)
        ? oxlintRuleEntry
        : [oxlintRuleEntry];
      if (severity === 'off') {
        override.rules[oxlintFullRuleName] = severity;
        return [];
      }

      return {
        eslintConfigEntry: source.eslintConfigEntry,
        overrideRules: override.rules,
        oxlintFullRuleName,
        severity,
        ruleOptions,
      };
    }),
  );

/**
 * Returns the plugins the flat config entries define themselves, keyed by their prefixes.
 * A plugin with the prefix of another one is left out with a warning
 */
const collectPluginsOfEslintConfigEntries = (
  context: UnConfigContext,
  eslintConfigEntries: readonly EslintFlatConfigEntry[],
  warningsToPrint: string[],
) => {
  const prefixesTakenByOtherPlugins = new Set(
    [...PLUGIN_PREFIXES_LIST, ...Object.keys(context.rootOptions.extraPlugins || {})].map(
      (pluginPrefix) => resolvePluginPrefix(context, pluginPrefix),
    ),
  );

  return eslintConfigEntries.reduce((acc, eslintConfigEntry) => {
    Object.entries(eslintConfigEntry.plugins || {}).forEach(([pluginPrefix, plugin]) => {
      if (
        prefixesTakenByOtherPlugins.has(pluginPrefix) ||
        (acc.has(pluginPrefix) && acc.get(pluginPrefix) !== plugin)
      ) {
        warningsToPrint.push(
          `the ${stylePluginPrefix(pluginPrefix)} plugin of ${describeEslintConfigEntry(eslintConfigEntry)} is not registered, as another plugin has its prefix`,
        );
      } else {
        acc.set(pluginPrefix, plugin);
      }
    });

    return acc;
  }, new Map<string, EslintPlugin>());
};

interface RuleNames {
  fullRuleName: string;
  pluginPrefixCanonical: string;
  ruleName: string;
  oxlintPluginName: string;
  oxlintRuleName: string;
}

/**
 * Splits the full rule names of the flat config entries into the canonical plugin prefixes and the
 * rule names, and gives the names the rules have in oxlint
 */
const createRuleNameResolver = (
  context: UnConfigContext,
  pluginPrefixesOfEslintConfigEntries: Iterable<string>,
) => {
  const canonicalPluginPrefixes = new Map<string, string>([
    ...[...PLUGIN_PREFIXES_LIST, ...Object.keys(context.rootOptions.extraPlugins || {})].map(
      (pluginPrefix) => [resolvePluginPrefix(context, pluginPrefix), pluginPrefix] as const,
    ),
    ...Array.from(
      pluginPrefixesOfEslintConfigEntries,
      (pluginPrefix) => [pluginPrefix, pluginPrefix] as const,
    ),
  ]);

  return (fullRuleName: string): RuleNames => {
    const isAutofixDisabled = fullRuleName.startsWith(DISABLE_AUTOFIX_WITH_SLASH);
    const ruleNameWithPrefix = isAutofixDisabled
      ? fullRuleName.slice(DISABLE_AUTOFIX_WITH_SLASH.length)
      : fullRuleName;

    const pluginPrefix = findPluginPrefixOfRuleName(
      ruleNameWithPrefix,
      (candidate): candidate is string => canonicalPluginPrefixes.has(candidate),
    );
    const ruleName = pluginPrefix
      ? ruleNameWithPrefix.slice(pluginPrefix.length + 1)
      : ruleNameWithPrefix;

    return {
      fullRuleName,
      pluginPrefixCanonical: canonicalPluginPrefixes.get(pluginPrefix) || pluginPrefix,
      ruleName,
      oxlintPluginName: isAutofixDisabled ? DISABLE_AUTOFIX : getOxlintPluginName(pluginPrefix),
      oxlintRuleName: isAutofixDisabled ? ruleNameWithPrefix : ruleName,
    };
  };
};

const ESLINT_TO_OXLINT_GLOBAL_VALUES: Readonly<Partial<Record<string, OxlintGlobalValue>>> = {
  true: 'writable',
  false: 'readonly',
  writable: 'writable',
  writeable: 'writable',
  readonly: 'readonly',
  readable: 'readonly',
  off: 'off',
};
const toOxlintGlobalValue = (value: unknown) =>
  ((typeof value === 'boolean' || typeof value === 'string') &&
    ESLINT_TO_OXLINT_GLOBAL_VALUES[String(value)]) ||
  'readonly';

/**
 * Intersects the `files` of two flat config entries, where no `files` means every file
 */
const intersectEslintConfigEntriesFiles = (
  left: EslintFlatConfigEntry,
  right: EslintFlatConfigEntry,
) =>
  left.files && right.files
    ? cartesianProduct(left.files, right.files).map(([leftPatterns, rightPatterns]) => [
        ...(typeof leftPatterns === 'string' ? [leftPatterns] : leftPatterns),
        ...(typeof rightPatterns === 'string' ? [rightPatterns] : rightPatterns),
      ])
    : left.files || right.files;

/**
 * The languages oxlint parses itself, entirely or the script parts, so that the rules written for
 * them run there too, unless their traits say otherwise
 */
const LANGUAGES_PARSED_BY_OXLINT: ReadonlySet<ParsingLanguages> = new Set([
  'ts',
  ...COMPONENT_LANGUAGES,
]);

const GLOBAL_IGNORES_ESLINT_CONFIG_ENTRY_KEYS: ReadonlySet<
  keyof OmitIndexSignature<EslintFlatConfigEntry>
> = new Set(['name', 'ignores', 'basePath']);

// oxlint parses the `.js` and `.ts` files without `import` or `export` as scripts, whose top-level
// declarations are globals, while ESLint parses every file as a module. With these options, the
// rules treat such declarations as they do in modules
const RULE_OPTIONS_FORCED_IN_OXLINT: Readonly<{
  'no-redeclare': GetRuleOptions<'', 'no-redeclare'>;
  'ts/no-redeclare': GetRuleOptions<'ts', 'no-redeclare'>;
}> = {
  'no-redeclare': {builtinGlobals: false},
  'ts/no-redeclare': {builtinGlobals: false},
};

/**
 * Returns the override applying the rule entries to the files the flat config entry setting the
 * options of the rules shares with the flat config entry setting only their severity.
 * `isReset` tells that no pattern can express the files both flat config entries match, so the
 * options stay reset
 */
// Unlike ESLint, oxlint resets the options of a rule given only a severity
const restoreRuleOptions = (
  ruleOptionsSource: OverrideSource,
  severitySource: OverrideSource,
  ruleEntriesWithRestoredOptions: OxlintOverride['rules'],
) => {
  const filesIntersection = intersectEslintConfigEntriesFiles(
    ruleOptionsSource.eslintConfigEntry,
    severitySource.eslintConfigEntry,
  );
  const convertedFiles = filesIntersection && convertFilesPatterns(filesIntersection);

  const excludeFiles = arrayUnique([
    ...ruleOptionsSource.excludeFiles,
    ...severitySource.excludeFiles,
  ]);

  return {
    overrides:
      convertedFiles?.patterns.length === 0
        ? []
        : [
            {
              files: convertedFiles?.patterns || [ALL_FILES],
              ...(excludeFiles.length > 0 && {excludeFiles}),
              rules: ruleEntriesWithRestoredOptions,
            },
          ],
    isReset: (convertedFiles?.unsupported.length || 0) > 0,
  };
};

/**
 * Merges the settings of two flat config entries the way ESLint does
 */
const mergeSettings = (
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> =>
  Object.entries(source).reduce<Record<string, unknown>>(
    (result, [key, value]) => {
      const existingValue = result[key];
      result[key] =
        isPlainObject(existingValue) && isPlainObject(value)
          ? mergeSettings(existingValue, value)
          : value;

      return result;
    },
    {...target},
  );

/**
 * A plugin the oxlint config uses, with the rules it uses
 */
interface OxlintPlugin extends PluginForOxlint {
  /**
   * The canonical prefix, `null` for the plugin disabling autofixes, which holds the rules of
   * several plugins
   */
  pluginPrefix: string | null;

  inProcessOptions?: Map<string, InProcessRuleOptions>;
}

/**
 * Gives the rules the options of all their rule entries in-process, as ESLint processes them,
 * leaving in the oxlint config only the index of the options of each rule entry.
 * Returns the warnings about the rule entries ESLint does not accept either, which are left out
 */
const moveRuleOptionsInProcess = (
  rulesWithInProcessOptions: ReadonlyMap<string, RuleNames>,
  oxlintPlugins: ReadonlyMap<string, OxlintPlugin>,
  overridesWithSources: readonly OverrideWithSource[],
  resolveEslintRuleOptions: EslintRuleOptionsResolver,
) =>
  [...rulesWithInProcessOptions].flatMap(
    ([oxlintFullRuleName, {oxlintPluginName, oxlintRuleName, fullRuleName}]) => {
      const oxlintPlugin = oxlintPlugins.get(oxlintPluginName);
      const rule = oxlintPlugin?.plugin.rules?.[oxlintRuleName];
      if (!oxlintPlugin || !rule) {
        return [];
      }

      const resolveRuleOptions = (ruleOptions: readonly unknown[]) => {
        try {
          return {resolvedRuleOptions: resolveEslintRuleOptions(rule, ruleOptions), error: null};
        } catch (error) {
          return {resolvedRuleOptions: [], error: describeEslintOptionsError(error)};
        }
      };

      const resolvedForSeverityOnly = resolveRuleOptions([]);
      const resolvedRuleOptionsOfRuleEntries: (readonly unknown[])[] = [];

      const warningsToPrint = getOxlintRuleEntriesInOverrides(overridesWithSources, [
        oxlintFullRuleName,
      ]).flatMap(({eslintConfigEntry, overrideRules, severity, ruleOptions}) => {
        const {resolvedRuleOptions, error} =
          ruleOptions.length > 0 ? resolveRuleOptions(ruleOptions) : resolvedForSeverityOnly;
        if (error != null) {
          Reflect.deleteProperty(overrideRules, oxlintFullRuleName);

          return describeLeftOutRuleEntry(
            fullRuleName,
            eslintConfigEntry,
            `ESLint does not accept ${ruleOptions.length > 0 ? 'its options' : 'it without options'} either: ${error}`,
          );
        }

        if (ruleOptions.length > 0) {
          resolvedRuleOptionsOfRuleEntries.push(resolvedRuleOptions);
          overrideRules[oxlintFullRuleName] = [
            severity,
            {[IN_PROCESS_OPTIONS_KEY]: resolvedRuleOptionsOfRuleEntries.length - 1},
          ];
        }

        return [];
      });

      (oxlintPlugin.inProcessOptions ||= new Map()).set(oxlintRuleName, {
        options: resolvedRuleOptionsOfRuleEntries,
        optionsOfSeverityOnly: resolvedForSeverityOnly.resolvedRuleOptions,
      });

      return warningsToPrint;
    },
  );

/**
 * Leaves out the rule entries of the own rules of oxlint whose options it refuses.
 * Returns the warnings about them
 */
// Because of such options, oxlint refuses the whole config
const leaveOutNativeRuleEntriesWithRefusedOptions = async (
  usedNativeRules: ReadonlyMap<string, {fullRuleName: string}>,
  overridesWithSources: readonly OverrideWithSource[],
) => {
  const ruleEntriesWithOptions = getOxlintRuleEntriesInOverrides(
    overridesWithSources,
    usedNativeRules.keys(),
  ).filter(({ruleOptions}) => ruleOptions.length > 0);
  if (ruleEntriesWithOptions.length === 0) {
    return [];
  }

  const checkNativeRuleOptions = await createNativeRuleOptionsChecker();

  return ruleEntriesWithOptions.flatMap(
    ({eslintConfigEntry, overrideRules, oxlintFullRuleName, ruleOptions}) => {
      const reasonOfRefusal = checkNativeRuleOptions(oxlintFullRuleName, ruleOptions);
      if (reasonOfRefusal == null) {
        return [];
      }

      Reflect.deleteProperty(overrideRules, oxlintFullRuleName);

      return describeLeftOutRuleEntry(
        usedNativeRules.get(oxlintFullRuleName)?.fullRuleName || oxlintFullRuleName,
        eslintConfigEntry,
        `oxlint does not accept its options for its own version of the rule: ${reasonOfRefusal}`,
      );
    },
  );
};

const OXLINT_RULE_CATEGORIES_OFF: Readonly<OxlintConfigUn['categories']> = {
  correctness: 'off',
  nursery: 'off',
  pedantic: 'off',
  perf: 'off',
  restriction: 'off',
  style: 'off',
  suspicious: 'off',
};

/**
 * Whether the flat config entry makes ESLint lint its files with type information
 */
const isEslintConfigEntryWithTypeInformation = ({languageOptions}: EslintFlatConfigEntry) => {
  const parserOptions = languageOptions?.['parserOptions'];

  return (
    isPlainObject(parserOptions) &&
    Boolean(parserOptions['project'] || parserOptions['projectService'])
  );
};

/**
 * Resolves the oxlint config applying the rules `eslintConfig` applies with the same options, to
 * the files oxlint lints, along with the plugins it needs, which are yet to be registered
 */
export const resolveOxlintConfig = async (
  options: EslintConfigUnOptions,
  internalOptions: EslintConfigUnInternalOptions = {},
) => {
  const context = await createConfigContext(
    {
      ...options,
      // oxlint reports as unused the comments naming the rules by their usual names, so only the
      // option itself turns the reporting on, not `noWarnings`
      linterOptionsReportUnusedDisableDirectives:
        options.linterOptionsReportUnusedDisableDirectives || 'off',
    },
    internalOptions,
  );

  const eslintConfigEntries = await resolveFlatConfigEntries(context);

  /**
   * Some ESLint features are not supported by oxlint, so we print warnings when they are used
   */
  const warningsToPrint: string[] = [];

  const pluginsOfEslintConfigEntries = collectPluginsOfEslintConfigEntries(
    context,
    eslintConfigEntries,
    warningsToPrint,
  );

  const {logger, ruleTraits} = context;

  const isRuleDisabledInOxlint = ({pluginPrefixCanonical, ruleName}: RuleNames) =>
    ruleTraits.disableInOxlint[pluginPrefixCanonical]?.[ruleName] === true;

  const resolveRuleName = createRuleNameResolver(context, pluginsOfEslintConfigEntries.keys());
  const eslintConfigEntriesWrittenForOtherLanguages = new Set(
    [...context.parsingRequests].flatMap(([language, requests]) =>
      LANGUAGES_PARSED_BY_OXLINT.has(language)
        ? []
        : requests.flatMap(({config: eslintConfigEntry, kind}) =>
            eslintConfigEntry && (kind === 'writtenFor' || kind === 'splitOff')
              ? eslintConfigEntry
              : [],
          ),
    ),
  );

  /**
   * Returns the own rule of oxlint running the rule, if the rule requires type information
   */
  const getNativeTypeAwareRule = (ruleNames: RuleNames) => {
    const {pluginPrefixCanonical, ruleName} = ruleNames;
    const nativeRulesOfPlugin = RULES_WITH_OXLINT_TYPE_AWARE_VERSION[pluginPrefixCanonical];
    const nativeRule = nativeRulesOfPlugin?.rules[ruleName];

    return nativeRule &&
      ruleTraits.requiresTypeInfo[pluginPrefixCanonical]?.rules[ruleName] === true &&
      !isRuleDisabledInOxlint(ruleNames) &&
      // A replacement runs another implementation under the same name
      !context.ruleReplacements.has(prefixRuleName(pluginPrefixCanonical, ruleName))
      ? {
          ...nativeRule,
          plugin: nativeRulesOfPlugin.plugin,
          oxlintFullRuleName: `${nativeRulesOfPlugin.plugin}/${ruleName}`,
        }
      : null;
  };

  const isRuleUnsupportedByOxlint = (ruleNames: RuleNames) =>
    ruleTraits.requiresTypeInfo[ruleNames.pluginPrefixCanonical]?.rules[ruleNames.ruleName] ===
      true || isRuleDisabledInOxlint(ruleNames);

  const isTypeAwareLinterAvailable = isTypeAwareLinterInstalled();
  const {isAutofixDisabled: isAutofixDisabledGlobally} = resolveAutofixDisabledGlobally(context);
  const {isAutofixDisabled: isAutofixDisabledGloballyByOptions} = resolveAutofixDisabledGlobally(
    context,
    {withDefaults: false},
  );

  const ignorePatterns: string[] = [];
  let reportUnusedDisableDirectives: OxlintSeverity | undefined;
  const overridesWithSources: OverrideWithSource[] = [];
  const eslintConfigEntriesWithSettings = new Set<EslintFlatConfigEntry>();

  // The rules oxlint runs through its JS plugins, keyed by the name of their plugin in oxlint and
  // then by their own
  const usedJsPluginRules = new Map<string, Map<string, RuleNames>>();
  const enabledOxlintFullRuleNames = new Set<string>();
  const rulesWithInProcessOptions = new Map<string, RuleNames>();
  const ruleOptionsWithSources = new Map<
    string,
    {source: OverrideSource; ruleOptions: unknown[]}[]
  >();

  // The own rules of oxlint the config uses, keyed by their names in oxlint
  const usedNativeRules = new Map<string, {plugin: OxlintNativePluginName; fullRuleName: string}>();
  const nativeRulesWithoutTypeAwareLinter = new Set<string>();
  const nativeRulesWithAutofixDisabled = new Set<string>();

  eslintConfigEntries.forEach((eslintConfigEntry) => {
    const eslintConfigEntryName = describeEslintConfigEntry(eslintConfigEntry);

    if (
      Object.keys(eslintConfigEntry).every((key) =>
        setHas(GLOBAL_IGNORES_ESLINT_CONFIG_ENTRY_KEYS, key),
      )
    ) {
      const globalIgnores = convertGlobalIgnoresPatterns(
        (eslintConfigEntry.ignores || []).filter((pattern) => typeof pattern === 'string'),
      );

      ignorePatterns.push(...globalIgnores.patterns);
      globalIgnores.unsupported.forEach((pattern) => {
        warningsToPrint.push(
          `the global ignore pattern \`${pattern}\` of ${eslintConfigEntryName} is not supported`,
        );
      });

      return;
    }

    const {overrideFiles, isForClientScripts, ownersOfIgnoredClientScripts, unsupportedPatterns} =
      convertEslintConfigEntryFiles(eslintConfigEntry);

    unsupportedPatterns.forEach((pattern) => {
      warningsToPrint.push(
        `the pattern \`${JSON.stringify(pattern)}\` of ${eslintConfigEntryName} is not supported`,
      );
    });

    if (!overrideFiles) {
      return;
    }

    // The rules such a flat config entry turns on need the parser of another language, or would run
    // on the whole component instead of its client scripts
    const isForOtherLanguagesOrClientScripts =
      eslintConfigEntriesWrittenForOtherLanguages.has(eslintConfigEntry) || isForClientScripts;
    if (!isForOtherLanguagesOrClientScripts && eslintConfigEntry.settings) {
      eslintConfigEntriesWithSettings.add(eslintConfigEntry);
    }

    // oxlint only has this option for the whole config
    const reportUnusedDisableDirectivesInEslint = eslintConfigEntry.files
      ? null
      : eslintConfigEntry.linterOptions?.reportUnusedDisableDirectives;
    if (reportUnusedDisableDirectivesInEslint != null) {
      const severity =
        typeof reportUnusedDisableDirectivesInEslint === 'boolean'
          ? reportUnusedDisableDirectivesInEslint
            ? 'warn'
            : 'off'
          : toOxlintSeverity(reportUnusedDisableDirectivesInEslint);

      // The default of oxlint
      reportUnusedDisableDirectives = severity === 'off' ? undefined : severity;
    }

    const overrideSource: OverrideSource = {
      eslintConfigEntry,
      excludeFiles: overrideFiles.excludeFiles || [],
    };

    // oxlint lints the client scripts as a part of their component, so what a flat config entry
    // ignoring them turns on is left out of the whole component
    const overrideSourceOfRulesOn: OverrideSource =
      ownersOfIgnoredClientScripts.length > 0
        ? {
            eslintConfigEntry,
            excludeFiles: arrayUnique([
              ...overrideSource.excludeFiles,
              ...ownersOfIgnoredClientScripts,
            ]),
          }
        : overrideSource;

    const override: OxlintOverride = {...overrideFiles};
    const globals = eslintConfigEntry.languageOptions?.['globals'];
    if (isPlainObject(globals) && Object.keys(globals).length > 0) {
      override.globals = mapValues(globals, toOxlintGlobalValue);
    }

    const overrideOfRulesOn: OxlintOverride =
      overrideSourceOfRulesOn === overrideSource
        ? override
        : {files: overrideFiles.files, excludeFiles: [...overrideSourceOfRulesOn.excludeFiles]};
    const overridesRestoringRuleOptions: OxlintOverride[] = [];
    Object.entries(eslintConfigEntry.rules || {}).forEach(([fullRuleName, eslintRuleEntry]) => {
      if (eslintRuleEntry == null) {
        return;
      }

      const ruleNames = resolveRuleName(fullRuleName);
      const nativeRule = getNativeTypeAwareRule(ruleNames);
      if (!nativeRule && isRuleUnsupportedByOxlint(ruleNames)) {
        return;
      }

      const severity = toOxlintSeverity(eslintRuleEntry);
      if (severity !== 'off' && isForOtherLanguagesOrClientScripts) {
        return;
      }

      // The counterpart without the autofix may be off only because the original rule is on. In
      // oxlint, both are the same rule
      const eslintRuleEntryWithAutofix =
        ruleNames.oxlintPluginName === DISABLE_AUTOFIX
          ? eslintConfigEntry.rules?.[fullRuleName.slice(DISABLE_AUTOFIX_WITH_SLASH.length)]
          : undefined;
      if (
        nativeRule &&
        severity === 'off' &&
        eslintRuleEntryWithAutofix != null &&
        toOxlintSeverity(eslintRuleEntryWithAutofix) !== 'off'
      ) {
        return;
      }

      const oxlintFullRuleName =
        nativeRule?.oxlintFullRuleName ||
        `${ruleNames.oxlintPluginName}/${ruleNames.oxlintRuleName}`;
      const fullRuleNameCanonical = prefixRuleName(
        ruleNames.pluginPrefixCanonical,
        ruleNames.ruleName,
      );

      if (nativeRule && severity !== 'off') {
        if (!isTypeAwareLinterAvailable) {
          nativeRulesWithoutTypeAwareLinter.add(oxlintFullRuleName);
          return;
        }

        const isAutofixDisabledByRuleEntry = ruleNames.oxlintPluginName === DISABLE_AUTOFIX;
        // oxlint can't keep its own rules from fixing
        if (
          nativeRule.isFixable &&
          (isAutofixDisabledByRuleEntry ||
            isAutofixDisabledGlobally(ruleNames.pluginPrefixCanonical, ruleNames.ruleName))
        ) {
          // No warning is given when the autofix is disabled by default, as the docs explain that
          if (
            isAutofixDisabledByRuleEntry ||
            isAutofixDisabledGloballyByOptions(ruleNames.pluginPrefixCanonical, ruleNames.ruleName)
          ) {
            nativeRulesWithAutofixDisabled.add(fullRuleNameCanonical);
          }

          return;
        }
      }

      const forcedRuleOptions =
        severity !== 'off' && isKeyIn(fullRuleNameCanonical, RULE_OPTIONS_FORCED_IN_OXLINT)
          ? RULE_OPTIONS_FORCED_IN_OXLINT[fullRuleNameCanonical]
          : undefined;

      const ruleOptionsInEslint: unknown[] = Array.isArray(eslintRuleEntry)
        ? eslintRuleEntry.slice(1)
        : [];
      const [firstOption] = ruleOptionsInEslint;
      const ruleOptions = forcedRuleOptions
        ? [{...(isPlainObject(firstOption) && firstOption), ...forcedRuleOptions}]
        : ruleOptionsInEslint;

      if (!isJsonSafe(ruleOptions)) {
        if (nativeRule) {
          warningsToPrint.push(
            describeLeftOutRuleEntry(
              fullRuleName,
              eslintConfigEntry,
              "oxlint gets the options of its own rules through JSON, which can't hold them",
            ),
          );

          return;
        }

        rulesWithInProcessOptions.set(oxlintFullRuleName, ruleNames);
      }

      const [ruleOverrideSource, ruleOverride] =
        severity === 'off'
          ? [overrideSource, override]
          : [overrideSourceOfRulesOn, overrideOfRulesOn];

      if (ruleOptions.length > 0) {
        mapGetOrInsert(ruleOptionsWithSources, oxlintFullRuleName, []).push({
          source: ruleOverrideSource,
          ruleOptions,
        });
      }

      // Turning off a rule that is on nowhere yet changes nothing, but a later rule entry giving
      // only the severity still gets the options
      if (severity === 'off' && !enabledOxlintFullRuleNames.has(oxlintFullRuleName)) {
        return;
      }

      enabledOxlintFullRuleNames.add(oxlintFullRuleName);

      if (nativeRule) {
        usedNativeRules.set(oxlintFullRuleName, {plugin: nativeRule.plugin, fullRuleName});
      } else {
        mapGetOrInsert(usedJsPluginRules, ruleNames.oxlintPluginName, new Map()).set(
          ruleNames.oxlintRuleName,
          ruleNames,
        );
      }

      (ruleOverride.rules ||= {})[oxlintFullRuleName] =
        ruleOptions.length > 0 ? [severity, ...ruleOptions] : severity;

      if (severity !== 'off' && ruleOptions.length === 0) {
        (ruleOptionsWithSources.get(oxlintFullRuleName) || []).forEach(
          ({source: ruleOptionsSource, ruleOptions: earlierRuleOptions}) => {
            const restoredRuleOptions = restoreRuleOptions(ruleOptionsSource, ruleOverrideSource, {
              [oxlintFullRuleName]: [severity, ...earlierRuleOptions],
            });
            if (restoredRuleOptions.isReset) {
              warningsToPrint.push(
                `the options of ${styleRuleName(fullRuleName)} set by ${describeEslintConfigEntry(ruleOptionsSource.eslintConfigEntry)} are reset for the files of ${eslintConfigEntryName}`,
              );
            }

            overridesRestoringRuleOptions.push(...restoredRuleOptions.overrides);
          },
        );
      }
    });

    overridesWithSources.push(
      ...arrayUnique([override, overrideOfRulesOn, ...overridesRestoringRuleOptions])
        .filter((oxlintOverride) => oxlintOverride.rules || oxlintOverride.globals)
        .map((oxlintOverride) => ({source: overrideSource, override: oxlintOverride})),
    );
  });

  const usedJsPluginRulesNames = [...usedJsPluginRules.values()].flatMap((pluginRules) => [
    ...pluginRules.values(),
  ]);

  const usedJsPluginRulesPerOxlintPlugin = Map.groupBy(
    usedJsPluginRulesNames.filter(({oxlintPluginName}) => oxlintPluginName !== DISABLE_AUTOFIX),
    ({oxlintPluginName}) => oxlintPluginName,
  );
  usedJsPluginRulesPerOxlintPlugin.forEach((rulesNamesOfPlugin, oxlintPluginName) => {
    const pluginPrefixes = arrayUnique(
      rulesNamesOfPlugin.map(({pluginPrefixCanonical}) => pluginPrefixCanonical),
    );
    if (pluginPrefixes.length > 1) {
      logger.fatal(
        `oxlint: the ${pluginPrefixes.map((pluginPrefix) => stylePluginPrefix(pluginPrefix)).join(', ')} plugins get the same name in oxlint, ${stylePluginPrefix(oxlintPluginName)}. Give one of them another prefix with the \`plugins\` option`,
      );
    }
  });

  /* Plugins */

  const usedPluginPrefixes = new Set(
    usedJsPluginRulesNames.map(({pluginPrefixCanonical}) => pluginPrefixCanonical),
  );

  const replacementSourcePluginPrefixes = registerRuleReplacementSources(context, (pluginPrefix) =>
    usedPluginPrefixes.has(pluginPrefix),
  );

  const {plugins: eslintPlugins, modifyConfigs} = await resolveConfigAsyncData(context, {
    usedPluginPrefixes: arrayUnique([...usedPluginPrefixes, ...replacementSourcePluginPrefixes])
      .filter(
        (pluginPrefix) =>
          pluginPrefix.length > 0 && !pluginsOfEslintConfigEntries.has(pluginPrefix),
      )
      .sort(),
    usedParserPrefixes: [],
    // Only the settings of the flat config entries oxlint gets are read
    usedPackagesPrefixes: [...context.usedPackages].flatMap(([packagePrefix, uses]) =>
      uses.some(
        ({config: eslintConfigEntry, path}) =>
          eslintConfigEntriesWithSettings.has(eslintConfigEntry) && path.startsWith('settings'),
      )
        ? packagePrefix
        : [],
    ),
  });
  modifyConfigs();

  const oxlintPlugins = new Map(
    [...usedJsPluginRules].flatMap(([oxlintPluginName, pluginRules]): [string, OxlintPlugin][] => {
      const oxlintRuleNames = [...pluginRules.keys()];

      // The plugin disabling autofixes holds the rules of several plugins, under their own names
      if (oxlintPluginName === DISABLE_AUTOFIX) {
        const plugin = eslintPlugins[DISABLE_AUTOFIX];

        return plugin
          ? [
              [
                oxlintPluginName,
                {plugin, pluginPrefix: null, eslintPluginPrefix: null, ruleNames: oxlintRuleNames},
              ],
            ]
          : [];
      }

      const pluginPrefix = pluginRules.values().next().value?.pluginPrefixCanonical || '';
      const pluginPrefixResolved = resolvePluginPrefix(context, pluginPrefix);
      const plugin = pluginPrefix
        ? pluginsOfEslintConfigEntries.get(pluginPrefix) || eslintPlugins[pluginPrefixResolved]
        : eslintPluginVanillaRules;

      return plugin
        ? [
            [
              oxlintPluginName,
              {
                plugin,
                pluginPrefix,
                eslintPluginPrefix:
                  pluginPrefixResolved === oxlintPluginName ? null : pluginPrefixResolved,
                ruleNames: oxlintRuleNames,
              },
            ],
          ]
        : [];
    }),
  );

  // oxlint refuses to register a rule whose default options fail its schema, unless the options
  // are given in-process
  const rulesWithDefaultOptions = usedJsPluginRulesNames.flatMap((ruleNames) => {
    const rule = oxlintPlugins.get(ruleNames.oxlintPluginName)?.plugin.rules?.[
      ruleNames.oxlintRuleName
    ];

    return rule?.meta?.defaultOptions?.length && rule.meta.schema !== false
      ? {ruleNames, rule}
      : [];
  });

  if (rulesWithInProcessOptions.size > 0 || rulesWithDefaultOptions.length > 0) {
    const resolveEslintRuleOptions = await createEslintRuleOptionsResolver();

    rulesWithDefaultOptions.forEach(({ruleNames, rule}) => {
      try {
        resolveEslintRuleOptions(rule, []);
      } catch {
        rulesWithInProcessOptions.set(
          `${ruleNames.oxlintPluginName}/${ruleNames.oxlintRuleName}`,
          ruleNames,
        );
      }
    });

    warningsToPrint.push(
      ...moveRuleOptionsInProcess(
        rulesWithInProcessOptions,
        oxlintPlugins,
        overridesWithSources,
        resolveEslintRuleOptions,
      ),
    );
  }

  if (nativeRulesWithoutTypeAwareLinter.size > 0) {
    warningsToPrint.push(
      `${pluralize(nativeRulesWithoutTypeAwareLinter.size, 'the rule requiring type information that oxlint has its own version of is', `the ${nativeRulesWithoutTypeAwareLinter.size} rules requiring type information that oxlint has its own versions of are`)} left out, as no type-aware linter for oxlint is installed. Add \`oxlint-tsgolint\` to the dependencies of the project to run them`,
    );
  }

  if (nativeRulesWithAutofixDisabled.size > 0) {
    warningsToPrint.push(
      `${Array.from(nativeRulesWithAutofixDisabled, (ruleName) => styleRuleName(ruleName)).join(', ')} ${pluralize(nativeRulesWithAutofixDisabled.size, 'is left out, as its autofix is disabled', 'are left out, as their autofixes are disabled')}, which oxlint can't do for its own rules`,
    );
  }

  warningsToPrint.push(
    ...(await leaveOutNativeRuleEntriesWithRefusedOptions(usedNativeRules, overridesWithSources)),
  );

  // oxlint refuses the whole config for a rule it does not know
  const knownOxlintFullRuleNames = new Set([
    ...usedNativeRules.keys(),
    ...Array.from(oxlintPlugins, ([oxlintPluginName, {plugin, ruleNames: oxlintRuleNames}]) =>
      oxlintRuleNames.flatMap((oxlintRuleName) =>
        plugin.rules && oxlintRuleName in plugin.rules
          ? `${oxlintPluginName}/${oxlintRuleName}`
          : [],
      ),
    ).flat(),
  ]);

  const unknownOxlintFullRuleNames = new Set(
    overridesWithSources.flatMap(({override}) =>
      Object.keys(override.rules || {}).filter((oxlintFullRuleName) => {
        const isKnown = knownOxlintFullRuleNames.has(oxlintFullRuleName);
        if (!isKnown) {
          Reflect.deleteProperty(override.rules || {}, oxlintFullRuleName);
        }

        return !isKnown;
      }),
    ),
  );

  if (unknownOxlintFullRuleNames.size > 0) {
    warningsToPrint.push(
      `${Array.from(unknownOxlintFullRuleNames, (oxlintFullRuleName) => styleRuleName(oxlintFullRuleName)).join(', ')} ${pluralize(unknownOxlintFullRuleNames.size, 'is', 'are')} left out, as ${pluralize(unknownOxlintFullRuleNames.size, 'its plugin does', 'their plugins do')} not have ${pluralize(unknownOxlintFullRuleNames.size, 'it', 'them')} or could not be loaded`,
    );
  }

  warningsToPrint.forEach((warning) => {
    logger.warn(`oxlint: ${warning}`);
  });

  // The parsers of the components also parse the files written in their languages, like
  // `*.svelte.js`
  const eslintConfigEntriesSettingComponentParsers = COMPONENT_LANGUAGES.flatMap((language) =>
    Object.values<ParsingDialectDefinition>(PARSING_LANGUAGES[language].dialects).flatMap(
      ({mechanism}) =>
        'parser' in mechanism ? context.usedParsers.get(mechanism.parser) || [] : [],
    ),
  );

  const settings = [...eslintConfigEntriesWithSettings].reduce<Record<string, unknown>>(
    (result, eslintConfigEntry) =>
      eslintConfigEntry.settings ? mergeSettings(result, eslintConfigEntry.settings) : result,
    {},
  );

  const allIgnorePatterns = arrayUnique([
    ...ignorePatterns,
    ...getPatternsOfFilesEslintSkips(
      eslintConfigEntries.flatMap((eslintConfigEntry) => eslintConfigEntry.files || []),
    ),
  ]);

  // Tell the rules which parsers ESLint parses each file with. The files of the components get
  // both
  const parsersOverrides = [
    ...createOverridesForFilesOfEslintConfigEntries(
      (context.usedPackages.get('typescriptEslintParser') || []).flatMap(
        ({config: eslintConfigEntry, path}) =>
          path.startsWith('languageOptions') ? eslintConfigEntry : [],
      ),
      {globals: {[PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL]: 'off'}},
    ),
    ...createOverridesForFilesOfEslintConfigEntries(eslintConfigEntriesSettingComponentParsers, {
      globals: {[PARSED_BY_COMPONENT_PARSER_GLOBAL]: 'off'},
    }),
  ];

  // The overrides turning off, in the files of the flat config entries, the rules that the trait
  // turns off in the files of that kind
  const createOverridesTurningOffRules = (
    filesKind: Exclude<RuleTraitValues['disableInOxlint'], true | undefined>,
    eslintConfigEntriesMatchingFiles: readonly EslintFlatConfigEntry[],
  ) => {
    const rulesTurnedOff = Object.fromEntries(
      usedJsPluginRulesNames.flatMap(
        ({pluginPrefixCanonical, ruleName, oxlintPluginName, oxlintRuleName}) => {
          const oxlintFullRuleName = `${oxlintPluginName}/${oxlintRuleName}`;

          return ruleTraits.disableInOxlint[pluginPrefixCanonical]?.[ruleName] === filesKind &&
            // oxlint refuses a rule it does not know even when the rule is off
            knownOxlintFullRuleNames.has(oxlintFullRuleName)
            ? [[oxlintFullRuleName, 'off' as const]]
            : [];
        },
      ),
    );

    return Object.keys(rulesTurnedOff).length > 0
      ? createOverridesForFilesOfEslintConfigEntries(eslintConfigEntriesMatchingFiles, {
          rules: rulesTurnedOff,
        })
      : [];
  };

  return {
    config: {
      plugins: arrayUnique(Array.from(usedNativeRules.values(), ({plugin}) => plugin)),
      categories: OXLINT_RULE_CATEGORIES_OFF,
      ...(allIgnorePatterns.length > 0 && {ignorePatterns: allIgnorePatterns}),
      ...(Object.keys(settings).length > 0 && {settings}),
      ...((reportUnusedDisableDirectives || usedNativeRules.size > 0) && {
        options: {
          ...(reportUnusedDisableDirectives && {reportUnusedDisableDirectives}),
          ...(usedNativeRules.size > 0 && {typeAware: true}),
        },
      }),
      overrides: [
        ...(usedJsPluginRules.size > 0 ? parsersOverrides : []),
        ...overridesWithSources.map(({override}) => override),
        ...createOverridesTurningOffRules('componentFiles', [{files: [COMPONENT_FILES]}]),
        ...createOverridesTurningOffRules(
          'frameworkFiles',
          eslintConfigEntriesSettingComponentParsers,
        ),
        ...createOverridesTurningOffRules(
          'typedFiles',
          eslintConfigEntries.filter((eslintConfigEntry) =>
            isEslintConfigEntryWithTypeInformation(eslintConfigEntry),
          ),
        ),
      ],
    } satisfies OmitStrict<OxlintConfigUn, 'jsPlugins'>,
    plugins: oxlintPlugins,
    // The rules only get JSON from oxlint, which can't hold a function, for example
    settingsToInject: isJsonSafe(settings) ? null : settings,
  };
};

/**
 * Generates the oxlint config applying the rules `eslintConfig` applies with the same options, to
 * the files oxlint lints
 */
export const oxlintConfigInternal = async (
  options: EslintConfigUnOptions,
): Promise<OxlintConfigUn> => {
  const {config: oxlintConfig, plugins, settingsToInject} = await resolveOxlintConfig(options);

  const jsPlugins = await registerOxlintPlugins(
    new Map(
      Array.from(plugins, ([oxlintPluginName, oxlintPlugin]) => [
        oxlintPluginName,
        preparePluginForOxlint(oxlintPluginName, oxlintPlugin, settingsToInject),
      ]),
    ),
  );

  return {
    ...oxlintConfig,
    jsPlugins,
  };
};
