import fs from 'node:fs/promises';
import path from 'node:path';
import consola from 'consola';
import pathe from 'pathe';
import {exec} from 'tinyexec';
import {arrayChunks, compareSemver, jsonParse, mapGetOrInsertComputed, parseSemver} from 'utilery';
import {pathExists, writeJsonFile} from 'utilery/server';
import {stringify as yamlStringify} from 'yaml';
import * as z from 'zod';
import type {PackageJson} from 'zod-package-json';
import {pluralize} from '../../src/utils';
import {formatTypescript} from './format';
import type {generateEslintPluginsRulesPresence} from './plugin-rules-presence';

export const DEFAULT_CONCURRENCY = 100;
export const DEFAULT_BATCH_SIZE = 100;

const NpmPackageInfoZod = z.union([
  z.object({
    error: z.string(),
  }),
  z.object({
    'dist-tags': z.object({latest: z.string()}),
    versions: z.record(z.string(), z.object({})),
    time: z.record(z.string(), z.iso.datetime()),
  }),
]);

export const fetchNpmPackageInfo = async (packageName: string) => {
  const response = await fetch(`https://registry.npmjs.org/${packageName}`);
  return response.ok
    ? NpmPackageInfoZod.parse(await response.json())
    : {error: `${response.status} ${response.statusText}`};
};

const KNOWN_NPM_PACKAGES_REQUIRING_OVERRIDE: readonly (
  | string
  | [override: string, version: string]
)[] = [
  ...['debug', 'jsx', 'hooks', 'react-hooks', 'react', 'react-dom', 'naming-convention'].map(
    (suffix) => `@eslint-react/eslint-plugin-${suffix}`,
  ),
  ['@typescript-eslint/experimental-utils@4.33.0', 'latest'],
  ['@graphql-eslint/parser@>=0.0.1 <0.0.2-0', '0.1.0'],
  '@local/eff', // Not found, dependency of `@eslint-react/eslint-plugin@3.0.0-next.74`
];
// Makes pnpm leave the dependency out: https://pnpm.io/settings/dependency-resolution#overrides
const DEFAULT_NPM_PACKAGE_OVERRIDE = '-';

/**
 * What to install instead of the dependencies that can't be installed, by the name with an optional
 * range.
 * The ones given without a replacement are left out
 */
export const createDependencyOverrides = (
  extraOverrides: readonly (readonly [dependency: string, replacement?: string])[] = [],
) =>
  new Map([
    ...KNOWN_NPM_PACKAGES_REQUIRING_OVERRIDE.map((dependency): [string, string] =>
      Array.isArray(dependency) ? dependency : [dependency, DEFAULT_NPM_PACKAGE_OVERRIDE],
    ),
    ...extraOverrides.map(([dependency, replacement]): [string, string] => [
      dependency,
      replacement || DEFAULT_NPM_PACKAGE_OVERRIDE,
    ]),
  ]);

// Installing thousands of packages may fail because of the network, or on file systems shared with
// a virtual machine
const INSTALLATION_ATTEMPTS = 3;

const PNPM_INSTALL_NOISE_LINE_REGEX = /^(?:Progress: |\s+WARN\s+)/;

const MISSING_DEPENDENCY_REGEXES: readonly RegExp[] = [
  /registry\.npmjs\.org\/(\S+): Not Found - 404/,
  /No matching version found for (\S+)/,
];

/**
 * The packages to retry the versions with that don't load next to the ones of this repository
 */
const FALLBACK_ENVIRONMENTS = [
  {eslint: '8.57.1', typescript: '5.4.5', '@typescript-eslint/parser': '7.18.0'},
  {eslint: '6.8.0', typescript: '3.9.10', '@typescript-eslint/parser': '2.34.0'},
] as const;

export type RulesPresence = ReturnType<typeof generateEslintPluginsRulesPresence>;

export interface PluginVersion {
  version: string;
  date: Date;
}

export const isPrerelease = (version: string) =>
  (parseSemver(version)?.prerelease?.length || 0) > 0;

/**
 * Tells when each rule was added, in the order the rules were added in
 */
export const mergeRulesPresenceResults = (
  rulesPresences: readonly RulesPresence[],
  pluginVersions: readonly PluginVersion[],
) => {
  const dates = new Map(pluginVersions.map(({version, date}) => [version, date]));
  const getTime = (version: string) => dates.get(version)?.getTime() || 0;
  const describeVersion = (version: string) => ({
    version,
    date: new Date(getTime(version)).toISOString().slice(0, 10),
  });

  const ruleMap = new Map<string, {versions: string[]; deprecatedVersions: string[]}>();

  rulesPresences.forEach(({rules}) => {
    rules.forEach(({ruleName, versions, deprecatedVersions}) => {
      const existing = mapGetOrInsertComputed(ruleMap, ruleName, () => ({
        versions: [],
        deprecatedVersions: [],
      }));
      existing.versions.push(...versions);
      existing.deprecatedVersions.push(...deprecatedVersions);
    });
  });

  return Array.from(ruleMap, ([ruleName, {versions, deprecatedVersions}]) => {
    // By date, since a lower version can be released later, like a backport to an older major
    const versionsByDate = versions.toSorted((a, b) => getTime(a) - getTime(b));
    const [firstVersion] = versionsByDate;
    const firstStableVersion = versionsByDate.find((version) => !isPrerelease(version));

    return {
      ruleName,
      ...(firstVersion &&
        firstVersion !== firstStableVersion && {first: describeVersion(firstVersion)}),
      ...(firstStableVersion && {stable: describeVersion(firstStableVersion)}),
      maxVersion: versions.toSorted(compareSemver).at(-1),
      totalVersions: versions.length,
      versions: versionsByDate,
      deprecatedVersions,
    };
  }).sort(({versions: [a = '']}, {versions: [b = '']}) => getTime(a) - getTime(b));
};

const findMissingDependency = (installationOutput: string) => {
  const dependency = MISSING_DEPENDENCY_REGEXES.map(
    (regex) => installationOutput.match(regex)?.[1],
  ).find((match) => match != null);
  return dependency == null ? null : decodeURIComponent(dependency);
};

/**
 * Installs the dependencies of a project, leaving out the ones that npm doesn't have anymore.
 * Returns the error, if any
 */
// A single missing dependency would otherwise fail the installation of all the versions of the
// plugin
const installDependencies = async (
  projectDirectory: string,
  packageName: string,
  overrides: Map<string, string>,
  attemptsLeft = INSTALLATION_ATTEMPTS,
): Promise<string | null> => {
  // This file also anchors the workspace root for the temp project. Without it, pnpm would walk up
  // and pick up the workspace settings of this repository
  await fs.writeFile(
    path.join(projectDirectory, 'pnpm-workspace.yaml'),
    yamlStringify({
      // The build scripts are not needed to read the rules, so skipping them must not be an error
      strictDepBuilds: false,
      ...(overrides.size > 0 && {overrides: Object.fromEntries(overrides)}),
    }),
    'utf8',
  );

  const {stdout, stderr, exitCode} = await exec(
    'pnpm',
    [
      'i',
      '--shamefully-hoist',
      'true',
      // In case modules directory format changes, do not require interactive confirmation as it is
      // unavailable
      '--config.confirmModulesPurge=false',
    ],
    {nodeOptions: {cwd: projectDirectory}},
  );
  if (exitCode === 0) {
    return null;
  }

  const installationOutput = `${stdout}\n${stderr}`;
  const missingDependency = findMissingDependency(installationOutput);
  if (
    missingDependency != null &&
    missingDependency !== packageName &&
    !missingDependency.startsWith(`${packageName}@`) &&
    !overrides.has(missingDependency)
  ) {
    consola.warn(`${missingDependency} is not on npm anymore, leaving it out...`);
    overrides.set(missingDependency, DEFAULT_NPM_PACKAGE_OVERRIDE);
    return await installDependencies(projectDirectory, packageName, overrides, attemptsLeft);
  }

  if (attemptsLeft > 1) {
    consola.warn('The installation failed, retrying...');
    return await installDependencies(projectDirectory, packageName, overrides, attemptsLeft - 1);
  }

  return installationOutput
    .split('\n')
    .filter((line) => line && !PNPM_INSTALL_NOISE_LINE_REGEX.test(line))
    .join('\n');
};

const generateRunnerScriptSource = ({
  packageName,
  projectDirectory,
  batches,
  concurrency,
}: {
  packageName: string;
  projectDirectory: string;
  batches: readonly (readonly PluginVersion[])[];
  concurrency: number;
}) => {
  const repositoryPath = pathe.relative(projectDirectory, pathe.join(import.meta.dirname, '../..'));

  return `
import {createRequire} from 'module';
import PQueue from 'p-queue';
import {generateEslintPluginsRulesPresence, loadPlugin} from '${repositoryPath}/scripts/shared/plugin-rules-presence';

globalThis.__dirname = globalThis.__filename = '';
globalThis.require = createRequire(import.meta.url);

const toStdout = process.stdout.write.bind(process.stdout);

/** @ts-expect-error Picks up the wrong overload */
process.stdout.write = (chunk, encodingOrCallback, callback) => {
  typeof encodingOrCallback === 'function' /** @ts-expect-error Same reason as above */
    ? encodingOrCallback()
    : callback?.();
  return true;
};

const batches: [string, string][][] = [
  ${batches.map((batch) => `[${batch.map(({version}) => `['${packageName}-${version}', '${version}']`).join(', ')}]`).join(',\n')}
];

const batchIndex = Number(process.argv[process.argv.indexOf('--batch') + 1]);
const batchVersions = batches[batchIndex]!;

const queue = new PQueue({concurrency: ${concurrency}});

const modules = await Promise.all(
  batchVersions.map(([name, version]) =>
    queue.add(() =>
      loadPlugin('${packageName}', (subpath = '') => import(name + subpath))
        .then((plugin) => ({plugin, version}))
        .catch((error: unknown) => ({error: JSON.stringify(error, Object.getOwnPropertyNames(error)), version})),
    ),
  ),
);

toStdout(JSON.stringify(generateEslintPluginsRulesPresence(modules), null, 2), () => process.exit());
`;
};

interface LoadingOptions {
  packageName: string;

  /**
   * Where to install the versions
   */
  projectDirectory: string;
  pluginVersions: readonly PluginVersion[];

  /**
   * Shared between the calls, since the dependencies missing from npm are added to it
   */
  overrides: Map<string, string>;
  skipInstallation?: boolean;

  /**
   * How many versions to import at the same time within a batch
   */
  concurrency?: number;

  /**
   * How many versions a single process imports, which limits the peak memory usage
   */
  batchSize?: number;
}

/**
 * Installs the versions of the plugin into a project of their own and reads their rules
 */
const loadPluginVersionsInEnvironment = async ({
  packageName,
  projectDirectory,
  pluginVersions,
  environment = {},
  overrides,
  skipInstallation,
  concurrency = DEFAULT_CONCURRENCY,
  batchSize = DEFAULT_BATCH_SIZE,
}: LoadingOptions & {environment?: Readonly<Record<string, string>>}) => {
  const dependencies: Record<string, string> = {
    'p-queue': '9.1.2',
    ...environment,
    ...Object.fromEntries(
      pluginVersions.map(({version}) => [
        `${packageName}-${version}`,
        `npm:${packageName}@${version}`,
      ]),
    ),
  };
  const generatedPackageJson: PackageJson = {
    name: `${packageName}--rules-finder`,
    version: '',
    type: 'module',
    dependencies,
  };
  await fs.mkdir(projectDirectory, {recursive: true});
  await writeJsonFile(path.join(projectDirectory, 'package.json'), generatedPackageJson);

  const areDependenciesInstalled = await Promise.all(
    Object.keys(dependencies).map(
      async (name) => await pathExists(path.join(projectDirectory, 'node_modules', name)),
    ),
  ).then((results) => results.every(Boolean));

  if (areDependenciesInstalled) {
    consola.log('Dependencies already installed, skipping installation.');
  } else if (skipInstallation) {
    consola.error(
      '--skip-installation was set but dependencies are not installed. Remove the flag to install them.',
    );
    return null;
  } else {
    consola.log('Installing dependencies...');
    const installationError = await installDependencies(projectDirectory, packageName, overrides);
    if (installationError != null) {
      consola.error(installationError);
      return null;
    }
  }

  const batches = arrayChunks(pluginVersions, batchSize);
  const runnerScriptPath = path.join(projectDirectory, 'run.ts');
  await formatTypescript(
    generateRunnerScriptSource({packageName, projectDirectory, batches, concurrency}),
  ).then((source) => fs.writeFile(runnerScriptPath, source, 'utf8'));

  const batchResults: RulesPresence[] = [];

  for (const [batchIndex, batchVersions] of batches.entries()) {
    const versionsCount = batchIndex * batchSize + batchVersions.length;
    consola.log(
      `Running batch ${batchIndex + 1}/${batches.length} (${versionsCount} ${pluralize(versionsCount, 'version')})...`,
    );

    const {
      stdout: batchStdout,
      stderr: batchStderr,
      exitCode: batchExitCode,
    } = await exec('node', [
      '--import',
      'tsx/esm',
      runnerScriptPath,
      '--batch',
      String(batchIndex),
    ]);

    // The result is printed right before exiting, so a crash after that is harmless. For example, a
    // native addon may abort the process if the worker thread loading it is stopped
    if (batchExitCode !== 0 && batchStdout.length === 0) {
      consola.error(`Batch ${batchIndex + 1}/${batches.length} failed:\n${batchStderr}`);
      return null;
    }

    batchResults.push(jsonParse<RulesPresence>(batchStdout));
  }

  return batchResults;
};

/**
 * Reads the rules of the versions of the plugin, retrying the ones that fail to load with older
 * packages next to them.
 * Returns `null` if the versions could not be installed or read at all
 */
export const loadPluginVersions = async (options: LoadingOptions) => {
  const rulesPresences = await loadPluginVersionsInEnvironment(options);
  if (!rulesPresences) {
    return null;
  }

  let errors = rulesPresences.flatMap((rulesPresence) => rulesPresence.errors);

  for (const [i, environment] of FALLBACK_ENVIRONMENTS.entries()) {
    const failedVersions = new Set(errors.map(({version}) => version));
    if (failedVersions.size === 0) {
      break;
    }

    consola.log(
      `Retrying ${failedVersions.size} ${pluralize(failedVersions.size, 'version')} with ESLint ${environment.eslint}...`,
    );
    const retryRulesPresences = await loadPluginVersionsInEnvironment({
      ...options,
      skipInstallation: false,
      projectDirectory: path.join(options.projectDirectory, `retry-${i + 1}`),
      pluginVersions: options.pluginVersions.filter(({version}) => failedVersions.has(version)),
      environment,
    });
    if (!retryRulesPresences) {
      continue;
    }

    rulesPresences.push(...retryRulesPresences);
    errors = retryRulesPresences.flatMap((rulesPresence) => rulesPresence.errors);
  }

  return {rulesPresences, errors};
};
