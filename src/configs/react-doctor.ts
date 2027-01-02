// cspell:ignore clickjacking glsl pressable raycaster readback renderitem scrollview supabase treegrid useselector webgpu
import fs from 'node:fs';
import path from 'node:path';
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
   * The absolute path of the root directory of the app.
   * Some rules need it to look into other files, like `react-doctor/anchor-target-exists`, which
   * looks for the target of a link.
   *
   * In a monorepo with a single ESLint config, it can be set for every app separately in
   * `extraConfigs`.
   * It isn't set by default if `configNextJs` is enabled and there is no `app` or `pages` directory
   * (also in `src`) in the default directory: some rules about Next.js would report nothing with a
   * wrong one
   * @default // `dirname` root option, or the current working directory
   */
  rootDirectory?: string;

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
  {packagesInfo, projectDirectory}: Readonly<UnConfigContext>,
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
    findUp.file(SHADCN_CONFIG_FILE_NAME, {cwd: projectDirectory}) && 'shadcn',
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

const NEXT_ROUTER_DIRECTORIES = ['app', 'pages', 'src/app', 'src/pages'] as const;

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

  // With this setting, the rules only look for the App Router right in the directory
  const isProjectDirectoryAppRoot =
    !configNextJs ||
    NEXT_ROUTER_DIRECTORIES.some((directory) =>
      fs.existsSync(path.join(context.projectDirectory, directory)),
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
      ...(isProjectDirectoryAppRoot && {rootDirectory: context.projectDirectory}),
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
    .addRule('alt-text', ERROR) // 🔁
    .addRule('anchor-ambiguous-text', WARNING) // 🔁
    .addRule('anchor-has-content', ERROR) // 🔁
    .addRule('anchor-is-valid', ERROR) // 🔁
    .addRule('anchor-target-exists', ERROR)
    .addRule('aria-activedescendant-has-tabindex', ERROR) // 🔁
    .addRule('aria-braille-equivalent', OFF) // 🔴
    .addRule('aria-props', ERROR) // 🔁
    .addRule('aria-proptypes', ERROR) // 🔁
    .addRule('aria-role', ERROR) // 🔁
    .addRule('aria-unsupported-elements', ERROR) // 🔁
    .addRule('autocomplete-valid', ERROR) // 🔁
    .addRule('base-ui-dialog-popup-requires-title', ERROR)
    .addRule('base-ui-field-requires-label', ERROR)
    .addRule('click-events-have-key-events', ERROR) // 🔁
    .addRule('control-has-associated-label', ERROR) // 🔁
    .addRule('data-table-requires-accessible-name', OFF) // 🔴
    .addRule('design-no-vague-button-label', OFF) // 🔴
    .addRule('details-requires-summary', OFF) // 🔴
    .addRule('dialog-has-accessible-name', ERROR)
    .addRule('empty-table-header', OFF) // 🔴
    .addRule('fieldset-requires-legend', OFF) // 🔴
    .addRule('heading-has-content', ERROR) // 🔁
    .addRule('html-has-lang', OFF) // 🔁
    .addRule('html-no-nested-interactive', ERROR)
    .addRule('html-xml-lang-mismatch', OFF) // 🔴
    .addRule('iframe-has-title', ERROR) // 🔁
    .addRule('iframe-title-unique', OFF) // 🔴
    .addRule('img-redundant-alt', WARNING) // 🔁
    .addRule('ink-valid-aria-semantics', ERROR)
    .addRule('interactive-supports-focus', ERROR) // 🔁
    .addRule('label-has-associated-control', ERROR) // 🔁
    .addRule('lang', ERROR) // 🔁
    .addRule('loading-action-preserves-trigger', OFF) // 🔴
    .addRule('media-has-caption', WARNING) // 🔁
    .addRule('mouse-events-have-key-events', ERROR) // 🔁
    .addRule('no-access-key', ERROR) // 🔁
    .addRule('no-all-caps-body-text', OFF) // 🔴
    .addRule('no-arbitrary-px-font-size', OFF) // 🔴
    .addRule('no-aria-hidden-on-body', OFF) // 🔴
    .addRule('no-aria-hidden-on-focusable', WARNING) // 🔁
    .addRule('no-aria-invalid-without-description', OFF) // 🔴
    .addRule('no-assertive-status', ERROR)
    .addRule('no-autofocus', WARNING) // 🔁
    .addRule('no-autoplay-without-muted', ERROR)
    .addRule('no-blocked-paste', ERROR)
    .addRule('no-controlled-selection-focus-effect', OFF) // 🔴
    .addRule('no-cramped-container-padding', OFF) // 🔴
    .addRule('no-crushed-letter-spacing', OFF) // 🔴
    .addRule('no-disabled-zoom', OFF) // 🔴
    .addRule('no-distracting-elements', ERROR) // 🔁
    .addRule('no-duplicate-static-id-reference', OFF) // 🔴
    .addRule('no-focus-in-animation-completion-handler', OFF) // 🔴
    .addRule('no-focusable-content-in-aria-hidden', ERROR)
    .addRule('no-focusable-content-in-role-text', OFF) // 🔴
    .addRule('no-gray-on-colored-background', OFF) // 🔴
    .addRule('no-hover-only-reveal', OFF) // 🔴
    .addRule('no-inert-pointer-affordance', OFF) // 🔴
    .addRule('no-interactive-element-to-noninteractive-role', ERROR) // 🔁
    .addRule('no-invalid-progress-range', ERROR)
    .addRule('no-invisible-focus-control', OFF) // 🔴
    .addRule('no-justified-text', OFF) // 🔴
    .addRule('no-low-contrast-inline-style', OFF) // 🔴
    .addRule('no-multiple-main-landmarks', ERROR)
    .addRule('no-multiple-unlabeled-navigation-landmarks', ERROR)
    .addRule('no-noninteractive-element-interactions', ERROR) // 🔁
    .addRule('no-noninteractive-element-to-interactive-role', ERROR) // 🔁
    .addRule('no-noninteractive-tabindex', ERROR) // 🔁
    // cspell:disable-next-line
    .addRule('no-nonresizable-textarea', OFF) // 🔴
    .addRule('no-outline-none', OFF) // 🔴
    // cspell:disable-next-line
    .addRule('no-overwide-text-measure', OFF) // 🔴
    .addRule('no-placeholder-only-field', ERROR)
    .addRule('no-pointer-disabled-enabled-control', OFF) // 🔴
    .addRule('no-presentation-role-conflict', OFF) // 🔴
    .addRule('no-reduced-motion-content-removal', OFF) // 🔴
    .addRule('no-redundant-roles', ERROR) // 🔁
    .addRule('no-responsive-hidden-accessible-name', ERROR)
    .addRule('no-server-side-image-map', OFF) // 🔴
    .addRule('no-skipped-heading-level', OFF) // 🔴
    .addRule('no-small-form-control-text', OFF) // 🔴
    .addRule('no-smooth-scroll-without-reduced-motion', OFF) // 🔴
    .addRule('no-static-element-interactions', ERROR) // 🔁
    .addRule('no-tight-body-leading', OFF) // 🔴
    .addRule('no-tiny-text', OFF) // 🔴
    .addRule('no-transitioned-composite-widget-state', OFF) // 🔴
    .addRule('no-transitioned-focus-ring', OFF) // 🔴
    .addRule('no-undersized-icon-button', OFF) // 🔴
    // cspell:disable-next-line
    .addRule('no-ungated-tailwind-animation', OFF) // 🔴
    .addRule('no-uninformative-aria-label', ERROR)
    .addRule('prefer-html-dialog', ERROR)
    .addRule('prefer-tag-over-role', OFF) // 🔁
    .addRule('radio-input-missing-name', ERROR)
    .addRule('radix-dialog-content-requires-title', ERROR)
    .addRule('react-aria-dialog-requires-heading', ERROR)
    .addRule('role-button-requires-complete-keyboard-activation', ERROR)
    .addRule('role-has-required-aria-props', ERROR) // 🔁
    .addRule('role-supports-aria-props', ERROR) // 🔁
    .addRule('scope', ERROR) // 🔁
    .addRule('shadcn-dialog-content-requires-title', ERROR)
    .addRule('shadcn-form-item-requires-label', ERROR)
    .addRule('shadcn-icon-button-requires-label', ERROR)
    .addRule('tabindex-no-positive', ERROR); // 🔁

  mainConfig
    ?.markCategory('Bugs')
    .addRule('base-ui-tabs-tab-requires-list', ERROR)
    .addRule('button-has-type', ERROR) // 🔁
    .addRule('checked-requires-onchange-or-readonly', ERROR) // 🔁
    .addRule('class-component-missing-component-will-unmount-teardown', ERROR)
    .addRule('debounce-no-cleanup', ERROR)
    .addRule('effect-listener-cleanup-mismatch', ERROR)
    .addRule('effect-listener-cleanup-reference-mismatch', ERROR)
    .addRule('effect-needs-cleanup', ERROR)
    .addRule('effect-observer-needs-disconnect', ERROR)
    .addRule('effect-raf-loop-needs-cancel', ERROR)
    .addRule('effect-remove-listener-inline-handler', ERROR)
    .addRule('exhaustive-deps', ERROR) // 🔁
    .addRule('form-control-requires-name', OFF) // 🔴
    .addRule('forwarded-set-state-in-effect', OFF) // 🔴
    .addRule('hook-import-rename-loses-use-prefix', ERROR)
    .addRule('html-label-has-single-control', ERROR)
    .addRule('html-no-invalid-paragraph-child', ERROR)
    .addRule('html-no-invalid-table-nesting', ERROR)
    .addRule('html-no-nested-form', ERROR)
    .addRule('ink-ctrl-c-handler-requires-exit-option', ERROR)
    .addRule('ink-no-bare-process-exit', ERROR)
    .addRule('ink-no-direct-raw-mode', ERROR)
    .addRule('ink-no-dom-host-elements', ERROR)
    .addRule('ink-no-dom-router', ERROR)
    .addRule('ink-no-focus-in-render', ERROR)
    .addRule('ink-no-layout-inside-text', ERROR)
    .addRule('ink-no-live-hooks-in-render-to-string', ERROR)
    .addRule('ink-no-measure-element-in-render', ERROR)
    .addRule('ink-no-multiple-static', ERROR)
    .addRule('ink-no-raw-text', ERROR)
    .addRule('ink-no-repeated-render', ERROR)
    .addRule('ink-prefer-use-paste', OFF) // 🔴
    .addRule('ink-static-is-append-only', ERROR)
    .addRule('ink-static-requires-key', ERROR)
    .addRule('ink-use-reactive-window-size', ERROR)
    .addRule('ink-use-string-width-for-cursor', ERROR)
    .addRule('ink-use-suspend-terminal', ERROR)
    .addRule('jotai-derived-atom-returns-fresh-object', ERROR)
    .addRule('jotai-select-atom-in-render-body', ERROR)
    .addRule('jotai-tq-use-raw-query-atom', ERROR)
    .addRule('jsx-key', ERROR) // 🔁
    .addRule('jsx-no-comment-textnodes', ERROR) // 🔁
    .addRule('jsx-no-duplicate-props', ERROR) // 🔁
    .addRule('jsx-no-undef', ERROR) // 🔁
    .addRule('jsx-numeric-and-leaked-render', ERROR)
    .addRule('jsx-props-no-spread-multi', ERROR) // 🔁
    .addRule('mobx-no-make-auto-observable-in-inheritance', ERROR)
    .addRule('mobx-no-observer-wrapped-memo', ERROR)
    .addRule('mobx-reaction-disposer-discarded', ERROR)
    .addRule('motion-animate-presence-must-outlive-child', ERROR)
    .addRule('motion-animate-presence-requires-key', ERROR)
    .addRule('motion-animate-presence-wait-single-child', ERROR)
    .addRule('motion-create-in-render', ERROR)
    .addRule('motion-drag-axis-constraint-mismatch', ERROR)
    .addRule('motion-imperative-animation-in-render', ERROR)
    .addRule('motion-keyframe-times-mismatch', ERROR)
    .addRule('motion-layout-on-inline-element', ERROR)
    .addRule('motion-unstable-layout-id-in-iteration', ERROR)
    .addRule('motion-use-transform-range-length', ERROR)
    .addRule('motion-value-subscription-in-render', ERROR)
    .addRule('no-adjust-state-on-prop-change', ERROR) // 🔁
    .addRule('no-arithmetic-on-optional-chained-operand', ERROR)
    .addRule('no-array-find-result-member-access-without-guard', ERROR)
    // Checks the same as `react-doctor/no-array-index-key`, so it gets the severity of its original
    .addRule('no-array-index-as-key', WARNING)
    .addRule('no-array-index-deref-without-bounds-or-empty-guard', ERROR)
    .addRule('no-async-effect-callback', ERROR)
    .addRule('no-async-event-handler-without-reentry-guard', ERROR)
    .addRule('no-boolean-toggle-without-functional-update', ERROR)
    .addRule('no-broken-image-source', ERROR)
    .addRule('no-call-component-as-function', ERROR)
    .addRule('no-chain-state-updates', ERROR) // 🔁
    .addRule('no-clipped-overlay', OFF) // 🔴
    .addRule('no-collapse-request-error-to-empty-state', OFF) // 🔴
    .addRule('no-collapsed-literal-or-chain-as-value', ERROR)
    .addRule('no-conflicting-spring-options', ERROR)
    .addRule('no-controlled-input-value-without-state-update', ERROR)
    .addRule('no-create-context-in-render', ERROR)
    .addRule('no-create-object-url-in-render', ERROR)
    .addRule('no-create-ref-in-function-component', ERROR)
    .addRule('no-create-store-in-render', ERROR)
    .addRule('no-danger-with-children', ERROR) // 🔁
    .addRule('no-deprecated-keyboard-event-keycode-which', ERROR)
    .addRule('no-derived-state', ERROR) // 🔁
    .addRule('no-derived-state-effect', ERROR)
    .addRule('no-derived-useState', ERROR)
    .addRule('no-did-mount-set-state', WARNING) // 🔁
    .addRule('no-did-update-set-state', WARNING) // 🔁
    .addRule('no-direct-mutation-state', ERROR) // 🔁
    .addRule('no-direct-state-mutation', ERROR)
    .addRule('no-document-start-view-transition', ERROR)
    .addRule('no-effect-chain', ERROR)
    .addRule('no-effect-event-handler', ERROR)
    .addRule('no-effect-event-in-deps', ERROR)
    .addRule('no-effect-with-fresh-deps', ERROR)
    .addRule('no-effect-wrapper-discards-callback-cleanup-return', ERROR)
    .addRule('no-enter-submit-without-ime-composition-guard', ERROR)
    .addRule('no-event-handler', ERROR) // 🔁
    .addRule('no-event-trigger-state', ERROR)
    .addRule('no-fetch-in-effect', ERROR)
    .addRule('no-fetch-response-used-without-status-check', ERROR)
    .addRule('no-fill-map-element-as-key', ERROR)
    .addRule('no-find-dom-node', ERROR) // 🔁
    .addRule('no-fixed-inside-transformed-ancestor', OFF) // 🔴
    .addRule('no-floating-then-in-jsx-handler', ERROR)
    .addRule('no-hydration-branch-on-browser-global', ERROR)
    .addRule('no-impure-call-at-module-scope', OFF) // 🔴
    .addRule('no-impure-state-updater', ERROR)
    .addRule('no-indeterminate-attribute', ERROR)
    .addRule('no-inert-sticky-position', OFF) // 🔴
    .addRule('no-initialize-state', ERROR) // 🔁
    .addRule('no-is-mounted', ERROR) // 🔁
    // cspell:disable-next-line
    .addRule('no-legacy-class-lifecycles', ERROR)
    .addRule('no-legacy-context-api', ERROR)
    .addRule('no-loading-flag-reset-outside-finally', ERROR)
    .addRule('no-locale-format-in-render', ERROR)
    .addRule('no-match-media-in-state-initializer', ERROR)
    .addRule('no-mirror-prop-effect', ERROR)
    .addRule('no-mixed-srcset-descriptors', ERROR)
    .addRule('no-mutable-in-deps', ERROR)
    .addRule('no-mutate-queried-dom-node-in-component', ERROR)
    .addRule('no-mutate-then-set-or-return-same-reference', ERROR)
    .addRule('no-mutating-array-method-on-prop-or-hook-result', ERROR)
    .addRule('no-mutating-reducer-state', ERROR)
    .addRule('no-namespace', ERROR) // 🔁
    .addRule('no-nested-component-definition', ERROR)
    .addRule('no-non-literal-selector-query-without-try-catch', ERROR)
    .addRule('no-non-null-assertion-on-maybe-undefined-result', ERROR)
    .addRule('no-nondeterministic-id-value-in-render-body', ERROR)
    .addRule('no-nullish-coalescing-arithmetic-precedence', ERROR)
    .addRule('no-object-keys-values-entries-on-maybe-undefined', ERROR)
    .addRule('no-object-or-array-coerced-to-string-in-template-literal', ERROR)
    .addRule('no-pass-data-to-parent', ERROR) // 🔁
    .addRule('no-pass-live-state-to-parent', ERROR) // 🔁
    .addRule('no-passive-request-owner-ref', OFF) // 🔴
    .addRule('no-predicate-function-reference-in-boolean-position', ERROR)
    .addRule('no-prevent-default', ERROR)
    .addRule('no-promise-then-side-effect-in-effect-without-catch', ERROR)
    .addRule('no-prop-callback-in-effect', ERROR)
    .addRule('no-prop-callback-in-render', ERROR)
    .addRule('no-random-key', ERROR)
    .addRule('no-ref-callback-cleanup-before-react-19', ERROR)
    .addRule('no-ref-current-in-render', ERROR)
    .addRule('no-render-return-value', ERROR) // 🔁
    .addRule('no-reset-all-state-on-prop-change', ERROR) // 🔁
    .addRule('no-self-updating-effect', ERROR)
    .addRule('no-set-state-after-await-in-effect', ERROR)
    .addRule('no-set-state-in-render', ERROR)
    .addRule('no-side-effect-in-state-updater-function', ERROR)
    .addRule('no-spread-props-over-defaults-clobbers-with-undefined', ERROR)
    .addRule('no-stale-timer-ref', ERROR)
    .addRule('no-static-motion-config-never', ERROR)
    .addRule('no-string-false-on-boolean-attribute', ERROR)
    .addRule('no-string-refs', ERROR) // 🔁
    .addRule('no-this-in-sfc', ERROR) // 🔁
    .addRule('no-uncontrolled-input', ERROR)
    .addRule('no-unescaped-dynamic-string-in-regexp', ERROR)
    .addRule('no-unescaped-entities', OFF) // 🔴 🔁
    .addRule('no-unguarded-browser-global-at-module-scope', ERROR)
    .addRule('no-unguarded-browser-global-in-render-or-hook-init', ERROR)
    .addRule('no-unguarded-numeric-input-parse', ERROR)
    .addRule('no-unguarded-throwing-parse-call', ERROR)
    .addRule('no-unknown-property', ERROR) // 🔁
    .addRule('no-unowned-async-error-clear', ERROR)
    .addRule('no-unsafe', WARNING) // 🔁
    .addRule('no-unsafe-json-parse', ERROR)
    .addRule('no-whole-object-default-losing-per-key-defaults', ERROR)
    .addRule('no-whole-object-dep-with-member-reads', ERROR)
    .addRule('no-will-update-set-state', WARNING) // 🔁
    .addRule('pointer-capture-needs-cancel-handler', ERROR)
    .addRule('prefer-use-effect-event', ERROR)
    .addRule('prefer-use-sync-external-store', ERROR)
    .addRule('prefer-useReducer', OFF) // 🔴
    .addRule('r3f-no-advancing-clock-in-use-frame', ERROR)
    .addRule('r3f-no-async-use-frame', ERROR)
    .addRule('r3f-no-dispose-loader-cache', ERROR)
    .addRule('r3f-no-duplicate-primitive-object', ERROR)
    .addRule('r3f-no-extend-in-render', ERROR)
    .addRule('r3f-no-fresh-portal-container', ERROR)
    .addRule('r3f-no-ignored-basic-material-properties', ERROR)
    .addRule('r3f-no-ignored-linewidth', ERROR)
    .addRule('r3f-no-imperative-attach-of-managed-ref', ERROR)
    .addRule('r3f-no-mutate-loader-cache', ERROR)
    .addRule('r3f-no-mutate-uniform-prop-source-in-use-frame', ERROR)
    .addRule('r3f-no-mutating-pointer-event-data', ERROR)
    .addRule('r3f-no-normalized-float-buffer-attribute', ERROR)
    .addRule('r3f-no-null-loader-input', ERROR)
    .addRule('r3f-no-object-pointer-capture', ERROR)
    .addRule('r3f-no-shadows-on-unsupported-light', ERROR)
    .addRule('r3f-no-use-frame-dependency-array', ERROR)
    .addRule('r3f-require-animation-mixer-update', ERROR)
    .addRule('r3f-require-data-texture-update', ERROR)
    .addRule('r3f-require-environment-for-metal', ERROR)
    .addRule('r3f-require-frame-delta', ERROR)
    .addRule('r3f-require-global-effect-cleanup', ERROR)
    .addRule('r3f-require-instanced-buffer-update', ERROR)
    .addRule('r3f-require-lighting-for-pbr', ERROR)
    .addRule('r3f-require-lit-material-normals', ERROR)
    .addRule('r3f-require-position-buffer-update', ERROR)
    .addRule('r3f-require-projection-matrix-update', ERROR)
    .addRule('r3f-require-render-target-reset', ERROR);

  mainConfig
    ?.addRule('r3f-require-render-with-positive-priority', ERROR)
    .addRule('r3f-require-root-unmount', ERROR)
    .addRule('r3f-require-shadows-enabled', ERROR)
    .addRule('r3f-require-transparent-for-opacity', ERROR)
    .addRule('r3f-require-uv-for-texture-map', ERROR)
    .addRule('r3f-texture-repeat-requires-wrapping', ERROR)
    .addRule('r3f-valid-buffer-attribute-array-length', ERROR)
    .addRule('r3f-valid-buffer-attribute-item-size', ERROR)
    .addRule('r3f-valid-fog-parameters', ERROR)
    .addRule('r3f-valid-material-opacity', ERROR)
    .addRule('r3f-valid-orthographic-camera', ERROR)
    .addRule('r3f-valid-pbr-material-properties', ERROR)
    .addRule('r3f-valid-perspective-camera', ERROR)
    .addRule('r3f-valid-physical-material-properties', ERROR)
    .addRule('r3f-valid-raycaster-range', ERROR)
    .addRule('r3f-valid-shadow-map-size', ERROR)
    .addRule('r3f-valid-spot-light-properties', ERROR)
    .addRule('r3f-valid-texture-color-space', ERROR)
    .addRule('r3f-webgpu-canvas-prop-compatibility', ERROR)
    .addRule('r3f-webgpu-no-gl-state', ERROR)
    .addRule('r3f-webgpu-no-high-precision-instancing', ERROR)
    .addRule('r3f-webgpu-no-js-uniform-branch', ERROR)
    .addRule('r3f-webgpu-no-legacy-effect-composer', ERROR)
    .addRule('r3f-webgpu-no-legacy-material-api', ERROR)
    .addRule('r3f-webgpu-no-unregistered-pipeline-pass', ERROR)
    .addRule('r3f-webgpu-require-async-init', ERROR)
    .addRule('radix-tabs-trigger-requires-list', ERROR)
    .addRule('react-in-jsx-scope', OFF) // 🔴 🔁
    .addRule('react-router-descendant-routes-require-splat', ERROR)
    .addRule('react-router-guard-aborted-handle-error', ERROR)
    .addRule('react-router-internal-route-anchor', ERROR)
    .addRule('react-router-nested-route-requires-outlet', ERROR)
    .addRule('react-router-no-catch-middleware-next', ERROR)
    .addRule('react-router-no-client-module-in-server-render', ERROR)
    .addRule('react-router-no-duplicate-route-id', ERROR)
    .addRule('react-router-no-empty-leaf-route', ERROR)
    .addRule('react-router-no-invalid-absolute-child-path', ERROR)
    .addRule('react-router-no-invalid-lazy-route-properties', ERROR)
    .addRule('react-router-no-invalid-splat-path', ERROR)
    .addRule('react-router-no-loader-request-body', ERROR)
    .addRule('react-router-no-middleware-response-body-consumption', ERROR)
    .addRule('react-router-no-multiple-blockers', ERROR)
    .addRule('react-router-no-multiple-middleware-next', ERROR)
    .addRule('react-router-no-multiple-set-search-params-in-tick', ERROR)
    .addRule('react-router-no-navigate-in-render', ERROR)
    .addRule('react-router-no-nested-router', ERROR)
    .addRule('react-router-no-redirect-in-try-catch', ERROR)
    .addRule('react-router-no-route-module-environment-suffix', ERROR)
    .addRule('react-router-no-router-in-render', ERROR)
    .addRule('react-router-no-session-mutation-in-loader', ERROR)
    .addRule('react-router-no-static-cookie-expires', ERROR)
    .addRule('react-router-no-unsynchronized-search-params-mutation', ERROR)
    .addRule('react-router-no-use-loader-data-in-error-ui', ERROR)
    .addRule('react-router-require-root-error-boundary', ERROR)
    .addRule('react-router-resource-link-requires-reload', ERROR)
    .addRule('react-router-return-navigation-promise-in-transition', ERROR)
    .addRule('react-router-server-middleware-return-response', ERROR)
    .addRule('react-router-session-mutation-requires-commit', ERROR)
    .addRule('react-router-valid-route-object', ERROR)
    .addRule('remotion-calculate-metadata-fetch-signal', ERROR)
    .addRule('remotion-deterministic-randomness', ERROR)
    .addRule('remotion-no-css-animation', ERROR)
    .addRule('remotion-no-css-transition', ERROR)
    .addRule('remotion-no-css-url-assets', ERROR)
    .addRule('remotion-no-module-scope-delay-render', ERROR)
    .addRule('remotion-no-native-media-elements', ERROR)
    .addRule('remotion-no-next-image', ERROR)
    .addRule('remotion-stable-delay-render-handle', ERROR)
    .addRule('rendering-conditional-render', ERROR)
    .addRule('rendering-hydration-mismatch-time', ERROR)
    .addRule('require-render-return', ERROR) // 🔁
    .addRule('rerender-dependencies', ERROR)
    .addRule('rules-of-hooks', ERROR) // 🔁
    // cspell:disable-next-line
    .addRule('server-after-nonblocking', ERROR)
    .addRule('server-auth-actions', ERROR)
    .addRule('server-cache-with-object-literal', ERROR)
    // cspell:disable-next-line
    .addRule('server-dedup-props', OFF) // 🔴
    .addRule('server-fetch-without-revalidate', ERROR)
    .addRule('server-hoist-static-io', ERROR)
    .addRule('server-no-mutable-module-state', ERROR)
    .addRule('server-sequential-independent-await', ERROR)
    .addRule('shadcn-command-item-state-variant-requires-value', ERROR)
    .addRule('shadcn-input-group-no-raw-controls', ERROR)
    .addRule('shadcn-tabs-trigger-requires-list', ERROR)
    .addRule('style-prop-object', OFF) // 🔁
    .addRule('styled-components-non-transient-custom-prop-on-intrinsic-element', ERROR)
    .addRule('tanstack-form-on-submit-requires-prevent-default', ERROR)
    .addRule('tanstack-table-no-unstable-data-or-columns', ERROR)
    .addRule('tanstack-virtual-measure-element-requires-data-index', ERROR)
    .addRule('three-effect-composer-output-pass-last', ERROR)
    .addRule('three-effect-composer-require-size-on-resize', ERROR)
    .addRule('three-gpu-computation-handle-init-error', ERROR)
    .addRule('three-gpu-computation-require-init-before-compute', ERROR)
    .addRule('three-gpu-computation-valid-variable-name', ERROR)
    .addRule('three-no-async-animation-loop', ERROR)
    .addRule('three-no-ignored-basic-material-properties', ERROR)
    .addRule('three-no-ignored-linewidth', ERROR)
    .addRule('three-no-normalized-float-buffer-attribute', ERROR)
    .addRule('three-no-shadows-on-unsupported-light', ERROR)
    .addRule('three-on-before-compile-require-program-cache-key', ERROR)
    .addRule('three-prefer-set-animation-loop', ERROR)
    .addRule('three-raw-shader-require-fragment-float-precision', ERROR)
    .addRule('three-raw-shader-require-glsl3-version', ERROR)
    .addRule('three-require-animation-mixer-cleanup', ERROR)
    .addRule('three-require-animation-mixer-update', ERROR)
    .addRule('three-require-camera-aspect-on-resize', ERROR)
    .addRule('three-require-controls-cleanup', ERROR)
    .addRule('three-require-controls-update', ERROR)
    .addRule('three-require-data-texture-update', ERROR)
    .addRule('three-require-environment-for-metal', ERROR)
    .addRule('three-require-frame-delta', ERROR)
    .addRule('three-require-gpu-computation-cleanup', ERROR)
    .addRule('three-require-instanced-buffer-update', ERROR)
    .addRule('three-require-ktx2-detect-support', ERROR)
    .addRule('three-require-lighting-for-pbr', ERROR)
    .addRule('three-require-lit-material-normals', ERROR)
    .addRule('three-require-loader-error-handling', ERROR)
    .addRule('three-require-position-buffer-update', ERROR)
    .addRule('three-require-postprocessing-cleanup', ERROR)
    .addRule('three-require-projection-matrix-update', ERROR)
    .addRule('three-require-render-in-animation-loop', ERROR)
    .addRule('three-require-render-target-cleanup', ERROR)
    .addRule('three-require-render-target-reset', ERROR)
    .addRule('three-require-renderer-cleanup', ERROR)
    .addRule('three-require-renderer-dom-attachment', ERROR)
    .addRule('three-require-renderer-size', ERROR)
    .addRule('three-require-shadows-enabled', ERROR)
    .addRule('three-require-texture-update-after-wrapping-change', ERROR)
    .addRule('three-require-transparent-for-opacity', ERROR)
    .addRule('three-require-uv-for-texture-map', ERROR)
    .addRule('three-require-worker-loader-cleanup', ERROR)
    .addRule('three-shader-no-constant-out-of-bounds-index', ERROR)
    .addRule('three-shader-no-derivatives-in-nonuniform-flow', ERROR)
    .addRule('three-shader-no-glsl1-syntax-with-glsl3', ERROR)
    .addRule('three-shader-no-invalid-clamp-bounds', ERROR)
    .addRule('three-shader-no-invalid-constant-bit-operations', ERROR)
    .addRule('three-shader-no-invalid-constant-math', ERROR)
    .addRule('three-shader-no-invalid-smoothstep-edges', ERROR)
    .addRule('three-shader-no-redeclared-builtins', ERROR)
    .addRule('three-shader-no-reserved-identifiers', ERROR)
    .addRule('three-shader-no-version-directive', ERROR)
    .addRule('three-shader-require-compatible-uniform-values', ERROR)
    .addRule('three-shader-require-fragment-output-on-all-paths', ERROR)
    .addRule('three-shader-require-matching-uniforms', ERROR)
    .addRule('three-shader-require-matching-varyings', ERROR)
    .addRule('three-shader-require-position-on-all-paths', ERROR)
    .addRule('three-shader-require-uniform-bindings', ERROR)
    .addRule('three-shader-valid-global-initializers', ERROR)
    .addRule('three-shader-valid-uniform-definitions', ERROR)
    .addRule('three-texture-repeat-requires-wrapping', ERROR)
    .addRule('three-tsl-no-js-uniform-branch', ERROR)
    .addRule('three-valid-buffer-attribute-array-length', ERROR)
    .addRule('three-valid-buffer-attribute-item-size', ERROR)
    .addRule('three-valid-data-texture-data-length', ERROR)
    .addRule('three-valid-data-texture-dimensions', ERROR)
    .addRule('three-valid-fog-parameters', ERROR)
    .addRule('three-valid-gpu-computation-dimensions', ERROR)
    .addRule('three-valid-material-opacity', ERROR)
    .addRule('three-valid-orthographic-camera', ERROR)
    .addRule('three-valid-pbr-material-properties', ERROR)
    .addRule('three-valid-perspective-camera', ERROR)
    .addRule('three-valid-physical-material-properties', ERROR)
    .addRule('three-valid-raycaster-range', ERROR)
    .addRule('three-valid-shadow-map-size', ERROR)
    .addRule('three-valid-spot-light-properties', ERROR)
    .addRule('three-valid-texture-color-space', ERROR)
    .addRule('three-webgpu-no-high-precision-instancing', ERROR)
    .addRule('three-webgpu-no-legacy-effect-composer', ERROR)
    .addRule('three-webgpu-no-legacy-material-api', ERROR)
    .addRule('three-webgpu-require-init-before-sync-operation', ERROR)
    .addRule('valtio-no-proxy-read-in-render', ERROR)
    .addRule('valtio-no-snapshot-in-callback', ERROR)
    .addRule('void-dom-elements-no-children', ERROR) // 🔁
    // cspell:disable-next-line
    .addRule('waapi-animation-in-render', ERROR)
    .addRule('web-animation-offsets-valid', ERROR)
    .addRule('zustand-no-get-during-initialization', ERROR)
    .addRule('zustand-no-mutating-state', ERROR)
    .addRule('zustand-no-whole-store-destructure', ERROR);

  mainConfig
    ?.markCategory('Maintainability')
    .addRule('design-no-redundant-padding-axes', OFF) // 🔴
    .addRule('design-no-redundant-size-axes', OFF) // 🔴
    .addRule('design-no-space-on-flex-children', OFF) // 🔴
    .addRule('display-name', WARNING) // 🔴 🔁
    .addRule('forbid-component-props', OFF) // 🔴 🔁
    .addRule('forbid-dom-props', OFF) // 🔁
    .addRule('forbid-elements', ERROR) // 🔁
    .addRule('forward-ref-uses-ref', ERROR) // 🔁
    .addRule('hook-use-state', ERROR) // 🔴 🔁
    .addRule('jsx-boolean-value', WARNING) // 🔴 🔁
    .addRule('jsx-curly-brace-presence', WARNING) // 🔴 🔁
    .addRule('jsx-filename-extension', WARNING) // 🔴 🔁
    .addRule('jsx-fragments', WARNING) // 🔴 🔁
    .addRule('jsx-handler-names', OFF) // 🔴 🔁
    .addRule('jsx-max-depth', OFF) // 🔴 🔁
    .addRule('jsx-no-useless-fragment', WARNING) // 🔴 🔁
    .addRule('jsx-pascal-case', WARNING) // 🔴 🔁
    .addRule('jsx-props-no-spreading', ERROR) // 🔴 🔁
    .addRule('no-auto-scrolling-content', OFF) // 🔴
    .addRule('no-clone-element', ERROR) // 🔴 🔁
    .addRule('no-dark-mode-glow', OFF) // 🔴
    .addRule('no-decorative-blur-orb', OFF) // 🔴
    .addRule('no-decorative-grid-background', OFF) // 🔴
    .addRule('no-decorative-pulse', OFF) // 🔴
    .addRule('no-decorative-radial-spotlight', OFF) // 🔴
    .addRule('no-default-props', ERROR)
    .addRule('no-deprecated-tailwind-class', OFF) // 🔴
    .addRule('no-dynamic-tailwind-class-fragment', OFF) // 🔴
    .addRule('no-emoji-heading-decoration', OFF) // 🔴
    .addRule('no-empty-card-shell', OFF) // 🔴
    .addRule('no-excessive-card-surfaces', OFF) // 🔴
    .addRule('no-excessive-centered-copy', OFF) // 🔴
    .addRule('no-excessive-font-families', OFF) // 🔴
    .addRule('no-excessive-pill-treatment', OFF) // 🔴
    .addRule('no-fake-browser-chrome', OFF) // 🔴
    .addRule('no-flat-page-type-scale', OFF) // 🔴
    .addRule('no-full-viewport-width', OFF) // 🔴
    .addRule('no-generic-handler-names', OFF) // 🔴
    .addRule('no-generic-marketing-copy', OFF) // 🔴
    .addRule('no-generic-purple-blue-icon-gradient', OFF) // 🔴
    .addRule('no-giant-component', ERROR)
    .addRule('no-gradient-text', OFF) // 🔴
    .addRule('no-hairline-border-wide-shadow', OFF) // 🔴
    .addRule('no-high-complexity-react-function', ERROR)
    .addRule('no-image-hover-transform', OFF) // 🔴
    .addRule('no-inline-exhaustive-style', OFF) // 🔴
    .addRule('no-inline-hoc-on-component', ERROR)
    .addRule('no-layout-shifting-interaction-state', OFF) // 🔴
    .addRule('no-manufactured-contrast-copy', OFF) // 🔴
    .addRule('no-mixed-animation-owners', OFF) // 🔴
    .addRule('no-mixed-icon-libraries', OFF) // 🔴
    .addRule('no-nested-card-surface', OFF) // 🔴
    .addRule('no-overloaded-hover-state', OFF) // 🔴
    .addRule('no-oversized-long-heading', OFF) // 🔴
    .addRule('no-pill-navigation-count', OFF) // 🔴
    .addRule('no-placeholder-persona-copy', OFF) // 🔴
    .addRule('no-prop-types', OFF) // 🔴
    .addRule('no-pulsing-status-dot', OFF) // 🔴
    .addRule('no-pure-black-shadow', OFF) // 🔴
    .addRule('no-radial-halo', OFF) // 🔴
    .addRule('no-react-children', OFF) // 🔴
    .addRule('no-react-dom-deprecated-apis', ERROR)
    .addRule('no-react19-deprecated-apis', ERROR)
    .addRule('no-redundant-display-class', OFF) // 🔴
    .addRule('no-redundant-should-component-update', ERROR) // 🔁
    .addRule('no-redundant-title-tooltip', OFF) // 🔴
    .addRule('no-render-in-render', ERROR)
    .addRule('no-repeated-container-text', OFF) // 🔴
    .addRule('no-repeated-emoji-tiles', OFF) // 🔴
    .addRule('no-repeated-glass-surfaces', OFF) // 🔴
    .addRule('no-repeated-hover-scale', OFF) // 🔴
    .addRule('no-repeated-kicker-labels', OFF) // 🔴
    .addRule('no-repeated-placeholder-navigation', OFF) // 🔴
    .addRule('no-repeated-section-shells', OFF) // 🔴
    .addRule('no-repeating-gradient-decoration', OFF) // 🔴
    .addRule('no-set-state', OFF) // 🔴 🔁
    .addRule('no-shape-assembled-illustration', OFF) // 🔴
    .addRule('no-side-tab-border', OFF) // 🔴
    // cspell:disable-next-line
    .addRule('no-svg-currentcolor-with-fill-class', OFF) // 🔴
    .addRule('no-symmetric-text-button-padding', OFF) // 🔴
    .addRule('no-tight-all-caps-heading', OFF) // 🔴
    .addRule('no-tight-display-tracking', OFF) // 🔴
    .addRule('no-tiny-uppercase-tracked-label', OFF) // 🔴
    .addRule('no-uniform-feature-card-grid', OFF) // 🔴
    .addRule('no-uppercase-mono-label', OFF) // 🔴
    .addRule('no-uppercase-tracked-navigation-label', OFF) // 🔴
    .addRule('no-wide-letter-spacing', OFF) // 🔴
    .addRule('no-z-index-9999', OFF) // 🔴
    .addRule('only-export-components', ERROR) // 🔁
    .addRule('prefer-dvh-over-vh', OFF) // 🔴
    .addRule('prefer-es6-class', ERROR) // 🔴 🔁
    .addRule('prefer-function-component', OFF) // 🔴
    .addRule('prefer-module-scope-pure-function', OFF) // 🔴
    .addRule('prefer-module-scope-static-value', OFF) // 🔴
    .addRule('prefer-tabular-numeric-data', OFF) // 🔴
    .addRule('prefer-truncate-shorthand', OFF) // 🔴
    .addRule('r3f-no-internal-imports', ERROR)
    .addRule('react-router-v8-no-meta-data-field', ERROR)
    .addRule('react-router-v8-no-react-router-dom-import', ERROR)
    .addRule('react-router-v8-no-removed-future-flags', ERROR)
    .addRule('require-autoplay-video-poster', OFF) // 🔴
    .addRule('require-scale-reveal-transform-origin', OFF) // 🔴
    .addRule('self-closing-comp', OFF) // 🔴 🔁
    .addRule('state-in-constructor', ERROR) // 🔴 🔁
    .addRule('styled-components-duplicate-css-property-in-block', OFF) // 🔴
    .addRule('zod-v4-no-deprecated-error-apis', ERROR)
    .addRule('zod-v4-no-deprecated-error-customization', ERROR)
    .addRule('zod-v4-no-deprecated-schema-apis', ERROR)
    .addRule('zod-v4-prefer-top-level-string-formats', OFF); // 🔴

  mainConfig
    ?.markCategory('Performance')
    .addRule('advanced-event-handler-refs', ERROR)
    .addRule('async-await-in-loop', ERROR)
    .addRule('async-defer-await', ERROR)
    .addRule('async-parallel', ERROR)
    .addRule('client-passive-event-listeners', ERROR)
    // cspell:disable-next-line
    .addRule('context-provider-value-from-unmemoized-local-literal', ERROR)
    .addRule('ink-prefer-use-animation', ERROR)
    .addRule('js-async-reduce-without-awaited-acc', ERROR)
    .addRule('js-batch-dom-css', ERROR)
    .addRule('js-cache-property-access', OFF) // 🔴
    .addRule('js-cache-storage', ERROR)
    .addRule('js-combine-iterations', OFF) // 🔴
    .addRule('js-flatmap-filter', OFF) // 🔴
    .addRule('js-hoist-intl', ERROR)
    .addRule('js-hoist-regexp', ERROR)
    .addRule('js-index-maps', ERROR)
    .addRule('js-length-check-first', OFF) // 🔴
    .addRule('js-min-max-loop', ERROR)
    .addRule('js-set-map-lookups', ERROR)
    .addRule('jsx-no-constructed-context-values', WARNING) // 🔁
    .addRule('jsx-no-jsx-as-prop', ERROR)
    .addRule('jsx-no-new-array-as-prop', ERROR)
    .addRule('jsx-no-new-function-as-prop', ERROR)
    .addRule('jsx-no-new-object-as-prop', ERROR)
    .addRule('motion-value-constructor-in-render', ERROR)
    // Covered by `react-doctor/no-array-index-as-key`
    .addRule('no-array-index-key', OFF) // 🔴
    .addRule('no-barrel-import', OFF) // 🔴
    .addRule('no-create-object-url-without-revoke', ERROR)
    .addRule('no-document-write', ERROR)
    .addRule('no-dynamic-import-path', ERROR)
    .addRule('no-eager-new-in-use-state-initializer', ERROR)
    .addRule('no-ease-in-motion', OFF) // 🔴
    .addRule('no-excessive-motion-stagger', OFF) // 🔴
    .addRule('no-flush-sync', ERROR)
    .addRule('no-full-lodash-import', ERROR)
    .addRule('no-global-css-variable-animation', ERROR)
    // cspell:disable-next-line
    .addRule('no-img-lazy-with-high-fetchpriority', ERROR)
    .addRule('no-img-without-dimensions', OFF) // 🔴
    .addRule('no-inline-bounce-easing', OFF) // 🔴
    .addRule('no-inline-prop-on-memo-component', ERROR)
    .addRule('no-json-parse-stringify-clone', ERROR)
    .addRule('no-large-animated-blur', ERROR)
    .addRule('no-layout-property-animation', ERROR)
    .addRule('no-layout-transition-inline', OFF) // 🔴
    .addRule('no-long-transition-duration', OFF) // 🔴
    .addRule('no-moment', ERROR)
    .addRule('no-permanent-will-change', ERROR)
    .addRule('no-spread-accumulator-in-reduce', ERROR)
    .addRule('no-srcset-without-sizes', ERROR)
    .addRule('no-sync-xhr', ERROR)
    .addRule('no-tailwind-layout-transition', OFF) // 🔴
    .addRule('no-transition-all', ERROR)
    .addRule('no-unbounded-animation-frame-loop', OFF) // 🔴
    // cspell:disable-next-line
    .addRule('no-undeferred-third-party', ERROR)
    .addRule('no-unstable-nested-components', ERROR) // 🔁
    // cspell:disable-next-line
    .addRule('no-unthrottled-scroll-mutation', ERROR)
    // cspell:disable-next-line
    .addRule('no-usememo-simple-expression', OFF) // 🔴
    .addRule('prefer-dynamic-import', ERROR)
    .addRule('prefer-motion-transform-property', OFF) // 🔴
    .addRule('prefer-stable-empty-fallback', ERROR)
    .addRule('r3f-cap-device-pixel-ratio', ERROR)
    .addRule('r3f-limit-shadowed-point-lights', ERROR)
    .addRule('r3f-no-allocation-in-pointer-move', ERROR)
    .addRule('r3f-no-clone-in-use-frame', ERROR)
    .addRule('r3f-no-compile-in-use-frame', ERROR)
    .addRule('r3f-no-deep-use-three-selector', ERROR)
    .addRule('r3f-no-extend-three-namespace', ERROR)
    .addRule('r3f-no-fresh-use-three-selector', ERROR)
    .addRule('r3f-no-inline-primitive-object', ERROR)
    .addRule('r3f-no-inline-resource-prop', ERROR)
    .addRule('r3f-no-manual-canvas-resize', ERROR)
    .addRule('r3f-no-new-in-use-frame', ERROR)
    .addRule('r3f-no-recursive-raf-with-use-frame', ERROR)
    .addRule('r3f-no-shader-configuration-mutation-in-use-frame', ERROR)
    .addRule('r3f-no-state-in-pointer-move', ERROR)
    .addRule('r3f-no-state-in-use-frame', ERROR)
    .addRule('r3f-no-sync-readback-in-use-frame', ERROR)
    .addRule('r3f-no-unstable-args', ERROR)
    .addRule('r3f-prefer-gpu-instanced-animation', ERROR)
    .addRule('r3f-prefer-gpu-position-animation', ERROR)
    .addRule('r3f-prefer-instanced-mesh', ERROR)
    .addRule('r3f-prefer-use-loader', ERROR)
    .addRule('r3f-require-dynamic-buffer-usage', ERROR)
    .addRule('r3f-require-owned-texture-cleanup', ERROR)
    .addRule('react-router-loader-fetch-forwards-signal', ERROR)
    .addRule('react-router-loader-parallel-fetch', ERROR)
    .addRule('react-router-prefer-route-lazy', ERROR)
    .addRule('redux-useselector-inline-derivation', ERROR)
    .addRule('redux-useselector-returns-new-collection', ERROR)
    .addRule('rendering-hoist-jsx', OFF) // 🔴
    .addRule('rendering-hydration-no-flicker', ERROR)
    .addRule('rendering-script-defer-async', ERROR)
    .addRule('rendering-svg-precision', OFF) // 🔴
    .addRule('rerender-defer-reads-hook', ERROR)
    .addRule('rerender-derived-state-from-hook', ERROR)
    .addRule('rerender-functional-setstate', ERROR)
    .addRule('rerender-lazy-ref-init', ERROR)
    .addRule('rerender-lazy-state-init', ERROR)
    .addRule('rerender-memo-before-early-return', ERROR)
    .addRule('rerender-memo-with-default-value', ERROR)
    .addRule('rerender-state-only-in-handlers', ERROR)
    .addRule('rerender-transitions-scroll', ERROR)
    .addRule('three-cap-device-pixel-ratio', ERROR)
    .addRule('three-limit-shadowed-point-lights', ERROR)
    .addRule('three-no-allocation-in-pointer-move', ERROR)
    .addRule('three-no-clone-in-animation-loop', ERROR)
    .addRule('three-no-compile-in-animation-loop', ERROR)
    .addRule('three-no-material-recompile-in-animation-loop', ERROR)
    .addRule('three-no-new-in-animation-loop', ERROR)
    .addRule('three-no-object-construction-in-render', ERROR)
    .addRule('three-no-redundant-uniforms-need-update', ERROR)
    .addRule('three-no-shader-configuration-mutation-in-animation-loop', ERROR)
    .addRule('three-no-state-in-animation-loop', ERROR)
    .addRule('three-no-state-in-pointer-move', ERROR)
    .addRule('three-no-sync-readback-in-animation-loop', ERROR)
    .addRule('three-no-unconditional-renderer-resize-in-animation-loop', ERROR)
    .addRule('three-prefer-gpu-instanced-animation', ERROR)
    .addRule('three-prefer-gpu-position-animation', ERROR)
    .addRule('three-prefer-instanced-mesh', ERROR)
    .addRule('three-require-dynamic-buffer-usage', ERROR)
    .addRule('three-require-owned-geometry-cleanup', ERROR)
    .addRule('three-require-owned-material-cleanup', ERROR)
    .addRule('three-require-owned-texture-cleanup', ERROR)
    .addRule('three-shader-no-inverse-of-uniform', ERROR)
    .addRule('three-shader-no-redundant-frag-depth', ERROR)
    .addRule('three-shader-prefer-small-integer-pow', ERROR)
    .addRule('three-shader-prefer-squared-distance-comparison', ERROR)
    .addRule('use-lazy-motion', ERROR)
    .addRule('webgl-no-sync-readback-in-animation-loop', ERROR)
    .addRule('zustand-no-fresh-selector-result', ERROR);

  mainConfig
    ?.markCategory('Security')
    .addRule('auth-token-in-web-storage', ERROR)
    .addRule('iframe-missing-sandbox', ERROR) // 🔁
    .addRule('jsx-no-script-url', ERROR) // 🔁
    // Only reports when the `target-blank-needs-explicit-protection` capability is set
    .addRule('jsx-no-target-blank', ERROR) // 🔁
    .addRule('no-danger', ERROR) // 🔴 🔁
    .addRule('no-eval', ERROR)
    .addRule('no-path-prefix-containment', ERROR)
    .addRule('no-secrets-in-client-code', ERROR)
    .addRule('react-markdown-unsanitized-raw-html', ERROR)
    .addRule('react-router-csp-nonce-consistency', ERROR)
    .addRule('window-open-without-noopener', ERROR);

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
    .addRule('nextjs-async-client-component', ERROR)
    .addRule('nextjs-async-dynamic-api-not-awaited', ERROR)
    .addRule('nextjs-error-boundary-missing-use-client', ERROR)
    .addRule('nextjs-global-error-missing-html-body', ERROR)
    .addRule('nextjs-image-missing-sizes', ERROR)
    .addRule('nextjs-inline-script-missing-id', ERROR)
    .addRule('nextjs-metadata-url-consistency', ERROR)
    .addRule('nextjs-missing-metadata', ERROR)
    .addRule('nextjs-no-a-element', ERROR)
    .addRule('nextjs-no-client-fetch-for-server-data', OFF) // 🔴
    .addRule('nextjs-no-client-side-redirect', ERROR)
    .addRule('nextjs-no-css-link', ERROR)
    .addRule('nextjs-no-default-export-in-route-handler', ERROR)
    .addRule('nextjs-no-edge-og-runtime', ERROR)
    .addRule('nextjs-no-font-link', ERROR)
    .addRule('nextjs-no-google-analytics-script', ERROR)
    .addRule('nextjs-no-head-import', ERROR)
    .addRule('nextjs-no-img-element', OFF) // 🔴
    .addRule('nextjs-no-native-script', ERROR)
    .addRule('nextjs-no-polyfill-script', ERROR)
    .addRule('nextjs-no-redirect-in-try-catch', ERROR)
    .addRule('nextjs-no-script-in-head', ERROR)
    .addRule('nextjs-no-side-effect-in-get-handler', ERROR)
    .addRule('nextjs-no-use-search-params-without-suspense', ERROR)
    .addRule('nextjs-no-vercel-og-import', ERROR)
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'nextjs'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configReactNative, 'react-doctor')
    ?.addConfig(['react-doctor/react-native', subConfigOptions])
    .addRule('expo-no-non-inlined-env', ERROR)
    .addRule('rn-animation-reaction-as-derived', ERROR)
    .addRule('rn-bottom-sheet-no-ignored-scroll-prop', ERROR)
    .addRule('rn-bottom-sheet-no-state-in-on-animate', ERROR)
    .addRule('rn-bottom-sheet-prefer-native', OFF) // 🔴
    .addRule('rn-bottom-sheet-use-integrated-scrollable', ERROR)
    .addRule('rn-detox-missing-await', ERROR)
    .addRule('rn-list-callback-per-row', ERROR)
    .addRule('rn-list-data-mapped', ERROR)
    .addRule('rn-list-missing-estimated-item-size', ERROR)
    .addRule('rn-list-recyclable-without-types', ERROR)
    .addRule('rn-no-deep-imports', ERROR)
    .addRule('rn-no-deprecated-modules', ERROR)
    .addRule('rn-no-dimensions-get', ERROR)
    .addRule('rn-no-falsy-and-render', ERROR)
    .addRule('rn-no-image-children', ERROR)
    // cspell:disable-next-line
    .addRule('rn-no-inline-flatlist-renderitem', ERROR)
    .addRule('rn-no-inline-object-in-list-item', ERROR)
    .addRule('rn-no-legacy-expo-packages', ERROR)
    .addRule('rn-no-legacy-shadow-styles', ERROR)
    .addRule('rn-no-non-native-navigator', OFF) // 🔴
    // cspell:disable-next-line
    .addRule('rn-no-panresponder', OFF) // 🔴
    .addRule('rn-no-raw-text', ERROR)
    .addRule('rn-no-renderitem-key', ERROR)
    .addRule('rn-no-scroll-state', ERROR)
    .addRule('rn-no-scrollview-mapped-list', ERROR)
    .addRule('rn-platform-shaking-use-direct-import', ERROR)
    .addRule('rn-prefer-expo-image', OFF) // 🔴
    .addRule('rn-prefer-pressable', OFF) // 🔴
    .addRule('rn-prefer-pressable-over-gesture-detector', ERROR)
    .addRule('rn-pressable-shared-value-mutation', ERROR)
    .addRule('rn-reanimated-4-no-legacy-spring-thresholds', ERROR)
    .addRule('rn-reanimated-4-no-removed-api', ERROR)
    // cspell:disable-next-line
    .addRule('rn-reanimated-4-use-worklets-scheduler', ERROR)
    .addRule('rn-scrollview-dynamic-padding', ERROR)
    .addRule('rn-scrollview-flex-in-content-container', ERROR)
    // cspell:disable-next-line
    .addRule('rn-style-prefer-boxshadow', ERROR)
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'react-native'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configTanstackStart, 'react-doctor')
    ?.addConfig(['react-doctor/tanstack-start', subConfigOptions])
    .addRule('tanstack-start-get-mutation', ERROR)
    .addRule('tanstack-start-loader-parallel-fetch', ERROR)
    .addRule('tanstack-start-missing-head-content', ERROR)
    .addRule('tanstack-start-missing-scripts', ERROR)
    .addRule('tanstack-start-no-anchor-element', ERROR)
    .addRule('tanstack-start-no-dynamic-server-fn-import', ERROR)
    .addRule('tanstack-start-no-navigate-in-render', ERROR)
    .addRule('tanstack-start-no-secrets-in-loader', ERROR)
    .addRule('tanstack-start-no-use-server-in-handler', ERROR)
    // cspell:disable-next-line
    .addRule('tanstack-start-no-useeffect-fetch', ERROR)
    .addRule('tanstack-start-redirect-in-try-catch', ERROR)
    .addRule('tanstack-start-route-property-order', ERROR)
    .addRule('tanstack-start-server-fn-method-order', ERROR)
    .addRule('tanstack-start-server-fn-validate-input', ERROR)
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'tanstack-start'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configTanstackQuery, 'react-doctor')
    ?.addConfig(['react-doctor/tanstack-query', subConfigOptions])
    .addRule('query-destructure-result', ERROR)
    .addRule('query-floating-mutate-async', ERROR)
    .addRule('query-mutation-missing-invalidation', ERROR)
    .addRule('query-no-mutation-in-effect-as-read', ERROR)
    .addRule('query-no-query-in-effect', ERROR)
    .addRule('query-no-rest-destructuring', ERROR)
    // cspell:disable-next-line
    .addRule('query-no-usequery-for-mutation', ERROR)
    .addRule('query-no-void-query-fn', ERROR)
    .addRule('query-stable-query-client', ERROR)
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'tanstack-query'),
    })
    .addOverrides();

  context
    .createConfigBuilder(configPreact, 'react-doctor')
    ?.addConfig(['react-doctor/preact', subConfigOptions])
    .addRule('preact-no-children-length', ERROR)
    .addRule('preact-no-react-hooks-import', ERROR)
    .addRule('preact-no-render-arguments', ERROR)
    .addRule('preact-prefer-ondblclick', ERROR)
    .addRule('preact-prefer-oninput', ERROR)
    .enableConfigTesterForPlugin('react-doctor', {
      /* v8 ignore next Only the config tester calls it */
      rulesToSkipInConfig: (ruleName) => isRuleSkippedInConfig(ruleName, 'preact'),
    })
    .addOverrides();
});
