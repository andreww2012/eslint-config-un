import fs from 'node:fs/promises';
import path from 'node:path';
import matter from '@11ty/gray-matter';
import {writeChangeset} from '@changesets/write';
import {cli} from 'cleye';
import {exec} from 'tinyexec';
import {
  allKeyed,
  arrayWithoutFalsy,
  jsonParseSafe,
  mapValues,
  regexEscape,
  regexTyped,
  substringAfter,
} from 'utilery';
import {isNodeError, styleText} from 'utilery/server';
import {parse as parseYaml} from 'yaml';
import * as z from 'zod';
import {PackageJson as PackageJsonZod} from 'zod-package-json/mini';
import ourPackageJson from '../package.json' with {type: 'json'};
import type {PackageJson} from '../src/types';
import {readAndParseJson} from '../src/utils';
import {fetchPackageInfo} from '../src/utils/package-detection';
import {PACKAGES_META, PLUGIN_PACKAGES_META} from './shared/packages-meta';

// =============================================================================

const readFileBeforeUncommittedChanges = async (fileName: string) => {
  try {
    return (await exec('git', ['--no-pager', 'show', `HEAD:${fileName}`])).stdout;
  } catch {
    return null;
  }
};

const readRootPackageJsonBeforeUncommittedChanges = async () => {
  const packageJsonText = await readFileBeforeUncommittedChanges('package.json');
  return packageJsonText == null ? null : PackageJsonZod.safeParse(jsonParseSafe(packageJsonText));
};

const CatalogZod = z.record(z.string(), z.string());
const CATALOG_PROTOCOL = 'catalog:';

const PnpmWorkspaceCatalogsZod = z.object({
  catalog: z.optional(CatalogZod),
  catalogs: z.optional(z.record(z.string(), CatalogZod)),
});

// Versions of catalog dependencies change in the workspace file, while `package.json` keeps the
// same `catalog:<name>` specifiers
const resolveCatalogSpecifiers = (
  dependencies: Readonly<Record<string, string>>,
  pnpmWorkspaceYaml: string | null,
) => {
  const {catalog, catalogs} = PnpmWorkspaceCatalogsZod.parse(
    (pnpmWorkspaceYaml && parseYaml(pnpmWorkspaceYaml)) || {},
  );
  return mapValues(dependencies, (specifier, dependency) => {
    if (!specifier.startsWith(CATALOG_PROTOCOL)) {
      return specifier;
    }

    const catalogName = substringAfter(specifier, CATALOG_PROTOCOL) || 'default';
    // The default catalog can be defined in either field
    const catalogVersions =
      catalogName === 'default' ? catalog || catalogs?.['default'] : catalogs?.[catalogName];
    return catalogVersions?.[dependency] || specifier;
  });
};

const REPO_ROOT_PATH = path.resolve(import.meta.dirname, '..');

// `fetchPackageInfo` locates `package.json` by resolving the package as a module, which fails for
// bin-only packages like `@eslint/config-inspector`
const readDependencyPackageJson = async (dependency: string) => {
  const info = await fetchPackageInfo(dependency);
  return (
    info?.info ||
    (await readAndParseJson<PackageJson>(
      path.join(REPO_ROOT_PATH, 'node_modules', dependency, 'package.json'),
    ))
  );
};

const PNPM_WORKSPACE_FILE_NAME = 'pnpm-workspace.yaml';

// Only the needed field is validated: a full `package.json` schema models plenty of valid fields
// too narrowly, for example `devEngines.packageManager.onFail: download`, which is a pnpm extension
const DependencyRepositoryZod = z.optional(z.union([z.string(), z.object({url: z.string()})]));

const GITHUB_REPO_SHORTHAND_REGEX = /^[\w-]+\/[\w\-.]+$/;
const SSH_LIKE_REPO_URL_REGEX = /^git@github.com:([\w-]+\/[\w\-.]+)\.git?$/;
const GIT_URL_PROTOCOL_PREFIX_REGEX = /^git\+/;
const GIT_URL_SUFFIX_REGEX = /\.git$/;

const getDependencyRepoUrl = async (dependency: string) => {
  const dependencyPackageJson = await readDependencyPackageJson(dependency);
  if (!dependencyPackageJson) {
    console.warn(`Failed to read package.json of ${dependency}`);
    return '';
  }

  const repositoryParseResult = DependencyRepositoryZod.safeParse(dependencyPackageJson.repository);
  if (!repositoryParseResult.success) {
    console.warn(
      `Failed to parse the repository field of ${dependency}:`,
      repositoryParseResult.error,
    );
    return '';
  }

  const repository = repositoryParseResult.data;
  const repoUrl = typeof repository === 'string' ? repository : repository?.url;
  if (!repoUrl) {
    return '';
  }

  let gitHubRepoPath: string | undefined;

  const repoUrlParsed = URL.parse(repoUrl);
  if (repoUrlParsed != null) {
    if (repoUrlParsed.hostname !== 'github.com') {
      // https://github.com/ArnaudBarre/eslint-plugin-react-refresh/blob/1d436ffd5ebc6127528cadb30057503720d8c9b1/scripts/bundle.ts#L33
      if (repoUrlParsed.protocol === 'github:') {
        gitHubRepoPath = repoUrlParsed.pathname;
      } else {
        console.warn(`Not a GitHub repository specified as repository for ${dependency}`);
        return '';
      }
    }

    // Might not always start with `/`:
    // https://npmx.dev/package-code/eslint-plugin-react-refresh/v/0.5.0/package.json#L8
    if (repoUrlParsed.pathname.startsWith('/')) {
      gitHubRepoPath = repoUrlParsed.pathname.slice(1);
    }
  }

  if (!gitHubRepoPath) {
    // https://github.com/vercel/next.js/blob/v15.4.6/packages/eslint-plugin-next/package.json
    const isGitHubRepoHostname = GITHUB_REPO_SHORTHAND_REGEX.test(repoUrl);
    if (isGitHubRepoHostname) {
      gitHubRepoPath = repoUrl;
    }
  }

  if (!gitHubRepoPath) {
    // https://github.com/ember-tooling/ember-eslint-parser/blob/v0.5.11-ember-eslint-parser/package.json
    const sshLikeUrlMatch = repoUrl.match(SSH_LIKE_REPO_URL_REGEX);
    if (sshLikeUrlMatch) {
      gitHubRepoPath = sshLikeUrlMatch[1];
    }
  }

  if (!gitHubRepoPath) {
    console.warn(`Failed to parse repository URL of ${dependency}: ${repoUrl}`);
    return '';
  }

  // Ignore second slash onwards: https://github.com/mozilla/eslint-plugin-no-unsanitized/blob/4.1.4/package.json#L42
  gitHubRepoPath = gitHubRepoPath.split('/').slice(0, 2).join('/');

  // Non-https protocol is used: https://github.com/webpack/enhanced-resolve/blob/v5.18.3/package.json
  return `https://github.com/${gitHubRepoPath}`
    .replace(GIT_URL_PROTOCOL_PREFIX_REGEX, '')
    .replace(GIT_URL_SUFFIX_REGEX, '');
};

const main = async () => {
  const packageJsonParseResult = PackageJsonZod.safeParse(ourPackageJson);
  const {packageJsonBeforeChangesParseResult, pnpmWorkspaceYaml, pnpmWorkspaceYamlBeforeChanges} =
    await allKeyed({
      packageJsonBeforeChangesParseResult: readRootPackageJsonBeforeUncommittedChanges(),
      pnpmWorkspaceYaml: fs.readFile(path.join(REPO_ROOT_PATH, PNPM_WORKSPACE_FILE_NAME), 'utf8'),
      pnpmWorkspaceYamlBeforeChanges: readFileBeforeUncommittedChanges(PNPM_WORKSPACE_FILE_NAME),
    });

  if (!packageJsonParseResult.success) {
    console.error('Failed to parse package.json', packageJsonParseResult.error);
    process.exit(1);
  }

  if (!packageJsonBeforeChangesParseResult?.success) {
    console.error(
      'Failed to parse package.json before changes',
      packageJsonBeforeChangesParseResult?.error,
    );
    process.exit(1);
  }

  const packageJson = packageJsonParseResult.data;

  const currentDependencies = resolveCatalogSpecifiers(
    {...packageJson.dependencies, ...packageJson.devDependencies},
    pnpmWorkspaceYaml,
  );

  const packageJsonBeforeChanges = packageJsonBeforeChangesParseResult.data;
  const dependenciesBeforeChanges = resolveCatalogSpecifiers(
    {...packageJsonBeforeChanges.dependencies, ...packageJsonBeforeChanges.devDependencies},
    pnpmWorkspaceYamlBeforeChanges,
  );

  const changedDependencies = Object.entries(currentDependencies).filter(
    ([dependency, version]) =>
      dependency in dependenciesBeforeChanges && version !== dependenciesBeforeChanges[dependency],
  );

  const updatedDependencies = await Promise.all(
    changedDependencies.map(async ([dependency, newVersion]) => {
      const repoUrl = (await getDependencyRepoUrl(dependency)) || null;
      const oldVersion =
        // eslint-disable-next-line ts/no-non-null-assertion -- The dependency list contains only entries from the previous manifest
        dependenciesBeforeChanges[dependency]!;
      const codeDiffResult = await exec('pnpm', [
        '--silent',
        'dlx',
        'npm@11',
        'diff',
        '--force',
        `--diff=${dependency}@${oldVersion}`,
        `--diff=${dependency}@${newVersion}`,
      ]);

      return {
        dependency,
        repoUrl,
        oldVersion,
        newVersion,
        codeDiffResult,
      };
    }),
  );

  return updatedDependencies;
};

const CHANGESETS_DIRECTORY_PATH = path.join(REPO_ROOT_PATH, '.changeset');

const ChangesetFrontmatterZod = z
  .record(z.string(), z.enum(['major', 'minor', 'patch', 'none']))
  .refine((releases) => Object.keys(releases).length > 0, 'At least one package must be listed');

// Every changeset lying directly in the changesets directory is unreleased: `changeset version`
// removes the consumed ones, or, in pre mode, moves them to the `pre` subdirectory
const readUnreleasedChangesets = async () => {
  const candidateIds = (await fs.readdir(CHANGESETS_DIRECTORY_PATH))
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => path.basename(fileName, '.md'));

  const changesets = await Promise.all(
    candidateIds.map(async (id) => {
      const {data, content} = matter(
        await fs.readFile(path.join(CHANGESETS_DIRECTORY_PATH, `${id}.md`), 'utf8'),
      );
      return ChangesetFrontmatterZod.validate(
        data, // eslint-disable-line ts/no-unnecessary-condition -- The validator can fail at runtime despite its return type
      )
        ? {id, summary: content.trim()}
        : null;
    }),
  );

  return changesets.filter((changeset) => changeset != null);
};

const getCompareDiffUrl = (
  dependency: string,
  repoUrl: string,
  oldVersion: string,
  newVersion: string,
): string => {
  const gitTag = PACKAGES_META[dependency]?.gitTag;
  if (!gitTag) {
    return `${repoUrl}/compare/v${oldVersion}...v${newVersion}`;
  }

  if (typeof gitTag === 'string') {
    return gitTag;
  }

  const newTagResult = gitTag(newVersion);
  if (typeof newTagResult === 'object') {
    return newTagResult.url;
  }

  const oldTagResult = gitTag(oldVersion);
  if (typeof oldTagResult === 'object') {
    throw new TypeError(
      'gitTag function for new version returned a string, but for old version returned an object',
    );
  }

  return `${repoUrl}/compare/${oldTagResult}...${newTagResult}`;
};

const INLINE_CODE_SPANS_REGEX = /`[^\n`]+`/g;
const ESCAPED_BRACES_REGEX = /\\\{([^{}]+)\\\}/g;

// Package names are often "compressed" when several of them are updated at once:
// `@angular-eslint/*`, `@tsrx/eslint-{plugin,parser}`
const isDependencyMentionedIn = (changesetSummary: string, dependency: string) =>
  (changesetSummary.match(INLINE_CODE_SPANS_REGEX) || []).some((codeSpan) => {
    const pattern = regexEscape(codeSpan.slice(1, -1), {onlySyntaxCharacters: true})
      .replaceAll(
        ESCAPED_BRACES_REGEX,
        (_, alternatives: string) => `(?:${alternatives.replaceAll(',', '|')})`,
      )
      .replaceAll(String.raw`\*`, '[^/]*');
    return new RegExp(`^${pattern}$`).test(dependency);
  });

const UPDATE_ENTRY_REGEX = regexTyped(
  '\\[(?<dependenciesText>[^\\[\\]]+?) from v(?<fromVersion>[^\\s\\]]+) to v[^\\s\\]]+\\]\\([^\\s)]+\\)',
);

type Changeset = Awaited<ReturnType<typeof readUnreleasedChangesets>>[number];
type UpdatedDependencyInfo = Awaited<ReturnType<typeof main>>[number];

// `matchAll` would lose the typed captures
const UPDATE_ENTRIES_REGEX = new RegExp(UPDATE_ENTRY_REGEX.source, 'g');

const OUR_DEPENDENCY_NAMES: readonly string[] = Object.keys({
  ...ourPackageJson.dependencies,
  ...ourPackageJson.devDependencies,
});

// Moving an entry like "[`foo` from v1.0.0 to v1.1.0](compare URL)" to the new version is only
// safe if no other entry mentions the dependency, every dependency in the entry got the same
// update, and the entry is exactly what this script would generate for the old or the new version
const findChangesetEntryUpdate = (
  {dependency, oldVersion, newVersion}: UpdatedDependencyInfo,
  updatedDependenciesInfo: readonly UpdatedDependencyInfo[],
  changesets: readonly Changeset[],
) => {
  const [foundEntry, ...otherFoundEntries] = changesets.flatMap((changeset) =>
    (changeset.summary.match(UPDATE_ENTRIES_REGEX) || []).flatMap((entry) => {
      const groups = UPDATE_ENTRY_REGEX.exec(entry)?.groups;
      return groups && isDependencyMentionedIn(groups.dependenciesText, dependency)
        ? {changeset, entry, ...groups}
        : [];
    }),
  );
  if (!foundEntry || otherFoundEntries.length > 0) {
    return null;
  }

  const {changeset, entry, dependenciesText, fromVersion} = foundEntry;
  const sameUpdates = updatedDependenciesInfo.filter(
    (info) =>
      info.oldVersion === oldVersion &&
      info.newVersion === newVersion &&
      isDependencyMentionedIn(dependenciesText, info.dependency),
  );
  if (
    fromVersion === newVersion ||
    sameUpdates.length !==
      OUR_DEPENDENCY_NAMES.filter((name) => isDependencyMentionedIn(dependenciesText, name)).length
  ) {
    return null;
  }

  // The compare URL of a grouped entry may be generated for any of its dependencies
  const newEntry = sameUpdates
    .map(({dependency: urlDependency, repoUrl}) => {
      const formatEntry = (toVersion: string) =>
        repoUrl &&
        `[${dependenciesText} from v${fromVersion} to v${toVersion}](${getCompareDiffUrl(urlDependency, repoUrl, fromVersion, toVersion)})`;
      return (
        [formatEntry(oldVersion), formatEntry(newVersion)].includes(entry) &&
        formatEntry(newVersion)
      );
    })
    .find(Boolean);

  return newEntry ? {changeset, entry, newEntry} : null;
};

const SAMPLE_RULE_NAME = 'SAMPLE-RULE-NAME';

// lychee is an optional external binary, and a broken link is never a reason to fail the whole run
const checkLinksWithLychee = async (changesetPath: string) => {
  try {
    const {exitCode, stdout, stderr} = await exec(
      'lychee',
      [
        '--config',
        'node_modules/lychee-config-nick2bad4u/lychee.toml',
        '--config',
        'lychee.toml',
        // Rule docs URLs in the not yet filled in changelog entry options are placeholders
        '--exclude',
        SAMPLE_RULE_NAME,
        changesetPath,
      ],
      {nodeOptions: {cwd: REPO_ROOT_PATH}},
    );

    if (exitCode !== 0) {
      console.log(`  ${styleText('red', 'Link check (lychee) failed:')}`);
    }

    const outputLines = `${stdout}${stderr}`
      .trim()
      .split('\n')
      .filter((line) => line.trim() && !line.includes('[EXCLUDED]'));
    if (outputLines.length > 0) {
      console.log(outputLines.map((line) => `  ${line}`).join('\n'));
    }
  } catch (error) {
    if (isNodeError(error, 'ENOENT')) {
      console.log(
        `  ${styleText('yellow', 'Link check skipped: lychee (https://lychee.cli.rs) is not installed')}`,
      );
    } else {
      console.log(`  ${styleText('red', 'Link check (lychee) could not be run:')}`, error);
    }
  }
};

// =============================================================================

const {updatedDependenciesInfo, unreleasedChangesets} = await allKeyed({
  // eslint-disable-next-line unicorn/prefer-top-level-await -- `allKeyed` awaits the promise
  updatedDependenciesInfo: main(),
  // eslint-disable-next-line unicorn/prefer-top-level-await -- `allKeyed` awaits the promise
  unreleasedChangesets: readUnreleasedChangesets(),
});

const FILE_HEADER_IN_DIFF_REGEX = regexTyped('^diff --git a/(.+) b/(.+)$');
const FILE_OR_PATH_WITH_EXTENSION_REGEX = regexTyped('^(?<path>.*)\\.(?<extension>[a-z\\d]+)$');

const INLINE_SOURCE_MAP_LINE_REGEX = regexTyped(
  '^(?<before>[-+]\\s*(?://|/\\*)[#@]\\s*sourceMappingURL=)data:\\S+?(?<after>\\s*(?:\\*/)?\\s*)$',
);

// CSS files are included, as the regex above also matches a comment wrapped into `/* */`
const EXTENSION_WITH_INLINE_SOURCE_MAPS_REGEX = /^(?:[cm]?[jt]sx?|css)$/;

const {write: shouldWriteChangesets} = cli({
  strictFlags: true,
  booleanFlagNegation: true,
  flags: {
    write: {
      type: Boolean,
      description:
        'Create patch changesets even when candidates exist. By default, move the update entry of a changeset to the new version when it is safe, otherwise create a changeset only when no candidates exist. Pass `--no-write` to leave changesets untouched',
    },
  },
}).flags;

const EXTENSIONS_TO_SKIP_IN_DIFF: ReadonlySet<string> = new Set([
  'map',
  'ts',
  'cts',
  'mts',
  'tsbuildinfo',
  'wasm',
]);
const EXTENSIONS_TO_SKIP_IN_DIFF_IF_COUNTERPART_FILE_EXISTS: Readonly<
  Record<string, readonly string[]>
> = {
  // For packages distributed as ESM+CJS (for example: `eslint-plugin-zod-x@2.0.0`)
  cjs: ['js', 'mjs'],
  cts: ['ts', 'mts'],
};

const formatAddedOrRemovedDiffLine = (line: string, fileExtension: string | undefined) => {
  const isAddition = line.startsWith('+');
  const color = isAddition ? 'green' : 'red';

  const inlineSourceMapMatch =
    fileExtension != null && EXTENSION_WITH_INLINE_SOURCE_MAPS_REGEX.test(fileExtension)
      ? INLINE_SOURCE_MAP_LINE_REGEX.exec(line)
      : null;
  if (!inlineSourceMapMatch) {
    return styleText(color, line);
  }

  // Inline source maps are enormous single-line blobs that drown out the rest of the diff
  const {before, after} = inlineSourceMapMatch.groups;
  const redactedSourceMap = styleText(isAddition ? 'bgGreen' : 'bgRed', '...');
  return `${styleText(color, before)}${redactedSourceMap}${after && styleText(color, after)}`;
};

for (let i = 0; i < updatedDependenciesInfo.length; i++) {
  if (i > 0) {
    console.log();
  }

  const updatedDependencyInfo =
    // eslint-disable-next-line ts/no-non-null-assertion -- The loop bounds guarantee an entry exists
    updatedDependenciesInfo[i]!;
  const {dependency, repoUrl, oldVersion, newVersion, codeDiffResult} = updatedDependencyInfo;
  console.log(
    styleText('black', styleText('bgCyanBright', dependency)),
    `${styleText('gray', oldVersion)} → ${styleText('green', newVersion)}`,
  );

  console.log(styleText('underline', 'Source code diff:'));

  // Otherwise a failure would look like a release without code changes
  if (codeDiffResult.exitCode !== 0) {
    console.log(`  ${styleText('red', 'Failed to compare the versions:')}`);
    console.log(
      codeDiffResult.stderr
        .trim()
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n'),
    );
  }

  const lines = codeDiffResult.stdout.trim().split('\n');
  const filesInDiff = lines
    .map((line) => {
      const match = FILE_HEADER_IN_DIFF_REGEX.exec(line);
      if (!match) {
        return null;
      }

      const [, oldPath, newPath] = match;
      const oldPathExtensionMatch = FILE_OR_PATH_WITH_EXTENSION_REGEX.exec(oldPath);
      const newPathExtensionMatch = FILE_OR_PATH_WITH_EXTENSION_REGEX.exec(newPath);
      return {
        oldPath: {
          full: oldPath,
          extensionLess: oldPathExtensionMatch?.groups.path || oldPath,
          extension: oldPathExtensionMatch?.groups.extension,
        },
        newPath: {
          full: newPath,
          extensionLess: newPathExtensionMatch?.groups.path || newPath,
          extension: newPathExtensionMatch?.groups.extension,
        },
      };
    })
    .filter((value) => value != null);

  let isDiffForLastFileSkipped = false;
  let lastFileExtension: string | undefined;
  lines.forEach((line) => {
    let isDiffHeader = line.startsWith('--- ') || line.startsWith('+++ ');
    const formattedLine = line.startsWith('@')
      ? styleText('cyan', line)
      : isDiffHeader
        ? styleText('magentaBright', line)
        : line.startsWith('+') || line.startsWith('-')
          ? formatAddedOrRemovedDiffLine(line, lastFileExtension)
          : line.startsWith('\\') // Example: "\ No newline at end of file"
            ? styleText('gray', line)
            : line.startsWith(' ')
              ? line
              : ((isDiffHeader = true), styleText('magentaBright', line));
    const fileHeaderMatch = FILE_HEADER_IN_DIFF_REGEX.exec(line);
    if (fileHeaderMatch) {
      // eslint-disable-next-line sonar/no-redundant-assignments -- Each file header must reset the diff state
      isDiffHeader = true;
      const extensionMatch = FILE_OR_PATH_WITH_EXTENSION_REGEX.exec(fileHeaderMatch[1]);
      lastFileExtension = extensionMatch?.groups.extension;
      if (extensionMatch) {
        const {extension, path: filePathExtensionLess} = extensionMatch.groups;
        const counterpartExtensions =
          EXTENSIONS_TO_SKIP_IN_DIFF_IF_COUNTERPART_FILE_EXISTS[extension];
        if (
          EXTENSIONS_TO_SKIP_IN_DIFF.has(extension) &&
          !fileHeaderMatch[2].endsWith(`.d.${extension}`)
        ) {
          isDiffForLastFileSkipped = true;
        } else if (counterpartExtensions) {
          isDiffForLastFileSkipped = filesInDiff.some(
            (fileInDiff) =>
              fileInDiff.newPath.extensionLess === filePathExtensionLess &&
              fileInDiff.newPath.extension &&
              counterpartExtensions.includes(fileInDiff.newPath.extension),
          );
        } else {
          isDiffForLastFileSkipped = false;
        }
      }
    }

    if (isDiffHeader || !isDiffForLastFileSkipped) {
      console.log(`  ${formattedLine}`);
    }

    if (isDiffForLastFileSkipped && line.startsWith('+++ ')) {
      console.log(`  ${styleText('yellow', 'Diff for this file is not shown')}`);
    }
  });

  const packageMeta = PACKAGES_META[dependency];

  if (repoUrl == null) {
    console.log(styleText('yellow', 'Failed to determine the repository URL'));
  } else {
    console.log(`${styleText('underline', 'Repo:')} ${styleText('cyan', repoUrl)}`);
    console.log(
      `${styleText('underline', 'Releases:')} ${styleText('cyan', `${repoUrl}/releases`)}`,
    );
  }

  console.log(styleText('underline', 'For commit message:'));
  const mainUnConfigNames = packageMeta?.configs.join(', ') || 'deps';
  console.log(`chore(${mainUnConfigNames}): update \`${dependency}\` to v${newVersion}`);
  console.log(
    `feat(${mainUnConfigNames}): update \`${dependency}\` to v${newVersion} and enable ___INSERT-CHANGES___`,
  );

  const pluginPrefix = PLUGIN_PACKAGES_META[dependency]?.pluginPrefix;
  const sampleRuleNameWithPrefix = arrayWithoutFalsy([pluginPrefix, SAMPLE_RULE_NAME]).join('/');
  const ruleDocsUrl = packageMeta?.ruleDocsUrl?.(SAMPLE_RULE_NAME);

  const updateDescription = `\`${dependency}\` from v${oldVersion} to v${newVersion}`;
  const compareDiffUrl = repoUrl && getCompareDiffUrl(dependency, repoUrl, oldVersion, newVersion);

  console.log(styleText('underline', 'For changelog:'));
  const changelogEntry = `${mainUnConfigNames}: updated ${compareDiffUrl ? `[${updateDescription}](${compareDiffUrl})` : updateDescription}`;
  console.log(changelogEntry);

  const ruleDocsUrlForMd = ruleDocsUrl
    ? `[\`${sampleRuleNameWithPrefix}\`](${ruleDocsUrl})`
    : `\`${sampleRuleNameWithPrefix}\``;
  const changelogEntryOptions =
    pluginPrefix == null
      ? ''
      : `:

- 🟢 enabled ${ruleDocsUrlForMd} rule
- 🟢 enabled ${ruleDocsUrlForMd} rule and added it to the \`noStylisticRules\` config
- 🟢 enabled ${ruleDocsUrlForMd} rule and ⚠️ disabled autofix for it
- 🟡 enabled ${ruleDocsUrlForMd} rule (warning) with the following default options:
- ❓ enabled conditionally ${ruleDocsUrlForMd} rule in the ⚙️ \`\` sub-config
- 🔴 not enabled ${ruleDocsUrlForMd} rule
- ❌ \`${sampleRuleNameWithPrefix}\` rule was removed
- ⚠️ ${ruleDocsUrlForMd} rule was disabled because it got deprecated
- 🔄 \`${sampleRuleNameWithPrefix}\` was renamed to ${ruleDocsUrlForMd}`;
  if (changelogEntryOptions) {
    console.log(changelogEntryOptions);
  }

  if (ruleDocsUrl) {
    console.log(styleText('underline', 'Rule docs URLs:'));
    console.log(ruleDocsUrl);
  }

  if (!packageMeta) {
    continue;
  }

  const changesetCandidates = unreleasedChangesets.filter(({summary}) =>
    isDependencyMentionedIn(summary, dependency),
  );

  const changesetEntryUpdate =
    shouldWriteChangesets == null &&
    findChangesetEntryUpdate(updatedDependencyInfo, updatedDependenciesInfo, unreleasedChangesets);

  if (changesetEntryUpdate) {
    const {changeset, entry, newEntry} = changesetEntryUpdate;
    const changesetRelativePath = `.changeset/${changeset.id}.md`;
    if (entry === newEntry) {
      console.log(styleText('green', `✔ ${changesetRelativePath} already includes this update`));
    } else {
      const changesetPath = path.join(REPO_ROOT_PATH, changesetRelativePath);

      await fs.writeFile(
        changesetPath,
        (await fs.readFile(changesetPath, 'utf8')).replace(entry, () => newEntry),
      );

      changeset.summary = changeset.summary.replace(entry, () => newEntry);

      console.log(
        styleText(
          'black',
          styleText('bgGreenBright', ` ✔ Updated the changeset: ${changesetRelativePath} `),
        ),
      );

      console.log(`  ${styleText('red', `- ${entry}`)}`);
      console.log(`  ${styleText('green', `+ ${newEntry}`)}`);

      await checkLinksWithLychee(changesetPath);
    }
  } else if (shouldWriteChangesets !== true && changesetCandidates.length > 0) {
    console.log(
      styleText(
        'black',
        styleText(
          'bgYellowBright',
          ` ⚠ Possible changeset candidates mentioning ${dependency} - consider updating one of them instead of creating a new one (or pass \`--write\` to create): `,
        ),
      ),
    );
    changesetCandidates.forEach(({id, summary}) => {
      console.log(`  ${styleText('yellow', `.changeset/${id}.md`)}`);
      console.log(
        summary
          .split('\n')
          .map((line) => `    ${line}`)
          .join('\n'),
      );
    });
  } else if (shouldWriteChangesets !== false) {
    const changesetSummary = `${changelogEntry}\n${changelogEntryOptions}`;
    const changesetId = await writeChangeset(
      {summary: changesetSummary, releases: [{name: ourPackageJson.name, type: 'patch'}]},
      REPO_ROOT_PATH,
      {format: false},
    );

    const changesetPath = path.join(CHANGESETS_DIRECTORY_PATH, `${changesetId}.md`);
    await fs.writeFile(
      changesetPath,
      `---\n"${ourPackageJson.name}": patch\n---\n\n${changesetSummary.trimEnd()}`,
    );

    unreleasedChangesets.push({id: changesetId, summary: changesetSummary});
    console.log(
      styleText(
        'black',
        styleText(
          'bgGreenBright',
          ` ✔ Created a new patch changeset: .changeset/${changesetId}.md `,
        ),
      ),
    );

    await checkLinksWithLychee(changesetPath);
  }
}

const updatedProdDependencies = updatedDependenciesInfo.filter(
  ({dependency}) => dependency in ourPackageJson.dependencies,
);
const updatedOptionalPeerDependencies = updatedDependenciesInfo.filter(
  ({dependency}) =>
    dependency in ourPackageJson.devDependencies &&
    dependency in ourPackageJson.peerDependenciesMeta,
);
if (updatedProdDependencies.length + updatedOptionalPeerDependencies.length > 0) {
  console.log(
    styleText('underline', styleText('red', '\nPlease do not forget')),
    'to review new rules additions to decide which ones should be considered stylistic',
  );
  if (updatedOptionalPeerDependencies.length > 0) {
    console.log(
      styleText('underline', styleText('red', 'Please do not forget')),
      'to update peer dependency ranges for the following packages:',
    );
    console.log(
      updatedOptionalPeerDependencies
        .map(({dependency, newVersion}) => `"${dependency}": "^${newVersion}",`)
        .join('\n'),
    );
  }
}
