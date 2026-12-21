// TODO: treat version from our `package.json` as latest
import fs from 'node:fs/promises';
import path from 'node:path';
import {styleText} from 'node:util';
import {cli} from 'cleye';
import consola from 'consola';
import {exec} from 'tinyexec';
import {
  arrayChunks,
  compareSemver,
  isEmptyValue,
  isSemverInRange,
  iterableCount,
  jsonParse,
  mapGetOrInsertComputed,
  parseSemver,
} from 'utilery';
import {pathExists, writeJsonFile} from 'utilery/server';
import {isValidRange} from 'verkit';
import {stringify as yamlStringify} from 'yaml';
import * as z from 'zod';
import type {PackageJson} from 'zod-package-json';
import {pluralize} from '../src/utils';
import type {generateEslintPluginsRulesPresence} from './shared';
import {formatTypescript} from './shared/format';

const logger = consola.withTag('rules-finder');

const NPM_PACKAGE_NAME_REGEX = /^(?:@[*\-0-9a-z~][*\-.0-9_a-z~]*\/)?[*\-0-9a-z~][*\-.0-9_a-z~]*$/;

const DEFAULT_CONCURRENCY = 100;
const DEFAULT_BATCH_SIZE = 100;

const isStringRegexValid = (regexp: string) => {
  try {
    // eslint-disable-next-line no-new -- Required
    new RegExp(regexp);
    return true;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return false;
    }

    throw error;
  }
};

const main = () => {
  const argv = cli({
    parameters: ['<package>'],
    strictFlags: true,
    booleanFlagNegation: true,
    flags: {
      range: {
        type: String,
        description: 'Specify a version range for the package',
      },
      overwrite: {
        type: Boolean,
        description: 'Overwrite project package.json if it exists',
        default: true,
      },
      override: {
        type: [String],
        description:
          'Package names that do not exist on npm anymore and should be overridden with `-` package, or, if specified after `|`, with that version or range',
        alias: 's',
      },
      ignore: {
        type: [String],
        description: 'Package version semver range(s) to skip the installation of',
        alias: 'i',
      },
      skipInstallation: {
        type: Boolean,
        description:
          'Skip dependency installation step even if dependencies appear to be missing (auto-skipped when already installed)',
      },
      concurrency: {
        type: Number,
        description: 'Maximum number of plugin versions to import concurrently within a batch',
        default: DEFAULT_CONCURRENCY,
      },
      batchSize: {
        type: Number,
        description:
          'Number of plugin versions per runner process invocation (limits peak memory usage)',
        default: DEFAULT_BATCH_SIZE,
      },
      ignorePrerelease: {
        type: [String],
        description: 'Regex(es) for prerelease versions to ignore',
      },
      unescapeRegexes: {
        type: Boolean,
        description:
          'If the passed regexes get additionally escaped by your shell, use this option to unescape them',
      },
    },
  });

  const {
    range: packageVersionsRange,
    overwrite: overwriteIfExists,
    ignore: ignoreVersions,
    override: overridePackagesRaw,
    skipInstallation,
    concurrency,
    batchSize,
    ignorePrerelease: ignorePrereleaseRegexStrings,
    unescapeRegexes,
  } = argv.flags;

  const errors: string[] = [];

  const invalidIgnoredPrereleaseRegexStrings = ignorePrereleaseRegexStrings.filter(
    (regexp) => !isStringRegexValid(regexp),
  );
  if (invalidIgnoredPrereleaseRegexStrings.length > 0) {
    errors.push(
      `Invalid ignored prerelease regex(es):\n${invalidIgnoredPrereleaseRegexStrings.join('\n')}`,
    );
  }

  const {package: packageName} = argv._;
  if (!NPM_PACKAGE_NAME_REGEX.test(packageName)) {
    errors.push(`Invalid package name: ${packageName}`);
  }

  if (packageVersionsRange && !isValidRange(packageVersionsRange)) {
    errors.push(`Invalid version range: ${packageVersionsRange}`);
  }

  const invalidIgnoredVersions = ignoreVersions.filter((version) => !isValidRange(version));
  if (invalidIgnoredVersions.length > 0) {
    errors.push(`Invalid ignored version ranges: ${invalidIgnoredVersions.join(', ')}`);
  }

  const invalidPackageNamesToOverride: string[] = [];
  const invalidPackageOverrides: string[] = [];
  if (invalidPackageNamesToOverride.length > 0) {
    errors.push(`Invalid package names to override: ${invalidPackageNamesToOverride.join(', ')}`);
  }

  if (invalidPackageOverrides.length > 0) {
    errors.push(`Invalid package overrides: ${invalidPackageOverrides.join(', ')}`);
  }

  if (errors.length > 0) {
    errors.forEach((error) => {
      logger.error(error);
    });
    return null;
  }

  const overridePackages = overridePackagesRaw.map((packageNameAndMaybeOverride) => {
    const [packageNameToOverride = '', override] = packageNameAndMaybeOverride
      .split('|')
      .map((part) => part.trim());
    if (!NPM_PACKAGE_NAME_REGEX.test(packageNameToOverride)) {
      invalidPackageNamesToOverride.push(packageNameToOverride);
    }

    if (override && !isValidRange(override)) {
      invalidPackageOverrides.push(override);
    }

    return {
      packageName: packageNameToOverride,
      override,
    };
  });

  const ignorePrereleaseRegexes = ignorePrereleaseRegexStrings.map((regexString) => {
    if (unescapeRegexes) {
      // eslint-disable-next-line no-param-reassign -- Fine
      regexString = regexString.replaceAll(String.raw`\\`, '\\');
    }

    return new RegExp(regexString);
  });

  return {
    packageName,
    packageVersionsRange,
    overwriteIfExists,
    ignoreVersions,
    overridePackages,
    skipInstallation,
    ignorePrereleaseRegexes,
    concurrency,
    batchSize,
  };
};

const mainResult = main();

if (!mainResult) {
  process.exit(1);
}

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

const getNpmPackageInfo = async (packageName: string) => {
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
const DEFAULT_NPM_PACKAGE_OVERRIDE = 'npm:-';

const PNPM_INSTALL_NOISE_LINE_REGEX = /^(?:Progress: |\s+WARN\s+)/;
const SLASH_REGEX = /\//g;

const mergeRulesPresenceResults = (
  rulesPresences: readonly ReturnType<typeof generateEslintPluginsRulesPresence>[],
): ReturnType<typeof generateEslintPluginsRulesPresence> => {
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

  return {
    rules: Array.from(ruleMap, ([ruleName, {versions, deprecatedVersions}]) => {
      versions.sort((a, b) => compareSemver(a, b));
      return {
        ruleName,
        minVersion: versions[0],
        maxVersion: versions.at(-1),
        totalVersions: versions.length,
        versions,
        deprecatedVersions,
      };
    }),
    errors: rulesPresences.flatMap(({errors}) => errors),
  };
};

// TODO remove the return type once this is fixed:
// https://github.com/sindresorhus/eslint-plugin-unicorn/issues/4105
// With the native TypeScript backends, the rule disabled below can't read an inferred promise
// type, which would leave the directive unused
// eslint-disable-next-line unicorn/consistent-boolean-name -- Acceptable
const run = async ({
  packageName,
  packageVersionsRange,
  overwriteIfExists,
  ignoreVersions,
  overridePackages,
  skipInstallation,
  ignorePrereleaseRegexes,
  concurrency,
  batchSize,
}: ReturnType<typeof main> & {}): Promise<boolean> => {
  const projectDirectory = path.join(import.meta.dirname, 'temp', packageName);
  const generatePathInProject = (...paths: readonly string[]) =>
    path.join(projectDirectory, ...paths);

  await fs.mkdir(projectDirectory, {recursive: true});

  const packageJsonPath = generatePathInProject('package.json');

  if (!overwriteIfExists && (await pathExists(packageJsonPath))) {
    logger.error(
      `Project's package.json already exists at ${packageJsonPath}. Use --no-overwrite to skip overwriting it.`,
    );
    return false;
  }

  const npmPackageInfo = await getNpmPackageInfo(packageName);
  if ('error' in npmPackageInfo) {
    logger.error(`Failed to fetch package info for ${packageName}: ${npmPackageInfo.error}`);
    return false;
  }

  const allVersions = Object.keys(npmPackageInfo.versions);

  const versionsIgnoredByRange: string[] = [];
  const versionsIgnoredByPrereleaseRegexes: string[] = [];
  const versionsSorted = allVersions
    .map((version, i) => {
      if (ignoreVersions.some((rangeToIgnore) => isSemverInRange(version, rangeToIgnore))) {
        versionsIgnoredByRange.push(version);
        return null;
      }

      const versionParsed = parseSemver(version);
      if (versionParsed) {
        const fullPrerelease = (versionParsed.prerelease || []).join('.');
        if (fullPrerelease && ignorePrereleaseRegexes.some((regex) => regex.test(fullPrerelease))) {
          versionsIgnoredByPrereleaseRegexes.push(version);
          return null;
        }
      }

      return {
        version,
        date: new Date(npmPackageInfo.time[version] || ''),
        symbol: `$${i}`,
      };
    })
    .filter((value) => value != null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .filter(({version}) => !packageVersionsRange || isSemverInRange(version, packageVersionsRange));

  const ignoredVersionsCount = allVersions.length - versionsSorted.length;
  logger.log(
    `${allVersions.length} ${pluralize(allVersions.length, 'version')} found${ignoredVersionsCount > 0 ? `, ${ignoredVersionsCount} ignored (${versionsIgnoredByRange.length} by range, ${versionsIgnoredByPrereleaseRegexes.length} by prerelease regexes)` : ''}`,
  );

  const pnpmOverrides: Record<string, string> = {
    ...Object.fromEntries(
      KNOWN_NPM_PACKAGES_REQUIRING_OVERRIDE.map((missingPackage) =>
        Array.isArray(missingPackage)
          ? missingPackage
          : [missingPackage, DEFAULT_NPM_PACKAGE_OVERRIDE],
      ),
    ),
    ...Object.fromEntries(
      overridePackages.map(({packageName: missingPackageName, override}) => [
        missingPackageName,
        override || DEFAULT_NPM_PACKAGE_OVERRIDE,
      ]),
    ),
  };

  const generatedPackageJson: PackageJson = {
    name: `${packageName}--rules-finder`,
    version: '',
    type: 'module',
    dependencies: {
      'p-queue': '9.1.2',
      ...Object.fromEntries(
        versionsSorted.map(({version}) => [
          `${packageName}-${version}`,
          `npm:${packageName}@${version}`,
        ]),
      ),
    },
  };
  // Written even when no overrides are needed, so that it anchors the workspace root for the temp
  // project. Without it, pnpm would walk up and pick up the workspace settings of this repository
  const pnpmWorkspaceYamlContent = yamlStringify(
    isEmptyValue(pnpmOverrides) ? {} : {overrides: pnpmOverrides},
  );
  const pnpmWorkspaceYamlPath = generatePathInProject('pnpm-workspace.yaml');

  await Promise.all([
    writeJsonFile(packageJsonPath, generatedPackageJson),
    fs.writeFile(pnpmWorkspaceYamlPath, pnpmWorkspaceYamlContent, 'utf8'),
  ]);

  const nodeModulesPath = generatePathInProject('node_modules');
  const areDependenciesInstalled = await Promise.all(
    Object.keys(generatedPackageJson.dependencies || {}).map(
      async (name) => await pathExists(path.join(nodeModulesPath, name)),
    ),
  ).then((results) => results.every(Boolean));

  if (skipInstallation === true && !areDependenciesInstalled) {
    logger.error(
      '--skip-installation was set but dependencies are not installed. Remove the flag to install them.',
    );
    return false;
  }

  if (areDependenciesInstalled) {
    logger.log('Dependencies already installed, skipping installation.');
  } else {
    logger.log('Installing dependencies...');

    const {stdout: dependencyInstallationOutput, exitCode: dependencyInstallationErrorCode} =
      await exec(
        'pnpm',
        [
          'i',
          '--shamefully-hoist',
          'true',
          '--config.confirmModulesPurge=false', // In case modules directory format changes, do not require interactive confirmation as it is unavailable
        ],
        {nodeOptions: {cwd: projectDirectory}},
      );

    if (dependencyInstallationErrorCode) {
      logger.error(
        dependencyInstallationOutput
          .split('\n')
          .filter((line) => line && !PNPM_INSTALL_NOISE_LINE_REGEX.test(line))
          .join('\n'),
      );
      return false;
    }
  }

  const extraDepth = iterableCount(packageName.matchAll(SLASH_REGEX));

  const batches = arrayChunks(versionsSorted, batchSize);

  const generateRunnerScriptSource = (allBatches: readonly (typeof versionsSorted)[]) => `
import {createRequire} from 'module';
import PQueue from 'p-queue';
import {interopDefault} from '${'../'.repeat(3 + extraDepth)}src/utils';
import {generateEslintPluginsRulesPresence} from '${'../'.repeat(2 + extraDepth)}shared';
import {EslintPlugin} from '${'../'.repeat(3 + extraDepth)}src/eslint/eslint-types';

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
  ${allBatches.map((batch) => `[${batch.map(({version}) => `['${packageName}-${version}', '${version}']`).join(', ')}]`).join(',\n')}
];

const batchIndex = Number(process.argv[process.argv.indexOf('--batch') + 1]);
const batchVersions = batches[batchIndex]!;

const queue = new PQueue({concurrency: ${concurrency}});

const modules = await Promise.all(
  batchVersions.map(([name, version]) =>
    queue.add(() =>
      interopDefault<Promise<EslintPlugin>>(import(name))
        .then((plugin) => ({plugin, version}))
        .catch((error: unknown) => ({error: JSON.stringify(error, Object.getOwnPropertyNames(error)), version})),
    ),
  ),
);

toStdout(JSON.stringify(generateEslintPluginsRulesPresence(modules), null, 2));
`;

  const runnerScriptPath = generatePathInProject('run.ts');

  await formatTypescript(generateRunnerScriptSource(batches)).then((source) =>
    fs.writeFile(runnerScriptPath, source, 'utf8'),
  );

  const batchResults: ReturnType<typeof generateEslintPluginsRulesPresence>[] = [];

  for (const [batchIndex, batchVersions] of batches.entries()) {
    const versionsCount = batchIndex * batchSize + batchVersions.length;
    logger.log(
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

    if (batchExitCode) {
      logger.error(`Batch ${batchIndex + 1}/${batches.length} failed:\n${batchStderr}`);
      return false;
    }

    batchResults.push(
      jsonParse<ReturnType<typeof generateEslintPluginsRulesPresence>>(batchStdout),
    );
  }

  const {rules: rulesInfo, errors: pluginLoadingErrors} = mergeRulesPresenceResults(batchResults);

  if (pluginLoadingErrors.length > 0) {
    console.warn(
      styleText(
        'red',
        `${pluginLoadingErrors.length} ${pluralize(pluginLoadingErrors.length, 'plugin')} failed to load:`,
      ),
    );
    pluginLoadingErrors.forEach(({error, version}) => {
      console.warn(`- Version ${version}:`, error);
    });
  }

  const hasIssues =
    versionsIgnoredByRange.length > 0 ||
    versionsIgnoredByPrereleaseRegexes.length > 0 ||
    pluginLoadingErrors.length > 0;

  const latestVersion = npmPackageInfo['dist-tags'].latest;
  const issuesContents: string = hasIssues
    ? [
        ...(versionsIgnoredByRange.length > 0
          ? [
              '### ⚠️ Versions that were ignored by range\n',
              ...versionsIgnoredByRange.map(
                (version) =>
                  `- [\`${version}\`](https://socket.dev/npm/package/${packageName}/diff/${version})`,
              ),
              '',
            ]
          : []),
        ...(versionsIgnoredByPrereleaseRegexes.length > 0
          ? [
              '### ⚠️ Versions that were ignored by prerelease regexes\n',
              ...versionsIgnoredByPrereleaseRegexes.map((version) => `- \`${version}\``),
              '',
            ]
          : []),
        ...(pluginLoadingErrors.length > 0
          ? [
              '### ❌ Versions that failed to load\n',
              ...pluginLoadingErrors.flatMap(({version, error}) => [
                `#### [\`${version}\`](https://socket.dev/npm/package/${packageName}/diff/${version})\n`,
                `\`\`\`json\n${JSON.stringify(error, null, 2)}\n\`\`\``,
              ]),
            ]
          : []),
      ].join('\n')
    : 'No issues found 🎉\n';

  const generateOverview = (sort: 'ruleName' | 'version'): string => {
    const sortedRules =
      sort === 'version'
        ? rulesInfo
        : rulesInfo.toSorted(({ruleName: a}, {ruleName: b}) => a.localeCompare(b));

    const hasDeprecated = sortedRules.some(({deprecatedVersions}) =>
      deprecatedVersions.includes(latestVersion),
    );

    const dataRows = sortedRules.map(
      ({ruleName, minVersion = '', maxVersion, deprecatedVersions}) => [
        ...(hasDeprecated ? [deprecatedVersions.includes(latestVersion) ? '⛔' : '  '] : []),
        ruleName,
        minVersion,
        `${
          maxVersion === latestVersion
            ? '✅(latest)'
            : new Date(npmPackageInfo.time[maxVersion || ''] || '').getTime() >=
                new Date(npmPackageInfo.time[latestVersion] || '').getTime()
              ? '✅(future)'
              : '⚠️'
        } ${maxVersion}`,
      ],
    );

    const headerRow = [...(hasDeprecated ? ['  '] : []), 'Rule name', 'Min version', 'Max version'];

    const table: readonly (readonly string[])[] = [headerRow, ...dataRows];

    const maxColumnWidths = table.map((_, rowIndex) =>
      Math.max(...table.map((row) => row[rowIndex]?.length || 0)),
    );

    return table
      .flatMap((row, rowIndex) => [
        row
          .map((cell, colIndex, allColumns) =>
            cell.padEnd(
              colIndex === allColumns.length - 1 || (hasDeprecated && colIndex === 0)
                ? 0
                : maxColumnWidths[colIndex] || 0,
            ),
          )
          .join(' | '),
        ...(rowIndex === 0
          ? [row.map((_, colIndex) => '-'.repeat(maxColumnWidths[colIndex] || 0)).join(' | ')]
          : []),
      ])
      .join('\n');
  };

  const mdHeading = `# Plugin \`${packageName}\`\n\n`;

  const rulesInfoPath = generatePathInProject('rules-info.json');
  const rulesOverviewSortingNamePath = generatePathInProject('rules-overview-sorting-name.md');
  const rulesOverviewSortingVersionPath = generatePathInProject(
    'rules-overview-sorting-version.md',
  );
  const issuesPath = generatePathInProject('issues.md');

  await Promise.all([
    writeJsonFile(rulesInfoPath, {
      plugin: packageName,
      rules: rulesInfo,
      errors: pluginLoadingErrors,
    }),
    fs.writeFile(rulesOverviewSortingNamePath, mdHeading + generateOverview('ruleName'), 'utf8'),
    fs.writeFile(rulesOverviewSortingVersionPath, mdHeading + generateOverview('version'), 'utf8'),
    fs.writeFile(issuesPath, mdHeading + issuesContents, 'utf8'),
  ]);

  logger.log(`📃 Rules overview (by name) saved to ${rulesOverviewSortingNamePath}`);
  logger.log(`📃 Rules overview (by version) saved to ${rulesOverviewSortingVersionPath}`);
  logger.log(`✅ Rules info saved to ${rulesInfoPath}`);
  logger.log(`${hasIssues ? '⚠️' : '✅'} Issues saved to ${issuesPath}`);

  return true;
};

const result = await run(mainResult);

if (!result) {
  process.exit(1);
}
