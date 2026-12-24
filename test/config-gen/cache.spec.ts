import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import * as packageUtils from 'empathic/package';
import {detect as detectPackageManager} from 'package-manager-detector/detect';
import type {CacheDataInFs} from '#src/config-un/cache';
import type {Environment} from '#src/config-un/shared';
import type {Prettify} from '#src/types';
import {exec, jsonParseSafe, mapValues, pathExists, writeJsonFile} from '#src/utils';

vi.mock(import('empathic/package'), async (importOriginal) => {
  const original = await importOriginal();
  return {...original, cache: vi.fn<typeof original.cache>(original.cache)};
});

vi.mock(import('package-manager-detector/detect'), async (importOriginal) => {
  const original = await importOriginal();
  return {...original, detect: vi.fn<typeof original.detect>(original.detect)};
});

vi.mock(import('#src/utils'), async (importOriginal) => {
  const original = await importOriginal();
  return {...original, exec: vi.fn<typeof original.exec>(original.exec)};
});

vi.mock(import('node:fs/promises'), async (importOriginal) => {
  const original = await importOriginal();
  const writeFile = vi.fn<typeof original.writeFile>(original.writeFile);
  return {...original, writeFile, default: {...original.default, writeFile}};
});

const CACHE_ROOT_DIRECTORY = path.join(os.tmpdir(), 'eslint-config-un-cache-spec');

const MEMORY_CACHE_GLOBAL_NAME = 'eslintConfigUnResolvedConfig';

beforeAll(() => {
  process.env['CACHE_DIR'] = CACHE_ROOT_DIRECTORY;
});

const clearMemoryCache = () => {
  Reflect.deleteProperty(globalThis, MEMORY_CACHE_GLOBAL_NAME);
};

// The cache directory resolver appends the name the config generator requests
const CACHE_FILE_PATH = path.join(CACHE_ROOT_DIRECTORY, 'eslint-config-un', 'config.json');

beforeEach(async () => {
  clearMemoryCache();
  await fs.rm(CACHE_FILE_PATH, {force: true});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const GITIGNORE_ROOT_DIRECTORY = path.join(os.tmpdir(), 'eslint-config-un-cache-spec-gitignore');

const PROJECT_DIRECTORY = path.join(os.tmpdir(), 'eslint-config-un-cache-spec-project');

const originalCacheDirectory = process.env['CACHE_DIR'];

afterAll(async () => {
  if (originalCacheDirectory == null) {
    Reflect.deleteProperty(process.env, 'CACHE_DIR');
  } else {
    process.env['CACHE_DIR'] = originalCacheDirectory;
  }

  await fs.rm(CACHE_ROOT_DIRECTORY, {recursive: true, force: true});
  await fs.rm(GITIGNORE_ROOT_DIRECTORY, {recursive: true, force: true});
  await fs.rm(PROJECT_DIRECTORY, {recursive: true, force: true});
});

// Nothing but a config restored from the file system can contain it
const MARKER_CONFIG_POSTFIX = 'only-in-the-cache';

const doesCacheFileExist = () => pathExists(CACHE_FILE_PATH);

const computeCachedConfig = (
  configs: Parameters<typeof computeEslintConfig>[0],
  unOptions?: (Parameters<typeof computeEslintConfig>[1] & {})['un'],
) => computeEslintConfig(configs, {un: {...unOptions, cacheConfigs: true}});

type CacheFileContents = Prettify<CacheDataInFs & {key: string; date: string}>;

const readCacheFile = async () =>
  jsonParseSafe<CacheFileContents>(await fs.readFile(CACHE_FILE_PATH, 'utf8'));

const MAX_CACHE_VALID_MS = 3_600_000;

/**
 * The configs of these are the cheapest ones which between them cover every way a value can be
 * injected into a config after it was restored: a parser (`svelte`), a package value used as-is
 * (`svelte`), an arrow transform function (`graphql`) and a method transform function called with
 * a scope (`import`)
 */
const CONFIGS_USING_PACKAGES = {svelte: true, graphql: true, import: true} as const;

/**
 * Marks the stored configs as restorable-only and forgets the memory cache, so that the next run
 * has no choice but to go to the file system
 */
const markStoredConfigs = async (patch?: Partial<CacheFileContents>) => {
  const cacheFile = await readCacheFile();

  await writeJsonFile(CACHE_FILE_PATH, {
    ...cacheFile,
    configs: [...cacheFile.configs, {name: `eslint-config-un/${MARKER_CONFIG_POSTFIX}`}],
    ...patch,
  });
  clearMemoryCache();
};

const computeConfigWithDefaultCaching = (environment: Environment) => {
  vi.stubEnv('ESLINT_CONFIG_UN_CACHE_CONFIGS', '');

  return computeEslintConfig({}, {un: {cacheConfigs: undefined, environment}});
};

describe('option: `cacheConfigs`', () => {
  describe('default value', () => {
    it('enables caching when the resolved environment is `editor`', async () => {
      const first = await computeConfigWithDefaultCaching('editor');

      await expect(computeConfigWithDefaultCaching('editor')).resolves.toHaveProperty(
        'config',
        first.config,
      );
    });

    it.each(['ci', 'default'] as const)(
      'does not enable caching when the resolved environment is `%s`',
      async (environment) => {
        const first = await computeConfigWithDefaultCaching(environment);
        const second = await computeConfigWithDefaultCaching(environment);

        expect(second.config).not.toBe(first.config);
      },
    );
  });

  describe('memory cache', () => {
    it('serves the very same config on a subsequent call', async () => {
      const first = await computeCachedConfig({});

      await expect(computeCachedConfig({})).resolves.toHaveProperty('config', first.config);
    });

    it('recomputes the config when caching is disabled', async () => {
      const first = await computeEslintConfig({});
      const second = await computeEslintConfig({});

      expect(second.config).not.toBe(first.config);
    });

    it('recomputes the config when the cache key changes', async () => {
      const first = await computeCachedConfig({});
      const second = await computeCachedConfig({}, {offlineMode: true});

      expect(second.config).not.toBe(first.config);
    });

    it('recomputes the config when the resolved environment changes', async () => {
      const first = await computeCachedConfig({});
      const second = await computeCachedConfig({}, {environment: 'ci'});

      expect(second.config).not.toBe(first.config);
    });

    it('recomputes the config when the cached one is older than an hour', async () => {
      const first = await computeCachedConfig({});

      vi.useFakeTimers({toFake: ['Date']});
      vi.setSystemTime(Date.now() + MAX_CACHE_VALID_MS + 1);

      const second = await computeCachedConfig({});

      expect(second.config).not.toBe(first.config);
    });

    it('only holds the configs that already have their parsers', async () => {
      let parserOfConcurrentConfig: unknown;
      vi.mocked(fs.writeFile).mockImplementationOnce(async () => {
        const concurrent = await computeCachedConfig(CONFIGS_USING_PACKAGES);
        parserOfConcurrentConfig =
          concurrent.getConfigByUnPostfix('parsing/svelte')?.languageOptions?.['parser'];
      });

      await computeCachedConfig(CONFIGS_USING_PACKAGES);

      expect(parserOfConcurrentConfig).toBeDefined();
    });
  });

  describe('file system cache', () => {
    it('does not write anything when caching is disabled', async () => {
      await computeEslintConfig({});

      await expect(doesCacheFileExist()).resolves.toBe(false);
    });

    it('stores the resolved configs along with the data needed to rehydrate them', async () => {
      await computeCachedConfig('unicorn');

      const cacheFile = await readCacheFile();

      expect(cacheFile.key).toStrictEqual(expect.any(String));
      expect(cacheFile.date).toStrictEqual(expect.any(String));
      expect(cacheFile.usedPlugins).toContain('unicorn');
      expect(cacheFile.configs.map(({name}) => name)).toContain('eslint-config-un/unicorn');
    });

    it('stores what requested every package that may need to be loaded', async () => {
      await computeCachedConfig('deMorgan');

      await expect(readCacheFile()).resolves.toHaveProperty('packageRequesters', {
        'eslint-plugin-de-morgan': ['config:deMorgan'],
      });
    });

    it('stores the parsers by the names of the configs using them', async () => {
      await computeCachedConfig('svelte');

      await expect(readCacheFile()).resolves.toHaveProperty('usedParsers', {
        'svelte-eslint-parser': ['eslint-config-un/parsing/svelte'],
      });
    });

    it('strips the plugins off the stored configs', async () => {
      await computeCachedConfig('unicorn');

      const cacheFile = await readCacheFile();

      expect(
        cacheFile.configs.find(({name}) => name === 'eslint-config-un/global-setup/plugins'),
      ).toStrictEqual({name: 'eslint-config-un/global-setup/plugins'});
    });

    it('restores the stored configs when the memory cache is empty', async () => {
      await computeCachedConfig('unicorn');
      await markStoredConfigs();

      const configResult = await computeCachedConfig('unicorn');

      expect(configResult.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeDefined();
    });

    it('puts the plugins back into the restored configs', async () => {
      await computeCachedConfig('unicorn');
      clearMemoryCache();

      const configResult = await computeCachedConfig('unicorn');

      expect(configResult.getLoadedPlugin('unicorn')).toBeDefined();
    });

    it('puts back the rules with autofix disabled', async () => {
      const optionsOfCachedConfig: Parameters<typeof computeCachedConfig> = [
        {js: {overrides: {'prefer-template': {severity: 2, disableAutofix: true}}}},
        {autofixDisabledGloballyFor: {rules: {'prefer-const': true}}},
      ];
      await computeCachedConfig(...optionsOfCachedConfig);
      await markStoredConfigs();

      const configResult = await computeCachedConfig(...optionsOfCachedConfig);
      const ruleNames = Object.keys(
        configResult.getConfigByUnPostfix('global-setup/plugins')?.plugins?.['disable-autofix']
          ?.rules || {},
      );

      expect(configResult.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeDefined();
      expect(ruleNames).toStrictEqual(expect.arrayContaining(['prefer-const', 'prefer-template']));
    });

    it('are restored even when they hold no config to put the plugins into', async () => {
      await computeCachedConfig('unicorn');
      const cacheFile = await readCacheFile();
      await markStoredConfigs({
        configs: cacheFile.configs.filter(
          ({name}) => name !== 'eslint-config-un/global-setup/plugins',
        ),
      });

      const configResult = await computeCachedConfig('unicorn');

      expect(configResult.getConfigByUnPostfix('global-setup/plugins')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('unicorn')).toBeDefined();
    });

    it('ignores the stored configs when their key no longer matches', async () => {
      await computeCachedConfig('unicorn');
      await markStoredConfigs({key: 'a-key-of-a-different-environment'});

      const configResult = await computeCachedConfig('unicorn');

      expect(configResult.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeUndefined();
    });

    it('ignores the stored configs when they are older than an hour', async () => {
      await computeCachedConfig('unicorn');
      await markStoredConfigs({
        date: new Date(Date.now() - MAX_CACHE_VALID_MS - 1).toISOString(),
      });

      const configResult = await computeCachedConfig('unicorn');

      expect(configResult.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeUndefined();
    });

    it('does not make the stored configs fresh for longer by restoring them', async () => {
      await computeCachedConfig('unicorn');
      await markStoredConfigs();

      vi.useFakeTimers({toFake: ['Date']});
      vi.setSystemTime(Date.now() + MAX_CACHE_VALID_MS / 2);

      const restored = await computeCachedConfig('unicorn');

      expect(restored.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeDefined();

      vi.setSystemTime(Date.now() + MAX_CACHE_VALID_MS / 2 + 1);

      const recomputed = await computeCachedConfig('unicorn');

      expect(recomputed.getConfigByUnPostfix(MARKER_CONFIG_POSTFIX)).toBeUndefined();
    });

    it('reports a failure to write the cache file', async () => {
      const processOutput = spyOnProcessOutput();
      vi.mocked(fs.writeFile).mockRejectedValueOnce(new Error('EACCES: permission denied'));

      await computeCachedConfig({});

      expect(processOutput.getStderrOutput()).toContain('Could not save cache data');
      await expect(doesCacheFileExist()).resolves.toBe(false);
    });
  });

  describe('cache key', () => {
    type ConfigParameters = Parameters<typeof computeCachedConfig>;

    it.each<{difference: string; first: ConfigParameters; second: ConfigParameters}>([
      {difference: 'a value', first: [{js: true}], second: [{js: false}]},
      {
        difference: 'the code of a function',
        first: [{js: {files: () => ['a.js']}}],
        second: [{js: {files: () => ['b.js']}}],
      },
      {
        difference: 'a regular expression',
        first: [{}, {extraConfigs: [{name: 'extra', settings: {pattern: /a/}}]}],
        second: [{}, {extraConfigs: [{name: 'extra', settings: {pattern: /b/}}]}],
      },
      {
        difference: 'a value deep inside a class instance',
        first: [
          {},
          {extraConfigs: [{name: 'extra', settings: {map: new Map([['key', {a: {b: {c: 1}}}]])}}]},
        ],
        second: [
          {},
          {extraConfigs: [{name: 'extra', settings: {map: new Map([['key', {a: {b: {c: 2}}}]])}}]},
        ],
      },
    ])('differs when the options differ in $difference', async ({first, second}) => {
      // Some of these configs can't be stored in the file system, which is reported
      spyOnProcessOutput();
      const firstResult = await computeCachedConfig(...first);
      const secondResult = await computeCachedConfig(...second);

      expect(secondResult.config).not.toBe(firstResult.config);
      await expect(computeCachedConfig(...second)).resolves.toHaveProperty(
        'config',
        secondResult.config,
      );
    });

    it('never repeats when the options cannot be serialized', async () => {
      const processOutput = spyOnProcessOutput();
      const value = {
        toJSON: () => {
          throw new Error('Not serializable');
        },
      };
      const options: ConfigParameters = [{}, {extraConfigs: [{name: 'extra', settings: {value}}]}];

      const first = await computeCachedConfig(...options);
      const second = await computeCachedConfig(...options);

      expect(second.config).not.toBe(first.config);
      expect(processOutput.getStderrOutput()).toContain('the options cannot be serialized');
    });

    it('is computed without loading the rules of the plugins in the options', async () => {
      const loadRule = vi.fn<() => undefined>();
      const rules = Object.defineProperty({}, 'rule', {enumerable: true, get: loadRule});

      await computeCachedConfig({}, {plugins: {unicorn: {plugin: {rules}}}});

      expect(loadRule).not.toHaveBeenCalled();
    });

    it('uses the ESLint config file as it was when the call began', async () => {
      const eslintConfigPath = path.join(PROJECT_DIRECTORY, 'eslint.config.js');
      await fs.mkdir(PROJECT_DIRECTORY, {recursive: true});
      await fs.writeFile(eslintConfigPath, '// Before');
      const cwd = vi.spyOn(process, 'cwd').mockReturnValue(PROJECT_DIRECTORY);
      onTestFinished(() => cwd.mockRestore());

      // Called after the options are passed, but before the cache key is computed
      vi.mocked(detectPackageManager)
        .mockImplementationOnce(async () => {
          await fs.writeFile(eslintConfigPath, '// After');
          return null;
        })
        .mockResolvedValueOnce(null);

      const first = await computeCachedConfig({});
      const second = await computeCachedConfig({});

      expect(second.config).not.toBe(first.config);
    });

    it('differs in another working directory of the same project', async () => {
      const directories = ['a', 'b'].map((name) => path.join(PROJECT_DIRECTORY, name));
      await Promise.all(directories.map((directory) => fs.mkdir(directory, {recursive: true})));
      const cwd = vi.spyOn(process, 'cwd');
      onTestFinished(() => cwd.mockRestore());

      const packageRootDirectories: unknown[] = [];
      for (const directory of directories) {
        cwd.mockReturnValue(directory);
        clearMemoryCache();
        // eslint-disable-next-line no-await-in-loop -- The second config must find the cache of the first one
        const configResult = await computeCachedConfig('importIntegrity');
        packageRootDirectories.push(
          configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'],
        );
      }

      expect(packageRootDirectories).toStrictEqual(
        directories.map((directory) => ({packageRootDir: directory})),
      );
    });

    it.each([
      {reason: 'the package manager cannot be detected', packageManager: null},
      {
        reason: 'the detected package manager has no lockfile around',
        packageManager: {name: 'npm', agent: 'npm'} as const,
      },
    ])('differs when $reason', async ({packageManager}) => {
      await computeCachedConfig({});
      const {key} = await readCacheFile();

      await fs.rm(CACHE_FILE_PATH, {force: true});
      clearMemoryCache();
      vi.mocked(detectPackageManager).mockResolvedValueOnce(packageManager);

      await computeCachedConfig({});

      await expect(readCacheFile()).resolves.not.toHaveProperty('key', key);
    });

    it('differs when a nested `.gitignore` changes', async () => {
      const nestedGitignorePath = path.join(GITIGNORE_ROOT_DIRECTORY, 'nested', '.gitignore');
      await fs.mkdir(path.dirname(nestedGitignorePath), {recursive: true});
      await fs.writeFile(path.join(GITIGNORE_ROOT_DIRECTORY, '.gitignore'), '*.ignored', 'utf8');
      await fs.writeFile(nestedGitignorePath, '*.nested-ignored', 'utf8');

      await computeCachedConfig({}, {gitignore: {cwd: GITIGNORE_ROOT_DIRECTORY}});
      const {key} = await readCacheFile();

      await fs.rm(CACHE_FILE_PATH, {force: true});
      clearMemoryCache();
      await fs.writeFile(nestedGitignorePath, '*.nested-ignored-differently', 'utf8');

      await computeCachedConfig({}, {gitignore: {cwd: GITIGNORE_ROOT_DIRECTORY}});

      await expect(readCacheFile()).resolves.not.toHaveProperty('key', key);
    });

    it('is still computed when the git revision cannot be read', async () => {
      const processOutput = spyOnProcessOutput();
      vi.mocked(exec).mockRejectedValueOnce(new Error('git is not installed'));

      await computeCachedConfig({});

      expect(processOutput.getStderrOutput()).toContain('Error getting git HEAD hash');
      await expect(doesCacheFileExist()).resolves.toBe(true);
    });

    it('is still computed when the git command exits with an error', async () => {
      const {exec: execActual} = await vi.importActual<typeof import('#src/utils')>('#src/utils');
      vi.mocked(exec).mockReturnValueOnce(
        execActual('git', ['rev-parse', '--verify', 'not-a-real-revision'], {
          throwOnNonZeroExitCode: false,
        }),
      );

      await computeCachedConfig({});

      await expect(doesCacheFileExist()).resolves.toBe(true);
    });
  });

  describe('restored configs', () => {
    it('receive back the values coming straight from a package', async () => {
      const fresh = await computeCachedConfig(CONFIGS_USING_PACKAGES);
      clearMemoryCache();

      const restored = await computeCachedConfig(CONFIGS_USING_PACKAGES);

      expect(restored.getConfigByUnPostfix('parsing/svelte')?.languageOptions?.['parser']).toBe(
        fresh.getConfigByUnPostfix('parsing/svelte')?.languageOptions?.['parser'],
      );
      expect(restored.getConfigByUnPostfix('parsing/svelte')?.processor).toBe(
        fresh.getConfigByUnPostfix('parsing/svelte')?.processor,
      );
    });

    it('receive back the values produced by a transform function', async () => {
      const fresh = await computeCachedConfig(CONFIGS_USING_PACKAGES);
      clearMemoryCache();

      const restored = await computeCachedConfig(CONFIGS_USING_PACKAGES);

      expect(restored.getConfigByUnPostfix('graphql/processor')?.processor).toBe(
        fresh.getConfigByUnPostfix('graphql/processor')?.processor,
      );
      // Produces a new value on every call, so only its kind can be compared
      expect(
        restored.getConfigByUnPostfix('import')?.settings?.['import-x/resolver-next'],
      ).toStrictEqual(expect.any(Array));
    });

    it('receive nothing for a package use whose config is no longer stored', async () => {
      await computeCachedConfig(CONFIGS_USING_PACKAGES);
      const cacheFile = await readCacheFile();

      await writeJsonFile(CACHE_FILE_PATH, {
        ...cacheFile,
        usedPackages: mapValues(cacheFile.usedPackages, (packageUses) =>
          packageUses?.map((packageUse) => ({
            ...packageUse,
            configName: 'eslint-config-un/no-longer-generated',
          })),
        ),
      });
      clearMemoryCache();

      const restored = await computeCachedConfig(CONFIGS_USING_PACKAGES);

      expect(restored.getConfigByUnPostfix('parsing/svelte')?.processor).toBeUndefined();
    });
  });

  describe('configs which cannot be stored', () => {
    let processOutput: ReturnType<typeof spyOnProcessOutput>;

    beforeEach(() => {
      processOutput = spyOnProcessOutput();
    });

    it('are reported when they cannot be serialized at all', async () => {
      const circularSettings: Record<string, unknown> = {};
      circularSettings['self'] = circularSettings;

      await computeCachedConfig(
        {},
        {extraConfigs: [{name: 'circular', settings: circularSettings}]},
      );

      await expect(doesCacheFileExist()).resolves.toBe(false);
      expect(processOutput.getStderrOutput()).toContain(
        'Could not serialize configs to store in cache',
      );
    });

    it('are reported by name and by path when they hold an unserializable value', async () => {
      await computeCachedConfig(
        {},
        {extraConfigs: [{name: 'unserializable', settings: {transform: () => 'value'}}]},
      );

      const output = processOutput.getStderrOutput();

      await expect(doesCacheFileExist()).resolves.toBe(false);
      expect(output).toContain('unserializable data at paths');
      expect(output).toContain('eslint-config-un/extra-config/unserializable');
      expect(output).toContain('settings.transform');
    });
  });

  // Must go last: the mocked cache directory resolver is left broken for the rest of the file
  describe('unresolvable cache directory', () => {
    it('is reported and nothing is cached', async () => {
      const processOutput = spyOnProcessOutput();
      vi.mocked(packageUtils.cache).mockReturnValue(undefined);

      await computeCachedConfig({});

      await expect(doesCacheFileExist()).resolves.toBe(false);
      expect(processOutput.getStderrOutput()).toContain('Could not determine the cache path');
    });
  });
});
