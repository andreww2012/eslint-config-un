import fs from 'node:fs/promises';
import {cli} from 'cleye';
import consola from 'consola';
import pathe from 'pathe';
import {arrayChunks, regexEscape} from 'utilery';
import ourPackageJson from '../package.json' with {type: 'json'};
import {prefixRuleName} from '../src/eslint/eslint-utils';
import {ALL_RULES_PER_PLUGIN} from '../src/eslint-rules.gen';
import {type LoadablePluginPrefix, pluginsLoaders} from '../src/loaders';
import {pluralize, stylePackageName, stylePluginPrefix, styleRuleName} from '../src/utils';
import {readPluginMetadata} from './shared/plugin-metadata';
import {
  type RulesPresence,
  createDependencyOverrides,
  fetchNpmPackageInfo,
  isPrerelease,
  loadPluginVersions,
  mergeRulesPresenceResults,
} from './shared/plugin-versions';
import {
  type FirstVersion,
  type FirstVersions,
  type RuleFirstVersions,
  type RulesFirstVersions,
  readRulesFirstVersions,
  writeRulesFirstVersions,
} from './shared/rule-first-versions';

const logger = consola.withTag('rule-first-versions');

const PROJECTS_DIRECTORY = pathe.join(import.meta.dirname, 'temp/rule-first-versions');

/**
 * How many versions, from the newest to the oldest, are read before checking whether to go on
 */
const VERSIONS_PER_STEP = 100;

/**
 * After how many versions in a row without the rules the older ones are not read
 */
// Checked against the full history of all the plugins: only 17 rules out of 6,295 would get a wrong
// first version, all of them removed and later returned. 100 would only fix one more
const VERSIONS_WITHOUT_RULES_TO_STOP = 50;

// `typescript-eslint` only re-exports this plugin, and has existed for much less time
const PACKAGES_WITH_RULES: Readonly<Partial<Record<string, string>>> = {
  ts: '@typescript-eslint/eslint-plugin',
};

const CURRENT_RULES: Readonly<Record<string, readonly string[]>> = ALL_RULES_PER_PLUGIN;

const isLoadablePrefix = (prefix: string): prefix is LoadablePluginPrefix =>
  prefix in pluginsLoaders;

/**
 * `null` for the plugins built into this package
 */
const getPluginPackageName = (prefix: string) =>
  prefix.length === 0
    ? 'eslint'
    : PACKAGES_WITH_RULES[prefix] ||
      (isLoadablePrefix(prefix) && pluginsLoaders[prefix].packageName) ||
      null;

interface PluginDifference {
  prefix: string;

  /**
   * `null` for the plugins built into this package
   */
  packageName: string | null;

  /**
   * The plugin comes from another package than the recorded one, so none of its rules is recorded
   */
  recordedPackageName: string | null;
  isPluginRemoved: boolean;
  missingRules: readonly string[];
  removedRules: readonly string[];
}

const findDifferences = (rulesFirstVersions: RulesFirstVersions): readonly PluginDifference[] =>
  [...new Set([...Object.keys(CURRENT_RULES), ...Object.keys(rulesFirstVersions)])].flatMap(
    (prefix) => {
      const packageName = getPluginPackageName(prefix);
      const currentRules = CURRENT_RULES[prefix];
      const recorded = rulesFirstVersions[prefix];
      const isPackageReplaced =
        currentRules != null &&
        recorded != null &&
        recorded.package !== (packageName || ourPackageJson.name);
      const recordedRules = Object.keys((!isPackageReplaced && recorded?.rules) || {});

      const missingRules = (currentRules || []).filter((rule) => !recordedRules.includes(rule));
      const removedRules = recordedRules.filter((rule) => !currentRules?.includes(rule));
      return isPackageReplaced ||
        missingRules.length > 0 ||
        removedRules.length > 0 ||
        (currentRules == null) !== (recorded == null)
        ? {
            prefix,
            packageName,
            recordedPackageName: isPackageReplaced ? recorded.package : null,
            isPluginRemoved: currentRules == null,
            missingRules,
            removedRules,
          }
        : [];
    },
  );

const styleRuleNames = (prefix: string, rules: readonly string[]) =>
  rules.map((rule) => styleRuleName(prefixRuleName(prefix, rule))).join(', ');

const describeDifference = ({
  prefix,
  packageName,
  recordedPackageName,
  isPluginRemoved,
  missingRules,
  removedRules,
}: PluginDifference) =>
  [
    `${prefix ? stylePluginPrefix(prefix) : 'ESLint itself'}:`,
    isPluginRemoved && '  the plugin does not exist anymore',
    recordedPackageName &&
      packageName &&
      `  recorded for ${stylePackageName(recordedPackageName)} instead of ${stylePackageName(packageName)}`,
    missingRules.length > 0 && `  not recorded: ${styleRuleNames(prefix, missingRules)}`,
    !isPluginRemoved &&
      removedRules.length > 0 &&
      `  do not exist anymore: ${styleRuleNames(prefix, removedRules)}`,
  ]
    .filter((line) => typeof line === 'string')
    .join('\n');

const check = async () => {
  // Our own rules are only recorded when they are released
  const differences = findDifferences(await readRulesFirstVersions())
    .map((difference) =>
      difference.packageName == null ? {...difference, missingRules: []} : difference,
    )
    .filter(
      ({recordedPackageName, isPluginRemoved, missingRules, removedRules}) =>
        recordedPackageName != null ||
        isPluginRemoved ||
        missingRules.length > 0 ||
        removedRules.length > 0,
    );
  if (differences.length === 0) {
    logger.success('The first versions of all the rules are recorded');
    return;
  }

  logger.error(
    `The recorded first versions of the rules are outdated. Run the \`rule-first-versions\` script and commit the result:\n${differences.map(describeDifference).join('\n')}`,
  );
  process.exitCode = 1;
};

const loadPluginVersionsAndCleanUp: typeof loadPluginVersions = async (options) => {
  try {
    return await loadPluginVersions(options);
  } finally {
    // Its size may be measured in gigabytes
    await fs.rm(options.projectDirectory, {recursive: true, force: true, maxRetries: 3});
  }
};

interface FoundRules {
  rules: ReadonlyMap<string, FirstVersions>;

  /**
   * The rules the package has had from its very first version, `null` if older versions exist than
   * the ones that were read
   */
  inheritedRules: readonly string[] | null;
}

/**
 * Reads the versions of the plugin until they stop having the rules
 */
const findFirstVersions = async (
  packageName: string,
  wantedRules: readonly string[],
): Promise<FoundRules> => {
  const packageInfo = await fetchNpmPackageInfo(packageName);
  if ('error' in packageInfo) {
    throw new Error(`Failed to fetch the versions of \`${packageName}\`: ${packageInfo.error}`);
  }

  const pluginVersions = Object.keys(packageInfo.versions)
    .map((version) => ({version, date: new Date(packageInfo.time[version] || '')}))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const steps = arrayChunks(pluginVersions, VERSIONS_PER_STEP);

  const overrides = createDependencyOverrides();
  const rulesPresences: RulesPresence[] = [];
  const failedVersions = new Set<string>();
  const rulesFound = new Set<string>();
  const versionsWithRules = new Set<string>();
  let versionsReadCount = 0;

  for (const [i, step] of steps.entries()) {
    logger.log(
      `Reading ${stylePackageName(packageName)} versions ${step.at(-1)?.version} - ${step[0]?.version} (${i + 1}/${steps.length} at most)...`,
    );

    const loadingResult = await loadPluginVersionsAndCleanUp({
      packageName,
      projectDirectory: pathe.join(PROJECTS_DIRECTORY, packageName),
      pluginVersions: step,
      overrides,
    });
    if (!loadingResult) {
      throw new Error(`Failed to read the versions of \`${packageName}\``);
    }

    rulesPresences.push(...loadingResult.rulesPresences);
    loadingResult.errors.forEach(({version}) => {
      failedVersions.add(version);
    });
    loadingResult.rulesPresences
      .flatMap(({rules}) => rules)
      .filter(({ruleName}) => wantedRules.includes(ruleName))
      .forEach(({ruleName, versions}) => {
        rulesFound.add(ruleName);
        versions.forEach((version) => {
          versionsWithRules.add(version);
        });
      });

    versionsReadCount += step.length;
    const oldestVersionWithRulesIndex = pluginVersions.findLastIndex(({version}) =>
      versionsWithRules.has(version),
    );
    if (
      rulesFound.size === wantedRules.length &&
      versionsReadCount - oldestVersionWithRulesIndex > VERSIONS_WITHOUT_RULES_TO_STOP
    ) {
      break;
    }
  }

  const rulesInfo = mergeRulesPresenceResults(rulesPresences, pluginVersions);
  const wantedRulesInfo = rulesInfo.filter(({ruleName}) => wantedRules.includes(ruleName));

  const latestAddition = wantedRulesInfo.at(-1)?.versions[0];
  const latestAdditionIndex = pluginVersions.findIndex(({version}) => version === latestAddition);
  const doubtfulVersions = pluginVersions
    .slice(latestAdditionIndex + 1)
    .filter(({version}) => failedVersions.has(version));
  if (doubtfulVersions.length > 0) {
    logger.warn(
      `These versions of ${stylePackageName(packageName)} failed to load, so check by hand if they already have the rules: ${doubtfulVersions.map(({version}) => version).join(', ')}`,
    );
  }

  const [oldestVersion] = rulesInfo[0]?.versions || [];
  return {
    rules: new Map(
      wantedRulesInfo.map(({ruleName, first, stable}) => [
        ruleName,
        {...(first && {first}), ...(stable && {stable})},
      ]),
    ),
    inheritedRules:
      versionsReadCount === pluginVersions.length
        ? wantedRulesInfo.flatMap(({ruleName, versions}) =>
            versions[0] === oldestVersion ? ruleName : [],
          )
        : null,
  };
};

/**
 * Reads our own versions until they stop having the rules of a plugin built into this package
 */
// Every version since `1.0.0-rc.0` has a file with the plugin
const findOwnFirstVersions = async (prefix: string, wantedRules: readonly string[]) => {
  const packageInfo = await fetchNpmPackageInfo(ourPackageJson.name);
  if ('error' in packageInfo) {
    throw new Error(`Failed to fetch our own versions: ${packageInfo.error}`);
  }

  const firstVersions = new Map<string, FirstVersions>();
  const versionsFromNewest = Object.entries(packageInfo.time)
    .filter(([version]) => version in packageInfo.versions)
    .sort(([, a], [, b]) => new Date(b).getTime() - new Date(a).getTime());
  for (const [version, time] of versionsFromNewest) {
    const response = await fetch(
      `https://cdn.jsdelivr.net/npm/${ourPackageJson.name}@${version}/dist/plugin-${prefix}/index.mjs`,
    );
    if (!response.ok && response.status !== 404) {
      throw new Error(`Failed to read our own version ${version}: ${response.status}`);
    }

    const source = response.ok ? await response.text() : '';
    const versionRules = wantedRules.filter((rule) =>
      new RegExp(String.raw`(?:^|[\s,{])["']?${regexEscape(rule)}["']?:`).test(source),
    );
    if (versionRules.length === 0) {
      break;
    }

    versionRules.forEach((rule) => {
      const release = {version, date: time.slice(0, 10)};
      firstVersions.set(
        rule,
        isPrerelease(version)
          ? {...firstVersions.get(rule), first: release}
          : // The prereleases seen so far are newer than this version
            {stable: release},
      );
    });
  }

  return firstVersions;
};

/**
 * The new full name of each renamed rule with its former name
 */
type RenamedRules = ReadonlyMap<string, string>;

const getOriginByFormerName = (
  formerName: string,
  {first, stable, origin}: RuleFirstVersions,
): RuleFirstVersions['origin'] => {
  const {first: originFirst, stable: originStable} = origin || {first, stable};
  return {
    ...(origin?.package && {package: origin.package}),
    rule: origin?.rule || formerName,
    ...(originFirst && {first: originFirst}),
    ...(originStable && {stable: originStable}),
  };
};

const updatePlugin = async ({
  prefix,
  packageName,
  recordedRules,
  wantedRules,
  renamedRules,
  predecessorPackage,
}: {
  prefix: string;
  packageName: string | null;
  recordedRules: Partial<Record<string, RuleFirstVersions>>;
  wantedRules: readonly string[];
  renamedRules: RenamedRules;
  predecessorPackage?: string;
}) => {
  const {rules: firstVersions, inheritedRules} = packageName
    ? await findFirstVersions(packageName, wantedRules)
    : {rules: await findOwnFirstVersions(prefix, wantedRules), inheritedRules: null};
  const {rules: predecessorFirstVersions} =
    predecessorPackage && inheritedRules && inheritedRules.length > 0
      ? await findFirstVersions(predecessorPackage, inheritedRules)
      : {rules: new Map<string, FirstVersions>()};

  return wantedRules.flatMap((rule) => {
    const formerName = renamedRules.get(prefixRuleName(prefix, rule));
    const former = formerName == null ? null : recordedRules[formerName];
    const predecessorVersions = predecessorFirstVersions.get(rule);
    const origin =
      formerName != null && former
        ? getOriginByFormerName(formerName, former)
        : predecessorVersions
          ? {package: predecessorPackage, ...predecessorVersions}
          : recordedRules[rule]?.origin;

    const recordedFirst = recordedRules[rule]?.first;
    const found = firstVersions.get(rule);
    const versions =
      recordedFirst && found
        ? {first: recordedFirst, ...(found.stable && {stable: found.stable})}
        : found;
    // An unreleased rule is only recorded if it would otherwise lose its former name
    return versions || origin ? {rule, entry: {...versions, ...(origin && {origin})}} : [];
  });
};

const update = async ({
  renamedRules,
  areRenamesPossible,
}: {
  renamedRules: RenamedRules;
  areRenamesPossible: boolean;
}) => {
  const rulesFirstVersions = await readRulesFirstVersions();
  const differences = findDifferences(rulesFirstVersions);

  const prefixesOfRules = new Map(
    Object.entries(CURRENT_RULES).flatMap(([prefix, rules]) =>
      rules.map((rule) => [prefixRuleName(prefix, rule), prefix] as const),
    ),
  );
  const wrongRenames = Array.from(renamedRules, ([rule, formerName]) => ({
    rule,
    formerName,
    prefix: prefixesOfRules.get(rule),
  })).filter(
    ({prefix, formerName}) =>
      prefix == null || rulesFirstVersions[prefix]?.rules[formerName] == null,
  );
  if (wrongRenames.length > 0) {
    logger.error(
      `Can't apply these renames, since either the new rule does not exist or the former one is not recorded: ${wrongRenames.map(({rule, formerName}) => `${styleRuleName(rule)} (${formerName})`).join(', ')}`,
    );
    process.exitCode = 1;
    return;
  }

  const possibleRenames = differences.filter(
    ({prefix, recordedPackageName, missingRules, removedRules}) =>
      areRenamesPossible &&
      recordedPackageName == null &&
      missingRules.length > 0 &&
      removedRules.length > 0 &&
      missingRules.every((rule) => !renamedRules.has(prefixRuleName(prefix, rule))),
  );
  if (possibleRenames.length > 0) {
    logger.error(
      `These plugins have both new and removed rules, so some of them may have been renamed:\n${possibleRenames.map(describeDifference).join('\n')}\nCheck the changelogs of the plugins. Pass \`--renamed <plugin>/<new name>=<former name>\` for every renamed rule, or \`--no-renames\` if there are none`,
    );
    process.exitCode = 1;
    return;
  }

  const pluginsMetadata = await readPluginMetadata();
  const updatedRulesFirstVersions = Object.fromEntries(
    Object.entries(rulesFirstVersions).filter(([prefix]) => prefix in CURRENT_RULES),
  );
  const rulesNotFound: string[] = [];

  for (const [prefix, currentRules] of Object.entries(CURRENT_RULES)) {
    const difference = differences.find((candidate) => candidate.prefix === prefix);
    const packageName = getPluginPackageName(prefix);
    const recordedRules =
      (difference?.recordedPackageName == null && rulesFirstVersions[prefix]?.rules) || {};
    const wantedRules = currentRules.filter(
      (rule) =>
        // Also looks for the stable versions released since the last run
        !recordedRules[rule]?.stable || renamedRules.has(prefixRuleName(prefix, rule)),
    );
    if (!difference && wantedRules.length === 0) {
      continue;
    }

    const updatedRules =
      wantedRules.length > 0
        ? await updatePlugin({
            prefix,
            packageName,
            recordedRules,
            wantedRules,
            renamedRules,
            predecessorPackage: pluginsMetadata.find((plugin) => plugin.prefix === prefix)?.metadata
              .predecessorPackage,
          })
        : [];
    const rules = {
      ...recordedRules,
      ...Object.fromEntries(updatedRules.map(({rule, entry}) => [rule, entry])),
    };
    updatedRulesFirstVersions[prefix] = {
      package: packageName || ourPackageJson.name,
      rules: Object.fromEntries(
        currentRules.flatMap((rule) => (rules[rule] ? [[rule, rules[rule]]] : [])),
      ),
    };
    // After every plugin, since reading the versions may take long
    await writeRulesFirstVersions(updatedRulesFirstVersions);

    if (packageName) {
      rulesNotFound.push(
        ...wantedRules
          .filter((rule) => !rules[rule]?.first && !rules[rule]?.stable)
          .map((rule) => prefixRuleName(prefix, rule)),
      );
    }

    if (!difference) {
      continue;
    }

    const addedRulesCount = difference.missingRules.filter((rule) => rules[rule]).length;
    logger.success(
      `${prefix ? stylePluginPrefix(prefix) : 'ESLint'}: recorded ${addedRulesCount} new ${pluralize(addedRulesCount, 'rule')}, removed ${difference.removedRules.length}`,
    );
  }

  // Also drops the plugins that do not exist anymore
  await writeRulesFirstVersions(updatedRulesFirstVersions);

  if (rulesNotFound.length === 0) {
    return;
  }

  logger.error(
    `Couldn't find any version with these rules: ${rulesNotFound.map((rule) => styleRuleName(rule)).join(', ')}`,
  );
  process.exitCode = 1;
};

/**
 * Records the version being released for our own rules that have not been released before
 */
const recordOwnRelease = async () => {
  const {version} = ourPackageJson;
  const release: FirstVersion = {version, date: new Date().toISOString().slice(0, 10)};
  // The same version may be prepared several times, and only the date of the last one matters
  const getRelease = (recorded?: FirstVersion) =>
    !recorded || recorded.version === version ? release : recorded;

  const rulesFirstVersions = await readRulesFirstVersions();
  const ownPlugins = Object.entries(CURRENT_RULES)
    .filter(([prefix]) => getPluginPackageName(prefix) == null)
    .map(([prefix, currentRules]) => {
      const recordedRules = rulesFirstVersions[prefix]?.rules || {};
      const rules = currentRules.map((rule) => {
        const {first, stable, origin} = recordedRules[rule] || {};
        const versions: FirstVersions = isPrerelease(version)
          ? {first: stable ? first : getRelease(first), stable}
          : {first, stable: getRelease(stable)};
        return [rule, {...versions, origin}] as const;
      });
      return [prefix, {package: ourPackageJson.name, rules: Object.fromEntries(rules)}] as const;
    });
  await writeRulesFirstVersions({...rulesFirstVersions, ...Object.fromEntries(ownPlugins)});

  logger.success(`Recorded v${version} for our own rules that have not been released before`);
};

const argv = cli({
  name: 'rule-first-versions',
  strictFlags: true,
  booleanFlagNegation: true,
  flags: {
    strict: {
      type: Boolean,
      description:
        'Only check that all the rules are recorded, and exit with a non-zero code if they are not',
      default: false,
    },
    release: {
      type: Boolean,
      description:
        'Only record the current version of this package for its own rules that have not been released before',
      default: false,
    },
    renamed: {
      type: [String],
      description:
        'A renamed rule as `<plugin>/<new name>=<former name>`, so that its new name keeps the versions of the former one',
      default: [],
    },
    renames: {
      type: Boolean,
      description:
        'Whether the new rules of a plugin with removed ones may be renamed ones. Pass `--no-renames` if they are not',
      default: true,
    },
  },
});

const RENAMED_RULE_REGEX = /^([^=]+)=([^=]+)$/;

const renamedRulesParsed = argv.flags.renamed.map((renamedRule) => ({
  renamedRule,
  match: renamedRule.match(RENAMED_RULE_REGEX),
}));
const invalidRenamedRule = renamedRulesParsed.find(({match}) => !match)?.renamedRule;

if (invalidRenamedRule != null) {
  logger.error(
    `Can't read \`--renamed ${invalidRenamedRule}\`: it must be like \`<plugin>/<new name>=<former name>\``,
  );
  process.exitCode = 1;
} else if (argv.flags.strict) {
  await check();
} else if (argv.flags.release) {
  await recordOwnRelease();
} else {
  await update({
    renamedRules: new Map(
      renamedRulesParsed.flatMap(({match}) =>
        match?.[1] && match[2] ? [[match[1], match[2]] as const] : [],
      ),
    ),
    areRenamesPossible: argv.flags.renames,
  });
}
