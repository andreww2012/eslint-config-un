import {randomUUID} from 'node:crypto';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import type * as ts from 'typescript';
import {
  arrayUnique,
  arrayWithoutFalsy,
  arrayify,
  attempt,
  getByPath,
  getErrorMessage,
  identity,
  isGlobPattern,
  isObject,
  mapGetOrInsertComputed,
  noop,
  objectHasOwn,
  once,
  parseNodeModulesPath,
  sha256,
  toForwardSlashes,
} from '../utils';

interface LintResultCache {
  /** Created by the constructor, so it can't be checked before patching */
  fileEntryCache?: {
    getFileDescriptor?: (filePath: string) => {meta?: {data?: unknown}} | undefined;
  };
  getValidCachedLintResults: (filePath: string, config: object) => object | null;
  reconcile: () => void;
  setCachedLintResults: (filePath: string, config: object, result: object | null) => void;
}

const isLintResultCachePrototype = (value: unknown): value is LintResultCache =>
  isObject(value) &&
  'getValidCachedLintResults' in value &&
  typeof value.getValidCachedLintResults === 'function' &&
  'setCachedLintResults' in value &&
  typeof value.setCachedLintResults === 'function' &&
  'reconcile' in value &&
  typeof value.reconcile === 'function';

const isEslintPrototype = (
  value: unknown,
): value is {lintFiles: (...parameters: unknown[]) => Promise<unknown>} =>
  isObject(value) && 'lintFiles' in value && typeof value.lintFiles === 'function';

const getPrototype = (value: unknown): unknown =>
  typeof value === 'function' ? value.prototype : null;

/** Returns the object that the cache stores for the file, which has its lint result too */
const getStoredData = ({fileEntryCache}: LintResultCache, filePath: string) => {
  const data = fileEntryCache?.getFileDescriptor?.(filePath)?.meta?.data;
  return isObject(data) ? data : null;
};

/** Returns the parser options if they make type information available */
const getTypeAwareParserOptions = (config: object) => {
  const parserOptions: unknown = getByPath(config, ['languageOptions', 'parserOptions']);
  return isObject(parserOptions) &&
    ['projectService', 'project', 'programs'].some((name) => getByPath(parserOptions, name))
    ? parserOptions
    : null;
};

const toStrings = (value: unknown) => arrayify(value).filter((item) => typeof item === 'string');

/** Returns what the parser options say about the TypeScript configs to use */
const getProjectOptions = (parserOptions: object) => {
  const {extraFileExtensions, project, projectService, tsconfigRootDir}: Record<string, unknown> = {
    ...parserOptions,
  };
  const rootDirectory = typeof tsconfigRootDir === 'string' ? tsconfigRootDir : process.cwd();
  return {
    // The project service doesn't use them
    configPaths: projectService
      ? []
      : toStrings(project)
          .flatMap((configPath) =>
            isGlobPattern(configPath)
              ? fs.globSync(configPath, {cwd: rootDirectory, exclude: ['**/node_modules/**']})
              : configPath,
          )
          .map((configPath) => toForwardSlashes(path.resolve(rootDirectory, configPath))),
    extraFileExtensions: toStrings(extraFileExtensions),
  };
};

const hashContent = (content: string | undefined) => (content == null ? '' : sha256(content));

/**
 * Returns a function that hashes a file together with the files it depends on, directly or not.
 * The files that depend on each other have the same dependencies, so they are hashed as one
 * group, and the hash of a group includes the hashes of the groups it depends on.
 * This way every file is processed once, however many files depend on it.
 * The groups are found with Tarjan's strongly connected components algorithm
 */
const createDependenciesHasher = ({
  dependencies,
  digests,
  skippedFilePaths,
}: {
  /** Files each file depends on directly */
  dependencies: ReadonlyMap<string, string[]>;
  /** Hashes of the content of each file */
  digests: ReadonlyMap<string, string>;
  /** Files to leave out, with everything they depend on */
  skippedFilePaths: ReadonlySet<string>;
}) => {
  const hashes = new Map<string, string>();
  const visitOrders = new Map<string, number>();
  /** Visited files with no hash yet, in the order of visiting */
  const unfinishedFilePaths: string[] = [];

  return (startFilePath: string) => {
    if (skippedFilePaths.has(startFilePath)) {
      return '';
    }

    const stack: {
      fileDependencies: string[];
      filePath: string;
      /** The earliest visited file of those that can be reached from this one */
      lowestOrder: number;
      nextDependencyIndex: number;
      order: number;
    }[] = [];
    const enter = (filePath: string) => {
      const order = visitOrders.size;
      visitOrders.set(filePath, order);
      unfinishedFilePaths.push(filePath);
      stack.push({
        fileDependencies: dependencies.get(filePath) || [],
        filePath,
        lowestOrder: order,
        nextDependencyIndex: 0,
        order,
      });
    };

    if (!hashes.has(startFilePath)) {
      enter(startFilePath);
    }

    // A recursion would overflow the call stack in a long chain of imports
    for (let frame = stack.at(-1); frame; frame = stack.at(-1)) {
      const dependency = frame.fileDependencies[frame.nextDependencyIndex];
      frame.nextDependencyIndex += 1;
      if (dependency == null) {
        stack.pop();
        const parentFrame = stack.at(-1);
        if (parentFrame) {
          parentFrame.lowestOrder = Math.min(parentFrame.lowestOrder, frame.lowestOrder);
        }

        // Otherwise the file belongs to the group of a file visited before it
        if (frame.lowestOrder === frame.order) {
          const group = unfinishedFilePaths.splice(unfinishedFilePaths.lastIndexOf(frame.filePath));
          const hash = sha256(
            arrayUnique(
              group
                .flatMap((filePath) => [
                  digests.get(filePath),
                  // The files of the same group and the skipped ones have no hashes
                  ...(dependencies.get(filePath) || []).map((fileDependency) =>
                    hashes.get(fileDependency),
                  ),
                ])
                .sort(),
            ).join('\n'),
          );
          group.forEach((filePath) => {
            hashes.set(filePath, hash);
          });
        }
      } else if (!hashes.has(dependency) && !skippedFilePaths.has(dependency)) {
        const order = visitOrders.get(dependency);
        if (order == null) {
          enter(dependency);
        } else {
          frame.lowestOrder = Math.min(frame.lowestOrder, order);
        }
      }
    }

    return hashes.get(startFilePath);
  };
};

const require = createRequire(import.meta.url);

const findLoadedModulesExports = (modulePathRegex: RegExp): unknown[] =>
  Object.entries(require.cache)
    .filter(([modulePath]) => modulePathRegex.test(modulePath))
    .map(([, module]): unknown => module?.exports);

const JS_TS_FILE_REGEX = /\.[cm]?[jt]sx?$/i;
const JS_FILE_REGEX = /\.[cm]?jsx?$/i;
// Type imports in JSDoc comments, which are not found as the regular ones are
const JSDOC_IMPORT_REGEX =
  /\bimport\(\s*(?<quote>["'])(?<imported>[^\n"']+)\k<quote>\s*\)|@import\b[^\n"']+\bfrom\s*(?<fromQuote>["'])(?<importedFrom>[^\n"']+)\k<fromQuote>/g;
const GLOBAL_DECLARATION_REGEX = /\bdeclare\s+(?:global|module)\b|\bexport\s+as\s+namespace\b/;
const DECLARATION_FILE_REGEX = /\.d\.[cm]?ts$/i;
// A dynamic import doesn't make a file a module
const MODULE_SYNTAX_REGEX = /^(?:import\b(?!\s*\()|export\b)/m;
const COMMONJS_SYNTAX_REGEX = /(?<![\w$.])(?:require\s*\(|module\.exports\b|exports\s*[.[])/;
// The name the compiler itself uses to find the type packages that no file refers to
const INFERRED_TYPES_FILE_NAME = '__inferred type names__.ts';

const LINT_RESULT_CACHE_MODULE_REGEX =
  /[/\\]eslint[/\\]lib[/\\]cli-engine[/\\]lint-result-cache\.js$/;
const ESLINT_CLASS_MODULE_REGEX = /[/\\]eslint[/\\]lib[/\\]eslint[/\\]eslint\.js$/;
const PATCH_MARK = Symbol.for('type-aware-lint-result-cache');
const DEPENDENCIES_HASH_KEY = 'typeDependenciesHash';

/**
 * Makes the lint result cache of ESLint reuse the result of a file with type information only
 * if nothing that its types depend on has changed: the files it imports, directly or not,
 * the files with global declarations, the files of the installed packages that the project
 * gets types from and the TypeScript configs.
 * ESLint itself only looks at the file and its config, so its cache goes stale for the rules
 * that use type information
 */
export const enableTypeAwareCache = ({
  debug,
  typescript,
}: {
  debug: (message: string) => void;
  typescript: typeof ts;
}) => {
  // The first run begins before this function is called, but lints nothing until then
  let runStartedAtMs = Date.now();

  const lintResultCacheModulesExports = findLoadedModulesExports(LINT_RESULT_CACHE_MODULE_REGEX);
  const eslintModulesExports = findLoadedModulesExports(ESLINT_CLASS_MODULE_REGEX);
  const lintResultCachePrototypes = lintResultCacheModulesExports
    .map((moduleExports) => getPrototype(moduleExports))
    .filter(isLintResultCachePrototype);
  if (lintResultCachePrototypes.length === 0) {
    if (lintResultCacheModulesExports.length > 0 || eslintModulesExports.length > 0) {
      throw new Error('The lint result cache of ESLint is not found or has changed');
    }

    debug('ESLint is not loaded, so there is no lint result cache to patch');
    return;
  }

  /**
   * Tells whether the file, or the directory of a missing one, has changed since the run began
   */
  // File times may come from a slightly different clock, like on Windows or a shared folder.
  // This only matters for a change in the first milliseconds of a run, before any file is read,
  // or right before the run, which makes the next run lint some files again for nothing
  const hasChangedSinceRunStart = (filePath: string) => {
    const stats =
      fs.statSync(filePath, {throwIfNoEntry: false}) ||
      fs.statSync(path.dirname(filePath), {throwIfNoEntry: false});
    // Unlike `mtimeMs`, it also changes when the file is replaced with an older one.
    // Rounded down as the start of the run is, or a file changed right before it would count too
    return Math.floor(stats?.ctimeMs || 0) > runStartedAtMs;
  };

  /**
   * Returns the hash of the file contents, or a value that never repeats if the file has changed
   * since the run began
   */
  // The files depending on a changed file may have been linted before the change, and, with
  // `--concurrency`, nothing is hashed until every file is linted
  const hashFile = (filePath: string, content: string | undefined) =>
    hasChangedSinceRunStart(filePath) ? randomUUID() : hashContent(content);

  const createProject = ({
    compilerOptions,
    configFileHashes,
    directory,
    rootFilePaths,
  }: {
    compilerOptions: ts.CompilerOptions;
    configFileHashes: string[];
    directory: string;
    rootFilePaths: string[];
  }) => {
    const resolutionCache = typescript.createModuleResolutionCache(
      directory,
      identity,
      compilerOptions,
    );
    const typeDirectiveResolutionCache = typescript.createTypeReferenceDirectiveResolutionCache(
      directory,
      identity,
      compilerOptions,
      resolutionCache.getPackageJsonInfoCache(),
    );
    const resolveTypeDirective = (name: string, containingFilePath: string) =>
      typescript.resolveTypeReferenceDirective(
        name,
        containingFilePath,
        compilerOptions,
        typescript.sys,
        undefined,
        typeDirectiveResolutionCache,
      ).resolvedTypeReferenceDirective?.resolvedFileName;

    const isEveryFileModule =
      compilerOptions.moduleDetection === typescript.ModuleDetectionKind.Force;
    const dependencies = new Map<string, string[]>();
    const digests = new Map<string, string>();
    const filePathsWithGlobals: string[] = [];

    const visitOne = (filePath: string) => {
      const fileContent = typescript.sys.readFile(filePath);
      const fileDependencies: string[] = [];
      // The files that don't exist are stored too, to notice when they appear
      const missingDependencies: string[] = [];
      if (fileContent != null && JS_TS_FILE_REGEX.test(filePath)) {
        const {importedFiles, libReferenceDirectives, referencedFiles, typeReferenceDirectives} =
          typescript.preProcessFile(fileContent, true, true);
        const importedNames = new Set(importedFiles.map(({fileName}) => fileName));
        const isJsFile = JS_FILE_REGEX.test(filePath);
        if (isJsFile) {
          fileContent.matchAll(JSDOC_IMPORT_REGEX).forEach(({groups}) => {
            const importedName = groups?.['imported'] || groups?.['importedFrom'];
            if (importedName) {
              importedNames.add(importedName);
            }
          });
        }

        importedNames.forEach((importedName) => {
          const {resolvedModule} = typescript.resolveModuleName(
            importedName,
            filePath,
            compilerOptions,
            typescript.sys,
            resolutionCache,
          );
          if (resolvedModule) {
            fileDependencies.push(resolvedModule.resolvedFileName);
          } else {
            missingDependencies.push(
              `?${importedName}`,
              // The file may have been deleted or renamed during the run
              ...(importedName.startsWith('.') &&
              hasChangedSinceRunStart(path.resolve(path.dirname(filePath), importedName))
                ? [randomUUID()]
                : []),
            );
          }
        });
        referencedFiles.forEach(({fileName}) => {
          fileDependencies.push(toForwardSlashes(path.resolve(path.dirname(filePath), fileName)));
        });
        typeReferenceDirectives.forEach(({fileName}) => {
          const resolvedFilePath = resolveTypeDirective(fileName, filePath);
          if (resolvedFilePath) {
            fileDependencies.push(resolvedFilePath);
          } else {
            missingDependencies.push(`types:${fileName}`);
          }
        });

        const hasGlobals = () => {
          if (GLOBAL_DECLARATION_REGEX.test(fileContent) || libReferenceDirectives.length > 0) {
            return true;
          }

          // Most files are clearly modules, which saves parsing them
          if (
            (isEveryFileModule && !DECLARATION_FILE_REGEX.test(filePath)) ||
            MODULE_SYNTAX_REGEX.test(fileContent) ||
            (isJsFile && COMMONJS_SYNTAX_REGEX.test(fileContent))
          ) {
            return false;
          }

          const sourceFile = typescript.createSourceFile(
            filePath,
            fileContent,
            typescript.ScriptTarget.Latest,
          );
          // Everything that a file declares is global unless the file is a module.
          // An expression may declare something in a JavaScript file only
          return !(
            typescript.isExternalModule(sourceFile) ||
            (!isJsFile &&
              sourceFile.statements.every((statement) =>
                typescript.isExpressionStatement(statement),
              ))
          );
        };

        // Every file of an installed package is considered global anyway
        if (!parseNodeModulesPath(filePath) && hasGlobals()) {
          filePathsWithGlobals.push(filePath);
        }
      }

      dependencies.set(filePath, fileDependencies);
      digests.set(
        filePath,
        sha256([filePath, hashFile(filePath, fileContent), ...missingDependencies].join('\n')),
      );
      return fileDependencies;
    };

    const visit = (filePath: string) => {
      // The files added on the way are visited too
      const filePathsToVisit = new Set([filePath]);
      filePathsToVisit.forEach((filePathToVisit) => {
        if (!dependencies.has(filePathToVisit)) {
          visitOne(filePathToVisit).forEach((dependency) => {
            filePathsToVisit.add(dependency);
          });
        }
      });
    };

    rootFilePaths.forEach(visit);
    // The type packages that are a part of the project without being referred to by any file
    typescript.getAutomaticTypeDirectiveNames(compilerOptions, typescript.sys).forEach((name) => {
      const filePath = resolveTypeDirective(name, path.join(directory, INFERRED_TYPES_FILE_NAME));
      if (filePath) {
        visit(filePath);
      }
    });

    // Finding which files of the installed packages declare something globally would mean
    // parsing them, and they change rarely, so a change in any of them affects every file.
    // The files visited later are not a part of the project, so they are not global
    const globalFilePaths = new Set([
      ...filePathsWithGlobals,
      ...dependencies.keys().filter((filePath) => parseNodeModulesPath(filePath)),
    ]);

    // The files added on the way are visited too
    globalFilePaths.forEach((filePath) => {
      dependencies.get(filePath)?.forEach((dependency) => {
        globalFilePaths.add(dependency);
      });
    });

    const hashFiles = (filePaths: Iterable<string>) =>
      sha256(
        Array.from(filePaths, (filePath) => digests.get(filePath))
          .sort()
          .join('\n'),
      );

    const globalHash = sha256(
      [typescript.version, ...configFileHashes, hashFiles(globalFilePaths)].join('\n'),
    );
    const everyFileHash = sha256(`${globalHash}\n${hashFiles(dependencies.keys())}`);

    const hashWithDependencies = createDependenciesHasher({
      dependencies,
      digests,
      skippedFilePaths: globalFilePaths,
    });

    return {
      getDependenciesHash: (filePath: string) => {
        // The imports of the files in other languages, like Vue, are not known, so such a file
        // is considered to depend on every file of the project
        if (!JS_TS_FILE_REGEX.test(filePath)) {
          return everyFileHash;
        }

        visit(filePath);
        const hash = hashWithDependencies(filePath);
        return hash == null ? null : sha256(`${globalHash}\n${hash}`);
      },
    };
  };

  const loadConfig = (configPath: string, extraFileExtensions: string[]) => {
    const configFileHashes: string[] = [];
    // An empty path stands for the files that no config is found for
    const parsedConfig = configPath
      ? typescript.getParsedCommandLineOfConfigFile(
          configPath,
          undefined,
          {
            ...typescript.sys,
            // A config with errors is hashed as well, which is all that matters here
            onUnRecoverableConfigFileDiagnostic: noop,
            readFile: (filePath) => {
              const fileContent = typescript.sys.readFile(filePath);
              configFileHashes.push(`${filePath}:${hashFile(filePath, fileContent)}`);
              return fileContent;
            },
          },
          undefined,
          undefined,
          // To find the files in other languages, like Vue, that the config includes
          extraFileExtensions.map((extension) => ({
            extension,
            isMixedContent: true,
            scriptKind: typescript.ScriptKind.Deferred,
          })),
        )
      : undefined;
    return {
      // Costly, and not needed for a config that is only checked for including a file
      getProject: once(() =>
        createProject({
          compilerOptions: parsedConfig?.options || {allowJs: true},
          configFileHashes,
          directory: configPath ? path.dirname(configPath) : process.cwd(),
          rootFilePaths: parsedConfig?.fileNames || [],
        }),
      ),
      referencedConfigPaths:
        parsedConfig?.projectReferences?.map((reference) =>
          typescript.resolveProjectReferencePath(reference),
        ) || [],
      rootFilePaths: new Set(parsedConfig?.fileNames),
    };
  };

  const configs = new Map<string, ReturnType<typeof loadConfig>>();
  const projectOptions = new Map<object, ReturnType<typeof getProjectOptions>>();
  const nearestConfigPaths = new Map<string, string | undefined>();

  const getDependenciesHash = (nativeFilePath: string, parserOptions: object) => {
    const filePath = toForwardSlashes(nativeFilePath);
    const directory = path.dirname(filePath);

    const {configPaths, extraFileExtensions} = mapGetOrInsertComputed(
      projectOptions,
      parserOptions,
      getProjectOptions,
    );

    const candidateConfigPaths = arrayWithoutFalsy([
      ...configPaths,
      mapGetOrInsertComputed(nearestConfigPaths, directory, () =>
        typescript.findConfigFile(directory, (fileName) => typescript.sys.fileExists(fileName)),
      ),
    ]);

    const getConfig = (configPath: string) =>
      mapGetOrInsertComputed(configs, [configPath, ...extraFileExtensions].join('\n'), () =>
        loadConfig(configPath, extraFileExtensions),
      );

    // The configs added on the way are checked too
    const configPathsToCheck = new Set(candidateConfigPaths);
    const closestConfig =
      configPathsToCheck
        .values()
        .map((configPath) => getConfig(configPath))
        .find(({referencedConfigPaths, rootFilePaths}) => {
          referencedConfigPaths.forEach((configPath) => {
            configPathsToCheck.add(configPath);
          });
          return rootFilePaths.has(filePath);
        }) || getConfig(candidateConfigPaths[0] || '');
    return closestConfig.getProject().getDependenciesHash(filePath);
  };

  const getDependenciesHashSafe = (filePath: string, parserOptions: object) => {
    const [error, hash] = attempt(() => getDependenciesHash(filePath, parserOptions));
    if (error != null) {
      debug(`Failed to find what the types in ${filePath} depend on: ${getErrorMessage(error)}`);
    }

    return hash;
  };

  // The files may change before the next run within the same process
  const forgetFiles = () => {
    configs.clear();
    projectOptions.clear();
    nearestConfigPaths.clear();
  };

  lintResultCachePrototypes
    .filter((prototype) => !(PATCH_MARK in prototype))
    .forEach((prototype) => {
      debug('Making the lint result cache aware of type dependencies');

      const {getValidCachedLintResults, reconcile, setCachedLintResults} = prototype;
      Object.assign(prototype, {
        [PATCH_MARK]: true,
        getValidCachedLintResults(this: LintResultCache, filePath: string, config: object) {
          const cachedResults = getValidCachedLintResults.call(this, filePath, config);
          const parserOptions = getTypeAwareParserOptions(config);
          if (!cachedResults || !parserOptions) {
            return cachedResults;
          }

          const dependenciesHash = getDependenciesHashSafe(filePath, parserOptions);
          const storedData = getStoredData(this, filePath);
          return dependenciesHash &&
            storedData &&
            DEPENDENCIES_HASH_KEY in storedData &&
            storedData[DEPENDENCIES_HASH_KEY] === dependenciesHash
            ? cachedResults
            : null;
        },
        reconcile(this: LintResultCache) {
          forgetFiles();
          reconcile.call(this);
        },
        setCachedLintResults(
          this: LintResultCache,
          filePath: string,
          config: object,
          result: object | null,
        ) {
          setCachedLintResults.call(this, filePath, config, result);
          const storedData = getStoredData(this, filePath);
          const parserOptions = getTypeAwareParserOptions(config);
          // The results with fixes are not cached
          if (storedData && parserOptions && !objectHasOwn(result, 'output')) {
            Object.assign(storedData, {
              [DEPENDENCIES_HASH_KEY]: getDependenciesHashSafe(filePath, parserOptions),
            });
          }
        },
      } satisfies Partial<LintResultCache> & {[PATCH_MARK]: true});
    });

  let activeRunsCount = 0;
  eslintModulesExports
    .map((moduleExports) =>
      getPrototype(
        isObject(moduleExports) && 'ESLint' in moduleExports ? moduleExports.ESLint : null,
      ),
    )
    .filter(isEslintPrototype)
    .filter((prototype) => !(PATCH_MARK in prototype))
    .forEach((prototype) => {
      const {lintFiles} = prototype;
      Object.assign(prototype, {
        [PATCH_MARK]: true,
        async lintFiles(this: unknown, ...parameters: unknown[]) {
          if (activeRunsCount === 0) {
            runStartedAtMs = Date.now();
          }

          activeRunsCount += 1;
          try {
            return await lintFiles.apply(this, parameters);
          } finally {
            activeRunsCount -= 1;
            // A failed run doesn't get to `reconcile`
            forgetFiles();
          }
        },
      });
    });
};
