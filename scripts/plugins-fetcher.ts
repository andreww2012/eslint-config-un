import path from 'node:path';
import {styleText} from 'node:util';
import {NodeFileSystem, NodeHttpClient} from '@effect/platform-node';
import {cli} from 'cleye';
import {Context, Effect, Layer, Ref} from 'effect';
import PQueue from 'p-queue';
import {type Storage as UnStorage, createStorage} from 'unstorage';
import unstorageFsDriver from 'unstorage/drivers/fs';
import {type Ms, type ObjectValues, isEmptyValue} from 'utilery';
import ourPackageJson from '../package.json' with {type: 'json'};
import {pluralize} from '../src/utils';
import {
  type EslintPluginsDb,
  readEslintPluginsDb,
  updateEslintPluginsDb,
} from './plugins/plugins-db';
import {
  PackageMissingError,
  executePackageAsEslintPlugin,
  fetchPackageMetadata,
  fetchPackageStats,
} from './plugins/plugins-info';
import {
  CACHE_BASE_PATH,
  EslintPluginsDbRefTag,
  LoggerTag,
  type PackageInfo,
  PackagesInfoStorageLayer,
  PackagesInfoStorageTag,
  createLoggerLayer,
  getActualDependencyNames,
  isLikelyEslintPlugin,
} from './plugins/shared';

// #region Effect Context Tags

class CliFlagsTag extends Context.Service<
  CliFlagsTag,
  {verbose: boolean; clear: boolean; deep: boolean}
>()('CliFlags') {}

class NewPackagesToCheckRefTag extends Context.Service<
  NewPackagesToCheckRefTag,
  Ref.Ref<Set<string>>
>()('NewPackagesToCheckRef') {}

class NewEslintPluginsCountRefTag extends Context.Service<
  NewEslintPluginsCountRefTag,
  Ref.Ref<number>
>()('NewEslintPluginsCountRef') {}

class TaskQueueTag extends Context.Service<TaskQueueTag, PQueue>()('TaskQueue') {}

class KnownMissingFromNpmPackagesTag extends Context.Service<
  KnownMissingFromNpmPackagesTag,
  UnStorage<true>
>()('KnownMissingFromNpmPackages') {}

class RuntimeLayerTag extends Context.Service<
  RuntimeLayerTag,
  Layer.Layer<
    | LoggerTag
    | CliFlagsTag
    | TaskQueueTag
    | EslintPluginsDbRefTag
    | NewPackagesToCheckRefTag
    | NewEslintPluginsCountRefTag
    | PackagesInfoStorageTag
    | KnownMissingFromNpmPackagesTag
  >
>()('RuntimeLayer') {}

// #endregion

const CACHED_DATA_FRESH_FOR_MS = 604800000 satisfies Ms<'1w'>;

// eslint-disable-next-line unicorn/consistent-boolean-name -- Fine
const SHOULD_REFETCH_ERRORED_PLUGIN_INFO_AFTER_MINIMUM_MS = 86400000 satisfies Ms<'1d'>;

const isInOurDependencies = (packageName: string) =>
  packageName in ourPackageJson.dependencies || packageName in ourPackageJson.devDependencies;

const updateEslintPluginsDbSafe = (packageName: string, meta: ObjectValues<EslintPluginsDb>) =>
  Effect.gen(function* () {
    const logger = yield* LoggerTag;
    const dbRef = yield* EslintPluginsDbRefTag;
    const db = yield* Ref.get(dbRef);

    if (!isLikelyEslintPlugin(packageName, db)) {
      return;
    }

    const styledPackageName = styleText('blueBright', packageName);

    const shouldSkip = Boolean(db[packageName]) || db[packageName] === meta;
    if (shouldSkip) {
      logger.verbose(`Saving ${styledPackageName} package info to the plugins DB skipped`);
      return;
    }

    logger.info(
      `Saving ${styledPackageName} package info to the plugins DB: ${styleText('gray', JSON.stringify(meta))}`,
    );
    yield* Ref.update(dbRef, (currentDb) => {
      currentDb[packageName] = meta;
      return currentDb;
    });
  });

const fetchPackageInfo = (packageName: string) =>
  Effect.gen(function* () {
    const logger = yield* LoggerTag;
    const flags = yield* CliFlagsTag;
    const newPackagesToCheckRef = yield* NewPackagesToCheckRefTag;
    const newEslintPluginsCountRef = yield* NewEslintPluginsCountRefTag;
    const packagesInfoStorage = yield* PackagesInfoStorageTag;
    const knownMissingFromNpmPackages = yield* KnownMissingFromNpmPackagesTag;

    const dbRef = yield* EslintPluginsDbRefTag;
    const db = yield* Ref.get(dbRef);

    const styledPackageName = styleText('blueBright', packageName);

    logger.verbose(`Fetching package info: ${styledPackageName}`);

    const isMissing = yield* Effect.promise(() => knownMissingFromNpmPackages.has(packageName));
    if (isMissing) {
      logger.verbose(`Package ${styledPackageName} is missing from npm, skipping`);
      yield* Effect.promise(async () => {
        await knownMissingFromNpmPackages.setItem(packageName, true);
      });
      yield* updateEslintPluginsDbSafe(packageName, {status: 'missing'});
      return null;
    }

    let cachedInfoInitial: PackageInfo | undefined;
    const cachedInfo = yield* Effect.promise(async () => {
      const storedInfo = await packagesInfoStorage.getItem(packageName);
      if (storedInfo == null) {
        return storedInfo;
      }

      cachedInfoInitial = storedInfo;

      if (Date.now() - new Date(storedInfo.updatedAt).getTime() > CACHED_DATA_FRESH_FOR_MS) {
        logger.warn(`Package ${styledPackageName} info fetched, but its info is stale`);
        return null;
      }

      if ('error' in storedInfo) {
        const dateShouldRefetchPackageAfter = new Date(
          new Date(storedInfo.updatedAt).getTime() +
            SHOULD_REFETCH_ERRORED_PLUGIN_INFO_AFTER_MINIMUM_MS +
            (43200000 satisfies Ms<'12h'>) * (storedInfo.consecutiveErrorsCount - 1),
        );
        const shouldRefetch = new Date() > dateShouldRefetchPackageAfter;
        if (shouldRefetch) {
          logger.info(
            `Package ${styledPackageName} will be re-fetched after an error happened during the previous attempt (${styleText('red', storedInfo.error)}) on ${styleText('blue', storedInfo.updatedAt)}`,
          );
        } else {
          logger.verbose(
            `Package ${styledPackageName} last time errored with error code ${styleText('red', storedInfo.error)}, but we won't attempt to re-fetch it until ${styleText('blue', dateShouldRefetchPackageAfter.toISOString())}`,
          );
        }

        return shouldRefetch ? null : storedInfo;
      }

      logger.verbose(`Fetching package info skipped, already exists: ${styledPackageName}`);
      return storedInfo;
    });

    if (cachedInfo && 'error' in cachedInfo) {
      return null;
    }

    const packageMetadata =
      cachedInfo?.metadata ||
      (yield* fetchPackageMetadata(packageName).pipe(
        Effect.catch((error) => {
          if (error instanceof PackageMissingError) {
            return Effect.promise(async () => {
              await knownMissingFromNpmPackages.setItem(packageName, true);
              return null;
            });
          }

          return Effect.succeed(null);
        }),
      ));
    if (packageMetadata == null) {
      yield* updateEslintPluginsDbSafe(packageName, {status: 'missing'});
      return null;
    }

    const allDependencies = new Set([
      ...getActualDependencyNames(packageMetadata.dependencies),
      ...getActualDependencyNames(packageMetadata.devDependencies),
      ...getActualDependencyNames(packageMetadata.peerDependencies),
      ...getActualDependencyNames(packageMetadata.optionalDependencies),
    ]);

    for (const dependencyPackageName of allDependencies) {
      const isEslintPlugin = isLikelyEslintPlugin(dependencyPackageName, db);
      const currentNewPackages = yield* Ref.get(newPackagesToCheckRef);
      const isMissingDependency = yield* Effect.promise(() =>
        knownMissingFromNpmPackages.has(dependencyPackageName),
      );

      if (
        isMissingDependency ||
        currentNewPackages.has(dependencyPackageName) ||
        dependencyPackageName in db ||
        (!isEslintPlugin && !flags.deep)
      ) {
        continue;
      }

      yield* Ref.update(newPackagesToCheckRef, (set) => {
        set.add(dependencyPackageName);
        return set;
      });

      const dependencyPriority = isEslintPlugin ? 2 : 0;
      // eslint-disable-next-line ts/no-use-before-define -- Break circular calls
      yield* queueFetchPackageInfo(dependencyPackageName, dependencyPriority);

      if (!isEslintPlugin) {
        continue;
      }

      const newCount = yield* Ref.updateAndGet(newEslintPluginsCountRef, (count) => count + 1);
      logger.info(
        `👀 Potentially new ESLint plugin found: https://npmx.dev/${styleText('green', dependencyPackageName)} (dependency of ${styleText('gray', packageName)}) (new in total: ${newCount})`,
      );
    }

    const isPackageLikelyEslintPlugin = isLikelyEslintPlugin(packageName, db);

    const isCachedInfoHasNoPluginInfo = cachedInfo?.eslintPluginInfo === undefined;
    const eslintPluginInfo =
      isPackageLikelyEslintPlugin && isCachedInfoHasNoPluginInfo
        ? yield* executePackageAsEslintPlugin(packageName).pipe(
            // @effect-diagnostics-next-line globalErrorInEffectFailure:off
            Effect.catch(() =>
              Effect.fail(
                new Error(
                  `An unexpected error occurred while executing ${packageName} package as an ESLint plugin`,
                ),
              ),
            ),
          )
        : null;

    if (
      isCachedInfoHasNoPluginInfo &&
      eslintPluginInfo &&
      'error' in eslintPluginInfo &&
      eslintPluginInfo.error.code === 'INSTALLATION'
    ) {
      yield* Effect.promise(() =>
        packagesInfoStorage.setItem(packageName, {
          updatedAt: new Date().toISOString(),
          error: 'PLUGIN_INSTALLATION',
          consecutiveErrorsCount:
            1 +
            (cachedInfoInitial && 'error' in cachedInfoInitial
              ? cachedInfoInitial.consecutiveErrorsCount
              : 0),
        }),
      );
      return null;
    }

    const shouldRefetchStats =
      cachedInfo != null && isEmptyValue(cachedInfo.stats) && isPackageLikelyEslintPlugin;
    if (shouldRefetchStats) {
      logger.info(`Attempting to refetch stats of ${styledPackageName}`);
    }

    const shouldFetchStats = (!cachedInfo || shouldRefetchStats) && isPackageLikelyEslintPlugin;

    const packageStats = shouldFetchStats
      ? yield* fetchPackageStats(packageName).pipe(
          Effect.catch((error) => {
            logger.warn(`Error fetching stats for ${styledPackageName}:`, error);
            return Effect.succeed(null);
          }),
        )
      : cachedInfo?.stats || null;
    if (shouldFetchStats && !packageStats) {
      return null;
    }

    const newPackagesToCheck = yield* Ref.get(newPackagesToCheckRef);

    if (
      (isPackageLikelyEslintPlugin && newPackagesToCheck.has(packageName)) ||
      db[packageName] === null
    ) {
      yield* updateEslintPluginsDbSafe(packageName, {
        status: packageMetadata.deprecated
          ? 'deprecated'
          : isInOurDependencies(packageName)
            ? 'added'
            : 'fetched',
      });
    }

    const packageInfo: PackageInfo = {
      updatedAt: new Date().toISOString(),
      metadata: packageMetadata,
      stats: packageStats,
      eslintPluginInfo,
    };

    if (!cachedInfo || shouldRefetchStats) {
      yield* Effect.promise(() => packagesInfoStorage.setItem(packageName, packageInfo));
    }

    return packageInfo;
  });

const queueFetchPackageInfo = (packageName: string, priority: number) =>
  Effect.gen(function* () {
    const taskQueue = yield* TaskQueueTag;
    const runtimeLayer = yield* RuntimeLayerTag;
    const adjustedPriority = isInOurDependencies(packageName) ? priority * 2 : priority;

    const runtimeLayerWithSelf = Layer.merge(
      runtimeLayer,
      Layer.succeed(RuntimeLayerTag, runtimeLayer),
    );

    void taskQueue.add(
      async () => {
        await Effect.runPromise(
          fetchPackageInfo(packageName).pipe(
            Effect.provide(Layer.mergeAll(runtimeLayerWithSelf, NodeHttpClient.layerUndici)),
            Effect.catch(() => Effect.void),
          ),
        );
      },
      {priority: adjustedPriority},
    );
  });

const argv = cli({
  strictFlags: true,
  flags: {
    verbose: {
      type: Boolean,
      default: false,
    },
    clear: {
      type: Boolean,
      default: false,
    },
    deep: {
      type: Boolean,
      default: false,
      description: 'Fetch all dependencies of dependencies, not already plugins',
    },
  },
});

const LoggerLayer = createLoggerLayer(argv.flags.verbose);
const CliFlagsLayer = Layer.succeed(CliFlagsTag, argv.flags);

const TASK_QUEUE_CONCURRENCY = 10;

const TaskQueueLayer = Layer.succeed(
  TaskQueueTag,
  new PQueue({concurrency: TASK_QUEUE_CONCURRENCY}),
);

const KnownMissingFromNpmPackagesLayer = Layer.succeed(
  KnownMissingFromNpmPackagesTag,
  createStorage<true>({
    driver: unstorageFsDriver({
      base: path.join(import.meta.dirname, CACHE_BASE_PATH, '../missing-from-npm-packages'),
    }),
  }),
);

const BaseLayer = Layer.mergeAll(
  LoggerLayer,
  CliFlagsLayer,
  TaskQueueLayer,
  PackagesInfoStorageLayer,
  KnownMissingFromNpmPackagesLayer,
);

const saveEslintPluginsDbPeriodically = Effect.gen(function* () {
  const logger = yield* LoggerTag;
  const dbRef = yield* EslintPluginsDbRefTag;

  return yield* Effect.forever(
    Effect.gen(function* () {
      yield* Effect.sleep('10 seconds');

      const db = yield* Ref.get(dbRef);

      logger.verbose('Saving ESLint plugins DB updates');

      yield* updateEslintPluginsDb(db).pipe(
        Effect.tap(() => Effect.sync(() => logger.verbose('Saved ESLint plugins DB updates'))),
        Effect.catch((error) => {
          logger.warn('Failed to save ESLint plugins DB updates:', error);
          return Effect.void;
        }),
      );
    }),
  );
});

const logQueueSizePeriodically = Effect.gen(function* () {
  const logger = yield* LoggerTag;
  const taskQueue = yield* TaskQueueTag;

  return yield* Effect.forever(
    Effect.gen(function* () {
      yield* Effect.sleep('10 seconds');
      logger.info(`Task queue size: ${styleText('blueBright', String(taskQueue.size))}`);
    }),
  );
});

const mainProgram = Effect.gen(function* () {
  const logger = yield* LoggerTag;
  const taskQueue = yield* TaskQueueTag;
  const cliFlags = yield* CliFlagsTag;
  const packagesInfoStorage = yield* PackagesInfoStorageTag;

  const eslintPluginsDb = yield* readEslintPluginsDb;
  const dbRef = yield* Ref.make(eslintPluginsDb);
  const newPackagesToCheckRef = yield* Ref.make(new Set<string>());
  const newEslintPluginsCountRef = yield* Ref.make(0);

  const db = yield* Ref.get(dbRef);

  const dbPluginsCount = Object.keys(db).length;
  logger.info(
    `${dbPluginsCount} ESLint ${pluralize(dbPluginsCount, 'plugin is', 'plugins are')} in the plugins DB`,
  );

  if (cliFlags.clear) {
    logger.info('Cache cleared');
    yield* Effect.promise(() => packagesInfoStorage.clear());
  }

  const refsLayer = Layer.mergeAll(
    Layer.succeed(EslintPluginsDbRefTag, dbRef),
    Layer.succeed(NewPackagesToCheckRefTag, newPackagesToCheckRef),
    Layer.succeed(NewEslintPluginsCountRefTag, newEslintPluginsCountRef),
  );

  const FullLayer = Layer.mergeAll(
    refsLayer,
    Layer.succeed(RuntimeLayerTag, Layer.merge(BaseLayer, refsLayer)),
  );

  for (const [packageName, packageInfo] of Object.entries(db)) {
    yield* queueFetchPackageInfo(packageName, packageInfo == null ? 3 : 1).pipe(
      Effect.provide(FullLayer),
    );
  }

  yield* Effect.forkChild(saveEslintPluginsDbPeriodically.pipe(Effect.provide(FullLayer)));
  yield* Effect.forkChild(logQueueSizePeriodically);

  yield* Effect.promise(() => taskQueue.onIdle());

  const finalDb = yield* Ref.get(dbRef);
  const newPackagesToCheck = yield* Ref.get(newPackagesToCheckRef);
  const dbSize = Object.keys(finalDb).length;
  const fetchedPackagesCount = dbSize + newPackagesToCheck.size;

  logger.info(
    `${fetchedPackagesCount} ${pluralize(fetchedPackagesCount, 'package')} info fetched: ${styleText('blueBright', String(dbSize))} known and ${styleText('green', String(newPackagesToCheck.size))} new`,
  );

  yield* updateEslintPluginsDb(finalDb);
});

const program = mainProgram.pipe(Effect.provide(Layer.mergeAll(BaseLayer, NodeFileSystem.layer)));

await Effect.runPromise(program);
