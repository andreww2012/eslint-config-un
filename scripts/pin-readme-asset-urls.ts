import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {styleText} from 'node:util';
import {cli} from 'cleye';
import {arrayUnique, invariant} from 'utilery';
import packageJson from '../package.json' with {type: 'json'};
import {pluralize} from '../src/utils';

const REPOSITORY_SLUG_REGEX = /github\.com\/([^/]+\/[^./]+)/;

const repositorySlug = packageJson.repository.url.match(REPOSITORY_SLUG_REGEX)?.[1];
invariant(
  repositorySlug != null,
  `Cannot derive a GitHub repository from \`${packageJson.repository.url}\``,
);

const README_PATH = path.join(import.meta.dirname, '../README.md');

const {unpin: isUnpinning} = cli({
  name: 'pin-readme-asset-urls',
  strictFlags: true,
  flags: {
    unpin: {
      type: Boolean,
      description: 'Restore the relative asset paths instead of pinning them to a release tag',
      default: false,
    },
  },
}).flags;

const REFERENCED_ASSET_REGEX = /(?<=\.\/)assets\/[^\s")\]]+/g;

const readme = await fs.readFile(README_PATH, 'utf8');

if (!isUnpinning) {
  const referencedAssets = arrayUnique(readme.match(REFERENCED_ASSET_REGEX) || []);
  const trackedAssets = new Set(
    execFileSync(
      // eslint-disable-next-line sonar/no-os-command-from-path -- Safe
      'git',
      ['ls-files', '--', ...referencedAssets],
      {encoding: 'utf8'},
    ).split('\n'),
  );
  const untrackedAssets = referencedAssets.filter((assetPath) => !trackedAssets.has(assetPath));

  if (untrackedAssets.length > 0) {
    throw new Error(
      `The readme references asset(s) unknown to git, which would 404 once pinned to a release tag:\n${untrackedAssets.map((assetPath) => `  ${assetPath}`).join('\n')}`,
    );
  }
}

const RELATIVE_ASSETS_PREFIX = './assets/';

// Mirrors the tag changesets creates for a release
const pinnedAssetsPrefix = `https://raw.githubusercontent.com/${repositorySlug}/${packageJson.name}@${packageJson.version}/assets/`;

const [searchValue, replaceValue] = isUnpinning
  ? [pinnedAssetsPrefix, RELATIVE_ASSETS_PREFIX]
  : [RELATIVE_ASSETS_PREFIX, pinnedAssetsPrefix];

const replacementsCount = readme.split(searchValue).length - 1;
if (replacementsCount > 0) {
  await fs.writeFile(
    README_PATH,
    readme.replaceAll(searchValue, () => replaceValue),
  );
}

console.log(
  isUnpinning
    ? `Restored ${styleText('bold', String(replacementsCount))} relative readme asset ${pluralize(replacementsCount, 'reference')}`
    : `Pinned ${styleText('bold', String(replacementsCount))} readme asset ${pluralize(replacementsCount, 'reference')} to ${styleText('cyan', pinnedAssetsPrefix)}`,
);
