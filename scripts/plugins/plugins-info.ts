import {styleText} from 'node:util';
import {Worker} from 'node:worker_threads';
import {Data, DateTime, Duration, Effect, Semaphore} from 'effect';
import {HttpClient, HttpClientError, HttpClientRequest} from 'effect/http';
import * as packageFetcher from 'package-json';
import {type Ms, isEmptyValue} from 'utilery';
import * as z from 'zod';
import {
  type ExecuteAnyEslintPluginWorkerInitialData,
  type ExecuteAnyEslintPluginWorkerOutput,
  LoggerTag,
} from './shared';

let lastStatsFetchTimeMs = 0;

export class PackageMissingError extends Data.TaggedError('PackageMissingError')<{
  packageName: string;
}> {}

class PackageVersionNotFoundError extends Data.TaggedError('PackageVersionNotFoundError')<{
  packageName: string;
  message: string;
}> {}

class PackageFetchUnknownError extends Data.TaggedError('PackageFetchUnknownError')<{
  packageName: string;
  cause: unknown;
}> {}

export const fetchPackageMetadata = (packageName: string) =>
  Effect.gen(function* () {
    type PackageFetchError =
      | PackageMissingError
      | PackageVersionNotFoundError
      | PackageFetchUnknownError;

    const logger = yield* LoggerTag;
    const styledName = styleText('blueBright', packageName);

    logger.verbose(`Fetching package metadata: ${styledName}`);

    const packageMetadata = yield* Effect.tryPromise({
      try: () => packageFetcher.default(packageName, {fullMetadata: true}),
      catch: (error): PackageFetchError => {
        if (
          error instanceof packageFetcher.PackageNotFoundError ||
          (error instanceof Error &&
            error.message === "Cannot read properties of undefined (reading 'latest')")
        ) {
          logger.error(`Package ${styledName} not found`);
          return new PackageMissingError({packageName});
        }

        if (error instanceof packageFetcher.VersionNotFoundError) {
          logger.error(`Version ${styledName} not found: ${error.message}`);
          return new PackageVersionNotFoundError({packageName, message: error.message});
        }

        logger.error(`Error fetching ${styledName} package metadata:`, error);
        return new PackageFetchUnknownError({packageName, cause: error});
      },
    });

    logger.verbose(`✅ Package metadata fetched: ${styledName}`);

    return packageMetadata;
  });

const statsSemaphore = Semaphore.makeUnsafe(1);

const STATS_THROTTLE_INTERVAL_MS = 3000;

const throttleStats = Effect.gen(function* () {
  const now = Date.now();
  const timeSinceLastFetchMs = now - lastStatsFetchTimeMs;
  const waitTimeMs = STATS_THROTTLE_INTERVAL_MS - timeSinceLastFetchMs;

  if (waitTimeMs > 0) {
    yield* Effect.sleep(Duration.millis(waitTimeMs));
  }

  // eslint-disable-next-line require-atomic-updates -- The semaphore serializes access to this timestamp
  lastStatsFetchTimeMs = Date.now();
});

class PackageStatsFetchError extends Data.TaggedError('PackageStatsFetchError')<{
  packageName: string;
  cause: unknown;
}> {}

class PackageStatsParseError extends Data.TaggedError('PackageStatsParseError')<{
  packageName: string;
  cause: unknown;
}> {}

export const fetchPackageStats = (packageName: string) =>
  Semaphore.withPermit(statsSemaphore)(
    Effect.gen(function* () {
      yield* throttleStats;

      const logger = yield* LoggerTag;
      const httpClient = yield* HttpClient.HttpClient;
      const styledName = styleText('blueBright', packageName);

      logger.verbose(`Fetching package stats: ${styledName}`);

      const todayDateTime = yield* DateTime.now;
      const monthAgoDateTime = DateTime.subtract(todayDateTime, {months: 1});

      const todayDateIso = DateTime.formatIsoDate(todayDateTime);
      const monthAgoDateIso = DateTime.formatIsoDate(monthAgoDateTime);

      const statsUrl = `https://npm-stat.com/api/download-counts?package=${packageName}&from=${monthAgoDateIso}&until=${todayDateIso}`;

      const request = HttpClientRequest.get(statsUrl);

      const responseJson = yield* httpClient.execute(request).pipe(
        Effect.flatMap((response) => response.json),
        Effect.mapError((error) =>
          error instanceof HttpClientError.DecodeError
            ? new PackageStatsParseError({packageName, cause: error})
            : new PackageStatsFetchError({packageName, cause: error}),
        ),
      );

      const responseSchemaZod = z.strictObject({
        [packageName]: z.record(z.string(), z.int()),
      });

      const parseResult = yield* Effect.try({
        try: () => responseSchemaZod.parse(responseJson),
        catch: (error) => new PackageStatsParseError({packageName, cause: error}),
      });

      const packageStats = parseResult[packageName] || {};

      if (isEmptyValue(packageStats)) {
        logger.warn(
          `Package ${styledName} stats are empty, request URL was ${statsUrl}, response was:`,
          responseJson,
        );
      }

      logger.verbose(`✅ Package stats fetched: ${styledName}`);

      return packageStats;
    }),
  );

const ESLINT_PLUGIN_EXECUTION_TIMEOUT_MS = 300_000 satisfies Ms<'5m'>;

// TODO start executing packages in a separate process so that it won't crash the main process
const CRASHING_PACKAGES: ReadonlySet<string> = new Set(['@servicenow/eslint-plugin']);

export const executePackageAsEslintPlugin = (packageName: string) =>
  Effect.gen(function* () {
    const logger = yield* LoggerTag;
    const styledName = styleText('blueBright', packageName);

    logger.verbose(`Attempting to install & execute module: ${styledName}`);

    if (CRASHING_PACKAGES.has(packageName)) {
      logger.warn(`Skipping execution of ${styledName} package, it's known to be crashing`);
      return null;
    }

    return yield* Effect.tryPromise(
      () =>
        new Promise<ExecuteAnyEslintPluginWorkerOutput>((resolve, reject) => {
          const workerPath = new URL('./execute-any-eslint-plugin.worker.ts', import.meta.url);
          const worker = new Worker(
            `import('tsx/esm/api').then(({register}) => {register(); return import('${workerPath.href}')});`,
            {
              eval: true,
              workerData: {packageName} satisfies ExecuteAnyEslintPluginWorkerInitialData,
              stdout: false,
              stderr: false,
            },
          );

          const workerTimeoutTimer = setTimeout(() => {
            logger.verbose(
              `Executing module ${styledName} timed out after ${ESLINT_PLUGIN_EXECUTION_TIMEOUT_MS} ms`,
            );
            void worker.terminate().then(() => {
              reject(new Error(`Worker timed out after ${ESLINT_PLUGIN_EXECUTION_TIMEOUT_MS} ms`));
            });
          }, ESLINT_PLUGIN_EXECUTION_TIMEOUT_MS);

          worker.on('error', (error) => {
            clearTimeout(workerTimeoutTimer);
            reject(error);
            logger.warn(`Worker error while trying to execute module ${styledName}`, error);
          });

          worker.on('message', (message: ExecuteAnyEslintPluginWorkerOutput) => {
            clearTimeout(workerTimeoutTimer);

            if (message && 'error' in message) {
              logger.warn(
                `Error while executing package ${styledName}:`,
                styleText('gray', JSON.stringify(message.error)),
              );
            } else {
              if (message == null) {
                logger.warn(
                  `Package ${styledName} is probably not an ESLint plugin or module evaluation resulted in no exports`,
                );
              }

              logger.verbose(
                `✅ Package ${styledName} executed successfully:`,
                styleText('gray', JSON.stringify(message)),
              );
            }

            resolve(message);
          });
        }),
    );
  });
