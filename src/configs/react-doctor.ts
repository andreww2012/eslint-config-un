// cspell:ignore clickjacking glsl pressable raycaster readback renderitem scrollview supabase treegrid useselector webgpu
import * as findUp from 'empathic/find';
import type {UnConfigContext} from '../config-un/shared';
import {
  ERROR,
  GLOB_JS_TS_X,
  OFF,
  type PACKAGES_TO_GET_INFO_FOR,
  REACT_ROUTER_PACKAGES,
  REMIX_PACKAGES,
  WARNING,
} from '../constants';
import {
  arrayWithoutFalsy,
  isVersionAtLeast,
  objectEntriesUnsafe,
  objectKeysUnsafe,
  resolveArrayOrBooleanRecord,
} from '../utils';
import {
  JSX_FILE_EXTENSIONS,
  NEXT_EXPORTS,
  REMIX_AND_REACT_ROUTER_EXPORTS,
  noRestrictedHtmlElementsDefault,
  resolveFilesOption,
  resolveIgnoresOption,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * A name of a capability that also comes as `<name>:<version>`
 */
type VersionedCapabilityName =
  | 'mobx'
  | 'preact'
  | 'r3f'
  | 'react'
  | 'remotion'
  | 'three'
  | 'valtio'
  | 'zustand';

/**
 * A fact about the project that turns some rules on or off.
 * Only the rules which list it among their requirements read it
 */
type ReactDoctorCapability =
  | 'astro'
  | 'base-ui'
  | 'client-only'
  | 'cra'
  | 'expo'
  | 'expo:54'
  | 'gatsby'
  | 'i18n'
  | 'mobx'
  | 'mobx-react'
  | 'mobx-react-binding'
  | 'mobx-react-binding-observer-memo-guard'
  | 'mobx-react-lite'
  | 'mobx-react-lite-observer-memo-guard'
  | 'mobx-react-observer'
  | 'mobx-react-observer-memo-guard'
  | 'mobx-state-tree'
  | 'nextjs'
  | 'nextjs:15'
  | 'nextjs:16'
  | 'nextjs:static-export'
  | 'pre-es2023'
  | 'preact'
  | 'pure-preact'
  | 'r3f'
  | 'radix-ui'
  | 'react'
  | 'react-aria'
  | 'react-compiler'
  | 'react-native'
  | 'react-router'
  | 'react-router-framework'
  | 'react-router:6.4'
  | 'react-router:6.7'
  | 'react-router:6.9'
  | 'react-router:6.19'
  | 'react-router:7'
  | 'react-router:7.8'
  | 'react-router:7.9'
  | 'react-router:7.10'
  | 'react-router:7.15'
  | 'react-router:8'
  | 'reanimated'
  | 'reanimated:4'
  | 'remix'
  | 'remotion'
  | 'server-actions'
  | 'shadcn'
  | 'ssr'
  | 'styled-components'
  | 'styled-components:6'
  | 'tailwind'
  | 'tailwind:3.4'
  | 'tailwind:4'
  | 'tanstack-form'
  | 'tanstack-query'
  | 'tanstack-start'
  | 'tanstack-table'
  | 'tanstack-virtual'
  | 'target-blank-needs-explicit-protection'
  // cspell:disable-next-line
  | 'target-blank-needs-noreferrer'
  | 'three'
  | 'typescript'
  | 'unknown'
  | 'valtio'
  | 'vite'
  | 'zod'
  | 'zod:4'
  | 'zustand'
  | `${VersionedCapabilityName}:${number}`;

/**
 * A framework a project can be built with
 */
type ReactDoctorFramework = Extract<
  ReactDoctorCapability,
  | 'astro'
  | 'cra'
  | 'expo'
  | 'gatsby'
  | 'nextjs'
  | 'preact'
  | 'react-native'
  | 'remix'
  | 'tanstack-start'
  | 'unknown'
  | 'vite'
>;

type ElementsWithAllowedProps = readonly (
  | string
  | {
      propName?: string;
      propNamePattern?: string;
      allowedFor?: readonly string[];
      allowedForPatterns?: readonly string[];
      disallowedFor?: readonly string[];
      disallowedForPatterns?: readonly string[];
      message?: string;
    }
)[];

type JsxPerformanceRuleSettings = Readonly<{
  /**
   * The intrinsic elements, in lower case, that may receive the reported values, or `all`
   */
  nativeAllowList?: 'all' | readonly string[];
}>;

/**
 * [`eslint-plugin-react-doctor`](https://npmx.dev/eslint-plugin-react-doctor) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `react-doctor` property of the `settings` flat config option.
 *
 * The rules accept no options.
 * The configurable ones read them from here, under the camel-cased rule name
 */
export interface ReactDoctorPluginSettings {
  /**
   * What the project uses.
   * A rule requiring a capability that is not listed does nothing, and so does a rule disabled by
   * a listed one.
   *
   * An array *replaces* the list this config detects, and an object is *merged* with it, so you can
   * remove a detected capability by setting it to `false`.
   * With an empty resulting list, all the rules requiring a capability do nothing.
   * The detected list always has `react`, and the rest comes from the framework (like `vite` or
   * `client-only`), the enabled sub-configs, the installed packages and their versions (like
   * `react:19`, `ssr`, `react-compiler`, `three` or `zustand`), and the `components.json` file of
   * shadcn/ui
   */
  capabilities?: ArrayOrBooleanRecord<ReactDoctorCapability>;

  /**
   * The framework the project is built with.
   * Some rules use it to tell client code from server code, and web code from React Native code.
   *
   * This config detects it the way the React Doctor CLI does, from the installed packages, but a
   * framework with a sub-config only counts if the sub-config is enabled
   */
  framework?: ReactDoctorFramework;

  /**
   * The major version of [FlashList](https://shopify.github.io/flash-list) checked by the rules
   * about it.
   *
   * This config sets the installed one if the `reactNative` sub-config is enabled
   */
  shopifyFlashListMajorVersion?: number;

  /**
   * With `curated`, the rules ported from other plugins use the defaults of React Doctor, which
   * are more relaxed than the ones of the original rules
   */
  portedRuleMode?: 'curated';

  /**
   * Names of the functions which check if the user is authorized, recognized by
   * [`react-doctor/server-auth-actions`](https://react.doctor/docs/rules/react-doctor/server-auth-actions)
   * in addition to the built-in ones
   */
  serverAuthFunctionNames?: readonly string[];

  /**
   * Globals provided at runtime that
   * [`react-doctor/jsx-no-undef`](https://react.doctor/docs/rules/react-doctor/jsx-no-undef)
   * must not report
   */
  runtimeGlobals?: readonly string[];

  altText?: {
    elements?: readonly ('area' | 'img' | 'input[type="image"]' | 'object')[];
    img?: readonly string[];
    object?: readonly string[];
    area?: readonly string[];
    'input[type="image"]'?: readonly string[];
  };
  anchorAmbiguousText?: {words?: readonly string[]};
  anchorIsValid?: {
    // cspell:disable-next-line
    validHrefs?: readonly string[];
    specialLink?: readonly string[];
    components?: readonly string[];
    aspects?: readonly ('invalidHref' | 'noHref' | 'preferButton')[];
  };
  ariaRole?: {allowedInvalidRoles?: readonly string[]; ignoreNonDOM?: boolean};
  autocompleteValid?: {inputComponents?: readonly string[]};
  buttonHasType?: {button?: boolean; submit?: boolean; reset?: boolean};
  checkedRequiresOnchangeOrReadonly?: {
    ignoreMissingProperties?: boolean;
    ignoreExclusiveCheckedAttribute?: boolean;
  };
  controlHasAssociatedLabel?: {
    depth?: number;
    labelAttributes?: readonly string[];
    controlComponents?: readonly string[];
    ignoreElements?: readonly string[];
    ignoreRoles?: readonly string[];
  };
  displayName?: {
    ignoreTranspilerName?: boolean;
    checkContextObjects?: boolean;
    reactVersion?: string;
    additionalHoCs?: readonly string[];
  };
  exhaustiveDeps?: {
    additionalHooks?: string;
    additionalEffectHooks?: string;
    enableDangerousAutofixThisMayCauseInfiniteLoops?: boolean;
    experimental_autoDependenciesHooks?: readonly string[];
    requireExplicitEffectDeps?: boolean;
  };
  forbidComponentProps?: {forbid?: ElementsWithAllowedProps};
  forbidDomProps?: {
    forbid?: readonly (
      | string
      | {
          propName: string;
          disallowedFor?: readonly string[];
          disallowedValues?: readonly string[];
          message?: string;
        }
    )[];
  };
  forbidElements?: {forbid?: readonly (string | {element: string; message?: string})[]};
  headingHasContent?: {components?: readonly string[]};
  hookUseState?: {allowDestructuredState?: boolean};
  htmlHasLang?: {htmlTags?: readonly string[]};
  imgRedundantAlt?: {components?: readonly string[]; words?: readonly string[]};
  interactiveSupportsFocus?: {tabbable?: readonly string[]};
  jsxBooleanValue?: {
    mode?: 'always' | 'never';
    always?: readonly string[];
    never?: readonly string[];
    assumeUndefinedIsFalse?: boolean;
  };
  jsxCurlyBracePresence?:
    | JsxCurlyBracePresenceMode
    | {
        props?: JsxCurlyBracePresenceMode;
        children?: JsxCurlyBracePresenceMode;
        propElementValues?: JsxCurlyBracePresenceMode;
      };
  jsxFilenameExtension?: {
    extensions?: readonly string[];
    allow?: 'always' | 'as-needed';
    ignoreFilesWithoutCode?: boolean;
  };
  jsxFragments?: {mode?: 'element' | 'syntax'};
  jsxHandlerNames?: {
    eventHandlerPrefix?: string | false;
    eventHandlerPropPrefix?: string | false;
    checkLocalVariables?: boolean;
    checkInlineFunction?: boolean;
    ignoreComponentNames?: readonly string[];
  };
  jsxKey?: {checkKeyMustBeforeSpread?: boolean; warnOnDuplicates?: boolean};
  jsxMaxDepth?: {max?: number};
  jsxNoJsxAsProp?: JsxPerformanceRuleSettings;
  jsxNoNewArrayAsProp?: JsxPerformanceRuleSettings;
  jsxNoNewFunctionAsProp?: JsxPerformanceRuleSettings;
  jsxNoNewObjectAsProp?: JsxPerformanceRuleSettings;
  jsxNoScriptUrl?: {
    /**
     * Component names mapped to the props holding a URL
     */
    components?: Readonly<Record<string, readonly string[]>>;
    includeFromSettings?: boolean;
    linkComponents?: Readonly<Record<string, readonly string[]>>;
  };
  jsxNoTargetBlank?: {
    enforceDynamicLinks?: 'always' | 'never';
    warnOnSpreadAttributes?: boolean;
    allowReferrer?: boolean;
    links?: boolean;
    forms?: boolean;
  };
  jsxNoUselessFragment?: {allowExpressions?: boolean};
  jsxPascalCase?: {
    allowAllCaps?: boolean;
    allowNamespace?: boolean;
    allowLeadingUnderscore?: boolean;
    ignore?: readonly string[];
  };
  jsxPropsNoSpreading?: {
    html?: 'enforce' | 'ignore';
    custom?: 'enforce' | 'ignore';
    explicitSpread?: 'enforce' | 'ignore';
    exceptions?: readonly string[];
  };
  labelHasAssociatedControl?: {
    labelComponents?: readonly string[];
    labelAttributes?: readonly string[];
    controlComponents?: readonly string[];
    assert?: 'both' | 'either' | 'htmlFor' | 'nesting';
    depth?: number;
  };
  mediaHasCaption?: {
    audio?: readonly string[];
    video?: readonly string[];
    track?: readonly string[];
  };
  mouseEventsHaveKeyEvents?: {
    hoverInHandlers?: readonly string[];
    hoverOutHandlers?: readonly string[];
  };
  noAutofocus?: {ignoreNonDOM?: boolean};
  noDidMountSetState?: {mode?: 'allowed' | 'disallow-in-func'};
  noDidUpdateSetState?: {mode?: 'allowed' | 'disallow-in-func'};
  noDistractingElements?: {elements?: readonly string[]};

  /**
   * Interactive elements mapped to the noninteractive roles they may have
   */
  noInteractiveElementToNoninteractiveRole?: Readonly<Record<string, readonly string[]>>;

  /**
   * Noninteractive elements mapped to the interactive roles they may have
   */
  noNoninteractiveElementToInteractiveRole?: Readonly<Record<string, readonly string[]>>;

  noNoninteractiveTabindex?: {
    tags?: readonly string[];
    roles?: readonly string[];
    allowExpressionValues?: boolean;
  };
  noRedundantRoles?: Readonly<Record<string, readonly string[]>>;
  noStaticElementInteractions?: {handlers?: readonly string[]; allowExpressionValues?: boolean};
  noStringRefs?: {noTemplateLiterals?: boolean};
  noUnknownProperty?: {ignore?: readonly string[]; requireDataLowercase?: boolean};
  noUnsafe?: {checkAliases?: boolean};
  noWillUpdateSetState?: {mode?: 'allowed' | 'disallow-in-func'};
  onlyExportComponents?: {
    allowExportNames?: readonly string[];
    allowConstantExport?: boolean;
    customHOCs?: readonly string[];
    checkJS?: boolean;
  };
  preferFunctionComponent?: {allowErrorBoundary?: boolean; allowJsxUtilityClass?: boolean};
  rulesOfHooks?: {
    additionalEffectHooks?: string;
    allowedPascalCaseHookNamespaces?: readonly string[];
  };
  selfClosingComp?: {component?: boolean; html?: boolean};
  stateInConstructor?: {mode?: 'always' | 'never'};
  stylePropObject?: {allow?: readonly string[]};
}

type JsxCurlyBracePresenceMode = 'always' | 'ignore' | 'never';

/**
 * A capability that a sub-config adds when it is enabled
 */
type SubConfigCapability = Extract<
  ReactDoctorCapability,
  'nextjs' | 'preact' | 'react-native' | 'tanstack-query' | 'tanstack-start'
>;

/**
 * Rules doing nothing outside the React Doctor CLI: retired rules, and the ones scanning the whole
 * project
 */
const RULES_DOING_NOTHING: ReadonlySet<string> = new Set([
  // Retired
  'activity-wraps-effect-heavy-subtree',
  'client-localstorage-no-version',
  'design-no-em-dash-in-jsx-text',
  'design-no-three-period-ellipsis',
  'hooks-no-nan-in-deps',
  'ink-newline-inside-text',
  'ink-suspense-requires-concurrent',
  'js-early-exit',
  // cspell:disable-next-line
  'js-tosorted-immutable',
  'no-cascading-set-state',
  'no-children-prop',
  'no-common-root-font',
  'no-default-purple-page-gradient',
  'no-default-warm-page-surface',
  'no-full-viewport-centered-hero',
  'no-hero-eyebrow-chip',
  'no-icon-tile-heading-stack',
  'no-italic-serif-display-heading',
  'no-jsx-element-type',
  'no-many-boolean-props',
  'no-monotonous-page-spacing',
  'no-multi-comp',
  'no-multi-component-file',
  'no-numbered-section-markers',
  'no-polymorphic-children',
  'no-pure-black-background',
  'no-render-prop-children',
  'no-scale-from-zero',
  'prefer-explicit-variants',
  'react-compiler-no-manual-memoization',
  'rendering-animate-svg-wrapper',
  // cspell:disable-next-line
  'rendering-usetransition-loading',
  'rn-animate-layout-property',
  'rn-no-set-native-props',
  'rn-no-single-element-style-array',
  'rn-prefer-content-inset-adjustment',
  'rn-prefer-reanimated',
  'tanstack-start-no-direct-fetch-in-loader',
  // Scanning the whole project tree
  'active-static-asset',
  'agent-tool-capability-risk',
  'artifact-baas-authority-surface',
  'artifact-env-leak',
  'artifact-secret-leak',
  'build-pipeline-secret-boundary',
  'clickjacking-redirect-risk',
  'command-execution-input-risk',
  'cors-cookie-trust-risk',
  'dangerous-html-sink',
  'firebase-client-owned-authz-field',
  'firebase-permissive-rules',
  'firebase-query-filter-as-auth',
  'git-provider-url-injection-risk',
  'import-metadata-execution-risk',
  'insecure-crypto-risk',
  'insecure-session-cookie',
  'jwt-insecure-verification',
  'key-lifecycle-risk',
  'local-rpc-native-bridge-risk',
  'mcp-tool-capability-risk',
  'mdx-ssr-execution-risk',
  'nosql-injection-risk',
  'package-metadata-secret',
  'path-traversal-risk',
  'plugin-update-trust-risk',
  'postmessage-origin-risk',
  'public-debug-artifact',
  'public-env-secret-name',
  'raw-sql-injection-risk',
  'repository-secret-file',
  'request-body-mass-assignment',
  'secret-in-fallback',
  'supabase-client-owned-authz-field',
  'supabase-rls-policy-risk',
  'supabase-table-missing-rls',
  'svg-filter-clickjacking-risk',
  'tenant-static-proxy-risk',
  'unsafe-json-in-html',
  'untrusted-redirect-following',
  'url-prefilled-privileged-action',
  'webhook-signature-risk',
  // Analyzing the whole project
  'circular-dependency',
  'duplicate-jsx-subtree',
  'unused-dependency',
  'unused-dev-dependency',
  'unused-export',
  'unused-file',
  'unused-type',
]);

const SUB_CONFIG_RULE_PREFIXES: Readonly<Record<SubConfigCapability, readonly string[]>> = {
  nextjs: ['nextjs-'],
  'react-native': ['rn-', 'expo-'],
  'tanstack-start': ['tanstack-start-'],
  'tanstack-query': ['query-'],
  preact: ['preact-'],
};

/* v8 ignore start Only the config tester calls it */

/**
 * Whether the config tester must skip the rule in the sub-config adding the capability, or in the
 * main config if `null`
 */
const isRuleSkippedInConfig = (ruleName: string, subConfigCapability: SubConfigCapability | null) =>
  RULES_DOING_NOTHING.has(ruleName) ||
  objectKeysUnsafe(SUB_CONFIG_RULE_PREFIXES).find((capability) =>
    SUB_CONFIG_RULE_PREFIXES[capability].some((prefix) => ruleName.startsWith(prefix)),
  ) !== (subConfigCapability || undefined);
/* v8 ignore stop */

/**
 * [React Doctor](https://react.doctor) rules for correctness, performance, accessibility,
 * security and maintainability issues in React code.
 * About 100 of them are copies of rules from other plugins, set up like in the `jsxA11y` and
 * `react` configs, so with those configs enabled, some problems are reported twice.
 *
 * Like the React Doctor CLI, this config tells the plugin what the project uses, so that the rules
 * about a framework or a library only report if it is used.
 * See the `capabilities` plugin setting.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface ReactDoctorEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'> {
  /**
   * Enables or specifies the configuration for the [Next.js](https://nextjs.org) specific rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `next` package is installed
   */
  configNextJs?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'>;

  /**
   * Enables or specifies the configuration for the [React Native](https://reactnative.dev) and
   * [Expo](https://expo.dev) specific rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `react-native` or `expo` package is installed
   */
  configReactNative?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'>;

  /**
   * Enables or specifies the configuration for the
   * [TanStack Start](https://tanstack.com/start/latest) specific rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `@tanstack/react-start` package is installed
   */
  configTanstackStart?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'>;

  /**
   * Enables or specifies the configuration for the
   * [TanStack Query](https://tanstack.com/query/latest) specific rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `@tanstack/query-core` package is installed
   */
  configTanstackQuery?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'>;

  /**
   * Enables or specifies the configuration for the [Preact](https://preactjs.com) specific rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `preact` package is installed
   */
  configPreact?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'react-doctor'>;
}

type PackageName = (typeof PACKAGES_TO_GET_INFO_FOR)[number];

/**
 * Detects the framework the way the React Doctor CLI does, but a framework with a sub-config only
 * counts if the sub-config is enabled
 */
const detectFramework = (
  {packagesInfo}: Readonly<UnConfigContext>,
  subConfigCapabilities: ReadonlySet<SubConfigCapability>,
): ReactDoctorFramework => {
  const isAnyInstalled = (...packageNames: readonly PackageName[]) =>
    packageNames.some((packageName) => packagesInfo[packageName]);
  const isReactNative = subConfigCapabilities.has('react-native');

  // In the order the CLI checks them, as it takes the first one used
  const frameworks: readonly (readonly [framework: ReactDoctorFramework, isUsed: boolean])[] = [
    ['nextjs', subConfigCapabilities.has('nextjs')],
    ['tanstack-start', subConfigCapabilities.has('tanstack-start')],
    ['remix', isAnyInstalled('@remix-run/react')],
    ['gatsby', isAnyInstalled('gatsby')],
    ['astro', isAnyInstalled('astro', '@astrojs/react')],
    ['vite', isAnyInstalled('vite')],
    ['cra', isAnyInstalled('react-scripts')],
    ['expo', isReactNative && isAnyInstalled('expo', 'expo-router')],
    ['react-native', isReactNative],
    ['preact', subConfigCapabilities.has('preact') && !packagesInfo.react],
  ];
  return frameworks.find(([, isUsed]) => isUsed)?.[0] || 'unknown';
};

/**
 * The capabilities the React Doctor CLI detects from the presence of any of their packages
 */
const CAPABILITIES_BY_PACKAGES = {
  'base-ui': ['@base-ui-components/react', '@base-ui/react'],
  expo: ['expo'],
  i18n: [
    '@formatjs/intl',
    '@lingui/core',
    '@lingui/react',
    '@tolgee/react',
    'i18next',
    'next-i18next',
    'next-intl',
    'react-i18next',
    'react-intl',
    'react-intl-universal',
    'typesafe-i18n',
    'use-intl',
  ],
  mobx: ['mobx', 'mobx-react', 'mobx-react-lite'],
  r3f: ['@react-three/fiber'],
  // The rules only cover dialogs and tabs
  'radix-ui': ['radix-ui', '@radix-ui/react-dialog', '@radix-ui/react-tabs'],
  'react-aria': ['react-aria-components'],
  // The CLI also looks for the compiler in the build tool configs
  'react-compiler': ['babel-plugin-react-compiler', 'react-compiler-runtime'],
  'react-router': ['react-router'],
  'react-router-framework': ['@react-router/dev'],
  reanimated: ['react-native-reanimated'],
  remotion: ['remotion'],
  ssr: [
    'next',
    '@remix-run/react',
    '@tanstack/react-start',
    'gatsby',
    '@react-router/cloudflare',
    '@react-router/node',
    '@react-router/serve',
    'vike',
    'vite-plugin-ssr',
  ],
  'styled-components': ['styled-components'],
  tailwind: ['tailwindcss'],
  'tanstack-form': ['@tanstack/react-form'],
  'tanstack-table': ['@tanstack/react-table'],
  'tanstack-virtual': ['@tanstack/react-virtual'],
  three: ['three', '@react-three/fiber'],
  typescript: ['typescript'],
  valtio: ['valtio'],
  zod: ['zod'],
  zustand: ['zustand'],
} satisfies Readonly<Partial<Record<ReactDoctorCapability, readonly PackageName[]>>>;

/**
 * The capabilities the React Doctor CLI detects from the minimum version of any of their packages
 */
const CAPABILITIES_BY_MIN_VERSION = {
  'expo:54': {expo: '54'},
  'mobx-react-binding-observer-memo-guard': {'mobx-react': '7.3', 'mobx-react-lite': '3.3'},
  'nextjs:15': {next: '15'},
  'nextjs:16': {next: '16'},
  'react:19.2': {react: '19.2'},
  'react-router:6.4': {'react-router': '6.4'},
  'react-router:6.7': {'react-router': '6.7'},
  'react-router:6.9': {'react-router': '6.9'},
  'react-router:6.19': {'react-router': '6.19'},
  'react-router:7': {'react-router': '7'},
  'react-router:7.8': {'react-router': '7.8'},
  'react-router:7.9': {'react-router': '7.9'},
  'react-router:7.10': {'react-router': '7.10'},
  'react-router:7.15': {'react-router': '7.15'},
  'react-router:8': {'react-router': '8'},
  'reanimated:4': {'react-native-reanimated': '4'},
  'styled-components:6': {'styled-components': '6'},
  'tailwind:3.4': {tailwindcss: '3.4'},
  'tailwind:4': {tailwindcss: '4'},
  'zod:4': {zod: '4'},
} satisfies Readonly<
  Partial<Record<ReactDoctorCapability, Readonly<Partial<Record<PackageName, string>>>>>
>;

/**
 * The React Doctor CLI adds `<name>:<version>` for every major version from the earliest one any
 * rule checks to the installed one
 */
const CAPABILITIES_FOR_EACH_VERSION: Readonly<
  Record<VersionedCapabilityName, Readonly<{packageName: PackageName; earliestVersion: number}>>
> = {
  mobx: {packageName: 'mobx', earliestVersion: 4},
  preact: {packageName: 'preact', earliestVersion: 10},
  r3f: {packageName: '@react-three/fiber', earliestVersion: 3},
  react: {packageName: 'react', earliestVersion: 17},
  remotion: {packageName: 'remotion', earliestVersion: 4},
  three: {packageName: 'three', earliestVersion: 145},
  valtio: {packageName: 'valtio', earliestVersion: 1},
  zustand: {packageName: 'zustand', earliestVersion: 1},
};

const SHADCN_CONFIG_FILE_NAME = 'components.json';

const CLIENT_ONLY_FRAMEWORKS: ReadonlySet<ReactDoctorFramework> = new Set([
  'cra',
  'expo',
  'gatsby',
  'react-native',
  'vite',
]);

const SERVER_ACTIONS_FRAMEWORKS: ReadonlySet<ReactDoctorFramework> = new Set([
  'nextjs',
  'remix',
  'tanstack-start',
]);

const SSR_FRAMEWORKS: ReadonlySet<ReactDoctorFramework> = new Set([
  'gatsby',
  'nextjs',
  'remix',
  'tanstack-start',
]);

/**
 * Detects what the project uses, the way the React Doctor CLI does, as far as the framework, the
 * installed packages and files tell
 */
const detectCapabilities = (
  {packagesInfo}: Readonly<UnConfigContext>,
  framework: ReactDoctorFramework,
  subConfigCapabilities: ReadonlySet<SubConfigCapability>,
) => {
  const capabilities: ReactDoctorCapability[] = arrayWithoutFalsy([
    'react',
    framework,
    ...subConfigCapabilities,
    CLIENT_ONLY_FRAMEWORKS.has(framework) && 'client-only',
    SERVER_ACTIONS_FRAMEWORKS.has(framework) && 'server-actions',
    SSR_FRAMEWORKS.has(framework) && 'ssr',
    packagesInfo.preact && !packagesInfo.react && 'pure-preact',
    findUp.file(SHADCN_CONFIG_FILE_NAME) && 'shadcn',
    ...objectEntriesUnsafe(CAPABILITIES_BY_PACKAGES).map(
      ([capability, packageNames]) =>
        packageNames.some((packageName) => packagesInfo[packageName]) && capability,
    ),
    ...objectEntriesUnsafe(CAPABILITIES_BY_MIN_VERSION).map(
      ([capability, minimumVersions]) =>
        objectEntriesUnsafe(minimumVersions).some(([packageName, minimumVersion]) => {
          const fullVersion = packagesInfo[packageName]?.versions.full;
          return fullVersion != null && isVersionAtLeast(fullVersion, minimumVersion);
        }) && capability,
    ),
    ...objectEntriesUnsafe(CAPABILITIES_FOR_EACH_VERSION).flatMap(
      ([name, {packageName, earliestVersion}]) => {
        const versions = packagesInfo[packageName]?.versions;
        const installedVersion =
          (name === 'three'
            ? // The release number of three.js is the minor version of the package
              Number(versions?.majorAndMinor?.split('.', 2)[1])
            : versions?.major) || 0;
        return Array.from(
          {length: Math.max(0, installedVersion - earliestVersion + 1)},
          (_, i) => `${name}:${earliestVersion + i}` as const,
        );
      },
    ),
  ]);

  return [...new Set(capabilities)];
};

/**
 * The options of the rules ported from other plugins, the same as the `jsxA11y` and `react` configs
 * set for the original rules
 */
const PORTED_RULES_SETTINGS = {
  altText: {elements: ['img', 'object', 'area', 'input[type="image"]']},
  anchorAmbiguousText: {words: ['click here', 'here', 'link', 'a link', 'learn more']},
  anchorIsValid: {aspects: ['noHref', 'invalidHref']},
  checkedRequiresOnchangeOrReadonly: {ignoreMissingProperties: true},
  controlHasAssociatedLabel: {
    ignoreElements: ['audio', 'canvas', 'embed', 'input', 'textarea', 'tr', 'video', 'th', 'td'],
    ignoreRoles: [
      'grid',
      'listbox',
      'menu',
      'menubar',
      'radiogroup',
      'row',
      'tablist',
      'toolbar',
      'tree',
      'treegrid',
    ],
  },
  displayName: {checkContextObjects: true},
  forbidElements: {forbid: objectKeysUnsafe(noRestrictedHtmlElementsDefault)},
  hookUseState: {allowDestructuredState: true},
  interactiveSupportsFocus: {
    // cspell:disable-next-line
    tabbable: ['button', 'checkbox', 'link', 'searchbox', 'spinbutton', 'switch', 'textbox'],
  },
  jsxBooleanValue: {mode: 'never'},
  jsxCurlyBracePresence: {props: 'never', children: 'never', propElementValues: 'always'},
  jsxFilenameExtension: {extensions: JSX_FILE_EXTENSIONS, ignoreFilesWithoutCode: true},
  jsxFragments: {mode: 'syntax'},
  jsxKey: {checkKeyMustBeforeSpread: true, warnOnDuplicates: true},
  jsxNoUselessFragment: {allowExpressions: true},
  jsxPascalCase: {allowNamespace: true},
  jsxPropsNoSpreading: {custom: 'ignore'},
  mouseEventsHaveKeyEvents: {
    hoverInHandlers: ['onMouseOver', 'onMouseEnter', 'onPointerOver', 'onPointerEnter'],
    hoverOutHandlers: ['onMouseOut', 'onMouseLeave', 'onPointerOut', 'onPointerLeave'],
  },
  noAutofocus: {ignoreNonDOM: true},
  noInteractiveElementToNoninteractiveRole: {tr: ['none', 'presentation'], canvas: ['img']},
  noNoninteractiveElementToInteractiveRole: {
    ul: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
    ol: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
    li: [
      'menuitem',
      'menuitemradio', // cspell:disable-line
      'menuitemcheckbox', // cspell:disable-line
      'option',
      'row',
      'tab',
      'treeitem',
    ],
    table: ['grid'],
    td: ['gridcell'],
    fieldset: ['radiogroup', 'presentation'],
  },
  noNoninteractiveTabindex: {tags: [], roles: ['tabpanel'], allowExpressionValues: true},
  noStaticElementInteractions: {
    allowExpressionValues: true,
    handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'],
  },
  noStringRefs: {noTemplateLiterals: true},
  noUnknownProperty: {requireDataLowercase: true},
  stateInConstructor: {mode: 'never'},
} satisfies ReactDoctorPluginSettings;

const DEFAULT_FILES = [GLOB_JS_TS_X] as const;

export default defineUnConfig<ReactDoctorEslintConfigOptions>('reactDoctor', {
  enabledBy: false,
  requires: {pluginLoadable: 'react-doctor'},
})((context, optionsRaw) => {
  const {packagesInfo} = context;

  const optionsResolved = assignDefaults(optionsRaw, {
    configNextJs: packagesInfo.next != null,
    configReactNative: packagesInfo['react-native'] != null || packagesInfo.expo != null,
    configTanstackStart: packagesInfo['@tanstack/react-start'] != null,
    configTanstackQuery: packagesInfo['@tanstack/query-core'] != null,
    configPreact: packagesInfo.preact != null,
  });

  const {configNextJs, configReactNative, configTanstackStart, configTanstackQuery, configPreact} =
    optionsResolved;

  const subConfigCapabilities = new Set(
    objectEntriesUnsafe({
      nextjs: configNextJs,
      'react-native': configReactNative,
      'tanstack-start': configTanstackStart,
      'tanstack-query': configTanstackQuery,
      preact: configPreact,
    } satisfies Record<SubConfigCapability, unknown>)
      .filter(([, options]) => options)
      .map(([capability]) => capability),
  );

  const userPluginSettings = context.getPluginSettings('react-doctor');
  const framework =
    userPluginSettings?.framework || detectFramework(context, subConfigCapabilities);
  const shopifyFlashListMajorVersion = configReactNative
    ? packagesInfo['@shopify/flash-list']?.versions.major
    : null;

  const isRemixOrReactRouterInstalled = [...REMIX_PACKAGES, ...REACT_ROUTER_PACKAGES].some(
    (packageName) => packagesInfo[packageName] != null,
  );

  const settings = {
    'react-doctor': {
      ...PORTED_RULES_SETTINGS,
      // The same as the `react` config sets for the original rule
      onlyExportComponents: {
        allowExportNames: [
          ...(isRemixOrReactRouterInstalled ? REMIX_AND_REACT_ROUTER_EXPORTS : []),
          ...(packagesInfo.next ? NEXT_EXPORTS : []),
        ],
        allowConstantExport: packagesInfo.vite != null,
      },
      framework,
      ...(shopifyFlashListMajorVersion != null && {shopifyFlashListMajorVersion}),
      ...userPluginSettings,
      capabilities: resolveArrayOrBooleanRecord(
        userPluginSettings?.capabilities,
        detectCapabilities(context, framework, subConfigCapabilities),
      ),
    } satisfies ReactDoctorPluginSettings,
  };

  const configBuilder = context.createConfigBuilder(optionsResolved, 'react-doctor');

  // Legend:
  // 🔴 - only in the `all` preset of the plugin
  // 🔁 - ported from another plugin and set up like the original rule in the `jsxA11y` or `react`
  // config

  const mainConfig = configBuilder?.addConfig([
    'react-doctor',
    {filesDefault: DEFAULT_FILES, settings},
  ]);

  mainConfig
    ?.markCategory('Accessibility')
    .addRule('alt-text', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('anchor-ambiguous-text', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('anchor-has-content', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('anchor-is-valid', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('anchor-target-exists', ERROR) /** @since 0.9.4 */
    .addRule('aria-activedescendant-has-tabindex', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('aria-braille-equivalent', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('aria-props', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('aria-proptypes', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('aria-role', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('aria-unsupported-elements', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('autocomplete-valid', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('base-ui-dialog-popup-requires-title', ERROR) /** @since 0.9.13 */
    .addRule('base-ui-field-requires-label', ERROR) /** @since 0.9.13 */
    .addRule('click-events-have-key-events', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('control-has-associated-label', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('data-table-requires-accessible-name', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('design-no-vague-button-label', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('details-requires-summary', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('dialog-has-accessible-name', ERROR) /** @since 0.5.7 */
    .addRule('empty-table-header', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('fieldset-requires-legend', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('heading-has-content', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('html-has-lang', OFF) /** @since 0.2.2 */ // 🔁
    .addRule('html-no-nested-interactive', ERROR) /** @since 0.2.10 */
    .addRule('html-xml-lang-mismatch', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('iframe-has-title', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('iframe-title-unique', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('img-redundant-alt', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('ink-valid-aria-semantics', ERROR) /** @since 0.8.2 */
    .addRule('interactive-supports-focus', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('label-has-associated-control', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('lang', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('loading-action-preserves-trigger', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('media-has-caption', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('mouse-events-have-key-events', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-access-key', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-all-caps-body-text', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-arbitrary-px-font-size', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-aria-hidden-on-body', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-aria-hidden-on-focusable', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('no-aria-invalid-without-description', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-assertive-status', ERROR) /** @since 0.8.2 */
    .addRule('no-autofocus', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('no-autoplay-without-muted', ERROR) /** @since 0.8.2 */
    .addRule('no-blocked-paste', ERROR) /** @since 0.8.2 */
    .addRule('no-controlled-selection-focus-effect', OFF) /** @since 0.9.4 */ // 🔴
    .addRule('no-cramped-container-padding', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-crushed-letter-spacing', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-disabled-zoom', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-distracting-elements', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-duplicate-static-id-reference', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-focus-in-animation-completion-handler', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('no-focusable-content-in-aria-hidden', ERROR) /** @since 0.8.2 */
    .addRule('no-focusable-content-in-role-text', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-gray-on-colored-background', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-hover-only-reveal', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-inert-pointer-affordance', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-interactive-element-to-noninteractive-role', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-invalid-progress-range', ERROR) /** @since 0.8.2 */
    .addRule('no-invisible-focus-control', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-justified-text', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-low-contrast-inline-style', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-multiple-main-landmarks', ERROR) /** @since 0.8.2 */
    .addRule('no-multiple-unlabeled-navigation-landmarks', ERROR) /** @since 0.8.2 */
    .addRule('no-noninteractive-element-interactions', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-noninteractive-element-to-interactive-role', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-noninteractive-tabindex', ERROR) /** @since 0.2.2 */ // 🔁
    // cspell:disable-next-line
    .addRule('no-nonresizable-textarea', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-outline-none', OFF) /** @since 0.2.0 */ // 🔴
    // cspell:disable-next-line
    .addRule('no-overwide-text-measure', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-placeholder-only-field', ERROR) /** @since 0.8.2 */
    .addRule('no-pointer-disabled-enabled-control', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-presentation-role-conflict', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-reduced-motion-content-removal', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('no-redundant-roles', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-responsive-hidden-accessible-name', ERROR) /** @since 0.9.1 */
    .addRule('no-server-side-image-map', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-skipped-heading-level', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-small-form-control-text', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-smooth-scroll-without-reduced-motion', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-static-element-interactions', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-tight-body-leading', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-tiny-text', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-transitioned-composite-widget-state', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('no-transitioned-focus-ring', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-undersized-icon-button', OFF) /** @since 0.8.2 */ // 🔴
    // cspell:disable-next-line
    .addRule('no-ungated-tailwind-animation', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-uninformative-aria-label', ERROR) /** @since 0.8.2 */
    .addRule('prefer-html-dialog', ERROR) /** @since 0.2.10 */
    .addRule('prefer-tag-over-role', OFF) /** @since 0.2.2 */ // 🔁
    .addRule('radio-input-missing-name', ERROR) /** @since 0.8.2 */
    .addRule('radix-dialog-content-requires-title', ERROR) /** @since 0.9.13 */
    .addRule('react-aria-dialog-requires-heading', ERROR) /** @since 0.9.13 */
    .addRule('role-button-requires-complete-keyboard-activation', ERROR) /** @since 0.8.2 */
    .addRule('role-has-required-aria-props', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('role-supports-aria-props', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('scope', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('shadcn-dialog-content-requires-title', ERROR) /** @since 0.9.13 */
    .addRule('shadcn-form-item-requires-label', ERROR) /** @since 0.9.13 */
    .addRule('shadcn-icon-button-requires-label', ERROR) /** @since 0.9.13 */
    .addRule('tabindex-no-positive', ERROR); /** @since 0.2.2 */ // 🔁

  mainConfig
    ?.markCategory('Bugs')
    .addRule('base-ui-tabs-tab-requires-list', ERROR) /** @since 0.9.13 */
    .addRule('button-has-type', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('checked-requires-onchange-or-readonly', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('class-component-missing-component-will-unmount-teardown', ERROR) /** @since 0.8.2 */
    .addRule('debounce-no-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('effect-listener-cleanup-mismatch', ERROR) /** @since 0.7.4 */
    .addRule('effect-listener-cleanup-reference-mismatch', ERROR) /** @since 0.8.2 */
    .addRule('effect-needs-cleanup', ERROR) /** @since 0.2.0 */
    .addRule('effect-observer-needs-disconnect', ERROR) /** @since 0.8.2 */
    .addRule('effect-raf-loop-needs-cancel', ERROR) /** @since 0.8.2 */
    .addRule('effect-remove-listener-inline-handler', ERROR) /** @since 0.8.2 */
    .addRule('exhaustive-deps', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('form-control-requires-name', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('forwarded-set-state-in-effect', OFF) /** @since 0.9.21 */ // 🔴
    .addRule('hook-import-rename-loses-use-prefix', ERROR) /** @since 0.8.2 */
    .addRule('html-label-has-single-control', ERROR) /** @since 0.8.2 */
    .addRule('html-no-invalid-paragraph-child', ERROR) /** @since 0.2.10 */
    .addRule('html-no-invalid-table-nesting', ERROR) /** @since 0.2.10 */
    .addRule('html-no-nested-form', ERROR) /** @since 0.8.2 */
    .addRule('ink-ctrl-c-handler-requires-exit-option', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-bare-process-exit', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-direct-raw-mode', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-dom-host-elements', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-dom-router', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-focus-in-render', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-layout-inside-text', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-live-hooks-in-render-to-string', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-measure-element-in-render', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-multiple-static', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-raw-text', ERROR) /** @since 0.8.2 */
    .addRule('ink-no-repeated-render', ERROR) /** @since 0.8.2 */
    .addRule('ink-prefer-use-paste', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('ink-static-is-append-only', ERROR) /** @since 0.8.2 */
    .addRule('ink-static-requires-key', ERROR) /** @since 0.8.2 */
    .addRule('ink-use-reactive-window-size', ERROR) /** @since 0.8.2 */
    .addRule('ink-use-string-width-for-cursor', ERROR) /** @since 0.8.2 */
    .addRule('ink-use-suspend-terminal', ERROR) /** @since 0.8.2 */
    .addRule('jotai-derived-atom-returns-fresh-object', ERROR) /** @since 0.2.10 */
    .addRule('jotai-select-atom-in-render-body', ERROR) /** @since 0.2.10 */
    .addRule('jotai-tq-use-raw-query-atom', ERROR) /** @since 0.2.10 */
    .addRule('jsx-key', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-no-comment-textnodes', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-no-duplicate-props', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-no-undef', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-numeric-and-leaked-render', ERROR) /** @since 0.8.2 */
    .addRule('jsx-props-no-spread-multi', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('mobx-no-make-auto-observable-in-inheritance', ERROR) /** @since 0.8.2 */
    .addRule('mobx-no-observer-wrapped-memo', ERROR) /** @since 0.8.2 */
    .addRule('mobx-reaction-disposer-discarded', ERROR) /** @since 0.8.2 */
    .addRule('motion-animate-presence-must-outlive-child', ERROR) /** @since 0.8.2 */
    .addRule('motion-animate-presence-requires-key', ERROR) /** @since 0.8.2 */
    .addRule('motion-animate-presence-wait-single-child', ERROR) /** @since 0.8.2 */
    .addRule('motion-create-in-render', ERROR) /** @since 0.8.2 */
    .addRule('motion-drag-axis-constraint-mismatch', ERROR) /** @since 0.8.2 */
    .addRule('motion-imperative-animation-in-render', ERROR) /** @since 0.8.2 */
    .addRule('motion-keyframe-times-mismatch', ERROR) /** @since 0.8.2 */
    .addRule('motion-layout-on-inline-element', ERROR) /** @since 0.8.2 */
    .addRule('motion-unstable-layout-id-in-iteration', ERROR) /** @since 0.8.2 */
    .addRule('motion-use-transform-range-length', ERROR) /** @since 0.8.2 */
    .addRule('motion-value-subscription-in-render', ERROR) /** @since 0.8.2 */
    .addRule('no-adjust-state-on-prop-change', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-arithmetic-on-optional-chained-operand', ERROR) /** @since 0.8.2 */
    .addRule('no-array-find-result-member-access-without-guard', ERROR) /** @since 0.8.2 */
    // Checks the same as `react-doctor/no-array-index-key`, so it gets the severity of its original
    .addRule('no-array-index-as-key', WARNING) /** @since 0.2.0 */
    .addRule('no-array-index-deref-without-bounds-or-empty-guard', ERROR) /** @since 0.8.2 */
    .addRule('no-async-effect-callback', ERROR) /** @since 0.5.7 */
    .addRule('no-async-event-handler-without-reentry-guard', ERROR) /** @since 0.8.2 */
    .addRule('no-boolean-toggle-without-functional-update', ERROR) /** @since 0.8.2 */
    .addRule('no-broken-image-source', ERROR) /** @since 0.8.2 */
    .addRule('no-call-component-as-function', ERROR) /** @since 0.5.7 */
    .addRule('no-chain-state-updates', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-clipped-overlay', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-collapse-request-error-to-empty-state', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('no-collapsed-literal-or-chain-as-value', ERROR) /** @since 0.8.2 */
    .addRule('no-conflicting-spring-options', ERROR) /** @since 0.8.2 */
    .addRule('no-controlled-input-value-without-state-update', ERROR) /** @since 0.8.2 */
    .addRule('no-create-context-in-render', ERROR) /** @since 0.2.12 */
    .addRule('no-create-object-url-in-render', ERROR) /** @since 0.8.2 */
    .addRule('no-create-ref-in-function-component', ERROR) /** @since 0.5.7 */
    .addRule('no-create-store-in-render', ERROR) /** @since 0.2.12 */
    .addRule('no-danger-with-children', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-deprecated-keyboard-event-keycode-which', ERROR) /** @since 0.8.2 */
    .addRule('no-derived-state', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-derived-state-effect', ERROR) /** @since 0.2.0 */
    .addRule('no-derived-useState', ERROR) /** @since 0.2.0 */
    .addRule('no-did-mount-set-state', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('no-did-update-set-state', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('no-direct-mutation-state', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-direct-state-mutation', ERROR) /** @since 0.2.0 */
    .addRule('no-document-start-view-transition', ERROR) /** @since 0.2.0 */
    .addRule('no-effect-chain', ERROR) /** @since 0.2.0 */
    .addRule('no-effect-event-handler', ERROR) /** @since 0.2.0 */
    .addRule('no-effect-event-in-deps', ERROR) /** @since 0.2.0 */
    .addRule('no-effect-with-fresh-deps', ERROR) /** @since 0.2.12 */
    .addRule('no-effect-wrapper-discards-callback-cleanup-return', ERROR) /** @since 0.8.2 */
    .addRule('no-enter-submit-without-ime-composition-guard', ERROR) /** @since 0.8.2 */
    .addRule('no-event-handler', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-event-trigger-state', ERROR) /** @since 0.2.0 */
    .addRule('no-fetch-in-effect', ERROR) /** @since 0.2.0 */
    .addRule('no-fetch-response-used-without-status-check', ERROR) /** @since 0.8.2 */
    .addRule('no-fill-map-element-as-key', ERROR) /** @since 0.8.2 */
    .addRule('no-find-dom-node', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-fixed-inside-transformed-ancestor', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-floating-then-in-jsx-handler', ERROR) /** @since 0.8.2 */
    .addRule('no-hydration-branch-on-browser-global', ERROR) /** @since 0.7.5 */
    .addRule('no-impure-call-at-module-scope', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-impure-state-updater', ERROR) /** @since 0.7.5 */
    .addRule('no-indeterminate-attribute', ERROR) /** @since 0.7.4 */
    .addRule('no-inert-sticky-position', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-initialize-state', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-is-mounted', ERROR) /** @since 0.2.2 */ // 🔁
    // cspell:disable-next-line
    .addRule('no-legacy-class-lifecycles', ERROR) /** @since 0.2.0 */
    .addRule('no-legacy-context-api', ERROR) /** @since 0.2.0 */
    .addRule('no-loading-flag-reset-outside-finally', ERROR) /** @since 0.8.2 */
    .addRule('no-locale-format-in-render', ERROR) /** @since 0.7.3 */
    .addRule('no-match-media-in-state-initializer', ERROR) /** @since 0.7.4 */
    .addRule('no-mirror-prop-effect', ERROR) /** @since 0.2.0 */
    .addRule('no-mixed-srcset-descriptors', ERROR) /** @since 0.8.2 */
    .addRule('no-mutable-in-deps', ERROR) /** @since 0.2.0 */
    .addRule('no-mutate-queried-dom-node-in-component', ERROR) /** @since 0.8.2 */
    .addRule('no-mutate-then-set-or-return-same-reference', ERROR) /** @since 0.8.2 */
    .addRule('no-mutating-array-method-on-prop-or-hook-result', ERROR) /** @since 0.8.2 */
    .addRule('no-mutating-reducer-state', ERROR) /** @since 0.2.7 */
    .addRule('no-namespace', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-nested-component-definition', ERROR) /** @since 0.2.0 */
    .addRule('no-non-literal-selector-query-without-try-catch', ERROR) /** @since 0.8.2 */
    .addRule('no-non-null-assertion-on-maybe-undefined-result', ERROR) /** @since 0.8.2 */
    .addRule('no-nondeterministic-id-value-in-render-body', ERROR) /** @since 0.8.2 */
    .addRule('no-nullish-coalescing-arithmetic-precedence', ERROR) /** @since 0.8.2 */
    .addRule('no-object-keys-values-entries-on-maybe-undefined', ERROR) /** @since 0.8.2 */
    .addRule('no-object-or-array-coerced-to-string-in-template-literal', ERROR) /** @since 0.8.2 */
    .addRule('no-pass-data-to-parent', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-pass-live-state-to-parent', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-passive-request-owner-ref', OFF) /** @since 0.9.4 */ // 🔴
    .addRule('no-predicate-function-reference-in-boolean-position', ERROR) /** @since 0.8.2 */
    .addRule('no-prevent-default', ERROR) /** @since 0.2.0 */
    .addRule('no-promise-then-side-effect-in-effect-without-catch', ERROR) /** @since 0.8.2 */
    .addRule('no-prop-callback-in-effect', ERROR) /** @since 0.2.0 */
    .addRule('no-prop-callback-in-render', ERROR) /** @since 0.7.5 */
    .addRule('no-random-key', ERROR) /** @since 0.2.12 */
    .addRule('no-ref-callback-cleanup-before-react-19', ERROR) /** @since 0.8.0 */
    .addRule('no-ref-current-in-render', ERROR) /** @since 0.7.5 */
    .addRule('no-render-return-value', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-reset-all-state-on-prop-change', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-self-updating-effect', ERROR) /** @since 0.2.12 */
    .addRule('no-set-state-after-await-in-effect', ERROR) /** @since 0.8.2 */
    .addRule('no-set-state-in-render', ERROR) /** @since 0.2.0 */
    .addRule('no-side-effect-in-state-updater-function', ERROR) /** @since 0.8.2 */
    .addRule('no-spread-props-over-defaults-clobbers-with-undefined', ERROR) /** @since 0.8.2 */
    .addRule('no-stale-timer-ref', ERROR) /** @since 0.7.3 */
    .addRule('no-static-motion-config-never', ERROR) /** @since 0.8.2 */
    .addRule('no-string-false-on-boolean-attribute', ERROR) /** @since 0.5.7 */
    .addRule('no-string-refs', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-this-in-sfc', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-uncontrolled-input', ERROR) /** @since 0.2.0 */
    .addRule('no-unescaped-dynamic-string-in-regexp', ERROR) /** @since 0.8.2 */
    .addRule('no-unescaped-entities', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('no-unguarded-browser-global-at-module-scope', ERROR) /** @since 0.8.2 */
    .addRule('no-unguarded-browser-global-in-render-or-hook-init', ERROR) /** @since 0.7.5 */
    .addRule('no-unguarded-numeric-input-parse', ERROR) /** @since 0.8.2 */
    .addRule('no-unguarded-throwing-parse-call', ERROR) /** @since 0.8.2 */
    .addRule('no-unknown-property', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-unowned-async-error-clear', ERROR) /** @since 0.9.4 */
    .addRule('no-unsafe', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('no-unsafe-json-parse', ERROR) /** @since 0.8.2 */
    .addRule('no-whole-object-default-losing-per-key-defaults', ERROR) /** @since 0.8.2 */
    .addRule('no-whole-object-dep-with-member-reads', ERROR) /** @since 0.8.2 */
    .addRule('no-will-update-set-state', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('pointer-capture-needs-cancel-handler', ERROR) /** @since 0.8.2 */
    .addRule('prefer-use-effect-event', ERROR) /** @since 0.2.0 */
    .addRule('prefer-use-sync-external-store', ERROR) /** @since 0.2.0 */
    .addRule('prefer-useReducer', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('r3f-no-advancing-clock-in-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-async-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-dispose-loader-cache', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-duplicate-primitive-object', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-extend-in-render', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-fresh-portal-container', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-ignored-basic-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-ignored-linewidth', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-imperative-attach-of-managed-ref', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-mutate-loader-cache', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-mutate-uniform-prop-source-in-use-frame', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-mutating-pointer-event-data', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-normalized-float-buffer-attribute', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-null-loader-input', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-object-pointer-capture', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-shadows-on-unsupported-light', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-use-frame-dependency-array', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-animation-mixer-update', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-data-texture-update', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-environment-for-metal', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-frame-delta', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-global-effect-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-instanced-buffer-update', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-lighting-for-pbr', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-lit-material-normals', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-position-buffer-update', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-projection-matrix-update', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-render-target-reset', ERROR); /** @since 0.9.12 */

  mainConfig
    ?.addRule('r3f-require-render-with-positive-priority', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-root-unmount', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-shadows-enabled', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-transparent-for-opacity', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-uv-for-texture-map', ERROR) /** @since 0.9.12 */
    .addRule('r3f-texture-repeat-requires-wrapping', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-buffer-attribute-array-length', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-buffer-attribute-item-size', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-fog-parameters', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-material-opacity', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-orthographic-camera', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-pbr-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-perspective-camera', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-physical-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-raycaster-range', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-shadow-map-size', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-spot-light-properties', ERROR) /** @since 0.9.12 */
    .addRule('r3f-valid-texture-color-space', ERROR) /** @since 0.9.12 */
    .addRule('r3f-webgpu-canvas-prop-compatibility', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-no-gl-state', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-no-high-precision-instancing', ERROR) /** @since 0.9.12 */
    .addRule('r3f-webgpu-no-js-uniform-branch', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-no-legacy-effect-composer', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-no-legacy-material-api', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-no-unregistered-pipeline-pass', ERROR) /** @since 0.8.2 */
    .addRule('r3f-webgpu-require-async-init', ERROR) /** @since 0.9.12 */
    .addRule('radix-tabs-trigger-requires-list', ERROR) /** @since 0.9.13 */
    .addRule('react-in-jsx-scope', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('react-router-descendant-routes-require-splat', ERROR) /** @since 0.8.2 */
    .addRule('react-router-guard-aborted-handle-error', ERROR) /** @since 0.8.2 */
    .addRule('react-router-internal-route-anchor', ERROR) /** @since 0.8.2 */
    .addRule('react-router-nested-route-requires-outlet', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-catch-middleware-next', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-client-module-in-server-render', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-duplicate-route-id', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-empty-leaf-route', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-invalid-absolute-child-path', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-invalid-lazy-route-properties', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-invalid-splat-path', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-loader-request-body', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-middleware-response-body-consumption', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-multiple-blockers', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-multiple-middleware-next', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-multiple-set-search-params-in-tick', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-navigate-in-render', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-nested-router', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-redirect-in-try-catch', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-route-module-environment-suffix', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-router-in-render', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-session-mutation-in-loader', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-static-cookie-expires', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-unsynchronized-search-params-mutation', ERROR) /** @since 0.8.2 */
    .addRule('react-router-no-use-loader-data-in-error-ui', ERROR) /** @since 0.8.2 */
    .addRule('react-router-require-root-error-boundary', ERROR) /** @since 0.8.2 */
    .addRule('react-router-resource-link-requires-reload', ERROR) /** @since 0.8.2 */
    .addRule('react-router-return-navigation-promise-in-transition', ERROR) /** @since 0.8.2 */
    .addRule('react-router-server-middleware-return-response', ERROR) /** @since 0.8.2 */
    .addRule('react-router-session-mutation-requires-commit', ERROR) /** @since 0.8.2 */
    .addRule('react-router-valid-route-object', ERROR) /** @since 0.8.2 */
    .addRule('remotion-calculate-metadata-fetch-signal', ERROR) /** @since 0.8.2 */
    .addRule('remotion-deterministic-randomness', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-css-animation', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-css-transition', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-css-url-assets', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-module-scope-delay-render', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-native-media-elements', ERROR) /** @since 0.8.2 */
    .addRule('remotion-no-next-image', ERROR) /** @since 0.8.2 */
    .addRule('remotion-stable-delay-render-handle', ERROR) /** @since 0.8.2 */
    .addRule('rendering-conditional-render', ERROR) /** @since 0.2.0 */
    .addRule('rendering-hydration-mismatch-time', ERROR) /** @since 0.2.0 */
    .addRule('require-render-return', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('rerender-dependencies', ERROR) /** @since 0.2.0 */
    .addRule('rules-of-hooks', ERROR) /** @since 0.2.2 */ // 🔁
    // cspell:disable-next-line
    .addRule('server-after-nonblocking', ERROR) /** @since 0.2.0 */
    .addRule('server-auth-actions', ERROR) /** @since 0.2.0 */
    .addRule('server-cache-with-object-literal', ERROR) /** @since 0.2.0 */
    // cspell:disable-next-line
    .addRule('server-dedup-props', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('server-fetch-without-revalidate', ERROR) /** @since 0.2.0 */
    .addRule('server-hoist-static-io', ERROR) /** @since 0.2.0 */
    .addRule('server-no-mutable-module-state', ERROR) /** @since 0.2.0 */
    .addRule('server-sequential-independent-await', ERROR) /** @since 0.2.0 */
    .addRule('shadcn-command-item-state-variant-requires-value', ERROR) /** @since 0.9.13 */
    .addRule('shadcn-input-group-no-raw-controls', ERROR) /** @since 0.9.13 */
    .addRule('shadcn-tabs-trigger-requires-list', ERROR) /** @since 0.8.2 */
    .addRule('style-prop-object', OFF) /** @since 0.2.2 */ // 🔁
    .addRule(
      'styled-components-non-transient-custom-prop-on-intrinsic-element',
      ERROR,
    ) /** @since 0.8.2 */
    .addRule('tanstack-form-on-submit-requires-prevent-default', ERROR) /** @since 0.9.13 */
    .addRule('tanstack-table-no-unstable-data-or-columns', ERROR) /** @since 0.9.13 */
    .addRule('tanstack-virtual-measure-element-requires-data-index', ERROR) /** @since 0.9.13 */
    .addRule('three-effect-composer-output-pass-last', ERROR) /** @since 0.9.12 */
    .addRule('three-effect-composer-require-size-on-resize', ERROR) /** @since 0.9.12 */
    .addRule('three-gpu-computation-handle-init-error', ERROR) /** @since 0.9.12 */
    .addRule('three-gpu-computation-require-init-before-compute', ERROR) /** @since 0.9.12 */
    .addRule('three-gpu-computation-valid-variable-name', ERROR) /** @since 0.9.12 */
    .addRule('three-no-async-animation-loop', ERROR) /** @since 0.9.0 */
    .addRule('three-no-ignored-basic-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('three-no-ignored-linewidth', ERROR) /** @since 0.9.12 */
    .addRule('three-no-normalized-float-buffer-attribute', ERROR) /** @since 0.9.12 */
    .addRule('three-no-shadows-on-unsupported-light', ERROR) /** @since 0.9.12 */
    .addRule('three-on-before-compile-require-program-cache-key', ERROR) /** @since 0.9.2 */
    .addRule('three-prefer-set-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-raw-shader-require-fragment-float-precision', ERROR) /** @since 0.9.2 */
    .addRule('three-raw-shader-require-glsl3-version', ERROR) /** @since 0.9.2 */
    .addRule('three-require-animation-mixer-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('three-require-animation-mixer-update', ERROR) /** @since 0.9.12 */
    .addRule('three-require-camera-aspect-on-resize', ERROR) /** @since 0.9.12 */
    .addRule('three-require-controls-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('three-require-controls-update', ERROR) /** @since 0.9.12 */
    .addRule('three-require-data-texture-update', ERROR) /** @since 0.9.12 */
    .addRule('three-require-environment-for-metal', ERROR) /** @since 0.9.12 */
    .addRule('three-require-frame-delta', ERROR) /** @since 0.9.0 */
    .addRule('three-require-gpu-computation-cleanup', ERROR) /** @since 0.9.12 */
    .addRule('three-require-instanced-buffer-update', ERROR) /** @since 0.9.0 */
    .addRule('three-require-ktx2-detect-support', ERROR) /** @since 0.9.12 */
    .addRule('three-require-lighting-for-pbr', ERROR) /** @since 0.9.12 */
    .addRule('three-require-lit-material-normals', ERROR) /** @since 0.9.12 */
    .addRule('three-require-loader-error-handling', ERROR) /** @since 0.9.12 */
    .addRule('three-require-position-buffer-update', ERROR) /** @since 0.9.12 */
    .addRule('three-require-postprocessing-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('three-require-projection-matrix-update', ERROR) /** @since 0.9.0 */
    .addRule('three-require-render-in-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-require-render-target-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('three-require-render-target-reset', ERROR) /** @since 0.9.12 */
    .addRule('three-require-renderer-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('three-require-renderer-dom-attachment', ERROR) /** @since 0.9.12 */
    .addRule('three-require-renderer-size', ERROR) /** @since 0.9.12 */
    .addRule('three-require-shadows-enabled', ERROR) /** @since 0.9.12 */
    .addRule('three-require-texture-update-after-wrapping-change', ERROR) /** @since 0.9.12 */
    .addRule('three-require-transparent-for-opacity', ERROR) /** @since 0.9.12 */
    .addRule('three-require-uv-for-texture-map', ERROR) /** @since 0.9.12 */
    .addRule('three-require-worker-loader-cleanup', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-no-constant-out-of-bounds-index', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-derivatives-in-nonuniform-flow', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-glsl1-syntax-with-glsl3', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-no-invalid-clamp-bounds', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-invalid-constant-bit-operations', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-invalid-constant-math', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-invalid-smoothstep-edges', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-redeclared-builtins', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-reserved-identifiers', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-no-version-directive', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-require-compatible-uniform-values', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-require-fragment-output-on-all-paths', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-require-matching-uniforms', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-require-matching-varyings', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-require-position-on-all-paths', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-require-uniform-bindings', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-valid-global-initializers', ERROR) /** @since 0.9.12 */
    .addRule('three-shader-valid-uniform-definitions', ERROR) /** @since 0.9.12 */
    .addRule('three-texture-repeat-requires-wrapping', ERROR) /** @since 0.9.12 */
    .addRule('three-tsl-no-js-uniform-branch', ERROR) /** @since 0.9.0 */
    .addRule('three-valid-buffer-attribute-array-length', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-buffer-attribute-item-size', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-data-texture-data-length', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-data-texture-dimensions', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-fog-parameters', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-gpu-computation-dimensions', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-material-opacity', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-orthographic-camera', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-pbr-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-perspective-camera', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-physical-material-properties', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-raycaster-range', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-shadow-map-size', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-spot-light-properties', ERROR) /** @since 0.9.12 */
    .addRule('three-valid-texture-color-space', ERROR) /** @since 0.9.12 */
    .addRule('three-webgpu-no-high-precision-instancing', ERROR) /** @since 0.9.12 */
    .addRule('three-webgpu-no-legacy-effect-composer', ERROR) /** @since 0.9.0 */
    .addRule('three-webgpu-no-legacy-material-api', ERROR) /** @since 0.9.0 */
    .addRule('three-webgpu-require-init-before-sync-operation', ERROR) /** @since 0.9.12 */
    .addRule('valtio-no-proxy-read-in-render', ERROR) /** @since 0.8.2 */
    .addRule('valtio-no-snapshot-in-callback', ERROR) /** @since 0.8.2 */
    .addRule('void-dom-elements-no-children', ERROR) /** @since 0.2.2 */ // 🔁
    // cspell:disable-next-line
    .addRule('waapi-animation-in-render', ERROR) /** @since 0.8.2 */
    .addRule('web-animation-offsets-valid', ERROR) /** @since 0.8.2 */
    .addRule('zustand-no-get-during-initialization', ERROR) /** @since 0.8.2 */
    .addRule('zustand-no-mutating-state', ERROR) /** @since 0.8.2 */
    .addRule('zustand-no-whole-store-destructure', ERROR); /** @since 0.8.2 */

  mainConfig
    ?.markCategory('Maintainability')
    .addRule('design-no-redundant-padding-axes', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('design-no-redundant-size-axes', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('design-no-space-on-flex-children', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('display-name', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('forbid-component-props', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('forbid-dom-props', OFF) /** @since 0.2.2 */ // 🔁
    .addRule('forbid-elements', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('forward-ref-uses-ref', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('hook-use-state', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-boolean-value', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-curly-brace-presence', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-filename-extension', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-fragments', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-handler-names', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-max-depth', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-no-useless-fragment', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-pascal-case', WARNING) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('jsx-props-no-spreading', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('no-auto-scrolling-content', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-clone-element', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('no-dark-mode-glow', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-decorative-blur-orb', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-decorative-grid-background', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-decorative-pulse', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-decorative-radial-spotlight', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-default-props', ERROR) /** @since 0.2.0 */
    .addRule('no-deprecated-tailwind-class', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-dynamic-tailwind-class-fragment', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-emoji-heading-decoration', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-empty-card-shell', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-excessive-card-surfaces', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-excessive-centered-copy', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-excessive-font-families', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-excessive-pill-treatment', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-fake-browser-chrome', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-flat-page-type-scale', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-full-viewport-width', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-generic-handler-names', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-generic-marketing-copy', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-generic-purple-blue-icon-gradient', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-giant-component', ERROR) /** @since 0.2.0 */
    .addRule('no-gradient-text', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-hairline-border-wide-shadow', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-high-complexity-react-function', ERROR) /** @since 0.9.13 */
    .addRule('no-image-hover-transform', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-inline-exhaustive-style', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-inline-hoc-on-component', ERROR) /** @since 0.8.2 */
    .addRule('no-layout-shifting-interaction-state', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-manufactured-contrast-copy', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-mixed-animation-owners', OFF) /** @since 0.9.1 */ // 🔴
    .addRule('no-mixed-icon-libraries', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-nested-card-surface', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-overloaded-hover-state', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-oversized-long-heading', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-pill-navigation-count', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-placeholder-persona-copy', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-prop-types', OFF) /** @since 0.2.12 */ // 🔴
    .addRule('no-pulsing-status-dot', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-pure-black-shadow', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-radial-halo', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-react-children', OFF) /** @since 0.2.2 */ // 🔴
    .addRule('no-react-dom-deprecated-apis', ERROR) /** @since 0.2.0 */
    .addRule('no-react19-deprecated-apis', ERROR) /** @since 0.2.0 */
    .addRule('no-redundant-display-class', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-redundant-should-component-update', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-redundant-title-tooltip', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-render-in-render', ERROR) /** @since 0.2.0 */
    .addRule('no-repeated-container-text', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-repeated-emoji-tiles', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeated-glass-surfaces', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeated-hover-scale', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeated-kicker-labels', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeated-placeholder-navigation', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeated-section-shells', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-repeating-gradient-decoration', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-set-state', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('no-shape-assembled-illustration', OFF) /** @since 0.9.2 */ // 🔴
    .addRule('no-side-tab-border', OFF) /** @since 0.2.0 */ // 🔴
    // cspell:disable-next-line
    .addRule('no-svg-currentcolor-with-fill-class', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-symmetric-text-button-padding', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-tight-all-caps-heading', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-tight-display-tracking', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-tiny-uppercase-tracked-label', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-uniform-feature-card-grid', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-uppercase-mono-label', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-uppercase-tracked-navigation-label', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-wide-letter-spacing', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-z-index-9999', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('only-export-components', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('prefer-dvh-over-vh', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('prefer-es6-class', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('prefer-function-component', OFF) /** @since 0.2.2 */ // 🔴
    .addRule('prefer-module-scope-pure-function', OFF) /** @since 0.2.12 */ // 🔴
    .addRule('prefer-module-scope-static-value', OFF) /** @since 0.2.12 */ // 🔴
    .addRule('prefer-tabular-numeric-data', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('prefer-truncate-shorthand', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('r3f-no-internal-imports', ERROR) /** @since 0.8.2 */
    .addRule('react-router-v8-no-meta-data-field', ERROR) /** @since 0.8.2 */
    .addRule('react-router-v8-no-react-router-dom-import', ERROR) /** @since 0.8.2 */
    .addRule('react-router-v8-no-removed-future-flags', ERROR) /** @since 0.8.2 */
    .addRule('require-autoplay-video-poster', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('require-scale-reveal-transform-origin', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('self-closing-comp', OFF) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('state-in-constructor', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('styled-components-duplicate-css-property-in-block', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('zod-v4-no-deprecated-error-apis', ERROR) /** @since 0.2.12 */
    .addRule('zod-v4-no-deprecated-error-customization', ERROR) /** @since 0.2.12 */
    .addRule('zod-v4-no-deprecated-schema-apis', ERROR) /** @since 0.2.12 */
    .addRule('zod-v4-prefer-top-level-string-formats', OFF); /** @since 0.2.12 */ // 🔴

  mainConfig
    ?.markCategory('Performance')
    .addRule('advanced-event-handler-refs', ERROR) /** @since 0.2.0 */
    .addRule('async-await-in-loop', ERROR) /** @since 0.2.0 */
    .addRule('async-defer-await', ERROR) /** @since 0.2.0 */
    .addRule('async-parallel', ERROR) /** @since 0.2.0 */
    .addRule('client-passive-event-listeners', ERROR) /** @since 0.2.0 */
    // cspell:disable-next-line
    .addRule('context-provider-value-from-unmemoized-local-literal', ERROR) /** @since 0.8.2 */
    .addRule('ink-prefer-use-animation', ERROR) /** @since 0.8.2 */
    .addRule('js-async-reduce-without-awaited-acc', ERROR) /** @since 0.2.10 */
    .addRule('js-batch-dom-css', ERROR) /** @since 0.2.0 */
    .addRule('js-cache-property-access', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('js-cache-storage', ERROR) /** @since 0.2.0 */
    .addRule('js-combine-iterations', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('js-flatmap-filter', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('js-hoist-intl', ERROR) /** @since 0.2.0 */
    .addRule('js-hoist-regexp', ERROR) /** @since 0.2.0 */
    .addRule('js-index-maps', ERROR) /** @since 0.2.0 */
    .addRule('js-length-check-first', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('js-min-max-loop', ERROR) /** @since 0.2.0 */
    .addRule('js-set-map-lookups', ERROR) /** @since 0.2.0 */
    .addRule('jsx-no-constructed-context-values', WARNING) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-no-jsx-as-prop', ERROR) /** @since 0.2.2 */
    .addRule('jsx-no-new-array-as-prop', ERROR) /** @since 0.2.2 */
    .addRule('jsx-no-new-function-as-prop', ERROR) /** @since 0.2.2 */
    .addRule('jsx-no-new-object-as-prop', ERROR) /** @since 0.2.2 */
    .addRule('motion-value-constructor-in-render', ERROR) /** @since 0.8.2 */
    // Covered by `react-doctor/no-array-index-as-key`
    .addRule('no-array-index-key', OFF) /** @since 0.2.2 */ // 🔴
    .addRule('no-barrel-import', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-create-object-url-without-revoke', ERROR) /** @since 0.8.2 */
    .addRule('no-document-write', ERROR) /** @since 0.5.7 */
    .addRule('no-dynamic-import-path', ERROR) /** @since 0.2.0 */
    .addRule('no-eager-new-in-use-state-initializer', ERROR) /** @since 0.8.2 */
    .addRule('no-ease-in-motion', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-excessive-motion-stagger', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-flush-sync', ERROR) /** @since 0.2.0 */
    .addRule('no-full-lodash-import', ERROR) /** @since 0.2.0 */
    .addRule('no-global-css-variable-animation', ERROR) /** @since 0.2.0 */
    // cspell:disable-next-line
    .addRule('no-img-lazy-with-high-fetchpriority', ERROR) /** @since 0.5.7 */
    .addRule('no-img-without-dimensions', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-inline-bounce-easing', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-inline-prop-on-memo-component', ERROR) /** @since 0.2.0 */
    .addRule('no-json-parse-stringify-clone', ERROR) /** @since 0.5.7 */
    .addRule('no-large-animated-blur', ERROR) /** @since 0.2.0 */
    .addRule('no-layout-property-animation', ERROR) /** @since 0.2.0 */
    .addRule('no-layout-transition-inline', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-long-transition-duration', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-moment', ERROR) /** @since 0.2.0 */
    .addRule('no-permanent-will-change', ERROR) /** @since 0.2.0 */
    .addRule('no-spread-accumulator-in-reduce', ERROR) /** @since 0.8.2 */
    .addRule('no-srcset-without-sizes', ERROR) /** @since 0.8.2 */
    .addRule('no-sync-xhr', ERROR) /** @since 0.5.7 */
    .addRule('no-tailwind-layout-transition', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('no-transition-all', ERROR) /** @since 0.2.0 */
    .addRule('no-unbounded-animation-frame-loop', OFF) /** @since 0.8.2 */ // 🔴
    // cspell:disable-next-line
    .addRule('no-undeferred-third-party', ERROR) /** @since 0.2.0 */
    .addRule('no-unstable-nested-components', ERROR) /** @since 0.2.2 */ // 🔁
    // cspell:disable-next-line
    .addRule('no-unthrottled-scroll-mutation', ERROR) /** @since 0.8.2 */
    // cspell:disable-next-line
    .addRule('no-usememo-simple-expression', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('prefer-dynamic-import', ERROR) /** @since 0.2.0 */
    .addRule('prefer-motion-transform-property', OFF) /** @since 0.8.2 */ // 🔴
    .addRule('prefer-stable-empty-fallback', ERROR) /** @since 0.2.12 */
    .addRule('r3f-cap-device-pixel-ratio', ERROR) /** @since 0.8.2 */
    .addRule('r3f-limit-shadowed-point-lights', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-allocation-in-pointer-move', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-clone-in-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-compile-in-use-frame', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-deep-use-three-selector', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-extend-three-namespace', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-fresh-use-three-selector', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-inline-primitive-object', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-inline-resource-prop', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-manual-canvas-resize', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-new-in-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-recursive-raf-with-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-shader-configuration-mutation-in-use-frame', ERROR) /** @since 0.9.12 */
    .addRule('r3f-no-state-in-pointer-move', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-state-in-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-sync-readback-in-use-frame', ERROR) /** @since 0.8.2 */
    .addRule('r3f-no-unstable-args', ERROR) /** @since 0.8.2 */
    .addRule('r3f-prefer-gpu-instanced-animation', ERROR) /** @since 0.9.12 */
    .addRule('r3f-prefer-gpu-position-animation', ERROR) /** @since 0.9.12 */
    .addRule('r3f-prefer-instanced-mesh', ERROR) /** @since 0.9.4 */
    .addRule('r3f-prefer-use-loader', ERROR) /** @since 0.8.2 */
    .addRule('r3f-require-dynamic-buffer-usage', ERROR) /** @since 0.9.12 */
    .addRule('r3f-require-owned-texture-cleanup', ERROR) /** @since 0.8.2 */
    .addRule('react-router-loader-fetch-forwards-signal', ERROR) /** @since 0.8.2 */
    .addRule('react-router-loader-parallel-fetch', ERROR) /** @since 0.8.2 */
    .addRule('react-router-prefer-route-lazy', ERROR) /** @since 0.8.2 */
    .addRule('redux-useselector-inline-derivation', ERROR) /** @since 0.2.12 */
    .addRule('redux-useselector-returns-new-collection', ERROR) /** @since 0.2.12 */
    .addRule('rendering-hoist-jsx', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('rendering-hydration-no-flicker', ERROR) /** @since 0.2.0 */
    .addRule('rendering-script-defer-async', ERROR) /** @since 0.2.0 */
    .addRule('rendering-svg-precision', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('rerender-defer-reads-hook', ERROR) /** @since 0.2.0 */
    .addRule('rerender-derived-state-from-hook', ERROR) /** @since 0.2.0 */
    .addRule('rerender-functional-setstate', ERROR) /** @since 0.2.0 */
    .addRule('rerender-lazy-ref-init', ERROR) /** @since 0.2.12 */
    .addRule('rerender-lazy-state-init', ERROR) /** @since 0.2.0 */
    .addRule('rerender-memo-before-early-return', ERROR) /** @since 0.2.0 */
    .addRule('rerender-memo-with-default-value', ERROR) /** @since 0.2.0 */
    .addRule('rerender-state-only-in-handlers', ERROR) /** @since 0.2.0 */
    .addRule('rerender-transitions-scroll', ERROR) /** @since 0.2.0 */
    .addRule('three-cap-device-pixel-ratio', ERROR) /** @since 0.9.0 */
    .addRule('three-limit-shadowed-point-lights', ERROR) /** @since 0.9.0 */
    .addRule('three-no-allocation-in-pointer-move', ERROR) /** @since 0.9.0 */
    .addRule('three-no-clone-in-animation-loop', ERROR) /** @since 0.9.0 */
    .addRule('three-no-compile-in-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-no-material-recompile-in-animation-loop', ERROR) /** @since 0.9.2 */
    .addRule('three-no-new-in-animation-loop', ERROR) /** @since 0.9.0 */
    .addRule('three-no-object-construction-in-render', ERROR) /** @since 0.9.0 */
    .addRule('three-no-redundant-uniforms-need-update', ERROR) /** @since 0.9.2 */
    .addRule('three-no-shader-configuration-mutation-in-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-no-state-in-animation-loop', ERROR) /** @since 0.9.0 */
    .addRule('three-no-state-in-pointer-move', ERROR) /** @since 0.9.0 */
    .addRule('three-no-sync-readback-in-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-no-unconditional-renderer-resize-in-animation-loop', ERROR) /** @since 0.9.12 */
    .addRule('three-prefer-gpu-instanced-animation', ERROR) /** @since 0.9.12 */
    .addRule('three-prefer-gpu-position-animation', ERROR) /** @since 0.9.12 */
    .addRule('three-prefer-instanced-mesh', ERROR) /** @since 0.9.4 */
    .addRule('three-require-dynamic-buffer-usage', ERROR) /** @since 0.9.12 */
    .addRule('three-require-owned-geometry-cleanup', ERROR) /** @since 0.9.0 */
    .addRule('three-require-owned-material-cleanup', ERROR) /** @since 0.9.0 */
    .addRule('three-require-owned-texture-cleanup', ERROR) /** @since 0.9.0 */
    .addRule('three-shader-no-inverse-of-uniform', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-no-redundant-frag-depth', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-prefer-small-integer-pow', ERROR) /** @since 0.9.2 */
    .addRule('three-shader-prefer-squared-distance-comparison', ERROR) /** @since 0.9.2 */
    .addRule('use-lazy-motion', ERROR) /** @since 0.2.0 */
    .addRule('webgl-no-sync-readback-in-animation-loop', ERROR) /** @since 0.9.0 */
    .addRule('zustand-no-fresh-selector-result', ERROR); /** @since 0.8.2 */

  mainConfig
    ?.markCategory('Security')
    .addRule('auth-token-in-web-storage', ERROR) /** @since 0.5.7 */
    .addRule('iframe-missing-sandbox', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('jsx-no-script-url', ERROR) /** @since 0.2.2 */ // 🔁
    // Only reports when the `target-blank-needs-explicit-protection` capability is set
    .addRule('jsx-no-target-blank', ERROR) /** @since 0.2.2 */ // 🔁
    .addRule('no-danger', ERROR) /** @since 0.2.2 */ // 🔴 🔁
    .addRule('no-eval', ERROR) /** @since 0.2.0 */
    .addRule('no-path-prefix-containment', ERROR) /** @since 0.9.2 */
    .addRule('no-secrets-in-client-code', ERROR) /** @since 0.2.0 */
    .addRule('react-markdown-unsanitized-raw-html', ERROR) /** @since 0.7.8 */
    .addRule('react-router-csp-nonce-consistency', ERROR) /** @since 0.8.2 */
    .addRule('window-open-without-noopener', ERROR); /** @since 0.8.2 */

  mainConfig
    ?.enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, null),
    })
    .addOverrides();

  const parentConfigFiles = resolveFilesOption(optionsResolved.files, DEFAULT_FILES);
  const parentConfigIgnores = resolveIgnoresOption(optionsResolved.ignores, []);
  const subConfigOptions = {
    filesDefault: parentConfigFiles,
    ignoresDefault: parentConfigIgnores,
    settings,
  };

  context
    .createConfigBuilder(configNextJs, 'react-doctor')
    ?.addConfig(['react-doctor/nextjs', subConfigOptions])
    .addRule('nextjs-async-client-component', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-async-dynamic-api-not-awaited', ERROR) /** @since 0.8.2 */
    .addRule('nextjs-error-boundary-missing-use-client', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-global-error-missing-html-body', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-image-missing-sizes', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-inline-script-missing-id', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-metadata-url-consistency', ERROR) /** @since 0.8.2 */
    .addRule('nextjs-missing-metadata', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-a-element', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-client-fetch-for-server-data', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('nextjs-no-client-side-redirect', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-css-link', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-default-export-in-route-handler', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-no-edge-og-runtime', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-no-font-link', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-google-analytics-script', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-no-head-import', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-img-element', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('nextjs-no-native-script', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-polyfill-script', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-redirect-in-try-catch', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-script-in-head', ERROR) /** @since 0.4.1 */
    .addRule('nextjs-no-side-effect-in-get-handler', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-use-search-params-without-suspense', ERROR) /** @since 0.2.0 */
    .addRule('nextjs-no-vercel-og-import', ERROR) /** @since 0.4.1 */
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'nextjs'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configReactNative, 'react-doctor')
    ?.addConfig(['react-doctor/react-native', subConfigOptions])
    .addRule('expo-no-non-inlined-env', ERROR) /** @since 0.2.15 */
    .addRule('rn-animation-reaction-as-derived', ERROR) /** @since 0.2.0 */
    .addRule('rn-bottom-sheet-no-ignored-scroll-prop', ERROR) /** @since 0.9.2 */
    .addRule('rn-bottom-sheet-no-state-in-on-animate', ERROR) /** @since 0.9.2 */
    .addRule('rn-bottom-sheet-prefer-native', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('rn-bottom-sheet-use-integrated-scrollable', ERROR) /** @since 0.9.2 */
    .addRule('rn-detox-missing-await', ERROR) /** @since 0.2.15 */
    .addRule('rn-list-callback-per-row', ERROR) /** @since 0.2.0 */
    .addRule('rn-list-data-mapped', ERROR) /** @since 0.2.0 */
    .addRule('rn-list-missing-estimated-item-size', ERROR) /** @since 0.2.10 */
    .addRule('rn-list-recyclable-without-types', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-deep-imports', ERROR) /** @since 0.2.15 */
    .addRule('rn-no-deprecated-modules', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-dimensions-get', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-falsy-and-render', ERROR) /** @since 0.2.9 */
    .addRule('rn-no-image-children', ERROR) /** @since 0.2.15 */
    // cspell:disable-next-line
    .addRule('rn-no-inline-flatlist-renderitem', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-inline-object-in-list-item', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-legacy-expo-packages', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-legacy-shadow-styles', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-non-native-navigator', OFF) /** @since 0.2.0 */ // 🔴
    // cspell:disable-next-line
    .addRule('rn-no-panresponder', OFF) /** @since 0.2.15 */ // 🔴
    .addRule('rn-no-raw-text', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-renderitem-key', ERROR) /** @since 0.2.10 */
    .addRule('rn-no-scroll-state', ERROR) /** @since 0.2.0 */
    .addRule('rn-no-scrollview-mapped-list', ERROR) /** @since 0.2.0 */
    .addRule('rn-platform-shaking-use-direct-import', ERROR) /** @since 0.9.2 */
    .addRule('rn-prefer-expo-image', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('rn-prefer-pressable', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('rn-prefer-pressable-over-gesture-detector', ERROR) /** @since 0.2.10 */
    .addRule('rn-pressable-shared-value-mutation', ERROR) /** @since 0.2.0 */
    .addRule('rn-reanimated-4-no-legacy-spring-thresholds', ERROR) /** @since 0.9.2 */
    .addRule('rn-reanimated-4-no-removed-api', ERROR) /** @since 0.9.2 */
    // cspell:disable-next-line
    .addRule('rn-reanimated-4-use-worklets-scheduler', ERROR) /** @since 0.9.2 */
    .addRule('rn-scrollview-dynamic-padding', ERROR) /** @since 0.2.0 */
    .addRule('rn-scrollview-flex-in-content-container', ERROR) /** @since 0.2.10 */
    // cspell:disable-next-line
    .addRule('rn-style-prefer-boxshadow', ERROR) /** @since 0.2.0 */
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'react-native'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configTanstackStart, 'react-doctor')
    ?.addConfig(['react-doctor/tanstack-start', subConfigOptions])
    .addRule('tanstack-start-get-mutation', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-loader-parallel-fetch', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-missing-head-content', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-missing-scripts', ERROR) /** @since 0.9.2 */
    .addRule('tanstack-start-no-anchor-element', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-no-dynamic-server-fn-import', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-no-navigate-in-render', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-no-secrets-in-loader', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-no-use-server-in-handler', ERROR) /** @since 0.2.0 */
    // cspell:disable-next-line
    .addRule('tanstack-start-no-useeffect-fetch', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-redirect-in-try-catch', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-route-property-order', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-server-fn-method-order', ERROR) /** @since 0.2.0 */
    .addRule('tanstack-start-server-fn-validate-input', ERROR) /** @since 0.2.0 */
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'tanstack-start'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configTanstackQuery, 'react-doctor')
    ?.addConfig(['react-doctor/tanstack-query', subConfigOptions])
    .addRule('query-destructure-result', ERROR) /** @since 0.4.1 */
    .addRule('query-floating-mutate-async', ERROR) /** @since 0.8.2 */
    .addRule('query-mutation-missing-invalidation', ERROR) /** @since 0.2.0 */
    .addRule('query-no-mutation-in-effect-as-read', ERROR) /** @since 0.8.2 */
    .addRule('query-no-query-in-effect', ERROR) /** @since 0.2.0 */
    .addRule('query-no-rest-destructuring', ERROR) /** @since 0.2.0 */
    // cspell:disable-next-line
    .addRule('query-no-usequery-for-mutation', ERROR) /** @since 0.2.0 */
    .addRule('query-no-void-query-fn', ERROR) /** @since 0.2.0 */
    .addRule('query-stable-query-client', ERROR) /** @since 0.2.0 */
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'tanstack-query'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configPreact, 'react-doctor')
    ?.addConfig(['react-doctor/preact', subConfigOptions])
    .addRule('preact-no-children-length', ERROR) /** @since 0.2.10 */
    .addRule('preact-no-react-hooks-import', ERROR) /** @since 0.2.10 */
    .addRule('preact-no-render-arguments', ERROR) /** @since 0.2.10 */
    .addRule('preact-prefer-ondblclick', ERROR) /** @since 0.2.10 */
    .addRule('preact-prefer-oninput', ERROR) /** @since 0.2.10 */
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'preact'),
    })
    .addOverrides();
});
