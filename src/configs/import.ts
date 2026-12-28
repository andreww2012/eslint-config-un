import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import type {TypeScriptResolverOptions} from 'eslint-import-resolver-typescript';
import type {PluginSettings as ImportPluginSettingsWithPrefixes} from 'eslint-plugin-import-x';
import {ERROR, GLOB_CONFIG_FILES, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {generatePackageToLoadProperty} from '../loaders';
import {
  type MaybeFn,
  type MaybeReadonlyArray,
  arrayify,
  isNonEmptyArray,
  maybeCall,
  mergeArrayOrBooleanRecords,
  objectEntriesUnsafe,
  objectFromKeys,
  resolveArrayOrBooleanRecord,
  toKebabCase,
} from '../utils';
import {
  TESTS_CONFIG_DEFAULT_FILES,
  detectVirtualModuleProviders,
  resolveFilesOption,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-import-x`](https://npmx.dev/eslint-plugin-import-x) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned directly to the `settings` flat config option with keys transformed to
 * `import-x/<original property name in kebab case>`.
 *
 * Some settings are set by our config, and the settings you provide here will be merged with ours
 * @see https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/README.md#settings
 */
export type {ImportSettings as ImportPluginSettings} from 'eslint-plugin-import-x';

interface ExtraneousDependenciesCheckOptions {
  /**
   * Whether the imports of the packages declared in `devDependencies` will be flagged.
   * Use the object notation to exempt the files matching the given glob patterns from this check.
   *
   * An array of patterns *replaces* the default ones, which the function form of the parent option
   * receives, and an object is *merged* with them, so you can remove a default pattern by setting
   * it to `false`.
   * An empty resulting list is the same as `true`
   */
  checkDevDependencies?: boolean | {ignorePatterns: ArrayOrBooleanRecord};

  /**
   * Directories containing the `package.json` files the dependencies are looked up in.
   * Relative paths are resolved against
   * [the current working directory](https://nodejs.org/api/process.html#processcwd).
   *
   * By default, only the `package.json` closest to the linted file is consulted, which in a
   * monorepo means the root one is ignored for the files belonging to a workspace package.
   * Setting this option replaces that lookup: the dependencies of all the listed `package.json`
   * files are merged and applied to every linted file
   */
  packageDir?: MaybeReadonlyArray<string>;

  /**
   * Package names that are never reported.
   * Use case: you're linting a library code and some packages are bundled
   */
  whitelist?: readonly string[];
}

/**
 * An ESLint plugin to lint `import`/`export` statements.
 *
 * 📁 Default `files`: all files
 */
export interface ImportEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'import'> {
  /**
   * Allows default exports in the files that are commonly expected to have them: config files,
   * dotfiles and Storybook stories.
   *
   * 📁 Default `files`:
   * - <code>**&#47;*.config.?([cm])[jt]s?(x)</code>
   * - <code>**&#47;.*rc.?([cm])[jt]s?(x)</code>
   * - <code>**&#47;.*.?([cm])[jt]s?(x)</code>
   * - <code>**&#47;*.stories.?([cm])[jt]s?(x)</code>
   * - <code>.storybook&#47;**&#47;*</code>
   *
   * ⚠️ Will be merged with the user provided `files`.
   * Use the function form of `files` to replace them instead
   *
   * Affected rule:
   * - [`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md)
   * @default true
   */
  configAllowDefaultExport?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'import'>, 'import/no-default-export'>
      >;

  /**
   * Finds the imports of packages that are not declared in the closest to the linted file
   * `package.json`'s `dependencies` or `{dev,optional,peer,bundle(d)}Dependencies`.
   *
   * Possible values:
   * - boolean: `true` uses the default value described below, `false` disables the check.
   * - object: whether dev dependency imports will be flagged too, which `package.json` files the
   *   dependencies are looked up in, plus the packages that are never reported.
   *   Shallow-merged with the default value, i.e. the properties you don't provide are taken
   *   from it.
   * - array: provide rule options as-is.
   * - function: all the above values may be returned; the first argument is the list of glob
   *   patterns that should likely be ignored when the dev dependencies check is enabled (see
   *   below).
   *   The returned value is treated exactly like the directly provided one, merging included.
   *
   * By default, the check is enabled and the imports of dev dependencies are allowed everywhere.
   * If `mode` root option is set to `lib`, the default value is
   * `{checkDevDependencies: {ignorePatterns: [...]}}`, where ignored patterns are composed
   * of the `tests` config resolved `files` and likely config files globs:
   * - <code>**&#47;*.config.?([cm])[jt]s?(x)</code>
   * - <code>**&#47;.*rc.?([cm])[jt]s?(x)</code>
   *
   * The same ignored patterns are passed as the first argument of this option's function form.
   *
   * Affected rule:
   * - [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md)
   */
  extraneousDependenciesCheck?: MaybeFn<
    | boolean
    | ExtraneousDependenciesCheckOptions
    | GetRuleOptions<'import', 'no-extraneous-dependencies', 'all'>,
    readonly [defaultIgnorePatterns: string[]]
  >;

  /**
   * Recognized automatically and normally should not be set manually.
   *
   * When enabled, creates a
   * [`eslint-import-resolver-typescript`](https://npmx.dev/eslint-import-resolver-typescript)
   * resolver, whose settings can be overridden using `tsResolverOptions` option, and disables the
   * rules TypeScript does better:
   * - [`import/default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/default.md)
   * - [`import/named`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/named.md)
   * - [`import/namespace`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/namespace.md)
   * - [`import/no-deprecated`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-deprecated.md)
   */
  isTypescriptEnabled?: boolean;

  /**
   * Will be merged with the default TypeScript resolver options, if it is enabled.
   * In JavaScript projects, the resolver is used too if there is a `jsconfig.json` or if you specify
   * `project` or `tsconfig`, but only for the imports that can't be resolved without it.
   *
   * If the `dirname` root option is set, `tsconfig.json` or, if there is none, `jsconfig.json` from
   * that directory is used, unless you specify `project` or `tsconfig`
   */
  tsResolverOptions?: TypeScriptResolverOptions;

  /**
   * Regular expressions of the import paths that are never reported as unresolved.
   *
   * The virtual modules of these tools are never reported either, if the tool is detected:
   * - Astro (`astro` is installed): `^astro:`
   * - Bun (`bun` is the package manager, or `@types/bun` or `bun-types` is installed):
   *   `^bun(:|$)`
   * - SvelteKit (`@sveltejs/kit` is installed): `^\$(app|env)/`, `^\$service-worker$`
   *
   * Using the object notation, you can exclude any of these patterns by setting it to `false`,
   * spelling the pattern exactly as above.
   *
   * Affected rule:
   * - [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md)
   */
  importPatternsToIgnoreWhenTryingToResolve?: string | ArrayOrBooleanRecord;

  /**
   * - `false` - never require extensions
   * - `true` - require extensions for JS/TS-like files
   * - `object` - granular settings for specific packages, use `*` key for setting the default for
   *   all extensions
   *
   * Affected rule:
   * - [`import/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/extensions.md)
   * @default false
   */
  requireModuleExtensions?: boolean | Record<string, 'always' | 'never' | 'ignorePackages'>;

  /**
   * Will be merged with the default value.
   * By default, type-only imports (`import type ...` from 'module') will be merged with the regular
   * imports from the same module (`import ... from 'module'`)
   *
   * Affected rule:
   * - [`import/no-duplicates`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-duplicates.md)
   * @default {'prefer-inline': true}
   */
  noDuplicatesOptions?: GetRuleOptions<'import', 'no-duplicates'>;
}

const TS_FILE_EXTENSIONS = ['.ts', '.cts', '.mts', '.tsx', '.ctsx', '.mtsx'] as const;

const VIRTUAL_MODULE_PATTERNS = {
  astro: ['^astro:'],
  bun: ['^bun(:|$)'],
  svelteKit: [String.raw`^\$(app|env)/`, String.raw`^\$service-worker$`],
} as const satisfies Record<keyof ReturnType<typeof detectVirtualModuleProviders>, string[]>;

export default defineUnConfig<ImportEslintConfigOptions>(
  'import',
  true,
)(async (context, optionsRaw) => {
  const testsConfigOptions = context.rootOptions.configs?.tests;
  const extraneousDependenciesDefaultIgnorePatterns = [
    ...resolveFilesOption(
      typeof testsConfigOptions === 'object' ? testsConfigOptions.files : undefined,
      TESTS_CONFIG_DEFAULT_FILES,
    ),
    ...GLOB_CONFIG_FILES,
  ];

  const extraneousDependenciesCheckDefault: ExtraneousDependenciesCheckOptions = {
    ...(context.rootOptions.mode === 'lib' && {
      checkDevDependencies: {ignorePatterns: extraneousDependenciesDefaultIgnorePatterns},
    }),
  };

  const optionsResolved = assignDefaults(optionsRaw, {
    configAllowDefaultExport: true,
    isTypescriptEnabled: context.configsMeta.ts.enabled,
    extraneousDependenciesCheck: extraneousDependenciesCheckDefault,
  });

  const extraneousDependenciesCheckRaw = maybeCall(
    optionsResolved.extraneousDependenciesCheck,
    extraneousDependenciesDefaultIgnorePatterns,
  );

  const extraneousDependenciesCheck =
    extraneousDependenciesCheckRaw === true ? {} : extraneousDependenciesCheckRaw;

  const extraneousDependenciesCheckObject =
    typeof extraneousDependenciesCheck === 'object' && !Array.isArray(extraneousDependenciesCheck)
      ? {...extraneousDependenciesCheckDefault, ...extraneousDependenciesCheck}
      : undefined;

  const pluginSettings = context.getPluginSettings('import');

  const noUnresolvedIgnores = mergeArrayOrBooleanRecords<string>(
    ...objectEntriesUnsafe(detectVirtualModuleProviders(context)).map(
      ([provider, isUsed]) => isUsed && VIRTUAL_MODULE_PATTERNS[provider],
    ),
    optionsResolved.importPatternsToIgnoreWhenTryingToResolve,
  );

  const {
    configAllowDefaultExport,
    isTypescriptEnabled,
    noDuplicatesOptions,
    requireModuleExtensions,
    tsResolverOptions: tsResolverOptionsFromUser,
  } = optionsResolved;

  // The resolver looks for the same files in the same order, but only in the working directory
  const [tsconfigPath, jsconfigPath] = (['tsconfig.json', 'jsconfig.json'] as const).map(
    (fileName) => {
      const filePath = path.join(context.projectDirectory, fileName);
      return fs.existsSync(filePath) ? filePath : undefined;
    },
  );

  const isTsResolverUsedAsFallback =
    !isTypescriptEnabled &&
    (jsconfigPath != null ||
      tsResolverOptionsFromUser?.project != null ||
      tsResolverOptionsFromUser?.tsconfig != null);

  const {dirname} = context.rootOptions;
  const tsResolverOptions: TypeScriptResolverOptions | undefined =
    // `tsconfig` would win over `project`
    dirname && tsResolverOptionsFromUser?.project == null
      ? {
          tsconfig: {
            configFile: tsconfigPath || jsconfigPath || path.join(dirname, 'tsconfig.json'),
          },
          ...tsResolverOptionsFromUser,
        }
      : tsResolverOptionsFromUser;

  const devDependenciesCheck = extraneousDependenciesCheckObject?.checkDevDependencies;
  const packageDirectories = arrayify(extraneousDependenciesCheckObject?.packageDir);

  const configBuilder = context.createConfigBuilder(optionsResolved, 'import');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🔵 - in recommended/typescript
  // ✖️ - X only rule

  configBuilder
    ?.addConfig([
      'import',
      {
        settings: {
          '': {
            ...(isTypescriptEnabled &&
              (await import('eslint-plugin-import-x')).configs.typescript.settings),
            ...generatePackageToLoadProperty(
              'import-x/resolver-next',
              ['importResolverTypescript', 'eslintPluginImportX'],
              {
                valueTransformFn: {
                  fn(
                    this: {
                      isTsResolverUsedAsFallback: typeof isTsResolverUsedAsFallback;
                      isTypescriptEnabled: typeof isTypescriptEnabled;
                      tsResolverOptions: typeof tsResolverOptions;
                    },
                    {importResolverTypescript, eslintPluginImportX},
                  ) {
                    const tsResolverFallback =
                      this.isTsResolverUsedAsFallback &&
                      importResolverTypescript.createTypeScriptImportResolver({
                        alwaysTryTypes: false,
                        ...this.tsResolverOptions,
                      });

                    return [
                      // With the TS resolver after the node one, `import/no-deprecated` breaks
                      // TODO should report?
                      this.isTypescriptEnabled &&
                        importResolverTypescript.createTypeScriptImportResolver(
                          this.tsResolverOptions,
                        ),
                      eslintPluginImportX.createNodeResolver(),
                      // Goes last, because it prefers type declarations, which can't be parsed
                      // without TypeScript
                      tsResolverFallback && {
                        ...tsResolverFallback,
                        resolve: (source: string, file: string) => {
                          try {
                            return tsResolverFallback.resolve(source, file);
                          } catch {
                            // It throws if `extends` of `jsconfig.json` points to a missing file,
                            // like a generated one
                            return {found: false};
                          }
                        },
                      },
                    ].filter((value) => typeof value === 'object');
                  },
                  scope: {isTsResolverUsedAsFallback, isTypescriptEnabled, tsResolverOptions},
                },
              },
            ),
            ...(isTypescriptEnabled && {
              'import-x/parsers': {
                // The plugin resolves a package name from ESLint and the linted file, which can't
                // see our dependencies in strict layouts like Yarn PnP, so it gets our copy's path
                [createRequire(import.meta.url).resolve('@typescript-eslint/parser')]:
                  TS_FILE_EXTENSIONS,
              },
            }),
            ...Object.fromEntries(
              objectEntriesUnsafe(pluginSettings || {}).map(([settingName, settingValue]) => [
                `import-x/${toKebabCase(settingName)}` satisfies keyof ImportPluginSettingsWithPrefixes,
                settingValue,
              ]),
            ),
          } satisfies ImportPluginSettingsWithPrefixes,
        },
      },
    ])
    .addRule('avoid-barrel-files', OFF) // ✖️
    .addRule('avoid-importing-barrel-files', OFF) // ✖️
    .addRule('avoid-namespace-import', OFF) // ✖️
    .addRule('avoid-re-export-all', OFF) // ✖️
    .addRule('consistent-type-specifier-style', OFF)
    // TypeScript checks it better: it also knows about `esModuleInterop` and `export =`
    .addRule('default', isTypescriptEnabled ? OFF : ERROR) // 🟢
    .addRule('dynamic-import-chunkname', OFF)
    .addRule('export', ERROR) // 🟢
    .addRule('exports-last', OFF)
    .addRule('extensions', requireModuleExtensions ? ERROR : OFF, [
      (typeof requireModuleExtensions === 'object' && requireModuleExtensions['*']) ||
        'ignorePackages',
      {
        checkTypeImports: true,
        pattern: {
          ...(requireModuleExtensions === true &&
            objectFromKeys(
              ['js', 'cjs', 'mjs', 'ts', 'cts', 'mts', 'jsx', 'tsx'],
              () => 'always' as const,
            )),
          ...(typeof requireModuleExtensions === 'object' && requireModuleExtensions),
        },
      },
    ])
    .addRule('first', ERROR)
    .addRule('group-exports', OFF)
    .addRule('max-dependencies', OFF)
    .addRule('named', isTypescriptEnabled ? OFF : ERROR) // 🔵(disabled)
    // TypeScript checks it better, while the rule is slow
    .addRule('namespace', isTypescriptEnabled ? OFF : ERROR) // 🟢
    .addRule('newline-after-import', ERROR)
    .addRule('no-absolute-path', ERROR)
    .addRule('no-amd', OFF)
    .addRule('no-anonymous-default-export', OFF)
    .addRule('no-commonjs', OFF)
    .addRule('no-cycle', OFF)
    .addRule('no-default-export', ERROR)
    // Disabled when `typescript` config is enabled because it has a similar rule which works better
    // (for example, is not triggered on `rxjs` operators)
    .addRule('no-deprecated', isTypescriptEnabled ? OFF : WARNING)
    .addRule('no-duplicates', ERROR, [{'prefer-inline': true, ...noDuplicatesOptions}]) // 🟡
    .addRule('no-dynamic-require', OFF)
    .addRule('no-empty-named-blocks', ERROR)
    .addRule(
      'no-extraneous-dependencies',
      extraneousDependenciesCheck === false ? OFF : ERROR,
      Array.isArray(extraneousDependenciesCheck)
        ? extraneousDependenciesCheck
        : [
            {
              devDependencies:
                typeof devDependenciesCheck === 'object'
                  ? resolveArrayOrBooleanRecord(
                      devDependenciesCheck.ignorePatterns,
                      extraneousDependenciesDefaultIgnorePatterns,
                    )
                  : !devDependenciesCheck,
              ...(isNonEmptyArray(packageDirectories) && {packageDir: packageDirectories}),
              ...(isNonEmptyArray(extraneousDependenciesCheckObject?.whitelist) && {
                whitelist: extraneousDependenciesCheckObject.whitelist,
              }),
            },
          ],
    )
    .addRule('no-import-module-exports', OFF) // TODO enable?
    .addRule('no-internal-modules', OFF)
    .addRule('no-mutable-exports', WARNING)
    // Not very useful + false positives for axios@1.6.7?
    .addRule('no-named-as-default', OFF) // 🟡
    .addRule('no-named-as-default-member', OFF) // 🟡
    .addRule('no-named-default', OFF)
    .addRule('no-named-export', OFF)
    .addRule('no-namespace', OFF)
    .addRule('no-nodejs-modules', OFF) // TODO
    .addRule('no-relative-packages', OFF)
    .addRule('no-relative-parent-imports', OFF)
    .addRule('no-rename-default', OFF) // ✖️
    .addRule('no-restricted-paths', OFF)
    .addRule('no-self-import', ERROR) // 🟡
    .addRule('no-self-package-import', OFF) // ✖️
    .addRule('no-unassigned-import', OFF)
    .addRule('no-unresolved', ERROR, [
      {
        ...(isNonEmptyArray(noUnresolvedIgnores) && {
          ignore: noUnresolvedIgnores,
        }),
      },
    ]) // 🟢
    .addRule('no-unused-modules', OFF)
    .addRule('no-useless-path-segments', WARNING)
    .addRule('no-webpack-loader-syntax', ERROR)
    .addRule('order', ERROR, [
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        alphabetize: {order: 'asc'},
      },
    ])
    .addRule('prefer-default-export', OFF)
    .addRule('prefer-namespace-import', OFF) // ✖️
    .addRule('unambiguous', OFF)
    .enableConfigTesterForPlugin('import')
    .addOverrides();

  const configBuilderAllowDefaultExport = context.createConfigBuilder(
    configAllowDefaultExport,
    null,
  );
  configBuilderAllowDefaultExport
    ?.addConfig([
      'import/allow-default-export',
      {
        filesDefault: [
          ...GLOB_CONFIG_FILES,

          // Files starting with a dot
          `**/.*.${GLOB_JS_TS_X_EXTENSION}`,

          // Storybook
          `**/*.stories.${GLOB_JS_TS_X_EXTENSION}`,
          '.storybook/**/*',
        ],
        filesDefaultMergedWithUserFiles: true,
      },
    ])
    .disableAnyRule('import', 'no-default-export')
    .addOverrides();
});
