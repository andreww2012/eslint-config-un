import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as findUp from 'empathic/find';
import * as packageUtils from 'empathic/package';
import type {AgentName} from 'package-manager-detector';
import {LOCKS as packageManagerLockfilesReversed} from 'package-manager-detector/constants';
import ourPackageJson from '../../package.json' with {type: 'json'};
import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import type {LoadablePackagePrefix, PackageToLoadInfo, ParserPrefix} from '../loaders';
import type {Ms, Prettify, SetFieldType} from '../types';
import {
  allKeyed,
  arrayWithoutFalsy,
  attempt,
  exec,
  inspect,
  isArray,
  isObject,
  isPlainObject,
  mapMapValues,
  mapValues,
  omit,
  readAndParseJson,
  readFileSafe,
  sha256,
  traverseForEach,
} from '../utils';
import type {PackageRequester, UnConfigContext} from './shared';

// Source: https://github.com/eslint/eslint/blob/3822e1b768bb4a64b72b73b5657737a6ee5c8afe/lib/config/config-loader.js#L43
const ESLINT_FLAT_CONFIG_FILE_NAMES = [
  'eslint.config.js',
  'eslint.config.mjs',
  'eslint.config.cjs',
  'eslint.config.ts',
  'eslint.config.mts',
  'eslint.config.cts',
] as const;

/**
 * Returns the hash of the contents the ESLint config file has at the moment of the call
 */
// Reading the config file asynchronously could give contents that are newer than the options
export const getEslintConfigFileHash = (projectDirectory: string) => {
  const eslintConfigPath = findUp.any([...ESLINT_FLAT_CONFIG_FILE_NAMES], {cwd: projectDirectory});
  const [, contents] = attempt(() => (eslintConfigPath ? readFileSync(eslintConfigPath) : null));
  return contents ? sha256(contents) : null;
};

/**
 * Returns the cache directory of the project for this package, creating it if needed
 */
export const getCacheDirectory = (projectDirectory = process.cwd()) =>
  packageUtils.cache(ourPackageJson.name, {create: true, cwd: projectDirectory});

export interface CacheDataInFs<Serialized extends boolean = true> {
  configs: EslintFlatConfigEntry[];
  usedPlugins: readonly string[];
  disabledAutofixes: UnConfigContext['disabledAutofixes'];
  packageRequesters: Serialized extends true
    ? Record<string /* Package name */, readonly PackageRequester[]>
    : ReadonlyMap<string /* Package name */, ReadonlySet<PackageRequester>>;
  usedParsers: Serialized extends true
    ? Partial<Record<ParserPrefix, readonly string[] /* Config names */>>
    : ReadonlyMap<ParserPrefix, readonly string[] /* Config names */>;
  usedPackages: Serialized extends true
    ? Partial<
        Record<
          LoadablePackagePrefix,
          readonly Prettify<
            {configName: string} & SetFieldType<
              PackageToLoadInfo,
              'valueTransformFn',
              readonly [functionSource: string, scope?: unknown] | undefined
            >
          >[]
        >
      >
    : ReadonlyMap<
        LoadablePackagePrefix,
        readonly Prettify<{configName: string; path: string} & PackageToLoadInfo>[]
      >;
}

const resolveCacheFilePath = (context: UnConfigContext): string | undefined => {
  const cachePath = getCacheDirectory(context.projectDirectory);
  if (!cachePath) {
    context.logger.warn('Could not determine the cache path');
    return cachePath;
  }

  return path.join(cachePath, 'config.json');
};

interface CacheMetadata {
  key: string;
  date: string;
}

const LOCKFILES_PER_PACKAGE_MANAGER: Readonly<
  Partial<Record<AgentName, [lockfileName: string, packageManager: AgentName][]>>
> = Object.groupBy(
  Object.entries(packageManagerLockfilesReversed),
  ([, packageManager]) => packageManager,
);

/**
 * Serializes the options together with the values JSON can't hold, like functions
 */
const serializeOptions = (options: object) => {
  const seenObjectIndexes = new Map<object, number>();
  return JSON.stringify(options, (_key, value: unknown) => {
    if (typeof value === 'function' || typeof value === 'bigint') {
      return String(value);
    }

    if (typeof value !== 'object' || value == null) {
      return value;
    }

    const index = seenObjectIndexes.get(value);
    if (index != null) {
      return `#${index}`;
    }

    seenObjectIndexes.set(value, seenObjectIndexes.size);
    if (isArray(value)) {
      return value;
    }

    return isPlainObject(value)
      ? // Leaves the getters out without calling them, as they may load the rules of a plugin
        mapValues(Object.getOwnPropertyDescriptors(value), (property) => property.value as unknown)
      : inspect(value, {
          depth: Number.POSITIVE_INFINITY,
          maxArrayLength: Number.POSITIVE_INFINITY,
          maxStringLength: Number.POSITIVE_INFINITY,
        });
  });
};

// TODO more logging
const computeCacheKey = async (context: UnConfigContext) => {
  const cacheKey: string[] = [
    process.version,
    String(context.rootOptions.offlineMode),
    context.meta.environment,
    // The cached config might have paths based on it
    context.projectDirectory,
  ];

  const [serializationError, serializedOptions] = attempt(() =>
    serializeOptions(context.rootOptions),
  );
  if (serializationError != null) {
    context.logger.warn(
      'The config will not be reused from the cache, as the options cannot be serialized:',
      serializationError,
    );
  }

  const packageManagerInfo = context.meta.usedPackageManager;
  cacheKey.push(
    JSON.stringify(packageManagerInfo),
    context.nuxtAutoImports?.cacheKey || '',
    context.gitignore?.cacheKey || '',
    context.eslintConfigFileHash || '',
    // Without a hash of the options, a random value keeps the cache from being reused
    serializationError == null ? sha256(serializedOptions || '') : randomUUID(),
  );

  const packageJsonPath = packageUtils.up({cwd: context.projectDirectory});

  /* v8 ignore next Every known package manager has its lockfiles grouped */
  const lockfilePaths = (
    packageManagerInfo
      ? (LOCKFILES_PER_PACKAGE_MANAGER[packageManagerInfo.name] || []).map(
          ([lockfileName]) => lockfileName,
        )
      : []
  ).map((lockfileName) => findUp.file(lockfileName, {cwd: context.projectDirectory}));

  const {gitHeadHashResult, packageJsonContent, lockfileContent} = await allKeyed({
    gitHeadHashResult: exec('git', ['rev-parse', 'HEAD'], {throwOnNonZeroExitCode: false}).catch(
      (error: unknown) => {
        context.logger.warn('Error getting git HEAD hash:', error);
        return null;
      },
    ),
    packageJsonContent: packageJsonPath && readFileSafe(packageJsonPath, true),
    lockfileContent: Promise.all(
      // eslint-disable-next-line ts/await-thenable -- Fine: some values are promises
      lockfilePaths.map((lockfilePath) => (lockfilePath ? readFileSafe(lockfilePath, true) : null)),
    ).then((lockfileContents) => lockfileContents.find((content) => content != null)),
  });

  cacheKey.push(
    gitHeadHashResult
      ? gitHeadHashResult.exitCode
        ? String(gitHeadHashResult.exitCode)
        : gitHeadHashResult.stdout
      : '',
    ...[packageJsonContent, lockfileContent].map((content) => (content ? sha256(content) : '')),
  );

  return {
    cacheKey,
    hash: sha256(JSON.stringify(cacheKey)),
  };
};

const cacheKeysPerContext = new WeakMap<UnConfigContext, ReturnType<typeof computeCacheKey>>();

const getCacheKey = (context: UnConfigContext) => {
  const cacheKey = cacheKeysPerContext.get(context) || computeCacheKey(context);
  cacheKeysPerContext.set(context, cacheKey);
  return cacheKey;
};

interface CacheDataStoredInFs extends CacheDataInFs, CacheMetadata {}

// eslint-disable-next-line unicorn/consistent-boolean-name -- Acceptable
export const saveCacheToFs = async (
  context: UnConfigContext,
  cacheData: CacheDataInFs<false>,
): Promise<boolean> => {
  const cachePath = resolveCacheFilePath(context);
  if (!cachePath) {
    context.logger.warn('Could not determine cache path');
    return false;
  }

  const {hash: cacheKeyHash, cacheKey} = await getCacheKey(context);

  const dataToStore: CacheDataStoredInFs = {
    date: new Date().toISOString(),
    key: cacheKeyHash,
    ...cacheData,
    packageRequesters: Object.fromEntries(
      mapMapValues(cacheData.packageRequesters, (requesters) => [...requesters]),
    ),
    usedParsers: Object.fromEntries(cacheData.usedParsers),
    usedPackages: Object.fromEntries(
      mapMapValues(cacheData.usedPackages, (entries) =>
        entries.map((info) => ({
          ...omit(info, ['valueTransformFn', 'path']),
          property: arrayWithoutFalsy([info.path, info.property]).join('.'),
          ...(info.valueTransformFn && {
            valueTransformFn: [info.valueTransformFn.fn.toString(), info.valueTransformFn.scope],
          }),
        })),
      ),
    ),
  };

  let dataToStoreStringified: string;
  try {
    dataToStoreStringified = JSON.stringify(dataToStore);
  } catch (error) {
    context.logger.warn('Could not serialize configs to store in cache:', error);
    return false;
  }

  const unserializablePaths: (readonly [path: readonly PropertyKey[], value: unknown])[] = [];
  traverseForEach(dataToStore.configs, ({path: valuePath}, value: unknown) => {
    const isUnserializable =
      typeof value === 'function' || (isObject(value) && !isPlainObject(value));
    if (isUnserializable) {
      unserializablePaths.push([valuePath, value]);
    }
  });
  if (unserializablePaths.length > 0) {
    /* v8 ignore next A group produced by `Object.groupBy` is never empty */
    const unserializablePathsGrouped = Object.entries(
      Object.groupBy(
        unserializablePaths,
        (unserializablePath) =>
          // eslint-disable-next-line ts/no-non-null-assertion -- Safe
          unserializablePath[0][0]!,
      ),
    ).map((values) => ({
      configIndex: Number(values[0]),
      configName: dataToStore.configs.at(Number(values[0]))?.name,
      valuePaths: (values[1] || []).map(([valuePath]) => valuePath),
    }));
    context.logger.warn(
      `Could not serialize configs to store in cache because they contain unserializable data at paths:\n${unserializablePathsGrouped
        .map(
          ({configIndex, configName, valuePaths}) =>
            `Config #${configIndex} ${configName ? `"${configName}"` : /* v8 ignore next Every generated config is named */ '[unnamed]'}:\n${valuePaths
              .map((valuePath) => `  - ${valuePath.slice(1).join('.')}`)
              .join('\n')}`,
        )
        .join('\n')}`,
    );
    return false;
  }

  try {
    await fs.writeFile(cachePath, dataToStoreStringified, 'utf8');
    context.debug(`Saved configs to cache, date: ${dataToStore.date}, key: ${cacheKey.join(',')}`);
    return true;
  } catch (error) {
    context.logger.warn('Could not save cache data:', error);
    return false;
  }
};

const MAX_CACHE_VALID_MS = 3_600_000 satisfies Ms<'1h'>;

export const restoreCacheFromFs = async (
  context: UnConfigContext,
): Promise<CacheDataStoredInFs | null> => {
  const cachePath = resolveCacheFilePath(context);
  if (!cachePath) {
    context.logger.warn('Could not determine cache path');
    return null;
  }

  const {
    currentKey: {hash: cacheKey},
    cachedData,
  } = await allKeyed({
    currentKey: getCacheKey(context),
    cachedData: readAndParseJson<CacheDataStoredInFs>(cachePath),
  });

  if (
    cachedData?.key === cacheKey &&
    Date.now() < new Date(cachedData.date).getTime() + MAX_CACHE_VALID_MS
  ) {
    return cachedData;
  }

  return null;
};

interface CacheDataInMemory {
  config: EslintFlatConfigEntry[];

  /**
   * When the config was computed
   * @default new Date().toISOString()
   */
  date?: string;
}

interface CacheDataStoredInMemory extends CacheDataInMemory, CacheMetadata {
  date: string;
}

// eslint-disable-next-line no-shadow-restricted-names, sonar/no-globals-shadowing -- Safe extension
declare const globalThis: typeof global & {
  eslintConfigUnResolvedConfig?: CacheDataStoredInMemory;
};

export const saveCacheToMemory = async (
  context: UnConfigContext,
  {config, date = new Date().toISOString()}: CacheDataInMemory,
) => {
  const cacheKey = await getCacheKey(context);

  globalThis.eslintConfigUnResolvedConfig = {config, date, key: cacheKey.hash};
};

const isCacheFresh = (cacheMetadata: CacheMetadata): boolean =>
  Date.now() < new Date(cacheMetadata.date).getTime() + MAX_CACHE_VALID_MS;

export const restoreCacheFromMemory = async (context: UnConfigContext) => {
  const cacheKey = await getCacheKey(context);

  const configInMemory = globalThis.eslintConfigUnResolvedConfig;

  return configInMemory?.key === cacheKey.hash && isCacheFresh(configInMemory)
    ? configInMemory
    : null;
};
