import fs from 'node:fs';
import pathe from 'pathe';
import {mapGetOrInsertComputed, regexEscape} from 'utilery';
import * as z from 'zod';
import ownPackageJson from '../../package.json' with {type: 'json'};
import {pluginsLoaders} from '../../src/loaders';
import {
  type DiscoveredPlugin,
  OLDER_PLUGIN_PACKAGES,
  getRuleDocsRef,
  getRuleLocations,
} from './plugin-metadata';

const ROOT_DIRECTORY = pathe.join(import.meta.dirname, '../..');
const NODE_MODULES_DIRECTORY = pathe.join(ROOT_DIRECTORY, 'node_modules');

const HASH_PLACEHOLDER = '*';

// There are thousands of rules, but few directories. Unlike checking single files, reading the
// directories also notices a wrong letter case on the systems that ignore it
const fileNamesPerDirectory = new Map<string, readonly string[]>();

const listFileNames = (directory: string) =>
  mapGetOrInsertComputed(fileNamesPerDirectory, directory, () =>
    fs.existsSync(directory) ? fs.readdirSync(directory) : [],
  );

const PackageJsonZod = z.object({version: z.string()});

const versionPerPackage = new Map<string, string>();

const readInstalledVersion = (installedName: string) =>
  mapGetOrInsertComputed(versionPerPackage, installedName, () => {
    const packageJson = fs.readFileSync(
      pathe.join(NODE_MODULES_DIRECTORY, installedName, 'package.json'),
      'utf8',
    );
    return PackageJsonZod.parse(JSON.parse(packageJson)).version;
  });

const findFile = (rootDirectory: string, pathPattern: string, ruleName: string) => {
  const {dir: directoryPath, base: fileNamePattern} = pathe.parse(pathPattern);
  const directory = pathe.join(rootDirectory, directoryPath);
  const fileNameRegex = new RegExp(
    `^${fileNamePattern
      .split(HASH_PLACEHOLDER)
      .map((part) => regexEscape(part))
      .join('.+')}$`,
  );
  const fileNames = listFileNames(directory).filter((fileName) => fileNameRegex.test(fileName));
  const fileName =
    fileNames.length > 1
      ? fileNames.find((candidate) =>
          fs.readFileSync(pathe.join(directory, candidate), 'utf8').includes(ruleName),
        )
      : fileNames[0];
  return fileName == null ? null : pathe.join(directoryPath, fileName);
};

// The build keeps the layout of the source code
const OWN_PUBLISHED_PATH_REGEX = /^dist\/(.+)\.mjs$/;

/**
 * Finds the first path that does not exist among the ones of a rule of a plugin built into this
 * package
 */
// Our own package may not be built yet, so the source of the published file is checked
const findMissingOwnPath = (sourcePath: string, publishedPath: string, ruleName: string) =>
  [
    {path: sourcePath, checkedPath: sourcePath},
    {
      path: publishedPath,
      checkedPath: publishedPath.replace(OWN_PUBLISHED_PATH_REGEX, 'src/$1.ts'),
    },
  ].find(({checkedPath}) => findFile(ROOT_DIRECTORY, checkedPath, ruleName) == null)?.path;

/**
 * Finds the published file with the code of a rule
 */
export const findRuleFile = ({prefix, metadata}: DiscoveredPlugin, ruleName: string) => {
  const locations = getRuleLocations(metadata, ruleName);
  if (!locations) {
    return {isMissing: true, pathPattern: null} as const;
  }

  const {source, published: pathPattern, publishedPackage} = locations;
  if (source != null && typeof source === 'object') {
    const missingPath = findMissingOwnPath(source.path, pathPattern, ruleName);
    return missingPath == null
      ? ({
          isMissing: false,
          packageName: ownPackageJson.name,
          version: ownPackageJson.version,
          filePath: pathPattern,
        } as const)
      : ({isMissing: true, pathPattern: missingPath} as const);
  }

  // The removed rules are the ones whose docs are only in an older release
  const olderPackage =
    getRuleDocsRef(metadata, ruleName) == null ? null : OLDER_PLUGIN_PACKAGES[prefix];
  const packageName =
    publishedPackage || (prefix === '' ? 'eslint' : pluginsLoaders[prefix].packageName);
  const installedName = olderPackage || packageName;
  const filePath = findFile(
    pathe.join(NODE_MODULES_DIRECTORY, installedName),
    pathPattern,
    ruleName,
  );
  return filePath == null
    ? ({isMissing: true, pathPattern} as const)
    : ({
        isMissing: false,
        packageName,
        version: readInstalledVersion(installedName),
        filePath,
      } as const);
};
