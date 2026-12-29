import fs from 'node:fs';
import path from 'node:path';
import {renderTable} from 'console-table-printer';
import {getUserAgent} from 'package-manager-detector/detect';
import {satisfies} from 'verkit';
import ourPackageJson from '../../package.json' with {type: 'json'};
import {
  DISABLE_AUTOFIX_WITH_SLASH,
  type DisableAutofixPrefix,
  OFF,
  OPTIONAL_PEER_DEPENDENCIES,
} from '../constants';
import {eslintPluginVanillaRules} from '../eslint/eslint-shared';
import type {EslintFlatConfigEntry, EslintPlugin, EslintRuleEntry} from '../eslint/eslint-types';
import {
  disableAutofixForAllRulesInPlugin,
  disableRuleAutofix,
  getRuleNameAndPluginPrefixByFullName,
  getRuleSeverityFromEslintRuleEntry,
  mapPluginRules,
  removeRuleLanguagesFromPlugin,
  resolvePluginPrefix,
} from '../eslint/eslint-utils';
import {enableTypeAwareCache} from '../eslint/type-aware-cache';
import {createTypescriptNativeBackend} from '../eslint/typescript-native-backend';
import {
  type LoadablePackagePrefix,
  type LoadablePluginPrefix,
  type PackageToLoadInfo,
  type ParserPrefix,
  type PluginPrefix,
  castTsEslintTypedPlugin,
  packagesLoaders,
  parsersLoaders,
  pluginsLoaders,
} from '../loaders';
import {
  allKeyed,
  arrayPartition,
  arrayUnique,
  arrayWithoutFalsy,
  arrayify,
  callAll,
  capitalize,
  getByPath,
  interopDefault,
  isEmptyValue,
  isKeyIn,
  isNodeError,
  keyedBy,
  mapGetOrInsert,
  mapMapValues,
  mapValues,
  maybeCall,
  objectEntriesUnsafe,
  objectFromKeys,
  objectKeysUnsafe,
  pluralize,
  readAndParseJson,
  setByPath,
  styleConfigName,
  stylePackageName,
  stylePluginPrefix,
  styleRuleName,
  styleText,
  substringAfter,
  substringBefore,
} from '../utils';
import {fetchPackageInfo} from '../utils/package-detection';
import type {CacheDataInFs} from './cache';
import {withRuleReplacements} from './rule-replacements';
import type {EslintConfigUnOptions, PackageRequester, UnConfigContext} from './shared';

/**
 * Resolves the rules whose autofix `autofixDisabledGloballyFor` and the `autofixDisabled` trait
 * disable, with the canonical plugin prefixes.
 * With `withDefaults: false`, only `autofixDisabledGloballyFor` itself disables autofixes
 */
export const resolveAutofixDisabledGlobally = (
  context: UnConfigContext,
  {withDefaults = true}: {withDefaults?: boolean} = {},
) => {
  const autofixDisabledGloballyForRaw = context.rootOptions.autofixDisabledGloballyFor;
  const autofixDisabledGloballyFor: EslintConfigUnOptions['autofixDisabledGloballyFor'] =
    autofixDisabledGloballyForRaw === true ||
    (autofixDisabledGloballyForRaw === false
      ? {}
      : {
          ...autofixDisabledGloballyForRaw,
          rules: {
            ...(withDefaults && context.ruleTraits.autofixDisabled),
            ...autofixDisabledGloballyForRaw?.rules,
          },
        });

  const pluginsAutofixDisabledStatuses: Partial<Record<string, boolean>> =
    (typeof autofixDisabledGloballyFor === 'object' && autofixDisabledGloballyFor.plugins) || {};

  const rulesAutofixDisabledStatuses = mapValues(
    Object.groupBy(
      Object.entries(
        typeof autofixDisabledGloballyFor === 'object'
          ? autofixDisabledGloballyFor.rules || {}
          : {},
      ).map(([ruleName, isAutofixDisabled]) => ({
        ...getRuleNameAndPluginPrefixByFullName(context, ruleName),
        isAutofixDisabled,
      })),
      (item) => item.pluginPrefixCanonical,
    ),
    (rules = []): Partial<Record<string, boolean>> =>
      Object.fromEntries(
        rules.map(({ruleNameUnprefixed, isAutofixDisabled}) => [
          ruleNameUnprefixed,
          isAutofixDisabled,
        ]),
      ),
  );

  /**
   * Whether the autofix of every rule of the plugin is disabled, unless a rule says otherwise
   */
  const isAutofixDisabledForAllRules = (pluginPrefixCanonical: string) =>
    autofixDisabledGloballyFor === true ||
    pluginsAutofixDisabledStatuses[pluginPrefixCanonical] ||
    false;

  return {
    autofixDisabledGloballyFor,
    rulesAutofixDisabledStatuses,
    isAutofixDisabledForAllRules,
    isAutofixDisabled: (pluginPrefixCanonical: string, ruleName: string) =>
      rulesAutofixDisabledStatuses[pluginPrefixCanonical]?.[ruleName] ??
      isAutofixDisabledForAllRules(pluginPrefixCanonical),
  };
};

/**
 * Replaces ESLint's own rules whose autofix is disabled globally with their copies from the
 * `disable-autofix` plugin
 */
// ESLint refuses to register another implementation of its own rules under the same names
export const replaceVanillaRulesWithDisabledAutofix = (
  context: UnConfigContext,
  configs: readonly EslintFlatConfigEntry[],
) => {
  const {isAutofixDisabled} = resolveAutofixDisabledGlobally(context);
  const ruleNames = Object.keys(context.fixableRulesPerPlugin[''] || {}).filter((ruleName) =>
    isAutofixDisabled('', ruleName),
  );
  const enabledRuleNames = new Set<string>();

  configs.forEach((config) => {
    const ruleNamesToReplace = ruleNames.filter((ruleName) => config.rules?.[ruleName] != null);
    if (ruleNamesToReplace.length === 0) {
      return;
    }

    const rules: Partial<Record<string, EslintRuleEntry>> = {...config.rules};
    ruleNamesToReplace.forEach((ruleName) => {
      const ruleEntry = rules[ruleName];
      const isEnabled = getRuleSeverityFromEslintRuleEntry(ruleEntry) !== OFF;
      const copyName = `${DISABLE_AUTOFIX_WITH_SLASH}${ruleName}`;

      // A rule entry may have already replaced the rule with the copy, or turned both of them off
      if (isEnabled || rules[copyName] == null) {
        rules[copyName] = ruleEntry;
      }

      Reflect.deleteProperty(rules, ruleName);
      if (isEnabled) {
        enabledRuleNames.add(ruleName);
      }
    });
    config.rules = rules;
  });

  if (enabledRuleNames.size > 0) {
    context.disabledAutofixes[''] = arrayUnique([
      ...(context.disabledAutofixes[''] || []),
      ...enabledRuleNames,
    ]);
  }
};

const PACKAGE_REQUESTER_RENDERERS = {
  config: (configKeys) =>
    `${configKeys.map((configKey) => styleConfigName(configKey)).join(', ')} ${pluralize(configKeys.length, 'config')}`,
  option: (optionNames) =>
    `${optionNames.map((optionName) => styleText('cyan', optionName)).join(', ')} ${pluralize(optionNames.length, 'option')}`,
  package: (packageNames) =>
    `a dependency of ${packageNames.map((packageName) => stylePackageName(packageName)).join(', ')}`,
} as const satisfies Record<string, (names: readonly string[]) => string>;

const collator = new Intl.Collator();

// Without the flag, pnpm and Yarn Classic refuse to add a dependency to the root of a workspace
const resolveWorkspaceRootFlag = async (
  packageManager: UnConfigContext['meta']['usedPackageManager'],
) => {
  if (packageManager?.name === 'pnpm') {
    return fs.existsSync(path.join(process.cwd(), 'pnpm-workspace.yaml')) ? '-w' : null;
  }

  if (packageManager?.agent === 'yarn') {
    const packageJson = await readAndParseJson<{workspaces?: unknown}>(
      path.join(process.cwd(), 'package.json'),
    );
    return packageJson?.workspaces == null ? null : '-W';
  }

  return null;
};

const INSTALLATION_COMMAND_PARTS_BY_PACKAGE_MANAGER: Readonly<
  Record<
    NonNullable<UnConfigContext['meta']['usedPackageManager']>['name'],
    {subcommand?: 'add' | 'i'; dev?: string; exact?: string}
  >
> = {
  aube: {subcommand: 'add'},
  bun: {dev: '--dev', exact: '--exact'},
  deno: {subcommand: 'add', dev: '--dev'},
  npm: {},
  nub: {},
  pnpm: {},
  upm: {subcommand: 'add', dev: '--dev', exact: '--exact'},
  vlt: {},
  yarn: {subcommand: 'add', dev: '--dev', exact: '--exact'},
};

const checkIfModuleCorrectlyLoaded = async (
  moduleResult: {packageName: string; module: unknown} | null,
) => {
  const plugin = moduleResult?.module;
  if (moduleResult && isKeyIn(moduleResult.packageName, OPTIONAL_PEER_DEPENDENCIES)) {
    const installedPluginVersion = plugin
      ? (await fetchPackageInfo(moduleResult.packageName))?.versions.full
      : null;
    const versionRange = OPTIONAL_PEER_DEPENDENCIES[moduleResult.packageName];
    if (!plugin || (installedPluginVersion && !satisfies(installedPluginVersion, versionRange))) {
      return {
        name: moduleResult.packageName,
        versionRange,
        ...(installedPluginVersion && {installedVersion: installedPluginVersion}),
      };
    }
  }

  return null;
};

const PANDA_CONFIG_NOT_FOUND_ERROR_CODE = 'ERR_PANDA_CONFIG_NOT_FOUND';

const VERSION_IN_OUR_PEER_DEPENDENCIES_PREFIX_REGEX = /^(?:\^|~)/;

const generateInstallationCommand = (
  packageManagerName: string | null,
  workspaceRootFlag: string | null,
  packageNames: readonly string[],
  isExact = false,
) => {
  const {
    subcommand = 'i',
    dev = '--save-dev',
    exact = '--save-exact',
  } = (packageManagerName != null &&
    isKeyIn(packageManagerName, INSTALLATION_COMMAND_PARTS_BY_PACKAGE_MANAGER) &&
    INSTALLATION_COMMAND_PARTS_BY_PACKAGE_MANAGER[packageManagerName]) ||
  {};
  return [
    packageManagerName || '<your package manager>',
    subcommand,
    dev,
    ...(isExact ? [exact] : []),
    ...(workspaceRootFlag ? [workspaceRootFlag] : []),
    // Deno before v2.8 requires the prefix
    ...(packageManagerName === 'deno'
      ? packageNames.map((packageName) => `npm:${packageName}`)
      : packageNames),
  ].join(' ');
};

/**
 * Turns the requesters of a single package into the reason it is needed, such as
 * "vue, svelte configs"
 */
const renderPackageRequesters = (requesters: ReadonlySet<PackageRequester> | undefined) => {
  const requestersByType = Object.groupBy(requesters || [], (requester) =>
    substringBefore(requester, ':'),
  );

  const reasons = objectKeysUnsafe(PACKAGE_REQUESTER_RENDERERS).flatMap((requesterType) => {
    const names = (requestersByType[requesterType] || [])
      .map((requester) => substringAfter(requester, ':'))
      .sort((nameA, nameB) => collator.compare(nameA, nameB));
    return names.length > 0 ? PACKAGE_REQUESTER_RENDERERS[requesterType](names) : [];
  });

  /* v8 ignore next Everything requested is requested by someone */
  return reasons.length > 0 ? reasons.join(', ') : styleText('gray', 'Unknown');
};

interface ResolveConfigAsyncDataOptions {
  usedPluginPrefixes: readonly string[];
  usedParserPrefixes: readonly ParserPrefix[];
  usedPackagesPrefixes: readonly LoadablePackagePrefix[];
}

export const resolveConfigAsyncData = async (
  context: UnConfigContext,
  options: ResolveConfigAsyncDataOptions | {cachedData: CacheDataInFs},
) => {
  const {debug, internalOptions, rootOptions} = context;
  const {extraPlugins = {}, loadPluginsOnDemand, typeInfoRules} = rootOptions;

  const typescriptNativeBackend = (() => {
    const {backend, runExternalCode} =
      (typeof typeInfoRules === 'object' && typeInfoRules.experimental) || {};
    return backend
      ? createTypescriptNativeBackend({backend, runExternalCode, debug, logger: context.logger})
      : null;
  })();

  if (typeof typeInfoRules === 'object' && typeInfoRules.experimental?.typeAwareCache) {
    try {
      enableTypeAwareCache({debug, typescript: await interopDefault(import('typescript'))});
    } catch (error) {
      context.logger.warn('The cache is not aware of type dependencies:', error);
    }
  }

  const cacheData = 'cachedData' in options ? options.cachedData : null;

  const packageRequesters: Map<string, Set<PackageRequester>> = cacheData
    ? new Map(
        Object.entries(cacheData.packageRequesters).map(([packageName, requesters]) => [
          packageName,
          new Set(requesters),
        ]),
      )
    : mapMapValues(context.packageRequesters, (requesters) => new Set(requesters));

  const {usedPluginPrefixes, usedParserPrefixes, usedPackagesPrefixes} =
    'cachedData' in options
      ? ({
          usedPluginPrefixes: options.cachedData.usedPlugins,
          usedParserPrefixes: objectKeysUnsafe(options.cachedData.usedParsers),
          usedPackagesPrefixes: objectKeysUnsafe(options.cachedData.usedPackages),
        } satisfies ResolveConfigAsyncDataOptions)
      : options;

  const cachedConfigsByName = keyedBy(cacheData?.configs || [], (config) => config.name);

  const packagesToManuallyInstallOrUpdate = new Map<
    string,
    {
      /** Note: may be empty */
      versionRange: string;
      installedVersion?: string;
    }
  >();

  const packagesBackingPlugins = new Set<string>();
  const configModifyFns: (() => void)[] = [];

  const loadPlugin = async (pluginPrefix: LoadablePluginPrefix) => {
    const loader = pluginsLoaders[pluginPrefix];
    try {
      return await loader(context);
    } catch (error) {
      const isOnlyLoadedWithEveryPlugin =
        loadPluginsOnDemand === false &&
        // The option itself is the only requester
        packageRequesters.get(loader.packageName)?.size === 1;
      // A project without a Panda config cannot load the plugin.
      // This must not break loading every plugin, unless something else requests this one
      if (
        isOnlyLoadedWithEveryPlugin &&
        isNodeError(error) &&
        error.code === PANDA_CONFIG_NOT_FOUND_ERROR_CODE
      ) {
        debug(
          `Plugin \`${stylePluginPrefix(pluginPrefix)}\` was not loaded, because no Panda config was found`,
        );
        return null;
      }

      throw error;
    }
  };

  const {loadedPluginsRaw, loadedPackages} = await allKeyed({
    loadedPluginsRaw: Promise.all(
      usedPluginPrefixes.map(async (pluginPrefix) => {
        const pluginResult = isKeyIn(pluginPrefix, pluginsLoaders)
          ? await loadPlugin(pluginPrefix)
          : extraPlugins[pluginPrefix]
            ? await Promise.resolve(maybeCall(extraPlugins[pluginPrefix])).then((module) => ({
                module: castTsEslintTypedPlugin(module),
              }))
            : null;
        if (pluginResult && 'packageName' in pluginResult) {
          const packageToInstall = await checkIfModuleCorrectlyLoaded(pluginResult);
          if (packageToInstall) {
            packagesToManuallyInstallOrUpdate.set(packageToInstall.name, packageToInstall);
            packagesBackingPlugins.add(packageToInstall.name);
          }
        }

        if (pluginPrefix) {
          const {plugins} = rootOptions;
          const isProvided =
            plugins != null &&
            isKeyIn(pluginPrefix, plugins) &&
            plugins[pluginPrefix]?.plugin != null;
          debug(
            `Plugin \`${stylePluginPrefix(pluginPrefix)}\` loaded${isProvided ? styleText('red', ' from the `plugins` option') : ''}, reason: ${loadPluginsOnDemand ? 'used in configs' : '`loadPluginsOnDemand` is set to `false`'}`,
          );
        }

        const plugin = pluginResult?.module;
        return plugin ? ([pluginPrefix, plugin] as const) : null;
      }),
    ),
    loadedParsers: Promise.all(
      usedParserPrefixes.map(async (parserPrefix) => {
        const parserResult = await parsersLoaders[parserPrefix](context);

        const packageToInstall = await checkIfModuleCorrectlyLoaded(parserResult);
        if (packageToInstall) {
          packagesToManuallyInstallOrUpdate.set(packageToInstall.name, packageToInstall);
        }

        const parser = parserResult.module as unknown;
        if (!parser) {
          return;
        }

        const configs = cacheData
          ? cacheData.usedParsers[parserPrefix]
              ?.map((configName) => cachedConfigsByName.get(configName))
              .filter((value) => value != null)
          : context.usedParsers.get(parserPrefix);
        configModifyFns.push(() => {
          configs?.forEach((config) => {
            config.languageOptions = {
              ...config.languageOptions,
              parser,
            };
          });
        });
      }),
    ),
    loadedPackages: Promise.all(
      usedPackagesPrefixes.map(async (packagePrefix) => {
        const packageResult = await packagesLoaders[packagePrefix](context);

        const packageToInstall = await checkIfModuleCorrectlyLoaded(packageResult);
        if (packageToInstall) {
          packagesToManuallyInstallOrUpdate.set(packageToInstall.name, packageToInstall);
        }

        const packageModule = packageResult.module;
        if (!packageModule) {
          return null;
        }

        return {
          packagePrefix,
          packageModule: typescriptNativeBackend?.wrapParser(packageModule) || packageModule,
        };
      }),
    ),
  });

  // Must be read only after the modules above were loaded: any of them might have failed to
  // resolve a dependency of its own. Nothing is cached when missing packages are found
  (cacheData ? new Map<string, ReadonlySet<string>>() : context.missingPackages).forEach(
    (packagesFailedToLoadIt, missingPackage) => {
      mapGetOrInsert(packagesToManuallyInstallOrUpdate, missingPackage, {versionRange: ''});

      const missingPackageRequesters = mapGetOrInsert(packageRequesters, missingPackage, new Set());
      packagesFailedToLoadIt.forEach((packageName) => {
        missingPackageRequesters.add(`package:${packageName}`);
      });
    },
  );

  if (packagesToManuallyInstallOrUpdate.size > 0) {
    const {usedPackageManager} = context.meta;
    const userAgent = getUserAgent();
    // Without a lockfile, the package manager running ESLint is the best guess. Its agent may
    // have a suffix like `yarn@berry`
    const packageManagerName =
      usedPackageManager?.name || (userAgent && substringBefore(userAgent, '@'));
    const workspaceRootFlag = await resolveWorkspaceRootFlag(usedPackageManager);
    const areColorsEnabled = styleText('cyan', ' ') !== ' ';

    const renderInstallationCommand = (packageNames: readonly string[], isExact?: boolean) =>
      styleText(
        'cyan',
        generateInstallationCommand(packageManagerName, workspaceRootFlag, packageNames, isExact),
      );

    arrayPartition(
      Array.from(packagesToManuallyInstallOrUpdate, ([name, item]) => ({...item, name})).sort(
        (a, b) => collator.compare(a.name, b.name),
      ),
      (item) => item.installedVersion != null,
    ).forEach((packages, index) => {
      if (packages.length === 0) {
        return;
      }

      const isUpdates = index === 0;
      const packageTypes = arrayWithoutFalsy(
        arrayPartition(packages, (item) => packagesBackingPlugins.has(item.name)).map(
          (packagesOfType, i) =>
            packagesOfType.length > 0 &&
            pluralize(packagesOfType.length, i === 0 ? 'plugin' : 'package'),
        ),
      ).join(' and ');

      context.logger[isUpdates ? 'warn' : 'fatal'](
        `${capitalize(packageTypes)} listed in optional peer dependencies ${pluralize(packages.length, 'was', 'were')} used, but ${isUpdates ? `${pluralize(packages.length, 'does', 'do')} not satisfy the supported version ${pluralize(packages.length, 'range')}` : `${pluralize(packages.length, 'is', 'are')} not installed`}. Please ${isUpdates ? 'update' : 'install'} ${pluralize(packages.length, 'it', 'them')} yourself or disable the corresponding ${pluralize(packages.length, 'config')}${isUpdates ? '' : ' to make this error disappear'}:
${renderTable(
  packages.map(({name, versionRange}) => ({
    Name: stylePackageName(name),
    'Required version range': versionRange
      ? styleText('green', versionRange)
      : styleText('gray', 'Unknown'),
    'Required by': renderPackageRequesters(packageRequesters.get(name)),
  })),
  {shouldDisableColors: !areColorsEnabled},
)}
${isUpdates ? 'Update' : 'Install'} ${pluralize(packages.length, 'it', 'them')} in the package that depends on ${stylePackageName(ourPackageJson.name)}, with:
${renderInstallationCommand(packages.map(({name}) => name))}
... with explicit version ranges:
${renderInstallationCommand(packages.map(({name, versionRange}) => `${name}@${versionRange || 'latest'}`))}
... or saving the exact installed versions:
${renderInstallationCommand(
  packages.map(({name}) => name),
  true,
)}
... with explicit minimal satisfying versions:
${renderInstallationCommand(
  packages.map(({name, versionRange}) =>
    versionRange
      ? `${name}@${versionRange.replace(VERSION_IN_OUR_PEER_DEPENDENCIES_PREFIX_REGEX, '')}`
      : name,
  ),
)}`,
      );
    });
  }

  const disableAutofixPluginsWithPrefixedMethod = objectEntriesUnsafe(
    (cacheData || context).disabledAutofixes,
  ).map(([pluginPrefix, ruleNames = []]) => ({
    pluginPrefix,
    ruleNames,
  }));

  const loadedPlugins: Partial<Record<PluginPrefix, EslintPlugin>> = mapValues(
    await withRuleReplacements(
      context,
      Object.fromEntries(loadedPluginsRaw.filter((value) => value != null)),
    ),
    (plugin) =>
      internalOptions.keepRuleMetaLanguages ? plugin : removeRuleLanguagesFromPlugin(plugin),
  );

  const loadedPackagesMap = Object.fromEntries(
    loadedPackages
      .filter((loadedPackage) => loadedPackage != null)
      .map((loadedPackage) => [loadedPackage.packagePrefix, loadedPackage.packageModule]),
  );

  const allPackageUses = cacheData
    ? objectEntriesUnsafe(cacheData.usedPackages).flatMap(([, packageUses = []]) =>
        packageUses
          .map(({configName, package: packagesToLoad, property, valueTransformFn}) => {
            const config = cachedConfigsByName.get(configName);
            if (!config) {
              return null;
            }

            return {
              config,
              path: property, // serialized `property` contains the full path
              info: {
                package: packagesToLoad,
                property,
                ...(valueTransformFn &&
                  (() => {
                    type ValueTransformFn = PackageToLoadInfo['valueTransformFn'] & {};

                    const functionBodyRaw = valueTransformFn[0];
                    const isStartsWithPropertyName = functionBodyRaw.startsWith(
                      `${'fn' satisfies keyof ValueTransformFn}(`,
                    );
                    const isRegularFunction =
                      isStartsWithPropertyName || functionBodyRaw.startsWith('function ');
                    const functionBody = `return (${isStartsWithPropertyName ? 'function ' : ''}${functionBodyRaw})${isRegularFunction ? '.call(this, ' : '('}...arguments_)`;

                    return {
                      valueTransformFn: {
                        fn:
                          // eslint-disable-next-line no-new-func, ts/no-implied-eval, un/no-type-assertion -- Restore a cached transform from trusted config code
                          new Function('...arguments_', functionBody) as ValueTransformFn['fn'],
                        ...('1' in valueTransformFn && {scope: valueTransformFn[1]}),
                      },
                    };
                  })()),
              } satisfies PackageToLoadInfo,
            };
          })
          .filter((value) => value != null),
      )
    : usedPackagesPrefixes.flatMap((packagePrefix) =>
        (context.usedPackages.get(packagePrefix) || []).map((packageUse) => ({
          ...packageUse,
          path: arrayWithoutFalsy([packageUse.path, packageUse.info.property]).join('.'),
        })),
      );

  configModifyFns.push(() => {
    allPackageUses.forEach(
      ({config, path: fullPath, info: {valueTransformFn, package: packagesToLoad}}) => {
        const loadedPackagesForConfig = objectFromKeys(
          arrayify(packagesToLoad),
          (packageId) => loadedPackagesMap[packageId],
        );

        setByPath(
          config,
          fullPath,
          valueTransformFn
            ? valueTransformFn.fn.call(
                valueTransformFn.scope,
                // @ts-expect-error Keys type is lost
                loadedPackagesForConfig,
                getByPath(config, fullPath),
              )
            : Object.keys(loadedPackagesForConfig).length === 1
              ? Object.values(loadedPackagesForConfig)[0]
              : /* v8 ignore next No config loads several packages without a transform */ loadedPackagesForConfig,
        );
      },
    );
  });

  const modifyConfigs = () => {
    callAll(...configModifyFns)();
  };

  const disableAutofixPlugin: EslintPlugin = {
    meta: {
      name: 'eslint-plugin-disable-autofix',
    },
    rules: objectEntriesUnsafe({
      ...loadedPlugins,
      '': eslintPluginVanillaRules,
    }).reduce<EslintPlugin['rules'] & {}>((acc, [pluginPrefixCanonical, plugin]) => {
      if (
        plugin &&
        (disableAutofixPluginsWithPrefixedMethod.some(
          (entry) => entry.pluginPrefix === pluginPrefixCanonical,
        ) ||
          internalOptions.disableAutofixForAllFixableRulesOnly)
      ) {
        const pluginPrefix = resolvePluginPrefix(context, pluginPrefixCanonical);
        debug(
          `Created a copy of \`${stylePluginPrefix(pluginPrefix || '<builtin>')}\` plugin's rules with \`disable-autofix\` prefix`,
        );
        return Object.assign(acc, disableAutofixForAllRulesInPlugin(pluginPrefix, plugin));
      }

      return acc;
    }, {}),
  };
  const {autofixDisabledGloballyFor, rulesAutofixDisabledStatuses, isAutofixDisabledForAllRules} =
    resolveAutofixDisabledGlobally(context);
  const plugins = internalOptions.disableAutofixForAllFixableRulesOnly
    ? /* v8 ignore next `disableAutofixForAllFixableRulesOnly` is not passed anywhere yet */ {}
    : Object.fromEntries(
        objectEntriesUnsafe(loadedPlugins).map(([pluginPrefixCanonical, plugin]) => {
          /* v8 ignore next The vanilla rules are not registered as a plugin */
          const pluginPrefix = resolvePluginPrefix(context, pluginPrefixCanonical);
          const pluginRulesAutofixDisabledStatuses =
            rulesAutofixDisabledStatuses[pluginPrefixCanonical] || {};

          if (
            !plugin ||
            (autofixDisabledGloballyFor !== true &&
              isEmptyValue(pluginRulesAutofixDisabledStatuses))
          ) {
            return [pluginPrefix, plugin];
          }

          const isAutofixDisabledForAllPluginRulesByDefault =
            isAutofixDisabledForAllRules(pluginPrefixCanonical);
          // The rules are selected by name, because checking `meta.fixable` here would load every
          // lazily loaded rule
          const rulesToDisableAutofixFor = Object.keys(
            /* v8 ignore next A plugin whose autofixes are disabled always has rules */
            plugin.rules || {},
          ).filter(
            (ruleName) =>
              pluginRulesAutofixDisabledStatuses[ruleName] ??
              isAutofixDisabledForAllPluginRulesByDefault,
          );

          if (rulesToDisableAutofixFor.length === 0) {
            return [pluginPrefix, plugin];
          }

          const rulesWithAutofixKept = Object.keys(pluginRulesAutofixDisabledStatuses).filter(
            (ruleName) => !pluginRulesAutofixDisabledStatuses[ruleName],
          );
          debug(
            `Globally disabling autofix for ${isAutofixDisabledForAllPluginRulesByDefault ? `${styleText('red', 'all rules')} in ${stylePluginPrefix(pluginPrefix)} plugin${rulesWithAutofixKept.length > 0 ? ` except for: ${rulesWithAutofixKept.map((ruleName) => styleRuleName(ruleName)).join(', ')}` : ''}` : `the following ${stylePluginPrefix(pluginPrefix)} plugin rules: ${rulesToDisableAutofixFor.map((ruleName) => styleRuleName(ruleName)).join(', ')}`}`,
          );

          return [
            pluginPrefix,
            {
              ...plugin,
              rules: mapPluginRules(
                /* v8 ignore next A plugin whose autofixes are disabled always has rules */
                plugin.rules || {},
                rulesToDisableAutofixFor,
                (rule) => (rule.meta?.fixable ? disableRuleAutofix(rule) : rule),
              ),
            } satisfies typeof plugin,
          ];
        }),
      );

  const allPlugins: EslintFlatConfigEntry['plugins'] & {} = {
    ...plugins,
    ['disable-autofix' satisfies DisableAutofixPrefix]: disableAutofixPlugin,
  };

  return {
    loadedPlugins,
    plugins: typescriptNativeBackend?.wrapPlugins(allPlugins) || allPlugins,
    disableAutofixPlugin,
    modifyConfigs,
  };
};
