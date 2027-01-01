import {withDefaultPackageRootDirectory} from '../config-un/import-integrity';
import type {Environment} from '../config-un/shared';
import {ERROR, OFF} from '../constants';
import type {Prettify} from '../types';
import {isNonEmptyArray, mergeArrayOrBooleanRecords, objectEntriesUnsafe} from '../utils';
import {detectVirtualModuleProviders} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * The settings accepted by both forms of {@link ImportIntegrityPluginSettings}
 * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html
 */
interface ImportIntegrityCommonPluginSettings {
  /**
   * Set to `auto` by default by the plugin.
   *
   * Set by us to `editor` or `one-shot` if the resolved `environment` root option
   * is `editor` or `ci` respectively
   * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#mode
   */
  mode?: 'auto' | 'one-shot' | 'fix' | 'editor';

  /**
   * Defines the rate in milliseconds at which `editor` mode file watching checks for file changes
   * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#editorupdaterate
   */
  editorUpdateRate?: number;

  /**
   * Enables verbose logging that tells you performance numbers, when files are updated, and more
   * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#debuglogging
   */
  debugLogging?: boolean;
}

/**
 * The settings only accepted by the single-package form of
 * {@link ImportIntegrityPluginSettings}: the plugin rejects them in the monorepo one
 * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html
 */
interface ImportIntegrityPackagePluginSettings {
  /**
   * Defines custom module aliases, like it is done in TypeScript config file (`tsconfig.json`)
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#alias
   */
  alias?: Record<string, string>;

  /**
   * Files representing your package's public API - the set of files whose exports are intended to
   * be consumed by code outside the package.
   * Defaults to `package.json`'s entry points under certain conditions
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#entrypointfiles
   */
  entryPointFiles?: Record<string, string>;

  /**
   * The list of files whose exports are imported by external systems such as frameworks, not by
   * code inside the codebase.
   *
   * Example: frontend frameworks' pages & layouts.
   *
   * Defaults to Next.js or SvelteKit values if either is detected
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#externallyimportedfiles
   */
  externallyImportedFiles?: readonly string[];

  /**
   * A list of files to exclude from the analysis.
   * Uses the format used by `.gitignore`
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#ignorepatterns
   */
  ignorePatterns?: readonly string[];

  /**
   * A list of files to negate the `ignorePatterns`.
   * Uses the format used by `.gitignore`
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#ignoreoverridepatterns
   */
  ignoreOverridePatterns?: readonly string[];

  /**
   * Allows you to remove certain entries from the default ignore list
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#defaultignoreoverrides
   */
  defaultIgnoreOverrides?: readonly string[];

  /**
   * A list of files that are considered "test" files.
   * This information is used by several rules.
   * Will be merged with the default list
   * @see https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#testfilepatterns
   */
  testFilePatterns?: readonly string[];
}

/**
 * The plugin validates these settings strictly and accepts exactly one of the two forms: the
 * single-package one, keyed by `packageRootDir`, or the monorepo one, keyed by `monorepoRootDir`.
 * Providing both keys, or the package-level settings alongside `monorepoRootDir`, is a fatal error
 */
export type ImportIntegrityPluginSettings =
  | Prettify<
      ImportIntegrityCommonPluginSettings &
        ImportIntegrityPackagePluginSettings & {
          /**
           * Directory path in which the plugin scans for files in the current package
           * @default // the `dirname` root option
           * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#packagerootdir
           */
          packageRootDir?: string;
        }
    >
  | Prettify<
      ImportIntegrityCommonPluginSettings & {
        /**
         * The absolute path to the monorepo root.
         * The plugin uses your monorepo's workspace configuration to discover packages underneath
         * this directory
         * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#monoreporootdir
         */
        monorepoRootDir: string;

        /**
         * Names of workspace packages (as set in their `package.json`) to leave out of the
         * analysis entirely.
         * Their imports are then not visible to other packages, so
         * [`import-integrity/no-unused-package-exports`](https://nebrius.github.io/import-integrity-lint/rules/no-unused-package-exports)
         * may report exports that only these packages use
         * @see https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#ignorepackages
         */
        ignorePackages?: readonly string[];
      } & Partial<Record<keyof ImportIntegrityPackagePluginSettings | 'packageRootDir', never>>
    >;

/**
 * A faster alternative to `eslint-plugin-import(-x)` plugins.
 * From the docs, it is "A high-performance ESLint and Oxlint plugin for analyzing import and export
 * relationships across your codebase".
 *
 * ⚠️ Does not implement all the rules from the original plugins, does not support non-JS file
 * extensions and might require some additional setup.
 *
 * 📁 Default `files`: all files
 */
export interface ImportIntegrityEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'import-integrity'> {
  /**
   * Providers of the built-in modules that can be imported.
   * A provider is `node` for the modules of Node.js, with or without the `node:` prefix, `bun` for
   * `bun` and `bun:*`, `sveltekit` for the modules whose name starts with `$`, like
   * `$app/navigation`, and otherwise what the module name has before the colon, like `cloudflare`
   * for `cloudflare:workers` or `virtual` for `virtual:pwa-register`.
   *
   * The built-in modules of all other providers, including Node.js, are reported.
   *
   * The providers of these tools are allowed too, if the tool is detected:
   * - Astro (`astro` is installed): `astro`
   * - Bun (`bun` is the package manager, or `@types/bun` or `bun-types` is installed): `bun`
   * - SvelteKit (`@sveltejs/kit` is installed): `sveltekit`
   * - UnoCSS (`unocss` is installed): `uno`
   * - Vite plugins (`vite`, `@slidev/cli`, `nuxt` or `vitepress` is installed): `virtual`
   *
   * Using the object notation, you can disallow a detected provider by setting it to `false`.
   *
   * Affected rule:
   * - [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules)
   * @example ['cloudflare', 'node']
   */
  allowedBuiltinModuleProviders?: string | ArrayOrBooleanRecord;

  /**
   * Restricts which files can import specific first-party files, third-party packages or built-in
   * modules.
   * Not enforced by default.
   *
   * Affected rule:
   * - [`import-integrity/no-restricted-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-restricted-imports)
   */
  restrictImports?: GetRuleOptions<'import-integrity', 'no-restricted-imports'>;
}

const BUILTIN_MODULE_PROVIDERS = {
  astro: 'astro',
  bun: 'bun',
  // Its modules look like scoped packages, so the rule doesn't treat them as built-in
  docusaurus: undefined,
  svelteKit: 'sveltekit',
  unocss: 'uno',
  vite: 'virtual',
} as const satisfies Record<
  keyof ReturnType<typeof detectVirtualModuleProviders>,
  string | undefined
>;

const MODE_PER_ENVIRONMENT: Readonly<
  Record<Exclude<Environment, 'default'>, ImportIntegrityPluginSettings['mode']>
> = {
  ci: 'one-shot',
  editor: 'editor',
};

export default defineUnConfig<ImportIntegrityEslintConfigOptions>(
  'importIntegrity',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const {environment} = context.meta;

  const allowedBuiltinModuleProviders = mergeArrayOrBooleanRecords<string>(
    ...objectEntriesUnsafe(detectVirtualModuleProviders(context)).map(
      ([tool, isUsed]) => isUsed && BUILTIN_MODULE_PROVIDERS[tool],
    ),
    optionsResolved.allowedBuiltinModuleProviders,
  );

  const pluginSettings = context.getPluginSettings('import-integrity');
  const {restrictImports} = optionsResolved;
  const modeFromEnvironment = environment !== 'default' && MODE_PER_ENVIRONMENT[environment];

  const configBuilder = context.createConfigBuilder(optionsResolved, 'import-integrity');

  // Legend:
  // 🟢 - in recommended
  // 🟣 - in recommended (monorepo)

  configBuilder
    ?.addConfig([
      'import-integrity',
      {
        settings: {
          'import-integrity': withDefaultPackageRootDirectory(
            modeFromEnvironment ? {mode: modeFromEnvironment, ...pluginSettings} : pluginSettings,
            context.projectDirectory,
          ),
        },
      },
    ])
    .markCategory('Correctness')
    .addRule('no-cycle', ERROR) // 🟢
    .addRule('no-unlisted-dependencies', ERROR) // 🟢
    .addRule('no-unresolved-imports', ERROR) // 🟢
    .addRule('no-unused-exports', ERROR) // 🟢
    // TODO monorepo config?
    .addRule('no-unused-package-exports', OFF) // 🟣
    .markCategory('Boundaries')
    .addRule('no-builtin-modules', ERROR, [
      {
        ...(isNonEmptyArray(allowedBuiltinModuleProviders) && {
          allow: allowedBuiltinModuleProviders,
        }),
      },
    ]) /** @aka no-node-builtins (before 3.0.0) */
    .addRule(
      'no-restricted-imports',
      restrictImports ? ERROR : OFF,
      restrictImports ? [restrictImports] : undefined,
    )
    .addRule('no-test-imports-in-prod', ERROR) // 🟢
    .addRule('no-test-only-imports', ERROR) // 🟢
    .markCategory('Aesthetics')
    .addRule('prefer-alias-imports', ERROR) // 🟢
    .addRule('require-node-prefix', ERROR) // 🟢
    .markCategory(
      'Footguns', // cspell:disable-line
    )
    .addRule('no-empty-entry-points', ERROR) // 🟢
    .addRule('no-entry-point-imports', ERROR) // 🟢
    .addRule('no-external-barrel-reexports', ERROR) // 🟢
    .addRule('no-named-as-default', ERROR) // 🟢
    .addRule('no-unnamed-entry-point-exports', ERROR) // 🟢
    .enableConfigTesterForPlugin('import-integrity')
    .addOverrides();
});
