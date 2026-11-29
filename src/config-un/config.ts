import {isMainThread} from 'node:worker_threads';
import consola from 'consola';
import * as packageUtils from 'empathic/package';
import globals from 'globals';
import {createDebug} from 'obug';
import {detect as detectPackageManager} from 'package-manager-detector/detect';
import type {UnConfigs} from '../configs';
import type {ManifestConfigKey, UnConfigResults} from '../configs/index.gen';
import {CONFIG_MANIFESTS, CONFIG_ORDER, SUB_CONFIG_OPTIONS} from '../configs/manifests.gen';
import {withAllowDefaultProject} from '../configs/shared';
import {
  DEFAULT_GLOBAL_IGNORES,
  DISABLE_AUTOFIX,
  ERROR,
  GLOB_CJS_CTS_X,
  GLOB_CONFIG_FILES,
  GLOB_PLAIN_JS,
  OFF,
  PACKAGES_INSTALLED_THROUGH,
  PACKAGES_TO_GET_INFO_FOR,
  WARNING,
} from '../constants';
import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import {generateFlatConfigEntryName, isUnFlatConfigEntry} from '../eslint/eslint-utils';
import {
  LOADABLE_PLUGIN_PREFIXES_LIST,
  PLUGIN_PREFIXES_LIST,
  type PluginPrefix,
  pluginsLoaders,
} from '../loaders';
import type {Falsy, MaybePromise, OmitStrict, PartialDeep, Prettify} from '../types';
import {
  type MaybeArray,
  arrayFindDuplicates,
  arrayIncludes,
  arrayUnique,
  arrayWithoutFalsy,
  arrayify,
  assignDefaults,
  isInCi,
  isInEditor,
  isPlainObject,
  mapGetOrInsertComputed,
  mapMapValues,
  mapValues,
  maybeCall,
  objectEntriesUnsafe,
  objectFromEntriesUnsafe,
  omit,
  pluralize,
  readAndParseJson,
  styleConfigName,
  stylePluginPrefix,
  styleRuleName,
  styleText,
} from '../utils';
import {fetchProjectPackagesInfo} from '../utils/package-detection';
import {
  restoreCacheFromFs,
  restoreCacheFromMemory,
  saveCacheToFs,
  saveCacheToMemory,
} from './cache';
import {
  ConfigEntryBuilder,
  type ConfigEntryBuilderOptions,
  configIndexProperty,
} from './config-entry-builder';
import {
  getIsConfigEnabledByManifest,
  getPluginSettings,
  recordPackageRequester,
  registerUsedPlugin,
} from './config-utils';
import {
  type AnyConfigManifest,
  CASCADE_ANCHORS,
  type CascadeAnchor,
  type SubConfigOptionsTree,
} from './define-config';
import {resolveGitignore} from './gitignore';
import {
  getImportIntegrityRuleReplacements,
  withDefaultPackageRootDirectory,
} from './import-integrity';
import {resolveNuxtAutoImports} from './nuxt';
import {createRequestParsing, resolveParsingConfigs} from './parsing';
import {resolveConfigAsyncData} from './resolve-config-async-data';
import {
  isRuleReplacementSourcePlugin,
  registerRuleReplacementSources,
  resolveRuleReplacements,
} from './rule-replacements';
import {
  type ConfigsOptionResolved,
  ENVIRONMENTS,
  type Environment,
  type EslintConfigUnInternalOptions,
  type EslintConfigUnOptions,
  type ExtraPluginsType,
  type UnConfigContext,
  processUnOrFlatConfig,
} from './shared';

export function createConfigBuilder<Prefix extends PluginPrefix | null>(
  this: UnConfigContext,
  options: NoInfer<ConfigEntryBuilderOptions<ExtraPluginsType, Prefix> | boolean>,
  rulesPrefix: Prefix,
  isDisabledIfEmptyFiles = true,
) {
  const optionsResolved = typeof options === 'object' ? options : {};
  if (
    !options ||
    (isDisabledIfEmptyFiles &&
      Array.isArray(optionsResolved.files) &&
      optionsResolved.files.length === 0)
  ) {
    return null;
  }
  const configBuilder = new ConfigEntryBuilder<ExtraPluginsType, Prefix>(
    rulesPrefix,
    // TODO really needed?
    options && // eslint-disable-line ts/no-unnecessary-condition -- For extra safety
      typeof options === 'object'
      ? options
      : {},
    this,
  );
  this.configBuilders?.push(configBuilder);
  return configBuilder;
}

const PLUGINS_CONFIG_NAME = generateFlatConfigEntryName('plugins', {isGlobalSetup: true});

/**
 * Turns the Config or Sub-config set to a string, and every such Sub-config of it at any depth,
 * into the object form with only `files`
 */
const resolveConfigOptions = (configOptions: unknown): unknown => {
  if (typeof configOptions === 'string') {
    return {files: [configOptions]};
  }
  if (Array.isArray(configOptions)) {
    return configOptions.map((configOptionsItem) => resolveConfigOptions(configOptionsItem));
  }
  return isPlainObject(configOptions)
    ? mapValues(configOptions, (value, key) =>
        typeof key === 'string' && key.startsWith('config') ? resolveConfigOptions(value) : value,
      )
    : configOptions;
};

/**
 * The options of a Config or Sub-config with every Sub-config they leave unset turned on, at any
 * depth
 */
const enableUnsetSubConfigs = (
  options: boolean | object | undefined,
  subConfigOptions: SubConfigOptionsTree,
): boolean | object | undefined => {
  if (options === false || Object.keys(subConfigOptions).length === 0) {
    return options;
  }
  const optionsObject: Readonly<Record<string, unknown>> = isPlainObject(options) ? options : {};
  return {
    ...optionsObject,
    ...Object.fromEntries(
      Object.entries(subConfigOptions).map(([option, nestedSubConfigOptions]) => {
        const value = optionsObject[option];
        return [
          option,
          enableUnsetSubConfigs(
            value === false || isPlainObject(value) ? value : true,
            nestedSubConfigOptions,
          ),
        ];
      }),
    ),
  };
};

/**
 * Turns every Config and Sub-config set to a string into the object form with only `files`
 */
const resolveConfigsOption = <ExtraPlugins extends ExtraPluginsType>(
  configs: EslintConfigUnOptions<ExtraPlugins>['configs'],
) =>
  configs &&
  // eslint-disable-next-line un/no-type-assertion -- The type of each value can't be tied to its key here
  (mapValues(configs, resolveConfigOptions) as ConfigsOptionResolved<ExtraPlugins>);

interface TestError {
  message: MaybeArray<string>;
  severity: 'error' | 'warn';
}

export function eslintConfigInternal<const ExtraPlugins extends ExtraPluginsType>(
  options: EslintConfigUnOptions<ExtraPlugins>,
  internalOptions?: Prettify<EslintConfigUnInternalOptions & {testMode?: false}>,
): Promise<EslintFlatConfigEntry[]>;
export function eslintConfigInternal<const ExtraPlugins extends ExtraPluginsType>(
  options: EslintConfigUnOptions<ExtraPlugins>,
  internalOptions?: Prettify<EslintConfigUnInternalOptions & {testMode: true}>,
): Promise<{configs: EslintFlatConfigEntry[]; errors: TestError[]}>;
export async function eslintConfigInternal<const ExtraPlugins extends ExtraPluginsType>(
  options: EslintConfigUnOptions<ExtraPlugins>,
  internalOptions: EslintConfigUnInternalOptions = {},
): Promise<EslintFlatConfigEntry[] | {configs: EslintFlatConfigEntry[]; errors: TestError[]}> {
  const logger = consola.withTag('eslint-config-un');
  logger.addReporter({
    log(logObject) {
      if (logObject.type === 'fatal') {
        process.exit(1);
      }
    },
  });
  // TODO come up with better solution
  // Prevents logging the same messages when ESLint is run in the concurrent mode
  /* v8 ignore next Tests never run the generator off the main thread */
  if (!isMainThread) {
    logger.pauseLogs();
  }

  const debug = createDebug('eslint-config-un');

  debug('Initialization');

  const isTestMode = internalOptions.testMode ?? Boolean(process.env['ESLINT_CONFIG_UN_TEST_MODE']);

  if (
    isTestMode ||
    (internalOptions.disableWarnings ?? Boolean(process.env['ESLINT_CONFIG_UN_DISABLE_WARNINGS']))
  ) {
    debug('Warnings will not be printed');
    logger.level = 0; // Fatal and Error only
  }

  const environmentDetected: Environment = isInCi ? 'ci' : isInEditor() ? 'editor' : 'default';

  const environmentFromEnvVar = process.env['ESLINT_CONFIG_UN_ENVIRONMENT'];
  const isEnvironmentFromEnvVarValid =
    environmentFromEnvVar != null && arrayIncludes(ENVIRONMENTS, environmentFromEnvVar);
  if (environmentFromEnvVar && !isEnvironmentFromEnvVarValid) {
    logger.warn(
      `Ignoring ESLINT_CONFIG_UN_ENVIRONMENT environment variable: "${environmentFromEnvVar}" is not one of ${ENVIRONMENTS.join(', ')}`,
    );
  }
  const environmentBeforeOption = isEnvironmentFromEnvVarValid
    ? environmentFromEnvVar
    : environmentDetected;

  const environmentFromOption = maybeCall(options.environment, environmentBeforeOption);
  const environment = environmentFromOption || environmentBeforeOption;
  const environmentSource =
    environmentFromOption == null
      ? isEnvironmentFromEnvVarValid
        ? 'via ESLINT_CONFIG_UN_ENVIRONMENT environment variable'
        : null
      : 'via the option';
  debug(
    `Resolved \`environment\`: \`${environment}\`${
      environmentSource
        ? ` (${environmentSource}), the detected environment: \`${environmentDetected}\``
        : ' (detected)'
    }`,
  );

  const optionsResolved = {
    ...assignDefaults(options, {
      mode: 'app',
      extraConfigs: [],
      loadPluginsOnDemand: true,
      offlineMode: Boolean(process.env['ESLINT_CONFIG_UN_OFFLINE_MODE']),
    }),
    configs: resolveConfigsOption(options.configs),
    cacheConfigs:
      options.cacheConfigs ??
      (environment === 'editor' || Boolean(process.env['ESLINT_CONFIG_UN_CACHE_CONFIGS'])),
  };

  const {cacheConfigs} = optionsResolved;
  debug(`Is config caching enabled: ${cacheConfigs}`);

  const {isNuxtConfigDisabled, nuxtBuildDirectoryOption} = (() => {
    const vueConfigOptions = optionsResolved.configs?.vue;
    const nuxtConfigOptions =
      typeof vueConfigOptions === 'object' ? vueConfigOptions.configNuxt : undefined;
    return {
      isNuxtConfigDisabled: vueConfigOptions === false || nuxtConfigOptions === false,
      ...(typeof nuxtConfigOptions === 'object' && {
        nuxtBuildDirectoryOption: nuxtConfigOptions.buildDir,
      }),
    };
  })();

  const [
    usedPackageManager,
    fixableRulesPerPlugin,
    nuxtAutoImports,
    gitignore,
    closestPackageJson,
  ] = await Promise.all([
    detectPackageManager(),
    // The file may be absent since it's generated, and its generator script
    // executes this code
    import('../eslint-types-fixable-only.gen')
      .then((module) => module.FIXABLE_RULES_PER_PLUGIN)
      .catch(() => ({})),
    isNuxtConfigDisabled ? null : resolveNuxtAutoImports({buildDir: nuxtBuildDirectoryOption}),
    resolveGitignore(optionsResolved.gitignore),
    readAndParseJson(packageUtils.up()),
  ]);

  debug(`Detected package manager: ${usedPackageManager?.name || '<not detected>'}`);

  if (gitignore?.error != null) {
    logger.warn(`Could not generate the ignores from the gitignore files: ${gitignore.error}`);
  }
  debug(`Generated gitignore ignores: ${gitignore?.ignores?.length ?? '<none>'}`);

  const typeInfoRulesRaw = optionsResolved.typeInfoRules;
  const typeInfoRulesObject = typeof typeInfoRulesRaw === 'object' ? typeInfoRulesRaw : undefined;
  const typeInfoRulesUserMode =
    typeof typeInfoRulesRaw === 'string' ? typeInfoRulesRaw : typeInfoRulesObject?.mode;
  const typeInfoRulesResolved: UnConfigContext['typeInfoRulesResolved'] = {
    // `mode` is finalized later, after the `ts` config is loaded (see below)
    mode: typeInfoRulesUserMode || 'standalone',
  };
  if (typeInfoRulesObject?.ignores?.length) {
    typeInfoRulesResolved.ignores = typeInfoRulesObject.ignores;
  }
  if (typeInfoRulesObject?.parserOptions || typeInfoRulesObject?.allowDefaultProject?.length) {
    typeInfoRulesResolved.parserOptions = withAllowDefaultProject(
      typeInfoRulesObject.parserOptions || {},
      typeInfoRulesObject.allowDefaultProject,
    );
  }

  const {replacements: ruleReplacements, ruleTraits} = resolveRuleReplacements(
    optionsResolved,
    getImportIntegrityRuleReplacements(optionsResolved.useImportIntegrity),
  );

  const parsingRequests: UnConfigContext['parsingRequests'] = new Map();
  const context = Object.freeze({
    packagesInfo: {},
    rootOptions: optionsResolved,
    internalOptions,
    configsMeta: {},
    typeInfoRulesResolved,
    disabledAutofixes: {},
    ruleReplacements,
    ruleTraits,
    fixableRulesPerPlugin,
    usedPlugins: new Set(),
    packageRequesters: new Map(),
    usedParsers: new Map(),
    usedPackages: new Map(),
    missingPackages: new Map(),
    parsingRequests,
    requestParsing: createRequestParsing(parsingRequests),
    codeBlocksConfigs: [],
    meta: {
      usedPackageManager,
      environment,
      // TODO detect it per package?
      // In a monorepo, the closest `package.json` is usually the root
      // one, which then decides for every package
      isCommonjsPackage:
        isPlainObject(closestPackageJson) && closestPackageJson['type'] !== 'module',
    },
    nuxtAutoImports,
    gitignore,
    logger,
    debug,
    isTestMode,
    tests: [],
    createConfigBuilder,
    getPluginSettings,
    registerUsedPlugin,
    recordPackageRequester,
  } satisfies PartialDeep<Pick<UnConfigContext, 'packagesInfo' | 'configsMeta'>> &
    OmitStrict<
      UnConfigContext,
      'packagesInfo' | 'configsMeta'
    > as unknown as UnConfigContext<ExtraPlugins>); // eslint-disable-line un/no-type-assertion -- `packagesInfo` and `configsMeta` are filled in below

  if (cacheConfigs) {
    debug('Attempting to restore configs from memory cache');

    const configFromMemoryCache = await restoreCacheFromMemory(context);
    if (configFromMemoryCache) {
      debug('Successfully restored configs from memory cache');
      return configFromMemoryCache.config;
    }

    debug('Attempting to restore configs from file system cache');

    const configFromFsCache = await restoreCacheFromFs(context);
    if (configFromFsCache) {
      debug('Successfully restored configs from file system cache');

      const {plugins, modifyConfigs} = await resolveConfigAsyncData(context, {
        cachedData: configFromFsCache,
      });
      modifyConfigs();

      const pluginConfig = configFromFsCache.configs.find(
        (config) => config.name === PLUGINS_CONFIG_NAME,
      );
      if (pluginConfig) {
        pluginConfig.plugins = plugins;
      }

      const finalConfig = configFromFsCache.configs;

      debug('Saving config restored from the file system cache to memory');
      await saveCacheToMemory(context, {config: finalConfig});

      return finalConfig;
    }

    debug("Could not restore configs from cache - it's either stale or an error occurred");
  }

  const requiredPluginPrefixes = arrayUnique(
    Object.values(CONFIG_MANIFESTS).flatMap(({requires}) =>
      requires ? requires.pluginLoadable : [],
    ),
  );

  const [packagesInfo, loadablePluginsRaw] = await Promise.all([
    fetchProjectPackagesInfo(PACKAGES_TO_GET_INFO_FOR, {
      aliases: optionsResolved.packageAliases,
      installedThrough: PACKAGES_INSTALLED_THROUGH,
    }),
    Promise.all(
      requiredPluginPrefixes.map(async (pluginPrefix) => {
        const {packageName, module} = await pluginsLoaders[pluginPrefix](context);
        return [pluginPrefix, {packageName, isLoadable: module != null}] as const;
      }),
    ),
  ]);

  const loadablePlugins = new Map(loadablePluginsRaw);

  Object.assign(context.packagesInfo, packagesInfo satisfies UnConfigContext['packagesInfo']);

  const {
    extraConfigs,
    extraPlugins,
    ignores,
    files,
    plugins: pluginsOptions = {},
    loadPluginsOnDemand,
    offlineMode,
    useImportIntegrity,
    linterOptionsNoInlineConfig,
    linterOptionsReportUnusedDisableDirectives,
    linterOptionsReportUnusedInlineConfigs,
    noWarnings,
  } = optionsResolved;

  const pluginRenames = objectEntriesUnsafe(pluginsOptions).flatMap(
    ([pluginPrefix, pluginOptions]) =>
      pluginOptions?.prefix == null ? [] : [[pluginPrefix, pluginOptions.prefix] as const],
  );
  const renamedPluginPrefixes = new Set<string>(
    pluginRenames.map(([pluginPrefix]) => pluginPrefix),
  );
  const newPluginPrefixes = pluginRenames.map(([, newPrefix]) => newPrefix);
  const occupiedPluginPrefixes = new Set<string>(
    PLUGIN_PREFIXES_LIST.filter(
      (prefix) => prefix.length === 0 || !renamedPluginPrefixes.has(prefix),
    ),
  );
  const badPluginRenames = new Set<string>();
  newPluginPrefixes.forEach((newName) => {
    if (newName === DISABLE_AUTOFIX || occupiedPluginPrefixes.has(newName)) {
      badPluginRenames.add(newName);
    }
    occupiedPluginPrefixes.add(newName);
  });
  if (badPluginRenames.size > 0) {
    logger.fatal(
      `Invalid plugin renames: ${Array.from(badPluginRenames, (name) => styleText('red', name || styleText('italic', '<empty string>'))).join(', ')}. New names must not clash with the default plugin prefixes, have duplicates, be empty, or equal the reserved ${stylePluginPrefix(DISABLE_AUTOFIX)} prefix. If you happen to have a duplicate new prefix, please choose a different name. If you happen to rename some plugin to one of the default prefixes, you must also rename the plugin corresponding to that prefix.`,
    );
  }

  if (
    Object.keys(extraPlugins || {}).some(
      (extraPluginPrefix) =>
        arrayIncludes(PLUGIN_PREFIXES_LIST, extraPluginPrefix) ||
        newPluginPrefixes.includes(extraPluginPrefix),
    )
  ) {
    logger.fatal(
      'Invalid extra plugin prefixes: using built-in plugin prefixes or prefixes set via the `plugins` option is forbidden',
    );
  }

  const resolveManifestConfigEnablement = (configKey: keyof UnConfigs) => {
    const manifest = CONFIG_MANIFESTS[configKey];
    if (!manifest || configKey in context.configsMeta) {
      return;
    }

    const {enabledBy} = manifest;
    if (typeof enabledBy === 'object' && 'configDisabled' in enabledBy) {
      resolveManifestConfigEnablement(enabledBy.configDisabled);
    }
    context.configsMeta[configKey] = {
      enabled: getIsConfigEnabledByManifest.call(context, configKey, manifest, loadablePlugins),
    };
  };

  objectEntriesUnsafe(CONFIG_MANIFESTS).forEach(([configKey]) => {
    resolveManifestConfigEnablement(configKey);
  });

  const configResults: UnConfigResults = {
    astro: null,
    css: null,
    js: null,
    markdownPreferences: null,
    svelte: null,
    ts: null,
    vue: null,
  };

  /**
   * Runs a Config's `setup` on a context that records every config builder created through it, in
   * creation order, which is the order they are emitted in
   */
  // The recorder lives on its own context so that the Configs can be resolved concurrently
  const runConfigSetup = async (
    configKey: ManifestConfigKey,
    manifest: AnyConfigManifest,
    configOptions: Parameters<AnyConfigManifest['setup']>[1],
  ) => {
    const configBuilders: ConfigEntryBuilder<ExtraPlugins>[] = [];
    const packageRequester = `config:${configKey}` as const;
    const result = await manifest.setup(
      {
        ...context,
        configBuilders,
        packageRequester,
        requestParsing: createRequestParsing(parsingRequests, packageRequester),
      },
      // Otherwise the Sub-configs off by default are never checked
      context.isTestMode
        ? enableUnsetSubConfigs(configOptions, SUB_CONFIG_OPTIONS[configKey] || {})
        : configOptions,
      configResults,
    );
    return {result, configBuilders};
  };

  const setupManifestConfig = async (configKey: ManifestConfigKey) => {
    const manifest = CONFIG_MANIFESTS[configKey];
    if (!manifest || !context.configsMeta[configKey].enabled) {
      return [];
    }

    const {default: manifestWithSetup} = await manifest.load();
    const configOptions = context.rootOptions.configs?.[configKey];

    if (Array.isArray(configOptions)) {
      const setupResults = await Promise.all(
        configOptions.map((configOptionsItem, configIndex) =>
          runConfigSetup(configKey, manifestWithSetup, {
            ...configOptionsItem,
            [configIndexProperty]: configIndex,
          }),
        ),
      );
      return setupResults.flatMap(({configBuilders}) => configBuilders);
    }

    const {result, configBuilders} = await runConfigSetup(
      configKey,
      manifestWithSetup,
      configOptions,
    );
    if (configKey in configResults) {
      Object.assign(configResults, {[configKey]: result});
    }
    return configBuilders;
  };

  const configSetups = new Map<ManifestConfigKey, ReturnType<typeof setupManifestConfig>>();
  const loadManifestConfig = (configKey: ManifestConfigKey) =>
    mapGetOrInsertComputed(configSetups, configKey, setupManifestConfig);

  await loadManifestConfig('js');
  await Promise.all([
    loadManifestConfig('astro'),
    loadManifestConfig('vue'),
    loadManifestConfig('svelte'),
    loadManifestConfig('css'),
    loadManifestConfig('markdownPreferences'),
  ]);
  await loadManifestConfig('ts');

  if (typeInfoRulesUserMode == null) {
    context.typeInfoRulesResolved.mode =
      // The parser that `standalone` mode sets up can't load without TypeScript
      configResults.ts || context.packagesInfo.typescript == null ? 'splitOnly' : 'standalone';
  }

  context.typeInfoRulesResolved.typeAwareParsing = configResults.ts?.typeAwareParsing;

  const shouldMarkdownPreferencesConfigsGoAfterMarkdownConfigs =
    configResults.markdownPreferences?.optionsResolved.extendedMarkdownSyntax === true;

  const rootConfigBuilder = context.createConfigBuilder({}, '');
  rootConfigBuilder
    ?.addConfig(['config-files', {applyUserFilesAndIgnores: false}], {
      files: [...GLOB_CONFIG_FILES],
    })
    .disableAnyRule('node', 'no-unpublished-require')
    // Tools load config files only to run them, so global mutations there are intended
    .disableAnyRule('unicorn', 'no-top-level-side-effects');

  // According to ESLint docs: "If `ignores` is used without any other keys in the configuration
  // object, then the patterns act as global ignores <...> Patterns are added after the default
  // patterns, which are ["**/node_modules/", ".git/"]." -
  // https://eslint.org/docs/latest/use/configure/configuration-files#globally-ignore-files-with-ignores
  const globalIgnores = [
    ...(!Array.isArray(ignores) && ignores?.override ? [] : DEFAULT_GLOBAL_IGNORES),
    ...(Array.isArray(ignores) ? ignores : ignores?.files || []),
  ];
  debug(`Globally ignored files: ${JSON.stringify(globalIgnores)}`);

  type ConfigUnresolved = MaybeArray<
    EslintFlatConfigEntry | ConfigEntryBuilder<ExtraPlugins> | Falsy
  >;

  const cascadeAnchorEntries: Record<CascadeAnchor, readonly MaybePromise<ConfigUnresolved>[]> = {
    globalSetup: [
      (files?.length || 0) > 0 && {
        name: generateFlatConfigEntryName('files', {isGlobalSetup: true}),
        files,
      },
      globalIgnores.length > 0 && {
        name: generateFlatConfigEntryName('ignores', {isGlobalSetup: true}),
        ignores: globalIgnores,
      },
      gitignore?.ignores != null && {
        name: generateFlatConfigEntryName('ignores/gitignore', {isGlobalSetup: true}),
        ignores: gitignore.ignores,
      },
      ...(
        [
          [linterOptionsNoInlineConfig, 'noInlineConfig'],
          // Override ESLint's default value of `warn`
          [
            linterOptionsReportUnusedDisableDirectives ?? (noWarnings ? ERROR : null),
            'reportUnusedDisableDirectives',
          ],
          [linterOptionsReportUnusedInlineConfigs, 'reportUnusedInlineConfigs'],
        ] as const
      ).flatMap(([linterOptionConfigs, linterOptionName]) =>
        (typeof linterOptionConfigs === 'object'
          ? arrayify(linterOptionConfigs)
          : linterOptionConfigs == null
            ? []
            : [{value: linterOptionConfigs}]
        ).map((linterOptionConfig, linterOptionConfigIndex, resolvedLinterOptionConfigs) => {
          const valueInitial = linterOptionConfig.value;
          const hasFiles = (linterOptionConfig.files?.length || 0) > 0;
          const hasIgnores = (linterOptionConfig.ignores?.length || 0) > 0;
          // An `ignores`-only entry reads as "turn this option off for these paths", so they should
          // become `files`
          const shouldDisableForIgnoredPaths = !hasFiles && hasIgnores && valueInitial == null;

          const valueFinal = (() => {
            let result = shouldDisableForIgnoredPaths
              ? linterOptionName !== 'noInlineConfig' && 'off'
              : valueInitial;
            if (noWarnings && (result === 'warn' || result === WARNING)) {
              result = result === 'warn' ? 'error' : ERROR;
            }
            return result;
          })();
          const filesFinal = shouldDisableForIgnoredPaths
            ? linterOptionConfig.ignores
            : linterOptionConfig.files;

          return {
            name: generateFlatConfigEntryName(
              `linter-options/${linterOptionName}${resolvedLinterOptionConfigs.length > 1 ? `/${linterOptionConfigIndex}` : ''}`,
              {isGlobalSetup: true},
            ),
            ...(filesFinal?.length && {files: filesFinal}),
            ...(!shouldDisableForIgnoredPaths &&
              linterOptionConfig.ignores?.length && {ignores: linterOptionConfig.ignores}),
            // Always add `linterOptions` to avoid creating global ignore config
            linterOptions: {
              ...(valueFinal != null && {[linterOptionName]: valueFinal}),
            },
          };
        }),
      ),
      {
        name: generateFlatConfigEntryName('language-options', {isGlobalSetup: true}),
        languageOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
          parserOptions: {
            ecmaVersion: 'latest',
            ecmaFeatures: {
              jsx: true,
            },
            sourceType: 'module',
          },
        },
      },
      {
        name: generateFlatConfigEntryName('language-options/commonjs', {isGlobalSetup: true}),
        files: [GLOB_CJS_CTS_X, ...(context.meta.isCommonjsPackage ? [GLOB_PLAIN_JS] : [])],
        languageOptions: {
          globals: {
            ...globals.commonjs,
          },
        },
      },
      (useImportIntegrity || isRuleReplacementSourcePlugin(context, 'import-integrity')) && {
        name: generateFlatConfigEntryName('import-integrity', {isGlobalSetup: true}),
        // The plugin's rules exit the process without the settings
        settings: {
          'import-integrity': withDefaultPackageRootDirectory(
            pluginsOptions['import-integrity']?.settings,
          ),
        },
      },
    ],
    parsing: [],
    rootConfig: [rootConfigBuilder],
    userExtraConfigs: extraConfigs.flatMap((extraConfig, configIndex) => {
      const configName = generateFlatConfigEntryName(
        `extra-config/${extraConfig.name || `unnamed${configIndex}`}`,
      );
      const configResolveResult = processUnOrFlatConfig(
        {...context, packageRequester: 'option:extraConfigs'},
        {...extraConfig, name: configName},
        extraConfig.rules,
      );
      const extraConfigFinal: EslintFlatConfigEntry = {
        ...omit(extraConfig, ['rules']),
        ...(extraConfig.rules && {rules: configResolveResult.rules}),
        name: configName,
      };
      configResolveResult.removedRules.forEach((ruleName) => {
        extraConfigFinal.rules && Reflect.deleteProperty(extraConfigFinal.rules, ruleName);
      });
      return [extraConfigFinal, ...configResolveResult.extraConfigs];
    }),
  };

  const configsOrderResolved = shouldMarkdownPreferencesConfigsGoAfterMarkdownConfigs
    ? CONFIG_ORDER.flatMap((entry) =>
        entry === 'markdownPreferences'
          ? []
          : entry === 'markdown'
            ? ([entry, 'markdownPreferences'] as const)
            : entry,
      )
    : CONFIG_ORDER;

  const configsResolved: EslintFlatConfigEntry[] =
    // Kept grouped by cascade entry so that the `parsing` band, whose content is only known once
    // every Config has declared what it targets, can be filled in later without losing its place
    (
      await Promise.all(
        configsOrderResolved.map(
          async (entry) =>
            await (arrayIncludes(CASCADE_ANCHORS, entry)
              ? Promise.all(
                  // eslint-disable-next-line ts/await-thenable -- Most of the anchors contribute plain entries
                  cascadeAnchorEntries[entry],
                )
              : loadManifestConfig(entry)),
        ),
      )
    )
      .map((unresolvedConfigs) =>
        arrayWithoutFalsy(
          unresolvedConfigs
            .map((unConfigOrEntryBuilders) =>
              arrayify(unConfigOrEntryBuilders).map((configOrBuilder) =>
                configOrBuilder instanceof ConfigEntryBuilder
                  ? configOrBuilder.resolveAllConfigs()
                  : configOrBuilder,
              ),
            )
            .flat(2),
        ),
      )
      .flatMap((configs, cascadeIndex) =>
        configsOrderResolved[cascadeIndex] === 'parsing' ? resolveParsingConfigs(context) : configs,
      );

  const pluginPrefixesLoadedAnyway: readonly string[] =
    loadPluginsOnDemand === false
      ? LOADABLE_PLUGIN_PREFIXES_LIST
      : typeof loadPluginsOnDemand === 'object'
        ? loadPluginsOnDemand.alwaysLoad
        : [];
  pluginPrefixesLoadedAnyway.forEach((pluginPrefix) => {
    context.recordPackageRequester('plugin', pluginPrefix, 'option:loadPluginsOnDemand');
  });

  registerRuleReplacementSources(
    context,
    (pluginPrefix) =>
      context.usedPlugins.has(pluginPrefix) || pluginPrefixesLoadedAnyway.includes(pluginPrefix),
  );

  const usedPluginPrefixes = arrayUnique([
    // Sorting ensures that plugins will be present in the resulting config in the consistent order
    ...[...context.usedPlugins].sort(),
    ...pluginPrefixesLoadedAnyway,
  ]);
  const usedParserPrefixes = [...context.usedParsers.keys()];
  const usedPackagesPrefixes = [...context.usedPackages.keys()];

  const {plugins, loadedPlugins, modifyConfigs} = await resolveConfigAsyncData(context, {
    usedPluginPrefixes,
    usedParserPrefixes,
    usedPackagesPrefixes,
  });

  configsResolved.unshift({
    name: PLUGINS_CONFIG_NAME,
    plugins,
  });

  /* Offline mode */

  if (offlineMode) {
    const {requiresNetwork: rulesRequiringNetwork} = context.ruleTraits;
    debug(
      `Offline mode is active, the following ${rulesRequiringNetwork.length} ${pluralize(rulesRequiringNetwork.length, 'rule was', 'rules were')} disabled: ${rulesRequiringNetwork.map((ruleName) => styleRuleName(ruleName)).join(', ')}`,
    );

    configsResolved.push({
      name: generateFlatConfigEntryName('offline-mode'),
      rules: objectFromEntriesUnsafe(rulesRequiringNetwork.map((ruleName) => [ruleName, OFF])),
    });
  }

  /* Testing */

  /* v8 ignore start Only needed in the test mode */
  let testErrors: TestError[] | undefined;
  if (context.isTestMode) {
    const duplicateConfigNames = arrayFindDuplicates(
      arrayWithoutFalsy(configsResolved.map(({name}) => name)),
    );

    if (duplicateConfigNames.length > 0) {
      context.tests.push(
        `Duplicate config names found: ${duplicateConfigNames.map((configName) => styleConfigName(configName)).join(', ')}`,
      );
    }

    const errorMessages = context.tests
      .flatMap((testFn) => maybeCall(testFn, {plugins: loadedPlugins}))
      .filter((value) => value != null);

    errorMessages.forEach((errorMessage) => {
      if (typeof errorMessage === 'string') {
        (testErrors ||= []).push({message: errorMessage, severity: 'error'});
      } else {
        const {message, severity} = errorMessage;
        (testErrors ||= []).push({message, severity});
      }
    });
  }
  /* v8 ignore stop */

  debug(
    `Final config resolved: ${configsResolved.length} flat config ${pluralize(configsResolved.length, 'item')}`,
  );

  if (cacheConfigs) {
    debug('Attempting to save resolved configs to memory and file system cache');

    await saveCacheToMemory(context, {
      config: configsResolved,
    });

    const configsToCache = Array.from(configsResolved, (configItem) => {
      /* v8 ignore next Every generated config carries our name prefix */
      if (!isUnFlatConfigEntry(configItem)) {
        return configItem;
      }
      const result = {...configItem};
      if (result.name === PLUGINS_CONFIG_NAME) {
        delete result.plugins;
      }
      return result;
    });

    await saveCacheToFs(context, {
      configs: configsToCache,
      usedPlugins: usedPluginPrefixes,
      packageRequesters: context.packageRequesters,
      usedParsers: mapMapValues(context.usedParsers, (configs) =>
        configs.map((config) => config.name).filter((name) => typeof name === 'string'),
      ),
      usedPackages: mapMapValues(context.usedPackages, (usedPackagesInfo) =>
        usedPackagesInfo
          .map(({config, path, info}) => {
            const configName = config.name;
            /* v8 ignore next Every config using a package is named */
            if (!configName) {
              return null;
            }
            return {
              configName,
              path,
              ...info,
            };
          })
          .filter((value) => value != null),
      ),
    });
  }

  // Must be called after cache is written
  modifyConfigs();

  if (internalOptions.testMode) {
    /* v8 ignore next The config tester always finds something to report */
    return {
      configs: configsResolved,
      errors: testErrors || [],
    };
  }

  return configsResolved;
}
