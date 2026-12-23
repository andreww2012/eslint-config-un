// TODO: treat version from our `package.json` as latest
import fs from 'node:fs/promises';
import path from 'node:path';
import {styleText} from 'node:util';
import {cli} from 'cleye';
import consola from 'consola';
import {isSemverInRange, parseSemver} from 'utilery';
import {pathExists, writeJsonFile} from 'utilery/server';
import {isValidRange} from 'verkit';
import {pluralize} from '../src/utils';
import {
  DEFAULT_BATCH_SIZE,
  DEFAULT_CONCURRENCY,
  type PluginVersion,
  createDependencyOverrides,
  fetchNpmPackageInfo,
  loadPluginVersions,
  mergeRulesPresenceResults,
} from './shared/plugin-versions';

const logger = consola.withTag('rules-finder');

const NPM_PACKAGE_NAME_REGEX = /^(?:@[*\-0-9a-z~][*\-.0-9_a-z~]*\/)?[*\-0-9a-z~][*\-.0-9_a-z~]*$/;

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
          'Package names to leave out of the dependencies, or, if specified after `|`, to override with that version or range. The packages that do not exist on npm anymore are left out automatically',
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

  const npmPackageInfo = await fetchNpmPackageInfo(packageName);
  if ('error' in npmPackageInfo) {
    logger.error(`Failed to fetch package info for ${packageName}: ${npmPackageInfo.error}`);
    return false;
  }

  const allVersions = Object.keys(npmPackageInfo.versions);

  const versionsIgnoredByRange: string[] = [];
  const versionsIgnoredByPrereleaseRegexes: string[] = [];
  const versionsSorted = allVersions
    .map((version): PluginVersion | null => {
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
      };
    })
    .filter((value) => value != null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .filter(
      ({version}) =>
        !packageVersionsRange ||
        isSemverInRange(version, packageVersionsRange, {includePrerelease: true}),
    );

  const ignoredVersionsCount = allVersions.length - versionsSorted.length;
  logger.log(
    `${allVersions.length} ${pluralize(allVersions.length, 'version')} found${ignoredVersionsCount > 0 ? `, ${ignoredVersionsCount} ignored (${versionsIgnoredByRange.length} by range, ${versionsIgnoredByPrereleaseRegexes.length} by prerelease regexes)` : ''}`,
  );

  const loadingResult = await loadPluginVersions({
    packageName,
    projectDirectory,
    pluginVersions: versionsSorted,
    overrides: createDependencyOverrides(
      overridePackages.map(({packageName: missingPackageName, override}) => [
        missingPackageName,
        override,
      ]),
    ),
    skipInstallation,
    concurrency,
    batchSize,
  });
  if (!loadingResult) {
    return false;
  }

  const {rulesPresences, errors: pluginLoadingErrors} = loadingResult;
  const rulesInfo = mergeRulesPresenceResults(rulesPresences, versionsSorted);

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
      ({ruleName, first, stable, maxVersion, deprecatedVersions}) => [
        ...(hasDeprecated ? [deprecatedVersions.includes(latestVersion) ? '⛔' : '  '] : []),
        ruleName,
        ...[first || stable, stable].map((release) =>
          release ? `${release.version} (${release.date})` : '-',
        ),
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

    const headerRow = [
      ...(hasDeprecated ? ['  '] : []),
      'Rule name',
      'First version',
      'First stable version',
      'Max version',
    ];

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
