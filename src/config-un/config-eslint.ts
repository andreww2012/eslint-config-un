import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import {generateFlatConfigEntryName, isUnFlatConfigEntry} from '../eslint/eslint-utils';
import {LOADABLE_PLUGIN_PREFIXES_LIST} from '../loaders';
import type {Prettify} from '../types';
import {
  type MaybeReadonlyArray,
  arrayFindDuplicates,
  arrayUnique,
  arrayWithoutFalsy,
  mapMapValues,
  maybeCall,
  pluralize,
  styleConfigName,
} from '../utils';
import {
  restoreCacheFromFs,
  restoreCacheFromMemory,
  saveCacheToFs,
  saveCacheToMemory,
} from './cache';
import {createConfigContext, resolveFlatConfigEntries} from './config';
import {resolveConfigAsyncData} from './resolve-config-async-data';
import {registerRuleReplacementSources} from './rule-replacements';
import type {
  EslintConfigUnInternalOptions,
  EslintConfigUnOptions,
  ExtraPluginsType,
} from './shared';

const PLUGINS_CONFIG_NAME = generateFlatConfigEntryName('plugins', {isGlobalSetup: true});

interface TestError {
  message: MaybeReadonlyArray<string>;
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
  const context = await createConfigContext(options, internalOptions);
  const {debug} = context;
  const {cacheConfigs, loadPluginsOnDemand} = context.rootOptions;

  debug(`Is config caching enabled: ${cacheConfigs}`);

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
      await saveCacheToMemory(context, {config: finalConfig, date: configFromFsCache.date});

      return finalConfig;
    }

    debug("Could not restore configs from cache - it's either stale or an error occurred");
  }

  const configsResolved = await resolveFlatConfigEntries(context);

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
    debug('Attempting to save resolved configs to file system cache');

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
      disabledAutofixes: context.disabledAutofixes,
      packageRequesters: context.packageRequesters,
      usedParsers: mapMapValues(context.usedParsers, (configs) =>
        configs.map((config) => config.name).filter((name) => typeof name === 'string'),
      ),
      usedPackages: mapMapValues(context.usedPackages, (usedPackagesInfo) =>
        usedPackagesInfo
          .map(({config, path: propertyPath, info}) => {
            const configName = config.name;
            /* v8 ignore next Every config using a package is named */
            if (!configName) {
              return null;
            }

            return {
              configName,
              path: propertyPath,
              ...info,
            };
          })
          .filter((value) => value != null),
      ),
    });
  }

  // Must be called after the file system cache is written
  modifyConfigs();

  if (cacheConfigs) {
    debug('Saving resolved configs to memory cache');
    // Other calls get the very same configs, so nothing may be changed in them after that
    await saveCacheToMemory(context, {config: configsResolved});
  }

  if (internalOptions.testMode) {
    /* v8 ignore next The config tester always finds something to report */
    return {
      configs: configsResolved,
      errors: testErrors || [],
    };
  }

  return configsResolved;
}
