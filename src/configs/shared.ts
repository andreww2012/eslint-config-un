import type {ParserOptions as TsEslintParserOptions} from '@typescript-eslint/parser';
import {BASELINE_STATUSES, type BaselineFeatureId} from '../baseline.gen';
import type {UnConfigContext} from '../config-un/shared';
import {
  ERROR,
  GLOB_JSON,
  GLOB_JSON5,
  GLOB_JSONC,
  GLOB_JS_TS_X_EXTENSION,
  GLOB_TOML,
  GLOB_YML_YAML,
  OFF,
  WARNING,
} from '../constants';
import type {
  EslintSeverity,
  GetRuleNamesInPlugin,
  UnFlatConfigEntryFilesAndIgnores,
} from '../eslint/eslint-types';
import {eslintToUnRuleSeverity} from '../eslint/eslint-utils';
import {
  type ArrayOrBooleanRecord,
  allUnionMembers,
  arrayUnique,
  arrayify,
  isArray,
  isNonEmptyArray,
  maybeCall,
  objectEntriesUnsafe,
  objectFromKeys,
  objectHasOwn,
  pick,
} from '../utils';
import type {JestEslintConfigOptions} from './jest';
import type {ExtraPluginsType, GetRuleOptions, UnFlatConfigEntryBase} from '.';

/**
 * Resolves the `files` option to the patterns themselves, falling back to `filesDefault` if the
 * option is not passed or its function form returns `undefined`.
 * Only meant for the places that need the patterns without adding a config, as adding one
 * resolves the option on its own
 * @param files The option value as provided by the user
 * @param filesDefault The patterns `files` would be resolved to if the option was not passed
 */
export const resolveFilesOption = (
  files: UnFlatConfigEntryFilesAndIgnores['files'],
  filesDefault: readonly string[],
) => maybeCall(files, {filesDefault: [...filesDefault]}) || [...filesDefault];

/**
 * Same as {@link resolveFilesOption}, but for `ignores`.
 * The function form of the option receives an empty `ignoresImplicit`
 * @param ignores The option value as provided by the user
 * @param ignoresDefault The patterns `ignores` would be resolved to if the option was not passed
 */
export const resolveIgnoresOption = (
  ignores: UnFlatConfigEntryFilesAndIgnores['ignores'],
  ignoresDefault: string[],
) =>
  // The implicitly ignored patterns are only known when the config is created
  maybeCall(ignores, {ignoresDefault, ignoresImplicit: []}) || ignoresDefault;

/**
 * Tells which tools that provide virtual modules are used in the project
 */
export const detectVirtualModuleProviders = ({
  meta,
  packagesInfo,
}: Pick<UnConfigContext, 'meta' | 'packagesInfo'>) => ({
  astro: packagesInfo.astro != null,
  bun:
    meta.usedPackageManager?.name === 'bun' ||
    packagesInfo['@types/bun'] != null ||
    packagesInfo['bun-types'] != null,
  svelteKit: packagesInfo['@sveltejs/kit'] != null,
});

export const generateDefaultTestFiles = (
  extensions: string,
  {
    includeRegularSpecFiles = true,
    includeCypressTests,
    includeVitestBenchmarkFiles,
    includeStorybookStories,
    includeTestDirectories,
  }: {
    includeRegularSpecFiles?: boolean;
    includeCypressTests?: boolean;
    includeStorybookStories?: boolean;
    includeVitestBenchmarkFiles?: boolean;
    // Where Mocha and AVA look for tests by default
    includeTestDirectories?: boolean;
  } = {},
) => [
  ...(includeRegularSpecFiles
    ? [
        // Popularity of separators (using GitHub global code source
        // https://github.com/search?q=path%3A**%2F*.spec.ts&type=code&query=path%3A%2F**%2F__tests__%2F**%2F*.ts
        // as of 2026-05-30):
        // `.`: 4.9M, `-`: 221k, `_`: 42.7k
        `**/*[._-]spec.${extensions}`,
        `**/*.test.${extensions}`, // 6.3M
        `**/__test?(s)__/**/*.${extensions}`, // tests: 513k, test: 26.6k
      ]
    : []),
  ...(includeTestDirectories ? [`**/test?(s)/**/*.${extensions}`] : []),
  ...(includeVitestBenchmarkFiles ? [`**/*.{bench,benchmark}.${extensions}`] : []), // 10.9k (1k)
  ...(includeCypressTests ? [`**/*.cy.${extensions}`] : []), // 107k
  ...(includeStorybookStories ? [`**/*.{stories,story}.${extensions}`] : []), // 115k, 2.2k
];

const UNIT_TEST_RUNNERS = ['ava', 'jest', 'mocha', 'qunit', 'vitest'] as const;

const CYPRESS_COMPONENT_TEST_FILES = `**/*.cy.${GLOB_JS_TS_X_EXTENSION}`;

const IGNORES_OF_UNIT_TEST_RUNNERS = [
  `**/{cypress,e2e,playwright}/**/*.${GLOB_JS_TS_X_EXTENSION}`,
  // It may be a package about the runner with unit tests, like `packages/playwright/src`
  `!**/{cypress,playwright}/**/src/**/*.${GLOB_JS_TS_X_EXTENSION}`,
  CYPRESS_COMPONENT_TEST_FILES,
] as const;

const IGNORES_OF_BROWSER_TEST_RUNNERS = [
  `**/__test?(s)__/**/*.${GLOB_JS_TS_X_EXTENSION}`,
  `**/src/**/*[._-]{spec,test}.${GLOB_JS_TS_X_EXTENSION}`,
  // Also directories and files named like `apps/web-e2e/src` and `src/home.e2e.spec.ts`
  `!**/*{cypress,e2e,playwright}*/**/*.${GLOB_JS_TS_X_EXTENSION}`,
  `!**/*e2e*.${GLOB_JS_TS_X_EXTENSION}`,
  `!${CYPRESS_COMPONENT_TEST_FILES}`,
] as const;

const FILES_OF_BROWSER_TEST_RUNNERS = {
  cypress: [`**/cypress/**/*.${GLOB_JS_TS_X_EXTENSION}`, CYPRESS_COMPONENT_TEST_FILES],
  playwright: [`**/playwright/**/*.${GLOB_JS_TS_X_EXTENSION}`],
} as const;

/**
 * The default `ignores` that keep the rules of a test runner away from the files that clearly belong
 * to another enabled one.
 * Files like `tests/home.spec.js` can belong to any of them, so they are not ignored.
 * Nothing is ignored if the user sets `files` in any of the given options
 */
export const generateIgnoresOfOtherTestRunners = (
  {configsMeta}: Pick<UnConfigContext, 'configsMeta'>,
  testRunner: 'unit' | keyof typeof FILES_OF_BROWSER_TEST_RUNNERS,
  ...options: readonly (boolean | UnFlatConfigEntryFilesAndIgnores | undefined)[]
): readonly string[] => {
  if (options.some((option) => typeof option === 'object' && option.files != null)) {
    return [];
  }

  if (testRunner === 'unit') {
    return configsMeta.cypress.enabled || configsMeta.playwright.enabled
      ? IGNORES_OF_UNIT_TEST_RUNNERS
      : [];
  }

  const otherBrowserTestRunner = testRunner === 'cypress' ? 'playwright' : 'cypress';
  return [
    ...(UNIT_TEST_RUNNERS.some((configName) => configsMeta[configName].enabled)
      ? IGNORES_OF_BROWSER_TEST_RUNNERS
      : []),
    ...(configsMeta[otherBrowserTestRunner].enabled
      ? FILES_OF_BROWSER_TEST_RUNNERS[otherBrowserTestRunner]
      : []),
  ];
};

export const TESTS_CONFIG_DEFAULT_FILES: readonly string[] = generateDefaultTestFiles(
  GLOB_JS_TS_X_EXTENSION,
  {
    includeCypressTests: true,
    includeStorybookStories: true,
    includeVitestBenchmarkFiles: true,
  },
);

type ConfigNoOnlyTests<ExtraPlugins extends ExtraPluginsType = never> =
  | boolean
  | UnFlatConfigEntryBase<ExtraPlugins, 'no-only-tests'>;

export interface NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins extends ExtraPluginsType> {
  /**
   * Forbids focused tests in the test files.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-no-only-tests`](https://npmx.dev/eslint-plugin-no-only-tests)
   *
   * Affected rule:
   * - [`no-only-tests/no-only-tests`](https://github.com/levibuzolic/eslint-plugin-no-only-tests)
   * @default true
   */
  configNoOnlyTests?: ConfigNoOnlyTests<ExtraPlugins>;
}

export interface NoOnlyTestsSubConfigDisabledByDefault<ExtraPlugins extends ExtraPluginsType> {
  /**
   * Forbids focused tests in the test files.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-no-only-tests`](https://npmx.dev/eslint-plugin-no-only-tests)
   *
   * Affected rule:
   * - [`no-only-tests/no-only-tests`](https://github.com/levibuzolic/eslint-plugin-no-only-tests)
   * @default false
   */
  configNoOnlyTests?: ConfigNoOnlyTests<ExtraPlugins>;
}

export const generateConfigNoOnlyTests = (
  context: UnConfigContext,
  prefix: string,
  configNoOnlyTests: ConfigNoOnlyTests,
  parentConfig: boolean | UnFlatConfigEntryBase,
  {
    filesDefault,
    ignoresDefault,
  }: {
    filesDefault?: readonly string[];
    ignoresDefault?: readonly string[];
  } = {},
) => {
  // TODO inlining this fails the type tests with "Type instantiation is excessively deep"
  const parentFilesAndIgnores =
    typeof parentConfig === 'object' && pick(parentConfig, ['files', 'ignores']);
  const configBuilderNoOnlyTests = context.createConfigBuilder(
    configNoOnlyTests
      ? {
          ...parentFilesAndIgnores,
          ...(typeof configNoOnlyTests === 'object' && configNoOnlyTests),
        }
      : configNoOnlyTests,
    'no-only-tests',
  );
  configBuilderNoOnlyTests
    ?.addConfig([
      `${prefix}/no-only-tests`,
      {
        filesDefault,
        ignoresDefault,
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule('no-only-tests', ERROR)
    .addOverrides();
};

export const generateConsistentTestItOptions = ({
  testDefinitionKeyword,
}: Pick<JestEslintConfigOptions, 'testDefinitionKeyword'>): GetRuleOptions<
  'jest',
  'consistent-test-it',
  'all'
> => [
  typeof testDefinitionKeyword === 'string'
    ? {
        fn: testDefinitionKeyword,
        withinDescribe: testDefinitionKeyword,
      }
    : {
        fn: 'it',
        withinDescribe: 'it',
        ...(typeof testDefinitionKeyword === 'object' && testDefinitionKeyword),
      },
];

// prettier-ignore
type InvalidHtmlTags =
  // https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements#obsolete_and_deprecated_elements
  // `image` is left out: the rules can't tell the obsolete HTML element from the valid SVG one
  | 'acronym' | 'big' | 'center' | 'content' | 'dir' | 'font' | 'frame' | 'frameset' | 'marquee' | 'menuitem' | 'nobr' | 'noembed' | 'noframes' | 'param' | 'plaintext' | 'rb' | 'rtc' | 'shadow' | 'strike' | 'tt' | 'xmp'
  // https://html.spec.whatwg.org/multipage/dom.html#htmlunknownelement
  | 'applet' | 'bgsound' | 'blink' | 'isindex' | 'keygen' | 'multicol' | 'nextid' | 'spacer'
  | 'basefont' | 'listing'
  // https://udn.realityripple.com/docs/Web/HTML/Element
  | 'command' | 'element';

// prettier-ignore
const INVALID_HTML_TAGS = allUnionMembers<InvalidHtmlTags, {readonly: true}>()([
  'acronym', 'big', 'center', 'content', 'dir', 'font', 'frame', 'frameset', 'marquee', 'menuitem', 'nobr', 'noembed', 'noframes', 'param', 'plaintext', 'rb', 'rtc', 'shadow', 'strike', 'tt', 'xmp',
  'applet', 'bgsound', 'blink', 'isindex', 'keygen', 'multicol', 'nextid', 'spacer',
  'basefont', 'listing',
  'command', 'element',
]);

// prettier-ignore
type ValidHtmlTags = 'a' | 'abbr' | 'address' | 'area' | 'article' | 'aside' | 'audio' | 'b' | 'base' | 'bdi' | 'bdo' | 'blockquote' | 'body' | 'br' | 'button' | 'canvas' | 'caption' | 'cite' | 'code' | 'col' | 'colgroup' | 'data' | 'datalist' | 'dd' | 'del' | 'details' | 'dfn' | 'dialog' | 'div' | 'dl' | 'dt' | 'em' | 'embed' | 'fieldset' | 'figcaption' | 'figure' | 'footer' | 'form' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'head' | 'header' | 'hgroup' | 'hr' | 'html' | 'i' | 'iframe' | 'img' | 'input' | 'ins' | 'kbd' | 'label' | 'legend' | 'li' | 'link' | 'main' | 'map' | 'mark' | 'math' | 'menu' | 'meta' | 'meter' | 'nav' | 'noscript' | 'object' | 'ol' | 'optgroup' | 'option' | 'output' | 'p' | 'picture' | 'pre' | 'progress' | 'q' | 'rbc' | 'rp' | 'rt' | 'ruby' | 's' | 'samp' | 'script' | 'search' | 'section' | 'select' | 'slot' | 'small' | 'source' | 'span' | 'strong' | 'style' | 'sub' | 'summary' | 'sup' | 'svg' | 'table' | 'tbody' | 'td' | 'template' | 'textarea' | 'tfoot' | 'th' | 'thead' | 'time' | 'title' | 'tr' | 'track' | 'u' | 'ul' | 'var' | 'video' | 'wbr';
export type ValidAndInvalidHtmlTags = ValidHtmlTags | InvalidHtmlTags;

export const noRestrictedHtmlElementsDefault = objectFromKeys(INVALID_HTML_TAGS, () => true);

export const JSX_FILE_EXTENSIONS = ['.jsx', '.tsx', '.cjsx', '.mjsx', '.ctsx', '.mtsx'] as const;

// The "supported exports" sections of both frameworks' HMR docs only list a subset of these, so the
// Vite plugins' `SERVER_ONLY_ROUTE_EXPORTS` and `CLIENT_NON_COMPONENT_EXPORTS` are used instead
export const REMIX_AND_REACT_ROUTER_EXPORTS: readonly string[] = [
  'action',
  'clientAction',
  'clientLoader',
  'clientMiddleware', // React router only
  'handle',
  'headers',
  'links',
  'loader',
  'meta',
  'middleware', // React router only
  'shouldRevalidate',
];

// Entries marked as removed or deprecated are still listed because they remain valid in the
// versions which predate their removal
export const NEXT_EXPORTS: readonly string[] = [
  'alt', // https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image#config-exports
  'config', // https://nextjs.org/docs/pages/building-your-application/routing/api-routes#custom-config
  'contentType', // https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image#config-exports
  'dynamic', // Removed in v16 if Cache Components are enabled: https://nextjs.org/docs/app/guides/migrating-to-cache-components#dynamic--force-dynamic
  'dynamicParams', // Removed in v16 if Cache Components are enabled: https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/dynamicParams
  'experimental_ppr', // Removed in v16: https://nextjs.org/docs/app/guides/migrating-to-cache-components#experimental_ppr
  'fetchCache', // Removed in v16 if Cache Components are enabled: https://nextjs.org/docs/app/guides/caching-without-cache-components#fetchcache
  'generateImageMetadata', // https://nextjs.org/docs/app/api-reference/functions/generate-image-metadata
  'generateMetadata', // https://nextjs.org/docs/app/api-reference/functions/generate-metadata
  'generateSitemaps', // https://nextjs.org/docs/app/api-reference/functions/generate-sitemaps
  'generateStaticParams', // https://nextjs.org/docs/app/api-reference/functions/generate-static-params
  'generateViewport', // https://nextjs.org/docs/app/api-reference/functions/generate-viewport#generateviewport-function
  'getServerSideProps', // https://nextjs.org/docs/pages/api-reference/functions/get-server-side-props
  'getStaticPaths', // https://nextjs.org/docs/pages/api-reference/functions/get-static-paths
  'getStaticProps', // https://nextjs.org/docs/pages/api-reference/functions/get-static-props
  'instant', // https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant
  'maxDuration', // https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/maxDuration
  'metadata', // https://nextjs.org/docs/app/getting-started/metadata-and-og-images#static-metadata
  'preferredRegion', // Deprecated in v16: https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/preferredRegion
  'prefetch', // https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/prefetch
  'revalidate', // Removed in v16 if Cache Components are enabled: https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config#version-history
  'runtime', // Only its `edge` value is deprecated: https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime
  'size', // https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image#config-exports
  'viewport', // https://nextjs.org/docs/app/api-reference/functions/generate-viewport
];

export const generateUseBaselineRuleOptions = (context: UnConfigContext) => ({
  available: context.rootOptions.baselineAvailability ?? 'widely',
});

/**
 * Whether the feature meets the `baselineAvailability` root option, decided the same way the
 * `use-baseline` rules decide it
 */
export const isBaselineFeatureAvailable = (
  context: UnConfigContext,
  featureId: BaselineFeatureId,
) => {
  const {baselineAvailability = 'widely'} = context.rootOptions;
  const [status, year] = BASELINE_STATUSES[featureId];
  return typeof baselineAvailability === 'number'
    ? year != null && year <= baselineAvailability
    : status === 'high' || (status === 'low' && baselineAvailability === 'newly');
};

/**
 * Resolves how to report the unused `eslint-disable` directives in the code where ESLint does not
 * see them itself, such as the contents of a Vue `<template>`.
 * The severity comes from the Config or else from the root option setting the same for the
 * directives ESLint handles, falling back to ESLint's default.
 * Only the entries of that option applying to every file are taken into account
 */
export const resolveUnusedDisableDirectivesReporting = (
  context: UnConfigContext,
  severityFromConfig?: EslintSeverity,
) => {
  const rootOption = context.rootOptions.linterOptionsReportUnusedDisableDirectives;
  // A rule severity can't vary per file the way the root option can
  const severityFromRootOption =
    typeof rootOption === 'object'
      ? arrayify(rootOption).findLast(
          ({files, ignores, value}) => value != null && !files?.length && !ignores?.length,
        )?.value
      : rootOption;
  const severity = eslintToUnRuleSeverity(severityFromConfig ?? severityFromRootOption, WARNING);
  const shouldReport = severity !== OFF;

  // The rules also make the directives work, so they must stay on. When nothing should be reported,
  // their own option silences them, and this severity is only a filler
  return {
    shouldReport,
    severity: shouldReport ? severity : ERROR,
  };
};

export const JSONC_DEFAULT_FILES = [GLOB_JSON, GLOB_JSONC, GLOB_JSON5] as const;

export const TOML_DEFAULT_FILES = [GLOB_TOML] as const;

export const YAML_DEFAULT_FILES = [GLOB_YML_YAML] as const;

export const CORE_RULES_HANDLED_BY_TS_COMPILER: readonly GetRuleNamesInPlugin<''>[] = [
  'constructor-super',
  'getter-return',
  'no-class-assign',
  'no-const-assign',
  'no-dupe-args',
  'no-dupe-class-members',
  'no-dupe-keys',
  'no-func-assign',
  // "Note that the compiler will not catch the Object.assign() case. Thus, if you use
  // Object.assign() in your codebase, this rule will still provide some value." -
  // https://eslint.org/docs/latest/rules/no-import-assign#handled_by_typescript
  // 'no-import-assign',
  // "Note that, technically, TypeScript will only catch this if you have the strict or
  // noImplicitThis flags enabled. These are enabled in most TypeScript projects, since they are
  // considered to be best practice." -
  // https://eslint.org/docs/latest/rules/no-invalid-this#rule-details
  // 'no-invalid-this',
  'no-new-native-nonconstructor', // successor of no-new-symbol
  'no-obj-calls',
  // "Note that while TypeScript will catch let redeclares and const redeclares, it will not catch
  // var redeclares. Thus, if you use the legacy var keyword in your TypeScript codebase, this rule
  // will still provide some value." -
  // https://eslint.org/docs/latest/rules/no-redeclare#handled_by_typescript
  // 'no-redeclare',
  'no-setter-return',
  'no-this-before-super',
  'no-undef',
  // "TypeScript must be configured with allowUnreachableCode: false for it to consider unreachable
  // code an error." - https://eslint.org/docs/latest/rules/no-unreachable#handled_by_typescript
  // 'no-unreachable',
  'no-unsafe-negation',
  'no-with',
  // Does not work correctly when type-only imports are present because you can't combine such an
  // import with a default import
  'no-duplicate-imports',
];

export const CORE_RULES_REPLACED_BY_TS_EXTENSION_RULES: readonly GetRuleNamesInPlugin<''>[] = [
  'class-methods-use-this',
  'default-param-last',
  'init-declarations',
  'max-params',
  'no-array-constructor',
  'no-dupe-class-members',
  'no-empty-function',
  'no-invalid-this',
  'no-magic-numbers',
  'no-redeclare',
  'no-shadow',
  'no-unused-expressions',
  'no-unused-vars',
  'no-use-before-define',
  'no-useless-constructor',
];

export const determineRulesDisabledInEmbeddedCodeBlocks = (context: UnConfigContext) => {
  const doNotDisable: Partial<Record<string, boolean>> =
    context.rootOptions.markdownCodeBlocksRules?.doNotDisable || {};
  return [
    ...context.ruleTraits.disableInCodeBlocks.filter((ruleName) => doNotDisable[ruleName] !== true),
    ...objectEntriesUnsafe(
      // eslint-disable-next-line ts/no-non-null-assertion, ts/no-unnecessary-condition, ts/no-non-null-asserted-optional-chain -- Added to preserve the type
      context.rootOptions.markdownCodeBlocksRules?.additionalDisabledRules! || {},
    ).map(([ruleName, shouldDisable]) => (shouldDisable ? ruleName : null)),
  ].filter((value) => value != null);
};

/** Folds the `allowDefaultProject` shortcut into `projectService`, winning over the existing one */
export const withAllowDefaultProject = (
  parserOptions: TsEslintParserOptions,
  allowDefaultProject: string[] | undefined,
): TsEslintParserOptions =>
  allowDefaultProject?.length
    ? {
        ...parserOptions,
        projectService: {
          ...(typeof parserOptions.projectService === 'object' && parserOptions.projectService),
          allowDefaultProject,
        },
      }
    : parserOptions;

export const DEFAULT_ASYNC_MATCHERS: readonly string[] = ['toReject', 'toResolve'];

/**
 * Picks the allowed values out of all the possible ones: an array lists them, and an object
 * disallows the ones set to a falsy value.
 * `undefined` if nothing is restricted, which includes disallowing every value
 */
export const resolveAllowedValues = <Value extends string>(
  allowedValuesRaw: ArrayOrBooleanRecord<Value> | undefined,
  allValues: readonly Value[],
) => {
  const allowedValues = isArray(allowedValuesRaw)
    ? arrayUnique(allowedValuesRaw)
    : allValues.filter((value) =>
        objectHasOwn(allowedValuesRaw, value) ? allowedValuesRaw[value] : true,
      );

  return isNonEmptyArray(allowedValues) && allowedValues.length < allValues.length
    ? allowedValues
    : undefined;
};
