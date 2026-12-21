import fs from 'node:fs/promises';
import path from 'node:path';
import * as findUp from 'empathic/find';
import type {NuxtOptions} from 'nuxt/schema';
import {
  arrayUnique,
  getErrorMessage,
  isSafeRelativePath,
  readFileSafe,
  sha256,
  toForwardSlashes,
  toKebabCase,
} from '../utils';
import {isOwnCopyImportable, resolveFromProject} from '../utils/package-detection';

type NuxtComponentsOption =
  | boolean
  | string
  | {path?: string; dirs?: readonly (string | {path?: string})[]}
  | NuxtComponentsOption[]
  | null
  | undefined;

/** Mirrors how Nuxt collects the component directories of a layer */
const collectNuxtComponentDirectories = (option: NuxtComponentsOption): readonly string[] => {
  if (Array.isArray(option)) {
    return option.flatMap((item) => collectNuxtComponentDirectories(item));
  }

  if (option === true || option === undefined) {
    // This directory holds the `global` and `islands` components too
    return ['components'];
  }

  if (typeof option === 'string') {
    return [option];
  }

  if (!option) {
    return [];
  }

  return ('dirs' in option ? option.dirs || [] : [option]).flatMap((directory) =>
    typeof directory === 'string' ? directory : directory.path || [],
  );
};

/**
 * The directories of a layer, taking Nuxt's defaults for whatever the config leaves out.
 * `resolveIn` joins a directory onto another one, which lets the paths be absolute or relative
 */
export const resolveNuxtLayerDirectories = (
  {
    srcDir: sourceDirectory,
    rootDir: rootDirectory,
    serverDir: serverDirectory = 'server',
    dir: directories,
    components,
  }: {
    srcDir: string;
    rootDir: string;
    serverDir?: string;
    dir?: Partial<
      Record<'app' | 'layouts' | 'middleware' | 'modules' | 'pages' | 'plugins' | 'shared', string>
    >;
    components?: NuxtComponentsOption;
  },
  resolveIn: (base: string, directory: string) => string,
) => {
  const relativeToSourceDirectory = (directory: string) =>
    toForwardSlashes(path.relative(sourceDirectory, resolveIn(sourceDirectory, directory)));

  return {
    app: sourceDirectory,
    modules: resolveIn(rootDirectory, directories?.modules || 'modules'),
    server: resolveIn(rootDirectory, serverDirectory),
    shared: resolveIn(rootDirectory, directories?.shared || 'shared'),
    components: collectNuxtComponentDirectories(components).map(relativeToSourceDirectory),
    layouts: relativeToSourceDirectory(directories?.layouts || 'layouts'),
    middleware: relativeToSourceDirectory(directories?.middleware || 'middleware'),
    pages: relativeToSourceDirectory(directories?.pages || 'pages'),
    plugins: relativeToSourceDirectory(directories?.plugins || 'plugins'),
    routerOptions: relativeToSourceDirectory(
      directories?.app || (sourceDirectory === rootDirectory ? 'app' : '.'),
    ),
  };
};

/** Relative to the ESLint working directory */
export interface NuxtLayerDirectories {
  /** `srcDir` */
  app: string;
  modules: string;
  server: string;
  shared: string;

  // The paths below are relative to `app` instead, so the ones of the project move along with
  // `vueOrNuxtProjectDir`
  components: readonly string[];
  layouts: string;
  middleware: string;
  pages: string;
  plugins: string;
  /** Where `router.options` sits */
  routerOptions: string;
}

export interface NuxtAutoImports {
  /** Absolute path the artifacts were read from */
  buildDir: string;

  /**
   * Why the Nuxt config could not be loaded, when the build directory was known regardless.
   * The auto-imports are still read, but the directory layout has to be guessed
   */
  error?: string;

  /**
   * The directories of the project, followed by the ones of every layer it extends that sits inside
   * the ESLint working directory.
   * `null` when the Nuxt project root sits above that directory, leaving nothing an ESLint pattern
   * can express
   */
  layers: readonly [NuxtLayerDirectories, ...NuxtLayerDirectories[]] | null;

  /**
   * Whether the app lives in a directory of its own rather than at the project root.
   * `undefined` when only the build directory is known, i.e. the Nuxt config could not be loaded
   */
  isV4DirectoryStructure?: boolean;

  /**
   * Nuxt exposes a different set of auto-imports to app code, to Nitro server code and to the
   * `shared` directory, so that a binding available in one context is still undefined in another
   */
  globals: Record<'app' | 'server' | 'shared', readonly string[]>;

  /**
   * Whether the build directory holds the generated artifacts at all, telling a project Nuxt has
   * never prepared apart from one that turned auto-imports off and legitimately declares none
   */
  isBuildDirectoryGenerated: boolean;

  componentNames: readonly string[];

  /** Each directive under both the name as written and its kebab-cased form */
  directiveNames: readonly string[];

  /**
   * Hash of everything that was read, for the resolved config cache to be keyed on
   */
  // Adding or removing a composable changes nothing else the key already covers
  cacheKey: string;
}

/** A Nuxt config was found, but nothing could be read at all */
export interface NuxtAutoImportsFailure {
  error: string;

  /** Keyed on the failure itself, so that a different one is not served from the cache */
  cacheKey: string;
}

export type NuxtAutoImportsResult = NuxtAutoImports | NuxtAutoImportsFailure;

const relativeDirectoryWithin = (from: string, to: string) => {
  const relativePath = path.relative(from, to);
  // No ESLint pattern can reach outside the directory it is resolved against
  return relativePath.length === 0 || isSafeRelativePath(relativePath)
    ? toForwardSlashes(relativePath)
    : null;
};

const resolveNuxtLayers = (
  cwd: string,
  {alias, _layers: layers}: NuxtOptions,
  resolveAlias: (path: string, alias: Record<string, string>) => string,
) => {
  const resolveIn = (base: string, directory: string) =>
    path.resolve(base, resolveAlias(directory, alias));

  const [projectLayer, ...otherLayers] = layers.map(({config}) => {
    const {
      app: sourceDirectory,
      modules: modulesDirectory,
      server: serverDirectory,
      shared: sharedDirectory,
      ...directoriesInApp
    } = resolveNuxtLayerDirectories(config, resolveIn);

    const app = relativeDirectoryWithin(cwd, sourceDirectory);
    const modules = relativeDirectoryWithin(cwd, modulesDirectory);
    const server = relativeDirectoryWithin(cwd, serverDirectory);
    const shared = relativeDirectoryWithin(cwd, sharedDirectory);

    // A layer installed as a package is none of the project's code
    return app == null ||
      modules == null ||
      server == null ||
      shared == null ||
      app.split('/').includes('node_modules')
      ? null
      : {app, modules, server, shared, ...directoriesInApp};
  });

  return projectLayer
    ? ([projectLayer, ...otherLayers.filter((layer) => layer != null)] as const)
    : null;
};

const importNuxtKit = async (cwd: string) => {
  const nuxtKitUrl = resolveFromProject('nuxt/kit', cwd);
  if (nuxtKitUrl) {
    // eslint-disable-next-line un/no-type-assertion -- Resolved from a fixed specifier
    const {loadNuxtConfig, resolveAlias} = (await import(nuxtKitUrl)) as typeof import('nuxt/kit');
    return {loadNuxtConfig, resolveAlias};
  }

  // Yarn PnP has no `node_modules` to resolve from, while a store shared between projects may hold
  // another project's Nuxt
  if (isOwnCopyImportable('nuxt')) {
    // eslint-disable-next-line import/no-extraneous-dependencies -- Nuxt is an optional integration loaded only when available
    const {loadNuxtConfig, resolveAlias} = await import('nuxt/kit');
    return {loadNuxtConfig, resolveAlias};
  }

  throw new Error("Cannot find package 'nuxt'");
};

const NUXT_CONFIG_FILE_NAMES: readonly string[] = ['ts', 'mts', 'cts', 'js', 'mjs', 'cjs'].map(
  (extension) => `nuxt.config.${extension}`,
);

/**
 * Every auto-import is emitted as its own `const <name>: ...` line inside a `declare global` block
 */
const NUXT_GLOBAL_DECLARATION_REGEX = /^[\t ]*const[\t ]+([$A-Z_a-z][\w$]*)[\t ]*:/gm;

/** Every auto-imported component is emitted as a top level `export const <Name>: ...` */
const NUXT_COMPONENT_DECLARATION_REGEX = /^export const ([$A-Z_a-z][\w$]*)[\t ]*:/gm;

// Directives are ordinary auto-imports that Nuxt tells apart by name alone, so an unrelated
// composable named this way is read as one too - harmless, as the worst it does is stop a directive
// name from being reported
const NUXT_DIRECTIVE_NAME_REGEX = /^v[A-Z]/;

const extractDeclaredNames = (regex: RegExp, source: string | null) =>
  source == null
    ? []
    : Array.from(source.matchAll(regex), ([, name]) => name).filter((name) => name != null);

const loadNuxtOptions = async (cwd: string) => {
  try {
    const {loadNuxtConfig, resolveAlias} = await importNuxtKit(cwd);
    // `dev` because Nuxt otherwise moves the build directory under `node_modules`, while the
    // development one is where `nuxt prepare` generates the type artifacts.
    // `dotenv` because loading a config otherwise injects the linted project's `.env` into
    // `process.env`, which nothing downstream of a config generator should have to expect
    const options = await loadNuxtConfig({cwd, dotenv: false, overrides: {dev: true}});
    return {options, layers: resolveNuxtLayers(cwd, options, resolveAlias)};
  } catch (error) {
    return {error: getErrorMessage(error)};
  }
};

/** Reads Nuxt's auto-imports resolved by `nuxt/kit` (Nuxt 3.3+) */
export const resolveNuxtAutoImports = async ({
  cwd = process.cwd(),
  buildDir: buildDirectoryOption,
}: {cwd?: string; buildDir?: string} = {}): Promise<NuxtAutoImportsResult | null> => {
  // The search stops at `cwd`, because a config above it belongs to a different project
  const hasNuxtConfig = findUp.any([...NUXT_CONFIG_FILE_NAMES], {cwd, last: cwd}) != null;
  if (!hasNuxtConfig && !buildDirectoryOption) {
    return null;
  }

  const loadResult = hasNuxtConfig ? await loadNuxtOptions(cwd) : null;
  // An explicitly pointed at build directory is enough on its own, so a config we failed to load
  // only costs us the directory layout
  if (!buildDirectoryOption && loadResult?.error != null) {
    return {error: loadResult.error, cacheKey: sha256(loadResult.error)};
  }

  const nuxtOptions = loadResult?.options || null;
  const buildDirectoryRaw = buildDirectoryOption || nuxtOptions?.buildDir;
  /* v8 ignore next Either the option provided the directory or the config was loaded */
  if (buildDirectoryRaw == null) {
    return null;
  }

  // Nuxt reports POSIX separators even on Windows
  const buildDirectory = path.resolve(cwd, buildDirectoryRaw);

  // Windows reports reading through a file as `ENOENT`, indistinguishable from a directory that has
  // never been generated
  const buildDirectoryStats = await fs.stat(buildDirectory).catch(() => null);
  if (buildDirectoryStats?.isDirectory() === false) {
    const error = `\`${buildDirectory}\` is not a directory`;
    return {error, cacheKey: sha256(error)};
  }

  const sources = await Promise.all([
    readFileSafe(path.join(buildDirectory, 'types', 'imports.d.ts')),
    readFileSafe(path.join(buildDirectory, 'types', 'nitro-imports.d.ts')),
    readFileSafe(path.join(buildDirectory, 'types', 'shared-imports.d.ts')),
    readFileSafe(path.join(buildDirectory, 'components.d.ts')),
    // Anything other than a missing file, such as a directory that cannot be read, would otherwise
    // take the whole ESLint config down with it
  ]).catch((error: unknown) => getErrorMessage(error));

  if (typeof sources === 'string') {
    return {error: sources, cacheKey: sha256(sources)};
  }

  const [appSource, serverSource, sharedSource, componentsSource] = sources;
  const layers = loadResult?.layers || null;
  const isV4DirectoryStructure = nuxtOptions
    ? nuxtOptions.srcDir !== nuxtOptions.rootDir
    : undefined;
  const appGlobals = extractDeclaredNames(NUXT_GLOBAL_DECLARATION_REGEX, appSource);

  return {
    buildDir: buildDirectory,
    ...(loadResult?.error != null && {error: loadResult.error}),
    layers,
    isV4DirectoryStructure,
    isBuildDirectoryGenerated: sources.some((source) => source != null),
    globals: {
      app: appGlobals,
      server: extractDeclaredNames(NUXT_GLOBAL_DECLARATION_REGEX, serverSource),
      shared: extractDeclaredNames(NUXT_GLOBAL_DECLARATION_REGEX, sharedSource),
    },
    componentNames: extractDeclaredNames(NUXT_COMPONENT_DECLARATION_REGEX, componentsSource).filter(
      (name) => name !== 'componentNames',
    ),
    // The rule's schema rejects duplicates
    directiveNames: arrayUnique(
      appGlobals.flatMap((name) =>
        NUXT_DIRECTIVE_NAME_REGEX.test(name)
          ? // The rule kebab-cases `vHTMLSafe` differently, so both spellings are needed
            [name.slice(1), toKebabCase(name.slice(1))]
          : [],
      ),
    ),
    cacheKey: sha256(
      JSON.stringify([
        {buildDir: buildDirectory, layers, isV4DirectoryStructure, error: loadResult?.error},
        ...sources,
      ]),
    ),
  };
};
