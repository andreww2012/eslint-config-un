// cspell:ignore Pocock's
import type {ParserOptions as TsEslintParserOptions} from '@typescript-eslint/parser';
import {
  ERROR,
  GLOB_ASTRO_CLIENT_SCRIPTS,
  GLOB_CIVET_COMPILED,
  GLOB_MD_X_CODE_BLOCKS,
  GLOB_TS_X,
  GLOB_TS_X_EXTENSION,
  OFF,
  WARNING,
} from '../constants';
import type {GetRuleNamesInPlugin} from '../eslint/eslint-types';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import type {Nullable, ObjectValues, OmitStrict, Prettify} from '../types';
import {
  type MaybeFn,
  allUnionMembers,
  arrayIncludes,
  arrayUnion,
  arrayUnique,
  isKeyIn,
  isVersionAtLeast,
  maybeCall,
  omit,
  resolveArrayOrBooleanRecord,
} from '../utils';
import {
  CORE_RULES_HANDLED_BY_TS_COMPILER,
  CORE_RULES_REPLACED_BY_TS_EXTENSION_RULES,
  resolveFilesOption,
  resolveIgnoresOption,
  withAllowDefaultProject,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
  getRuleUnSeverityAndOptionsFromEntry,
} from './index';

// ⚠️ Must be sorted
export const TSCONFIG_COMPILER_OPTIONS_KEYS = {
  typeChecking: [
    'allowUnreachableCode',
    'allowUnusedLabels',
    'alwaysStrict',
    'exactOptionalPropertyTypes',
    'noFallthroughCasesInSwitch',
    'noImplicitAny',
    'noImplicitOverride',
    'noImplicitReturns',
    'noImplicitThis',
    'noPropertyAccessFromIndexSignature',
    'noUncheckedIndexedAccess',
    'noUnusedLocals',
    'noUnusedParameters',
    'strict',
    'strictBindCallApply',
    'strictFunctionTypes',
    'strictNullChecks',
    'strictPropertyInitialization',
    'useUnknownInCatchVariables',
  ],
  modules: [
    'allowArbitraryExtensions',
    'allowImportingTsExtensions',
    'allowUmdGlobalAccess',
    'baseUrl',
    'customConditions',
    'module',
    'moduleResolution',
    'moduleSuffixes',
    'noResolve',
    'paths',
    'resolveJsonModule',
    'resolvePackageJsonExports',
    'resolvePackageJsonImports',
    'rootDir',
    'rootDirs',
    'typeRoots',
    'types',
  ],
  emit: [
    'declaration',
    'declarationDir',
    'declarationMap',
    'downlevelIteration',
    'emitBOM',
    'emitDeclarationOnly',
    'importHelpers',
    'importsNotUsedAsValues',
    'inlineSourceMap',
    'inlineSources',
    'mapRoot',
    'newLine',
    'noEmit',
    'noEmitHelpers',
    'noEmitOnError',
    'outDir',
    'outFile',
    'preserveConstEnums',
    'preserveValueImports',
    'removeComments',
    'sourceMap',
    'sourceRoot',
    'stripInternal',
  ],
  javascriptSupport: ['allowJs', 'checkJs', 'maxNodeModuleJsDepth'],
  editorSupport: ['disableSizeLimit', 'plugins'],
  interopConstraints: [
    'allowSyntheticDefaultImports',
    'erasableSyntaxOnly',
    'esModuleInterop',
    'forceConsistentCasingInFileNames',
    'isolatedDeclarations',
    'isolatedModules',
    'preserveSymlinks',
    'verbatimModuleSyntax',
  ],
  backwardsCompatibility: [
    'charset',
    'importsNotUsedAsValues',
    'keyofStringsOnly',
    'noImplicitUseStrict',
    'noStrictGenericChecks',
    'out',
    'preserveValueImports',
    'suppressExcessPropertyErrors',
    'suppressImplicitAnyIndexErrors',
  ],
  languageAndEnvironment: [
    'emitDecoratorMetadata',
    'experimentalDecorators',
    'jsx',
    'jsxFactory',
    'jsxFragmentFactory',
    'jsxImportSource',
    'lib',
    'libReplacement',
    'moduleDetection',
    'noLib',
    'reactNamespace',
    'target',
    'useDefineForClassFields',
  ],
  compilerDiagnostics: [
    'diagnostics',
    'explainFiles',
    'extendedDiagnostics',
    'generateCpuProfile',
    'generateTrace',
    'listEmittedFiles',
    'listFiles',
    'noCheck',
    'traceResolution',
  ],
  projects: [
    'composite',
    'disableReferencedProjectLoad',
    'disableSolutionSearching',
    'disableSourceOfProjectReferenceRedirect',
    'incremental',
    'tsBuildInfoFile',
  ],
  outputFormatting: ['noErrorTruncation', 'preserveWatchOutput', 'pretty'],
  completeness: ['skipDefaultLibCheck', 'skipLibCheck'],
  watchOptions: ['assumeChangesOnlyAffectDirectDependencies'],
} as const satisfies Record<string, readonly string[]>;

type TsconfigCompilerOptionsKeys = ObjectValues<typeof TSCONFIG_COMPILER_OPTIONS_KEYS>[number];

export const TSCONFIG_COMPILER_OPTIONS_ORDER_PRESETS = {
  // Source: https://github.com/antfu/eslint-config/blob/56262ef7962ce310d29348060d8941d420f410fc/src/configs/sort.ts#L138
  antfu: [
    /* Projects */
    'incremental',
    'composite',
    'tsBuildInfoFile',
    'disableSourceOfProjectReferenceRedirect',
    'disableSolutionSearching',
    'disableReferencedProjectLoad',
    /* Language and Environment */
    'target',
    'jsx',
    'jsxFactory',
    'jsxFragmentFactory',
    'jsxImportSource',
    'lib',
    'moduleDetection',
    'noLib',
    'reactNamespace',
    'useDefineForClassFields',
    'emitDecoratorMetadata',
    'experimentalDecorators',
    'libReplacement',
    /* Modules */
    'baseUrl',
    'rootDir',
    'rootDirs',
    'customConditions',
    'module',
    'moduleResolution',
    'moduleSuffixes',
    'noResolve',
    'paths',
    'resolveJsonModule',
    'resolvePackageJsonExports',
    'resolvePackageJsonImports',
    'typeRoots',
    'types',
    'allowArbitraryExtensions',
    'allowImportingTsExtensions',
    'allowUmdGlobalAccess',
    /* JavaScript Support */
    'allowJs',
    'checkJs',
    'maxNodeModuleJsDepth',
    /* Type Checking */
    'strict',
    'strictBindCallApply',
    'strictFunctionTypes',
    'strictNullChecks',
    'strictPropertyInitialization',
    'allowUnreachableCode',
    'allowUnusedLabels',
    'alwaysStrict',
    'exactOptionalPropertyTypes',
    'noFallthroughCasesInSwitch',
    'noImplicitAny',
    'noImplicitOverride',
    'noImplicitReturns',
    'noImplicitThis',
    'noPropertyAccessFromIndexSignature',
    'noUncheckedIndexedAccess',
    'noUnusedLocals',
    'noUnusedParameters',
    'useUnknownInCatchVariables',
    /* Emit */
    'declaration',
    'declarationDir',
    'declarationMap',
    'downlevelIteration',
    'emitBOM',
    'emitDeclarationOnly',
    'importHelpers',
    'importsNotUsedAsValues',
    'inlineSourceMap',
    'inlineSources',
    'mapRoot',
    'newLine',
    'noEmit',
    'noEmitHelpers',
    'noEmitOnError',
    'outDir',
    'outFile',
    'preserveConstEnums',
    'preserveValueImports',
    'removeComments',
    'sourceMap',
    'sourceRoot',
    'stripInternal',
    /* Interop Constraints */
    'allowSyntheticDefaultImports',
    'esModuleInterop',
    'forceConsistentCasingInFileNames',
    'isolatedDeclarations',
    'isolatedModules',
    'preserveSymlinks',
    'verbatimModuleSyntax',
    'erasableSyntaxOnly',
    /* Completeness */
    'skipDefaultLibCheck',
    'skipLibCheck',
  ],
  // Source: https://totaltypescript.com/tsconfig-cheat-sheet
  totalTypescript: [
    /* Base Options: */
    'esModuleInterop',
    'skipLibCheck',
    'target',
    'allowJs',
    'resolveJsonModule',
    'moduleDetection',
    'isolatedModules',
    'verbatimModuleSyntax',
    /* Strictness */
    'strict',
    'noUncheckedIndexedAccess',
    'noImplicitOverride',
    /* If transpiling with TypeScript: */
    'module',
    'noEmit', // If NOT transpiling with TypeScript
    'outDir',
    'sourceMap',
    /* AND if you're building for a library: */
    'declaration',
    /* AND if you're building for a library in a monorepo: */
    'composite',
    'declarationMap',
    /* If your code runs/doesn't run in the DOM: */
    'lib',
  ],
} as const satisfies Record<string, readonly TsconfigCompilerOptionsKeys[]>;

type TsconfigTopLevelKeys =
  | 'files'
  | 'include'
  | 'exclude'
  | 'compilerOptions'
  | 'references'
  | 'watchOptions'
  | 'typeAcquisition'
  | 'compileOnSave'
  // Non-standard
  | 'vueCompilerOptions'
  | 'angularCompilerOptions'
  | 'ts-node'
  | (string & {});

type TsconfigCompilerOptionsGroups = keyof typeof TSCONFIG_COMPILER_OPTIONS_KEYS;

type TsPluginNoUnsafeRules =
  | 'no-unsafe-argument'
  | 'no-unsafe-assignment'
  | 'no-unsafe-call'
  | 'no-unsafe-enum-comparison'
  | 'no-unsafe-member-access'
  | 'no-unsafe-operand'
  | 'no-unsafe-return'
  | 'no-unsafe-type-assertion';

const TS_PLUGIN_TYPE_AWARE_RULES = RULE_CATEGORIES_PER_PLUGIN.ts.typeAware;

type TypeAwareRulesWithPrefixes = Pick<
  UnRulesConfigPartial<'ts'>,
  `ts/${(typeof TS_PLUGIN_TYPE_AWARE_RULES)[number]}`
>;

type NoUnsafeRulesWithPrefixes = Pick<UnRulesConfigPartial<'ts'>, `ts/${TsPluginNoUnsafeRules}`>;

interface SortTsconfigKeysSubConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins> {
  /**
   * The order of the top-level `tsconfig.json` keys, `false` to not enforce any
   * @default ['extends', 'references', 'files', 'include', 'exclude', 'compilerOptions',
   * 'vueCompilerOptions', 'angularCompilerOptions', 'ts-node']
   */
  orderTopLevel?: boolean | (TsconfigTopLevelKeys | (string & {}))[];

  /**
   * The order of the `compilerOptions` keys:
   * - `true`: the order from the `antfu` preset;
   * - `false`: no order is enforced;
   * - `{preset}`: the order from the specified preset;
   * - `{type: 'order-groups'}`: the order of the option groups;
   * - `{type: 'order-keys'}`: the order of the options themselves
   * @default true
   */
  orderCompilerOptions?:
    | boolean
    | 'alphabetical'
    | {
        /**
         * - `antfu`: use
         *   [Anthony Fu's order](https://github.com/antfu/eslint-config/blob/56262ef7962ce310d29348060d8941d420f410fc/src/configs/sort.ts#L138).
         * - `totalTypescript`: use the order from
         *   [Matt Pocock's TSConfig Cheat Sheet](https://totaltypescript.com/tsconfig-cheat-sheet)
         */
        preset: keyof typeof TSCONFIG_COMPILER_OPTIONS_ORDER_PRESETS;
      }
    | {
        /**
         * Order the groups of the compiler options rather than the options themselves
         */
        type: 'order-groups';

        /**
         * Unless overridden, order from `antfu` preset will be used *within* groups
         */
        order: readonly (TsconfigCompilerOptionsGroups | (string & {}))[];

        /**
         * The order of the options within a specific group
         */
        orderWithinGroup?: {
          [Group in TsconfigCompilerOptionsGroups | (string & {})]?:
            | 'alphabetical'
            | readonly (Group extends keyof typeof TSCONFIG_COMPILER_OPTIONS_KEYS
                ? (typeof TSCONFIG_COMPILER_OPTIONS_KEYS)[Group][number] | (string & {})
                : string)[];
        };
      }
    | {
        /**
         * Order the compiler options themselves, ignoring the groups they belong to
         */
        type: 'order-keys';

        /**
         * The order of the options
         */
        order: readonly (TsconfigCompilerOptionsKeys | (string & {}))[];
      };

  /**
   * Extra configs for
   * [`jsonc/sort-keys`](https://ota-meshi.github.io/eslint-plugin-jsonc/rules/sort-keys.html) rule
   * that will be appended to the resulting config array
   */
  extraSortKeysConfigs?: readonly (GetRuleOptions<'jsonc', 'sort-keys'> & object)[];
}

/**
 * [TypeScript](https://typescriptlang.org) specific rules.
 *
 * ⚠️ Note that if `files` is an empty array, `typeAware` sub-config will be disabled too, unless
 * its `files` are explicitly specified.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])ts?(x)</code>
 */
export interface TsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  OmitStrict<UnRulesConfigPartial<'ts'>, keyof TypeAwareRulesWithPrefixes>
> {
  /**
   * Applies rules requiring type information on the specified `files`.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config, plus the extra files coming
   * from `astro`, `svelte` and `vue` configs
   * @default true
   */
  configTypeAware?:
    | boolean
    | Prettify<UnFlatConfigEntryBase<ExtraPlugins, TypeAwareRulesWithPrefixes>>;

  /**
   * If you have too many `no-unsafe-*` reports, you can disable them all by enabling this config.
   *
   * 📁 Default `files`: all files
   *
   * The rules disabled by this config are:
   * - [`ts/no-unsafe-argument`](https://typescript-eslint.io/rules/no-unsafe-argument)
   * - [`ts/no-unsafe-assignment`](https://typescript-eslint.io/rules/no-unsafe-assignment)
   * - [`ts/no-unsafe-call`](https://typescript-eslint.io/rules/no-unsafe-call)
   * - [`ts/no-unsafe-enum-comparison`](https://typescript-eslint.io/rules/no-unsafe-enum-comparison)
   * - [`ts/no-unsafe-member-access`](https://typescript-eslint.io/rules/no-unsafe-member-access)
   * - [`ts/no-unsafe-operand`](https://typescript-eslint.io/rules/no-unsafe-operand)
   * - [`ts/no-unsafe-return`](https://typescript-eslint.io/rules/no-unsafe-return)
   * - [`ts/no-unsafe-type-assertion`](https://typescript-eslint.io/rules/no-unsafe-type-assertion)
   * @default false
   */
  configDisableNoUnsafe?: boolean | UnFlatConfigEntryBase<ExtraPlugins, NoUnsafeRulesWithPrefixes>;

  /**
   * Sorts the keys of `tsconfig.json` files.
   *
   * 📁 Default `files`: <code>{tsconfig,*.tsconfig,tsconfig.*}.json</code>
   *
   * 🧩 Main plugin: [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc)
   * ([docs](https://ota-meshi.github.io/eslint-plugin-jsonc))
   *
   * Affected rule:
   * - [`jsonc/sort-keys`](https://ota-meshi.github.io/eslint-plugin-jsonc/rules/sort-keys.html)
   * @default false
   */
  configSortTsconfigKeys?: boolean | SortTsconfigKeysSubConfigOptions<ExtraPlugins>;

  /**
   * For [extension rules](https://typescript-eslint.io/rules?=extension), try to smartly inherit
   * corresponding base rule's severity and options
   * @default true
   */
  inheritBaseRuleSeverityAndOptionsForExtensionRules?: boolean;

  /**
   * By default it will be auto-detected from the installed `typescript` package.
   * Only major and minor version numbers matter, e.g. even if you installed TypeScript 5.8.1,
   * `typescriptVersion` will be `5.8`.
   * Pass a string like `'5.10'` for a minor version that a number can't express
   */
  typescriptVersion?: number | string;

  /**
   * Globs of files to allow running with the default project compiler options despite not being
   * matched by the project service
   * @see https://typescript-eslint.io/packages/parser#allowdefaultproject
   */
  allowDefaultProject?: (TsEslintParserOptions['projectService'] & object)['allowDefaultProject'];

  /**
   * Will be merged with the default parser options set by us.
   * The function form is called for the non-type-aware and the type-aware layer separately,
   * receiving a flag telling which one it is, and the type-aware one wins the conflicts.
   * `projectService` is read from either call, but only ever reaches the type-aware layer.
   *
   * Note that if you only need to set
   * [`projectService.allowDefaultProject`](https://typescript-eslint.io/packages/parser#allowdefaultproject),
   * we recommend using the separate `allowDefaultProject` option instead
   * @see https://typescript-eslint.io/packages/parser#configuration
   */
  parserOptions?: MaybeFn<TsEslintParserOptions, readonly [isForTypeAwareConfig: boolean]>;

  /**
   * Extensions of the non-standard files TypeScript should process.
   * Do not put `.` (dot) before an extension.
   *
   * An array *replaces* the default list, and an object is *merged* with it, so you can remove a
   * default extension by setting it to `false`.
   * With an empty resulting list, this option adds no extensions
   * @default // `astro`, `svelte` and `vue`, each only if the config of the same name is enabled
   * @example ['vue']
   */
  extraFileExtensions?: ArrayOrBooleanRecord;

  /**
   * Which special variable types should be removed by the autofix if unused.
   *
   * Will be merged with the default value.
   *
   * Affected rule:
   * - [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars)
   * @default {imports: true}
   */
  extraVariableTypesToRemove?: Partial<
    Record<
      keyof (Extract<GetRuleOptions<'ts', 'no-unused-vars'>, object>['enableAutofixRemoval'] & {}),
      boolean
    >
  >;
}

export interface TsConfigResult {
  filesTypeAware: readonly string[];
  ignoresTypeAware: readonly string[];

  /**
   * Where the project service is set up, which can be wider than where the type-aware rules run
   */
  typeAwareParsing: {
    files: readonly string[];
    ignores: readonly string[];
  };
}

type NodeTestModule = typeof import('node:test');
const TS_PLUGIN_TYPE_AWARE_RULES_SET: ReadonlySet<string> = new Set(TS_PLUGIN_TYPE_AWARE_RULES);

const TS_PLUGIN_NO_UNSAFE_RULES_SET: ReadonlySet<string> = new Set(
  allUnionMembers<TsPluginNoUnsafeRules>()([
    'no-unsafe-argument',
    'no-unsafe-assignment',
    'no-unsafe-call',
    'no-unsafe-enum-comparison',
    'no-unsafe-member-access',
    'no-unsafe-operand',
    'no-unsafe-return',
    'no-unsafe-type-assertion',
  ] satisfies readonly GetRuleNamesInPlugin<'ts'>[]),
);

const DEFAULT_TSCONFIG_TOP_LEVEL_ORDER: readonly TsconfigTopLevelKeys[] = [
  'extends',
  'references',
  'files',
  'include',
  'exclude',
  'compilerOptions',
  'vueCompilerOptions',
  'angularCompilerOptions',
  'ts-node',
];

const TS_FILES_DEFAULT = [GLOB_TS_X] as const;
const DEFAULT_IGNORES_TYPE_AWARE = [
  GLOB_MD_X_CODE_BLOCKS,
  GLOB_CIVET_COMPILED,
  GLOB_ASTRO_CLIENT_SCRIPTS,
] as const;

/** The test runner awaits the promises these functions return on its own */
const NODE_TEST_PROMISE_FUNCTION_NAMES = allUnionMembers<
  {
    [Key in keyof NodeTestModule]: NodeTestModule[Key] extends (
      ...args: never[]
    ) => Promise<unknown>
      ? Key
      : never;
  }[keyof NodeTestModule],
  {readonly: true}
>()(['describe', 'it', 'only', 'skip', 'suite', 'test', 'todo']);

const mergeParserOptions = (
  lower: TsEslintParserOptions,
  higher: TsEslintParserOptions,
): TsEslintParserOptions => {
  const merged: TsEslintParserOptions = {...lower, ...higher};

  if (typeof lower.projectService === 'object' && typeof higher.projectService === 'object') {
    merged.projectService = {...lower.projectService, ...higher.projectService};
  }

  const mergedExtraFileExtensions = arrayUnion(
    lower.extraFileExtensions || [],
    higher.extraFileExtensions || [],
  );
  if (mergedExtraFileExtensions.length > 0) {
    merged.extraFileExtensions = mergedExtraFileExtensions;
  }

  return merged;
};

const CONFIGS_WITH_EXTRA_FILE_EXTENSIONS = ['astro', 'svelte', 'vue'] as const;

export default defineUnConfig<
  TsEslintConfigOptions,
  readonly ['js', 'astro', 'vue', 'svelte'],
  TsConfigResult
>('ts', {
  enabledBy: {package: 'typescript'},
  phase: 'late',
  needs: ['js', 'astro', 'vue', 'svelte'],
})((context, optionsRaw, {js, astro, vue, svelte}) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configTypeAware: true,
    configDisableNoUnsafe: false,
    configSortTsconfigKeys: false,
    inheritBaseRuleSeverityAndOptionsForExtensionRules: true,
  });

  type ConfigsWithExtraExtensionsHandledByTs = readonly [
    language: 'astro' | 'svelte' | 'vue',
    config: Nullable<UnFlatConfigEntryBase> | boolean,
    options?: {
      filesDefault?: readonly string[];
      additionalCondition?: boolean;
      doNotTreatFilesAsTypeAware?: boolean;
    },
  ];

  const vueResolvedOptions = vue?.optionsResolved || null;
  const vueTsConfig = vueResolvedOptions?.configEnforceTypescriptInScriptSection;
  const extraFilesNONTypeAware: string[] = [];
  const extraFilesTypeAware: string[] = [];
  const extraIgnoresNONTypeAware: string[] = [];
  const extraIgnoresTypeAware: string[] = [...DEFAULT_IGNORES_TYPE_AWARE];
  const svelteResolvedOptions = svelte?.optionsResolved || null;
  const astroResolvedOptions = astro?.optionsResolved || null;
  const svelteTsConfig = svelteResolvedOptions?.configEnforceTypescriptInScriptSection;
  const vueTypescriptRules = typeof vueTsConfig === 'object' ? vueTsConfig.typescriptRules : null;

  (
    [
      ['astro', astroResolvedOptions],
      [
        'svelte',
        svelteTsConfig,
        {filesDefault: resolveFilesOption(svelteResolvedOptions?.files, [])},
      ],
      [
        'vue',
        vueTsConfig,
        {
          filesDefault: resolveFilesOption(vueResolvedOptions?.files, []),
          additionalCondition: vueTypescriptRules !== false,
          doNotTreatFilesAsTypeAware: vueTypescriptRules === 'only-non-type-aware',
        },
      ],
    ] satisfies readonly ConfigsWithExtraExtensionsHandledByTs[] as readonly ConfigsWithExtraExtensionsHandledByTs[]
  ).forEach(([language, frameworkConfig, frameworkOptions = {}]) => {
    const {filesDefault = [], additionalCondition, doNotTreatFilesAsTypeAware} = frameworkOptions;
    if (
      typeof frameworkConfig !== 'object' ||
      !frameworkConfig ||
      additionalCondition === false ||
      context.rootOptions.parsing?.[language] === false
    ) {
      return;
    }

    const extraTsFiles = resolveFilesOption(frameworkConfig.files, filesDefault);
    const extraTsIgnores = resolveIgnoresOption(frameworkConfig.ignores, []);

    extraFilesNONTypeAware.push(...extraTsFiles);
    if (!doNotTreatFilesAsTypeAware) {
      extraFilesTypeAware.push(...extraTsFiles);
    }

    extraIgnoresNONTypeAware.push(...extraTsIgnores);
    extraIgnoresTypeAware.push(...extraTsIgnores);
  });

  const userFiles = resolveFilesOption(optionsResolved.files, TS_FILES_DEFAULT);
  const userIgnores = resolveIgnoresOption(optionsResolved.ignores, []);

  const {
    configTypeAware,
    configDisableNoUnsafe,
    configSortTsconfigKeys,
    inheritBaseRuleSeverityAndOptionsForExtensionRules: inheritFromBase,
    allowDefaultProject,
    extraVariableTypesToRemove,
  } = optionsResolved;

  const extraFileExtensions = resolveArrayOrBooleanRecord<string>(
    optionsResolved.extraFileExtensions,
    CONFIGS_WITH_EXTRA_FILE_EXTENSIONS.filter((name) => context.configsMeta[name].enabled),
  );

  const filesNONTypeAwareDefault = [...userFiles];
  const configTypeAwareOptions = typeof configTypeAware === 'object' ? configTypeAware : {};

  // Lint the same files, excluding extra non-TA ones
  const userFilesTypeAware = resolveFilesOption(
    configTypeAwareOptions.files,
    filesNONTypeAwareDefault,
  );

  const userIgnoresTypeAware = resolveIgnoresOption(configTypeAwareOptions.ignores, userIgnores);

  const parserOptionsNONTypeAware = maybeCall(optionsResolved.parserOptions, false) || {};
  const parserOptionsTypeAware = maybeCall(optionsResolved.parserOptions, true) || {};

  /** Everything the parser itself needs, which the `parsing` entry owns */
  const buildParsingParserOptions = (): TsEslintParserOptions => {
    const merged = mergeParserOptions(
      {
        sourceType: 'module',
        ...(context.rootOptions.dirname && {tsconfigRootDir: context.rootOptions.dirname}),
      },
      omit(parserOptionsNONTypeAware, ['projectService']),
    );

    return extraFileExtensions.length === 0
      ? merged
      : {
          ...merged,
          extraFileExtensions: arrayUnion(
            merged.extraFileExtensions || [],
            extraFileExtensions.map((extension) => `.${extension}`),
          ),
        };
  };

  context.requestParsing('ts', {
    kind: 'setUpOnly',
    languageOptions: {parserOptions: buildParsingParserOptions()},
  });
  // Only the type-aware layer may turn the project service on, whichever call requested it
  const projectServiceFromUser =
    parserOptionsTypeAware.projectService ?? parserOptionsNONTypeAware.projectService;

  /** Everything the project service touches, which not every parsed file can take */
  const buildTypeAwareParserOptions = (): TsEslintParserOptions => {
    const merged = mergeParserOptions(
      context.typeInfoRulesResolved.parserOptions || {},
      mergeParserOptions(omit(parserOptionsTypeAware, ['projectService']), {
        ...(projectServiceFromUser != null && {projectService: projectServiceFromUser}),
      }),
    );

    const result = withAllowDefaultProject(merged, allowDefaultProject);

    return result.projectService == null ? {...result, projectService: {}} : result;
  };

  // No program covers code blocks, compiled Civet or framework files opted out of type-aware rules
  const typeAwareParsing = {
    files: [...TS_FILES_DEFAULT, ...extraFilesTypeAware],
    ignores: extraIgnoresTypeAware,
  };
  const typeAwareParserOptions = buildTypeAwareParserOptions();
  context.requestParsing('ts', {
    kind: 'setUpOnly',
    nameSuffix: 'type-aware',
    ...typeAwareParsing,
    languageOptions: {parserOptions: typeAwareParserOptions},
  });
  if (
    astroResolvedOptions &&
    context.rootOptions.parsing?.astro !== false &&
    typeAwareParserOptions.projectService &&
    !typeAwareParserOptions.project
  ) {
    // The Astro parser doesn't support the project service: it warns about it for every file and
    // uses `project: true` instead
    context.requestParsing('ts', {
      kind: 'setUpOnly',
      nameSuffix: 'type-aware/astro',
      files: resolveFilesOption(astroResolvedOptions.files, []),
      ignores: typeAwareParsing.ignores,
      languageOptions: {parserOptions: {project: true, projectService: false}},
    });
  }

  const filesNONTypeAware = [...filesNONTypeAwareDefault, ...extraFilesNONTypeAware];
  const ignoresNONTypeAware = [...userIgnores, ...extraIgnoresNONTypeAware];
  const configBuilderNONTypeAware = context.createConfigBuilder(
    {
      ...optionsResolved,
      files: filesNONTypeAware,
      ...(ignoresNONTypeAware.length > 0 && {ignores: ignoresNONTypeAware}),
    },
    'ts',
  );

  const vanillaFinalFlatConfigRules = js?.finalFlatConfigRules || {};
  const classMethodUseThisOptions: GetRuleOptions<'ts', 'class-methods-use-this', 'all'> = [
    {
      ignoreOverrideMethods: true,
      ignoreClassesThatImplementAnInterface: true,
    },
  ];
  const classMethodUseThisUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['class-methods-use-this'] ?? ERROR,
    inheritFromBase ? undefined : [ERROR, classMethodUseThisOptions],
  );
  classMethodUseThisUnEntry[1][0] = {
    ...omit(classMethodUseThisUnEntry[1][0] || {}, ['ignoreClassesWithImplements']),
    ...classMethodUseThisOptions[0],
  } satisfies GetRuleOptions<'ts', 'class-methods-use-this'>;

  const maxParamsBaseUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['max-params'] ?? OFF,
    inheritFromBase ? undefined : [OFF],
  );

  const noEmptyFunctionBaseUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['no-empty-function'] ?? ERROR,
    inheritFromBase ? undefined : [ERROR],
  );

  const noUnusedVarsBaseUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['no-unused-vars'] ?? ERROR,
    inheritFromBase ? undefined : [ERROR],
  );

  const noImplicitCoercionBaseUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['no-implicit-coercion'] ?? ERROR,
  );
  noImplicitCoercionBaseUnEntry[1][0] = {
    ...noImplicitCoercionBaseUnEntry[1][0],
    // Might be useful for transforming values to strings: `const test = `${someCondition ? 1 : 0}``
    // This rule would suggest replacing template literal with `String` here, which breaks types
    disallowTemplateShorthand: false,
  };

  const maxParamsOptions: GetRuleOptions<'ts', 'max-params', 'all'> =
    maxParamsBaseUnEntry[1][0] == null
      ? []
      : [
          {
            ...(typeof maxParamsBaseUnEntry[1][0] === 'object'
              ? {
                  ...omit(maxParamsBaseUnEntry[1][0], ['maximum']),
                  ...(() => {
                    const max =
                      maxParamsBaseUnEntry[1][0].maximum ?? maxParamsBaseUnEntry[1][0].max;
                    return max != null && {max};
                  })(),
                }
              : {max: maxParamsBaseUnEntry[1][0]}),
          },
        ];

  const noEmptyFunctionOptions: GetRuleOptions<'ts', 'no-empty-function', 'all'> =
    noEmptyFunctionBaseUnEntry[1][0]?.allow?.length
      ? [
          {
            allow: (() => {
              const allowBase = noEmptyFunctionBaseUnEntry[1][0].allow;
              const hasPrivateConstructors = allowBase.includes('privateConstructors');
              const hasProtectedConstructors = allowBase.includes('protectedConstructors');
              return [
                ...allowBase.filter(
                  (option) =>
                    option !== 'privateConstructors' && option !== 'protectedConstructors',
                ),
                ...(hasPrivateConstructors ? (['private-constructors'] as const) : []),
                ...(hasProtectedConstructors ? (['protected-constructors'] as const) : []),
              ];
            })(),
          },
        ]
      : [];
  const typescriptVersion =
    optionsResolved.typescriptVersion ?? context.packagesInfo.typescript?.versions.majorAndMinor;
  const noUnusedVarsOptions: GetRuleOptions<'ts', 'no-unused-vars', 'all'> =
    noUnusedVarsBaseUnEntry[1][0] == null
      ? []
      : [
          {
            enableAutofixRemoval: {imports: true, ...extraVariableTypesToRemove},
            ...(typeof noUnusedVarsBaseUnEntry[1][0] === 'string'
              ? {vars: noUnusedVarsBaseUnEntry[1][0]}
              : noUnusedVarsBaseUnEntry[1][0]),
          },
        ];

  // Legend:
  // 🟣 - in strict
  // 💅 - in stylistic
  // ❄️ = Feature-frozen in ts-eslint
  // 👍 = Auto-checked and there's barely any need to use this rule

  configBuilderNONTypeAware
    ?.addConfig(['ts/non-type-aware/rules', {parseWith: 'ts'}])
    // Unlike in the `js` config, also turned off in the framework files this config lints
    .disableBulkRules(CORE_RULES_REPLACED_BY_TS_EXTENSION_RULES)
    .addAnyRule('', 'no-implicit-coercion', ...noImplicitCoercionBaseUnEntry)
    .markCategory('Strict')
    .addRule('ban-ts-comment', ERROR) // 🟣
    .addRule('no-duplicate-enum-values', ERROR) // 🟣
    .addRule('no-dynamic-delete', WARNING) // 🟣
    .addRule('no-empty-object-type', ERROR, [{allowInterfaces: 'with-single-extends'}]) // 🟣
    .addRule('no-explicit-any', WARNING, [{ignoreRestArgs: true}]) // 🟣
    .addRule('no-extra-non-null-assertion', ERROR) // 🟣
    .addRule('no-extraneous-class', ERROR, [
      {
        allowWithDecorator: true, // Primarily for Angular
      },
    ]) // 🟣
    .addRule('no-invalid-void-type', ERROR) // 🟣
    .addRule('no-misused-new', ERROR) // 🟣
    .addRule('no-namespace', ERROR) // 🟣
    .addRule('no-non-null-asserted-nullish-coalescing', ERROR) // 🟣
    .addRule('no-non-null-asserted-optional-chain', ERROR) // 🟣
    .addRule('no-non-null-assertion', ERROR) // 🟣
    .addRule('no-restricted-types', OFF)
    .addRule('no-this-alias', ERROR) // 🟣
    .addRule('no-unnecessary-type-constraint', ERROR) // 🟣
    .addRule('no-unsafe-declaration-merging', ERROR) // 🟣
    .addRule('no-unsafe-function-type', ERROR) // 🟣
    .addRule('no-wrapper-object-types', ERROR) // 🟣
    .addRule('prefer-as-const', ERROR) // 🟣
    .addRule('prefer-literal-enum-member', ERROR, [{allowBitwiseExpressions: true}]) // 🟣
    .addRule('prefer-namespace-keyword', ERROR) // 🟣
    .addRule('triple-slash-reference', ERROR) // 🟣
    .addRule('unified-signatures', ERROR, [{ignoreOverloadsWithDifferentJSDoc: true}]) // 🟣
    .markCategory('Stylistic')
    .addRule('adjacent-overload-signatures', ERROR) // 💅
    .addRule('array-type', ERROR) // 💅
    .addRule('ban-tslint-comment', ERROR) // 💅
    .addRule('class-literal-property-style', ERROR) // 💅
    .addRule('consistent-generic-constructors', ERROR) // 💅
    .addRule('consistent-indexed-object-style', ERROR) // 💅
    .addRule('consistent-type-assertions', ERROR) // 💅
    .addRule('consistent-type-definitions', ERROR) // 💅
    .addRule('no-confusing-non-null-assertion', ERROR) // 💅
    .addRule('no-inferrable-types', ERROR) // 💅
    .addRule('prefer-for-of', ERROR) // 💅
    .addRule('prefer-function-type', OFF) // 💅
    .markCategory('Additional rules')
    .addRule('consistent-type-imports', ERROR, [
      {
        ...(typescriptVersion != null &&
          isVersionAtLeast(typescriptVersion, '4.5') && {fixStyle: 'inline-type-imports'}),
        disallowTypeAnnotations: false,
      },
    ])
    .addRule('explicit-function-return-type', OFF)
    .addRule('explicit-member-accessibility', OFF)
    .addRule('explicit-module-boundary-types', OFF)
    .addRule('member-ordering', OFF) // ❄️
    .addRule('method-signature-style', ERROR)
    .addRule('no-import-type-side-effects', ERROR)
    .addRule('no-require-imports', OFF) // 🟣
    .addRule('no-unnecessary-parameter-property-assignment', ERROR)
    .addRule('no-useless-empty-export', ERROR)
    .addRule('parameter-properties', OFF)
    .addRule('prefer-enum-initializers', OFF)
    .addRule('require-types-exports', OFF) // Experimental
    .markCategory('Extension rules')
    .addRule('class-methods-use-this', ...classMethodUseThisUnEntry)
    .addRule(
      'default-param-last',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['default-param-last'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    )
    .addRule(
      'init-declarations',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['init-declarations'] ?? OFF,
        inheritFromBase ? undefined : [OFF],
      ),
    )
    .addRule('max-params', maxParamsBaseUnEntry[0], maxParamsOptions)
    .addRule(
      'no-array-constructor',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-array-constructor'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .addRule(
      'no-dupe-class-members',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-dupe-class-members'] ?? OFF,
        inheritFromBase ? undefined : [OFF],
      ),
    ) // 👍
    .addRule('no-empty-function', noEmptyFunctionBaseUnEntry[0], noEmptyFunctionOptions) // 💅
    .addRule(
      'no-invalid-this',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-invalid-this'] ?? OFF,
        inheritFromBase ? undefined : [OFF],
      ),
    ) // 👍
    .addRule(
      'no-magic-numbers',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-magic-numbers'] ?? OFF,
        inheritFromBase ? undefined : [OFF],
      ),
    )
    .addRule(
      'no-redeclare',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-redeclare'] ?? OFF,
        inheritFromBase ? undefined : [OFF],
      ),
    ) // 👍
    .addRule(
      'no-shadow',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-shadow'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    )
    .addRule(
      'no-unused-expressions',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-unused-expressions'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .addRule(
      'no-unused-private-class-members',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-unused-private-class-members'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .addRule('no-unused-vars', noUnusedVarsBaseUnEntry[0], noUnusedVarsOptions) // 🟣
    .addRule(
      'no-use-before-define',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-use-before-define'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    )
    .addRule(
      'no-useless-constructor',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-useless-constructor'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .enableConfigTesterForPlugin('ts', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => TS_PLUGIN_TYPE_AWARE_RULES_SET.has(ruleName),
    })
    .addOverrides();

  // CONFIG TYPE AWARE

  const dotNotationBaseUnEntry = getRuleUnSeverityAndOptionsFromEntry(
    vanillaFinalFlatConfigRules['dot-notation'] ?? ERROR,
    inheritFromBase ? undefined : [ERROR],
  );
  const filesTypeAware = [...userFilesTypeAware, ...extraFilesTypeAware];
  const ignoresTypeAware = [...userIgnoresTypeAware, ...extraIgnoresTypeAware];
  const dotNotationOptions: GetRuleOptions<'ts', 'dot-notation', 'all'> =
    dotNotationBaseUnEntry[1][0] == null
      ? []
      : [
          {
            ...dotNotationBaseUnEntry[1][0],
            allowIndexSignaturePropertyAccess: true,
          },
        ];

  const configBuilderTypeAware = context.createConfigBuilder(
    // Unlike other Sub-configs, also disabled by the parent's empty `files`; its own are resolved
    // by hand, so checked here too
    userFiles.length > 0 && userFilesTypeAware.length > 0 && configTypeAware,
    'ts',
  );

  configBuilderTypeAware
    ?.addConfig([
      'ts/type-aware/rules',
      {
        // Please note: `{files,ignores}Default` must NOT be overridden by user's
        // files and ignores
        applyUserFilesAndIgnores: false,
        filesDefault: filesTypeAware,
        ignoresDefault: ignoresTypeAware,
        skipTypeInfoSplit: true,
        parseWith: 'ts',
      },
    ])
    .markCategory('Strict')
    .addRule('await-thenable', ERROR) // 🟣
    .addRule('no-array-delete', ERROR) // 🟣
    .addRule('no-base-to-string', ERROR, [{checkUnknown: true}]) // 🟣
    .addRule('no-confusing-void-expression', ERROR, [{ignoreArrowShorthand: true}]) // 🟣
    .addRule('no-deprecated', WARNING) // 🟣
    .addRule('no-duplicate-type-constituents', ERROR) // 🟣
    .addRule('no-floating-promises', ERROR, [
      {
        allowForKnownSafeCalls: [
          {from: 'package', name: [...NODE_TEST_PROMISE_FUNCTION_NAMES], package: 'node:test'},
        ],
        checkThenables: true,
        ignoreVoid: true, // Default
      },
    ]) // 🟣
    .addRule('no-for-in-array', ERROR) // 🟣
    .addRule('no-generated-empty-object-type', ERROR) // 🟣
    .addRule('no-meaningless-void-operator', ERROR) // 🟣
    .addRule('no-misused-promises', ERROR) // 🟣
    .addRule('no-misused-spread', ERROR) // 🟣
    .addRule('no-mixed-enums', ERROR) // 🟣
    .addRule('no-redundant-type-constituents', ERROR) // 🟣
    .addRule('no-unnecessary-boolean-literal-compare', ERROR) // 🟣
    .addRule('no-unnecessary-condition', ERROR, [
      {
        allowConstantLoopConditions: 'only-allowed-literals',
        checkTypePredicates: true,
      },
    ]) // 🟣
    .addRule('no-unnecessary-template-expression', ERROR) /** @aka no-useless-template-literals */ // 🟣
    .addRule('no-unnecessary-type-annotations', ERROR) // 🟣
    .addRule('no-unnecessary-type-arguments', ERROR) // 🟣
    .addRule('no-unnecessary-type-assertion', ERROR) // 🟣
    .addRule('no-unnecessary-type-conversion', ERROR)
    .addRule('no-unnecessary-type-parameters', ERROR) // 🟣
    .addRule('no-unsafe-argument', WARNING) // 🟣
    .addRule('no-unsafe-assignment', WARNING) // 🟣
    .addRule('no-unsafe-call', WARNING) // 🟣
    .addRule('no-unsafe-class-instance-assignment', ERROR) // 🟣
    .addRule('no-unsafe-enum-assignment', ERROR) // 🟣
    .addRule('no-unsafe-enum-comparison', WARNING) // 🟣
    .addRule('no-unsafe-member-access', WARNING) // 🟣
    .addRule('no-unsafe-never', ERROR) // 🟣
    .addRule('no-unsafe-operand', WARNING)
    .addRule('no-unsafe-return', WARNING) // 🟣
    .addRule('no-unsafe-type-assertion', OFF)
    .addRule('no-unsafe-unary-minus', ERROR) // 🟣
    .addRule('no-unused-destructure-type-properties', ERROR) // 🟣
    .addRule('no-useless-default-assignment', ERROR) // 🟣
    .addRule('prefer-reduce-type-parameter', ERROR) // 🟣
    .addRule('prefer-return-this-type', ERROR) // 🟣
    .addRule('restrict-comparison-operands', ERROR) // 🟣
    .addRule('restrict-plus-operands', ERROR) // 🟣
    .addRule('restrict-template-expressions', ERROR, [{allowAny: false, allowRegExp: false}]) // 🟣
    .addRule('unbound-method', ERROR) // 🟣
    .addRule('use-unknown-in-catch-callback-variable', ERROR) // 🟣
    .markCategory('Stylistic')
    .addRule('non-nullable-type-assertion-style', ERROR) // 💅
    .addRule('prefer-find', ERROR) // 💅
    .addRule('prefer-includes', ERROR) // 💅
    .disableAnyRule('unicorn', 'prefer-includes')
    .addRule('prefer-nullish-coalescing', OFF) // 💅
    .addRule('prefer-optional-chain', ERROR) // 💅
    .addRule('prefer-regexp-exec', OFF) // 💅
    .addRule('prefer-string-starts-ends-with', ERROR, [{allowSingleElementEquality: 'always'}]) // 💅
    .markCategory('Additional rules')
    .addRule('consistent-type-exports', ERROR, [{fixMixedExportsWithInlineTypeSpecifier: true}])
    .addRule('naming-convention', ERROR, [
      {selector: 'enum', format: ['PascalCase']},
      {selector: 'enumMember', format: ['PascalCase']},
      {selector: 'interface', format: ['PascalCase']},
      {selector: 'typeLike', format: ['PascalCase']},
      {selector: 'typeParameter', format: ['PascalCase'], leadingUnderscore: 'allow'},
    ])
    .addRule('no-misleading-return-type', ERROR)
    .addRule('no-unnecessary-qualifier', OFF)
    .addRule('prefer-at', OFF) // Covered by `unicorn/prefer-at`
    .addRule('prefer-readonly', ERROR)
    .addRule('prefer-readonly-parameter-types', OFF)
    .addRule('promise-function-async', OFF)
    .addRule('related-getter-setter-pairs', ERROR) // 🟣
    .addRule('require-array-sort-compare', OFF)
    .addRule('return-await', ERROR, ['always']) // 🟣
    // Note: has different name. Also note that the original rule is deprecated and not included in
    // this config, but we disable it anyway just for safety
    .disableAnyRule('', 'no-return-await') // 🟣
    .addRule('strict-boolean-expressions', OFF)
    .addRule('strict-void-return', ERROR)
    .addRule('switch-exhaustiveness-check', OFF)
    .markCategory('Extension rules')
    .addRule(
      'consistent-return',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['consistent-return'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    )
    // The base rules of these extension rules work in TypeScript files, so they're turned off only
    // where replaced
    .disableAnyRule('', 'consistent-return')
    .addRule('dot-notation', dotNotationBaseUnEntry[0], dotNotationOptions) // 💅
    .disableAnyRule('', 'dot-notation')
    .addRule(
      'no-implied-eval',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-implied-eval'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .disableAnyRule('', 'no-implied-eval')
    .addRule(
      'only-throw-error',
      getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['no-throw-literal'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      )[0],
      // The base rule has no options
      [
        {
          allowRethrowing: true,
          // The results of `redirect()` and `notFound()`, which are meant to be thrown.
          // `isRedirect()` narrows to `AnyRedirect`
          ...(context.configsMeta.tanstackRouter.enabled && {
            allow: [
              {
                from: 'package',
                name: ['AnyRedirect', 'NotFoundError', 'Redirect'],
                package: '@tanstack/router-core',
              },
            ],
          }),
        },
      ],
    ) // 🟣
    .disableAnyRule('', 'no-throw-literal') // Note: has different name
    .addRule(
      'prefer-destructuring',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['prefer-destructuring'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    )
    .disableAnyRule('', 'prefer-destructuring')
    .disableAnyRule('unicorn', 'prefer-array-find') // TODO why it's here?
    .addRule(
      'prefer-promise-reject-errors',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['prefer-promise-reject-errors'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .disableAnyRule('', 'prefer-promise-reject-errors')
    .addRule(
      'require-await',
      ...getRuleUnSeverityAndOptionsFromEntry(
        vanillaFinalFlatConfigRules['require-await'] ?? ERROR,
        inheritFromBase ? undefined : [ERROR],
      ),
    ) // 🟣
    .disableAnyRule('', 'require-await')
    .enableConfigTesterForPlugin('ts', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !TS_PLUGIN_TYPE_AWARE_RULES_SET.has(ruleName),
    })
    .addOverrides();

  const allTypescriptFiles = arrayUnique([
    ...TS_FILES_DEFAULT,
    ...filesNONTypeAware,
    ...filesTypeAware,
  ]);

  configBuilderNONTypeAware
    ?.addConfig(['ts/disable-handled-by-ts-compiler-rules', {applyUserFilesAndIgnores: false}], {
      files: allTypescriptFiles,
    })
    .disableBulkRules(CORE_RULES_HANDLED_BY_TS_COMPILER);

  const configBuilderDisableNoUnsafe = context.createConfigBuilder(configDisableNoUnsafe, 'ts');
  configBuilderDisableNoUnsafe
    ?.addConfig('ts/disable-no-unsafe')
    .addRule('no-unsafe-argument', OFF)
    .addRule('no-unsafe-assignment', OFF)
    .addRule('no-unsafe-call', OFF)
    .addRule('no-unsafe-enum-comparison', OFF)
    .addRule('no-unsafe-member-access', OFF)
    .addRule('no-unsafe-operand', OFF)
    .addRule('no-unsafe-return', OFF)
    .addRule('no-unsafe-type-assertion', OFF)
    .enableConfigTesterForPlugin('ts', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !TS_PLUGIN_NO_UNSAFE_RULES_SET.has(ruleName),
    })
    .addOverrides();

  const configBuilderDts = context.createConfigBuilder({}, 'ts');
  configBuilderDts
    ?.addConfig(['ts/dts', {applyUserFilesAndIgnores: false}], {
      files: [`**/*.d.${GLOB_TS_X_EXTENSION}`],
    })
    .addRule('consistent-indexed-object-style', OFF)
    .addRule('method-signature-style', OFF)
    .addRule('no-empty-object-type', OFF)
    .addRule('no-explicit-any', OFF)
    .addRule('no-shadow', OFF)
    .addRule('no-unnecessary-type-parameters', OFF)
    .addRule('no-unused-vars', OFF)
    .addRule('no-use-before-define', OFF)
    .disableAnyRule('import', 'newline-after-import')
    .disableAnyRule('import', 'no-default-export')
    .disableAnyRule('', 'vars-on-top')
    .disableAnyRule('', 'no-var')
    .disableAnyRule('sonar', 'no-redundant-optional')
    .disableAnyRule('', 'no-duplicate-imports')
    // Allow `export {}` to be present to ensure the file is a module
    .disableAnyRule('unicorn', 'require-module-specifiers');

  const configBuilderSortTsconfigKeys = context.createConfigBuilder(configSortTsconfigKeys, null);
  if (configSortTsconfigKeys) {
    const {
      orderTopLevel,
      orderCompilerOptions,
      extraSortKeysConfigs = [],
    } = assignDefaults(configSortTsconfigKeys, {
      orderTopLevel: true,
      orderCompilerOptions: true,
    });

    const topLevelOptionsOrder: string[] = Array.isArray(orderTopLevel)
      ? orderTopLevel
      : orderTopLevel
        ? [...DEFAULT_TSCONFIG_TOP_LEVEL_ORDER]
        : [];

    const compilerOptionsOrder: readonly string[] =
      typeof orderCompilerOptions === 'object'
        ? 'preset' in orderCompilerOptions
          ? TSCONFIG_COMPILER_OPTIONS_ORDER_PRESETS[orderCompilerOptions.preset]
          : orderCompilerOptions.type === 'order-keys'
            ? orderCompilerOptions.order
            : // eslint-disable-next-line ts/no-unnecessary-condition -- Keep the fallback for unknown option shapes at runtime
              orderCompilerOptions.type === 'order-groups'
              ? orderCompilerOptions.order.flatMap((group) =>
                  orderCompilerOptions.orderWithinGroup &&
                  group in orderCompilerOptions.orderWithinGroup
                    ? orderCompilerOptions.orderWithinGroup[group] === 'alphabetical'
                      ? isKeyIn(group, TSCONFIG_COMPILER_OPTIONS_KEYS)
                        ? TSCONFIG_COMPILER_OPTIONS_KEYS[group]
                        : []
                      : orderCompilerOptions.orderWithinGroup[
                          group
                        ] /* v8 ignore start Guaranteed to exist in runtime, but not during type checking */ ||
                        [] /* v8 ignore stop */
                    : isKeyIn(group, TSCONFIG_COMPILER_OPTIONS_KEYS)
                      ? TSCONFIG_COMPILER_OPTIONS_ORDER_PRESETS.antfu.filter((optionName) =>
                          arrayIncludes<string>(TSCONFIG_COMPILER_OPTIONS_KEYS[group], optionName),
                        )
                      : [],
                )
              : /* v8 ignore start Not reachable */ []
        : /* v8 ignore stop */
          orderCompilerOptions
          ? TSCONFIG_COMPILER_OPTIONS_ORDER_PRESETS.antfu
          : [];

    configBuilderSortTsconfigKeys
      ?.addConfig([
        'sort-tsconfig-keys',
        {
          filesDefault: ['{tsconfig,*.tsconfig,tsconfig.*}.json'],
          parseWith: 'jsonc',
        },
      ])
      .addAnyRule('jsonc', 'sort-keys', ERROR, [
        {
          pathPattern: '^$',
          order: topLevelOptionsOrder,
        },
        {
          pathPattern: '^compilerOptions$',
          order: compilerOptionsOrder,
        },
        ...extraSortKeysConfigs,
      ])
      .addOverrides();
  }

  return {
    filesTypeAware,
    ignoresTypeAware,
    typeAwareParsing,
  };
});
