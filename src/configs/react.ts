import {
  ERROR,
  GLOB_JSX_TSX,
  GLOB_JS_TS_X,
  OFF,
  REACT_ROUTER_PACKAGES,
  REMIX_PACKAGES,
  type RuleSeverity,
  WARNING,
} from '../constants';
import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import type {OmitStrict, Prettify} from '../types';
import {
  type MaybeReadonlyArray,
  allUnionMembers,
  isVersionAtLeast,
  mergeArrayOrBooleanRecords,
} from '../utils';
import {
  JSX_FILE_EXTENSIONS,
  NEXT_EXPORTS,
  REMIX_AND_REACT_ROUTER_EXPORTS,
  generateUseBaselineRuleOptions,
  noRestrictedHtmlElementsDefault,
  resolveFilesOption,
  resolveIgnoresOption,
} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleNamesInPlugin,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

export interface ReactPluginSettings {
  /**
   * Regex for Component Factory to use, defaults to `createReactClass`
   */
  createClass?: string;

  /**
   * Pragma to use, defaults to `React`
   */
  pragma?: string;

  /**
   * Fragment to use (may be a property of `pragma`), defaults to `Fragment`
   */
  fragment?: string;

  /**
   * React version.
   * `detect` automatically picks the version you have installed.
   * You can also use `16.0`, `16.3`, etc, if you want to override the detected value.
   * Defaults to the `defaultVersion` setting and warns if missing, and to `detect` in the future
   */
  version?: string;

  /**
   * Default React version to use when the version you have installed cannot be detected.
   * If not provided, defaults to the latest React version
   */
  defaultVersion?: string;

  /**
   * [Flow](https://flow.org) version, for example `0.53`.
   * `detect` reads it from the installed `flow-bin` package.
   * Used to correctly read the props of Flow-typed components
   */
  flowVersion?: string;

  /**
   * The names of any function used to wrap `propTypes`, e.g. `forbidExtraProps`.
   * If this isn't set, any `propTypes` wrapped in a function will be skipped
   */
  propWrapperFunctions?: readonly (
    | string
    | {
        /**
         * The name of the wrapper function
         */
        property: string;

        /**
         * The object the wrapper function is accessed on
         */
        object?: string;

        /**
         * For rules that check exact prop wrappers
         */
        exact?: boolean;
      }
  )[];

  /**
   * The name of any function used to wrap components, e.g. Mobx `observer` function.
   * If this isn't set, components wrapped by these functions will be skipped
   */
  componentWrapperFunctions?: readonly (
    | string
    | {
        /**
         * The name of the wrapper function
         */
        property: string;

        /**
         * Using `<pragma>` sets `object` to whatever value `settings.react.pragma` is set to
         */
        object?: string;
      }
  )[];

  /**
   * Components used as alternatives to `<form>` for forms, e.g. `<Form endpoint={ url } />`
   */
  formComponents?: readonly (
    | string
    | {
        /**
         * The name of the component
         */
        name: string;

        /**
         * The prop that plays the role of the `action` attribute
         */
        formAttribute: MaybeReadonlyArray<string>;
      }
  )[];

  /**
   * Components used as alternatives to `<a>` for linking, e.g. `<Link to={ url } />`
   */
  linkComponents?: readonly (
    | string
    | {
        /**
         * The name of the component
         */
        name: string;

        /**
         * The prop that plays the role of the `href` attribute
         */
        linkAttribute: MaybeReadonlyArray<string>;
      }
  )[];
}

export interface ReactXPluginSettings {
  /**
   * A regex pattern matching custom hooks treated as effect hooks
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#additionaleffecthooks
   */
  additionalEffectHooks?: string;

  /**
   * A regex pattern matching custom hooks treated as ref hooks
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#additionalrefhooks
   */
  additionalRefHooks?: string;

  /**
   * A regex pattern matching custom hooks treated as state hooks
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#additionalstatehooks
   */
  additionalStateHooks?: string;

  /**
   * React version.
   * Automatically set by eslint-config-un if detected
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#version
   */
  version?: string;

  /**
   * Customizes the React module import source.
   * Useful for non-standard distributions
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#importsource
   */
  importSource?: string;

  /**
   * Defines the prop used for polymorphic components
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#polymorphicpropname
   */
  polymorphicPropName?: string;

  /**
   * The [React Compiler](https://react.dev/learn/react-compiler) compilation mode the project
   * uses, which tells the rules how the compiler picks up the components and hooks
   * @see https://eslint-react.xyz/docs/configuration/configure-analyzer#compilationmode
   */
  compilationMode?: 'infer' | 'annotation' | 'syntax' | 'all';
}

/**
 * [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `react-hooks` property of the `settings` flat config option
 */
export interface ReactHooksPluginSettings {
  /**
   * A regular expression with custom effect hooks
   */
  additionalEffectHooks?: string;
}

type ReactXTypeAwareRules =
  | 'no-implicit-children'
  | 'no-implicit-key'
  | 'no-implicit-ref'
  | 'no-leaked-conditional-rendering'
  | 'no-unused-props';

type EslintPluginReactDomRules =
  | 'checked-requires-onchange-or-readonly'
  | 'forbid-dom-props'
  | 'no-invalid-html-attribute'
  | 'no-is-mounted';

interface ReactXSubConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, UnRulesConfigPartial<'eslint-react'>> {
  /**
   * By default, usage of [any of the legacy React APIs](https://react.dev/reference/react/legacy),
   * including
   * [deprecated lifecycle methods](https://react.dev/reference/react/Component#componentwillmount),
   * will be reported.
   * Using this option, you can allow some of them or change the severity of the problems.
   *
   * The default severity is `error`, with the only exception of `classComponent`, which is `warn`.
   *
   * Affected rules:
   * - `Children`:
   *   [`eslint-react/no-children-count`](https://eslint-react.xyz/docs/rules/no-children-count),
   *   [`eslint-react/no-children-for-each`](https://eslint-react.xyz/docs/rules/no-children-for-each),
   *   [`eslint-react/no-children-map`](https://eslint-react.xyz/docs/rules/no-children-map),
   *   [`eslint-react/no-children-only`](https://eslint-react.xyz/docs/rules/no-children-only),
   *   [`eslint-react/no-children-to-array`](https://eslint-react.xyz/docs/rules/no-children-to-array)
   * - `cloneElement`:
   *   [`eslint-react/no-clone-element`](https://eslint-react.xyz/docs/rules/no-clone-element)
   * - `classComponent`:
   *   [`eslint-react/no-class-component`](https://eslint-react.xyz/docs/rules/no-class-component)
   * - `createRef`:
   *   [`eslint-react/no-create-ref`](https://eslint-react.xyz/docs/rules/no-create-ref)
   * - `forwardRef`:
   *   [`eslint-react/no-forward-ref`](https://eslint-react.xyz/docs/rules/no-forward-ref)
   * - `componentWillMount`:
   *   [`eslint-react/no-component-will-mount`](https://eslint-react.xyz/docs/rules/no-component-will-mount)
   * - `componentWillReceiveProps`:
   *   [`eslint-react/no-component-will-receive-props`](https://eslint-react.xyz/docs/rules/no-component-will-receive-props)
   * - `componentWillUpdate`:
   *   [`eslint-react/no-component-will-update`](https://eslint-react.xyz/docs/rules/no-component-will-update)
   */
  noLegacyApis?: Partial<
    Record<
      | 'Children'
      | 'cloneElement'
      | 'classComponent'
      // | 'createElement'
      | 'createRef'
      | 'forwardRef'
      // | 'isValidElement'
      // | 'PureComponent'
      | 'componentWillMount'
      | 'componentWillReceiveProps'
      | 'componentWillUpdate',
      boolean | 'warn'
    >
  >;

  /**
   * Applies the rules requiring type information.
   *
   * 📁 Default `files`: same files as the `ts/typeAware` sub-config
   * @default true // if `ts` config is enabled
   */
  configTypeAwareRules?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'eslint-react'>, `eslint-react/${ReactXTypeAwareRules}`>
      >;
}

interface HooksSubConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'react-hooks'> {
  /**
   * Enables the [React Compiler](https://react.dev/learn/react-compiler) rules shipped by
   * `eslint-plugin-react-hooks`
   * @default true
   */
  enableReactCompilerRules?: boolean;
}

interface RefreshSubConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'react-refresh'> {
  /**
   * "If you use a framework that handles HMR of some specific exports, you can use this option to
   * avoid warning for them." - plugin docs
   *
   * Note that we detect some frameworks and add their exports to this list automatically.
   * Names specified here will be added to the final list, not overwrite it.
   * Using the object notation, you can also exclude any of the detected exports by setting it to
   * `false`.
   * - **Remix** and **React Router**: the route module exports which their Vite plugins either
   *   strip from the client bundle or accept on refresh.
   *   Note that the "supported exports" sections of the
   *   [Remix](https://v2.remix.run/docs/discussion/hot-module-replacement#supported-exports) and
   *   [React Router](https://reactrouter.com/explanation/hot-module-replacement#supported-exports)
   *   docs only list a subset of them.
   *   A single combined list is added if *any* of the following packages is installed:
   *   `@remix-run/{react,node,serve,dev}`, `@react-router/{react,node,serve,dev}`.
   * - **Next.js**: adds various user-exported functions and variables if `next` package is
   *   installed.
   *
   * Affected rule:
   * - [`react-refresh/only-export-components`](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/blob/HEAD/README.md#options)
   */
  allowExportNames?: ArrayOrBooleanRecord;

  /**
   * Other rule's options.
   * Will be merged with options generated by our config.
   *
   * Affected rule:
   * - [`react-refresh/only-export-components`](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/blob/HEAD/README.md#options)
   */
  options?: Prettify<
    OmitStrict<GetRuleOptions<'react-refresh', 'only-export-components'>, 'allowExportNames'>
  >;
}

/**
 * [React](https://react.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 *
 * 🧩 Plugins:
 * - [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react)
 * - [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) **with
 *   `eslint-react` prefix**
 * - [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks)
 *
 * Since `eslint-plugin-react` and `@eslint-react/eslint-plugin` have some overlapping rules, and
 * `eslint-plugin-react` has some rules that are not relevant in modern codebases, there exists an
 * option to control which rules from which plugins, if any, will be used.
 * Refer to `pluginX` option JSDoc for more details.
 *
 * - `allowDefaultExportsInJsxFiles`: micro config to allow default exports in all JSX files.
 * - `reactX`: runtime agnostic ("X") and "Naming Convention" rules from
 *   `@eslint-react/eslint-plugin`.
 * - `hooks`: rules from `eslint-plugin-react-hooks`.
 * - `dom`: DOM specific rules from both `@eslint-react/eslint-plugin` and
 *   `eslint-plugin-react`.
 * - `refresh`: rules from `eslint-plugin-react-refresh`.
 * - `youMightNotNeedAnEffect`: rules from `eslint-plugin-react-you-might-not-need-an-effect`.
 * - `html`: rules from `@html-eslint/eslint-plugin-react`.
 * - `typeAwareRules`: rules requiring type information
 */
export interface ReactEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'react'> {
  /**
   * Enables or specifies the configuration for
   * [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) plugin.
   *
   * Only includes [runtime agnostic ("X")](https://eslint-react.xyz/docs/rules#x-rules) and
   * ["Naming Convention"](https://eslint-react.xyz/docs/rules#naming-convention-rules) rules.
   *
   * Disabling this sub-config does not stop all the rules from `@eslint-react/eslint-plugin` from
   * being used in other sub-configs.
   * If you for some reason do not want to use this plugin's rules altogether, set `pluginX` option
   * to `never` on `react` config.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin)
   * @default true
   */
  configReactX?: boolean | ReactXSubConfigOptions<ExtraPlugins>;

  /**
   * Enables or specifies the configuration for the React Hooks rules.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks)
   * @default true
   */
  configHooks?: boolean | HooksSubConfigOptions<ExtraPlugins>;

  /**
   * Enables or specifies the configuration for DOM specific rules from
   * [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) and
   * [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react) plugins.
   *
   * To avoid including the rules from any of these plugins, set `pluginX` option to `never` or
   * `only` to completely ignore `@eslint-react/eslint-plugin` or `eslint-plugin-react` rules
   * respectively.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `react-dom` package is installed
   */
  configDom?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        'eslint-react' | Pick<UnRulesConfigPartial<'react'>, `react/${EslintPluginReactDomRules}`>
      >;

  /**
   * Enables or specifies the configuration for the React Fast Refresh rules.
   *
   * Will set `allowConstantExport: true` if `vite` package is installed.
   *
   * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]sx</code> (JSX files only, as per the plugin
   * recommendation)
   *
   * 🧩 Main plugin: [`eslint-plugin-react-refresh`](https://npmx.dev/eslint-plugin-react-refresh)
   * @default true
   */
  configRefresh?: boolean | RefreshSubConfigOptions<ExtraPlugins>;

  /**
   * Allows default exports in JSX files.
   *
   * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]sx</code>
   *
   * Affected rule:
   * - [`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md)
   * @default true
   */
  configAllowDefaultExportsInJsxFiles?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'import'>, 'import/no-default-export'>
      >;

  /**
   * Enables or specifies the configuration for the rules reporting the effects you might not need.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`eslint-plugin-react-you-might-not-need-an-effect`](https://npmx.dev/eslint-plugin-react-you-might-not-need-an-effect)
   * @default true
   */
  configYouMightNotNeedAnEffect?:
    | boolean
    | UnFlatConfigEntryBase<ExtraPlugins, 'react-you-might-not-need-an-effect'>;

  /**
   * Enables or specifies the configuration for the HTML rules applied to JSX.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * 🧩 Main plugin: [`@html-eslint/eslint-plugin-react`](https://npmx.dev/@html-eslint/eslint-plugin-react)
   * @default true
   */
  configHtml?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'html-react'>;

  /**
   * Controls how rules from
   * [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) and
   * [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react) are used.
   * - `prefer`: if the same(-ish) rule exists both in `@eslint-react/eslint-plugin` and
   *   `eslint-plugin-react` (the full list is below), use the one from
   *   `@eslint-react/eslint-plugin`.
   *   Use all the other unique rules from both of these plugins.
   * - `avoid`: same as `prefer`, but `eslint-plugin-react`'s version is preferred.
   * - `only`: do not use `eslint-plugin-react` at all.
   * - `never`: do not use `@eslint-react/eslint-plugin` at all.
   *
   * ### The list of "double implementation" rules
   *
   * | `@eslint-react/eslint-plugin` name(s) | `eslint-plugin-react` name(s) |
   * | --- | --- |
   * | [`eslint-react/no-access-state-in-setstate`](https://eslint-react.xyz/docs/rules/no-access-state-in-setstate) | [`react/no-access-state-in-setstate`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-access-state-in-setstate.md) |
   * | [`eslint-react/no-array-index-key`](https://eslint-react.xyz/docs/rules/no-array-index-key) | [`react/no-array-index-key`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-array-index-key.md) |
   * | [`eslint-react/jsx-no-children-prop`](https://eslint-react.xyz/docs/rules/jsx-no-children-prop) | [`react/no-children-prop`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-children-prop.md) |
   * | [`eslint-react/jsx-no-comment-textnodes`](https://eslint-react.xyz/docs/rules/jsx-no-comment-textnodes) | [`react/jsx-no-comment-textnodes`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-comment-textnodes.md) |
   * | [`eslint-react/no-direct-mutation-state`](https://eslint-react.xyz/docs/rules/no-direct-mutation-state) | [`react/no-direct-mutation-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-direct-mutation-state.md) |
   * | [`eslint-react/jsx-no-key-after-spread`](https://eslint-react.xyz/docs/rules/jsx-no-key-after-spread), [`eslint-react/no-duplicate-key`](https://eslint-react.xyz/docs/rules/no-duplicate-key), [`eslint-react/no-missing-key`](https://eslint-react.xyz/docs/rules/no-missing-key) | [`react/jsx-key`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-key.md) |
   * | [`eslint-react/no-leaked-conditional-rendering`](https://eslint-react.xyz/docs/rules/no-leaked-conditional-rendering) | [`react/jsx-no-leaked-render`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-leaked-render.md) |
   * | [`eslint-react/no-missing-component-display-name`](https://eslint-react.xyz/docs/rules/no-missing-component-display-name), [`eslint-react/no-missing-context-display-name`](https://eslint-react.xyz/docs/rules/no-missing-context-display-name) | [`react/display-name`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/display-name.md) |
   * | [`eslint-react/no-nested-component-definitions`](https://eslint-react.xyz/docs/rules/no-nested-component-definitions) | [`react/no-unstable-nested-components`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unstable-nested-components.md) |
   * | [`eslint-react/no-set-state-in-component-did-mount`](https://eslint-react.xyz/docs/rules/no-set-state-in-component-did-mount) | [`react/no-did-mount-set-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-did-mount-set-state.md) |
   * | [`eslint-react/no-set-state-in-component-did-update`](https://eslint-react.xyz/docs/rules/no-set-state-in-component-did-update) | [`react/no-did-update-set-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-did-update-set-state.md) |
   * | [`eslint-react/no-set-state-in-component-will-update`](https://eslint-react.xyz/docs/rules/no-set-state-in-component-will-update) | [`react/no-will-update-set-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-will-update-set-state.md) |
   * | [`eslint-react/no-unsafe-component-will-mount`](https://eslint-react.xyz/docs/rules/no-unsafe-component-will-mount), [`eslint-react/no-unsafe-component-will-receive-props`](https://eslint-react.xyz/docs/rules/no-unsafe-component-will-receive-props), [`eslint-react/no-unsafe-component-will-update`](https://eslint-react.xyz/docs/rules/no-unsafe-component-will-update) | [`react/no-unsafe`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unsafe.md) |
   * | [`eslint-react/no-unstable-context-value`](https://eslint-react.xyz/docs/rules/no-unstable-context-value) | [`react/jsx-no-constructed-context-values`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-constructed-context-values.md) |
   * | [`eslint-react/no-unstable-default-props`](https://eslint-react.xyz/docs/rules/no-unstable-default-props) | [`react/no-object-type-as-default-prop`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-object-type-as-default-prop.md) |
   * | [`eslint-react/no-unused-class-component-members`](https://eslint-react.xyz/docs/rules/no-unused-class-component-members) | [`react/no-unused-class-component-methods`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unused-class-component-methods.md) |
   * | [`eslint-react/no-unused-state`](https://eslint-react.xyz/docs/rules/no-unused-state) | [`react/no-unused-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unused-state.md) |
   * | [`eslint-react/jsx-no-useless-fragment`](https://eslint-react.xyz/docs/rules/jsx-no-useless-fragment) | [`react/jsx-no-useless-fragment`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-useless-fragment.md) |
   * | [`eslint-react/dom-no-dangerously-set-innerhtml`](https://eslint-react.xyz/docs/rules/dom-no-dangerously-set-innerhtml) | [`react/no-danger`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-danger.md) |
   * | [`eslint-react/dom-no-dangerously-set-innerhtml-with-children`](https://eslint-react.xyz/docs/rules/dom-no-dangerously-set-innerhtml-with-children) | [`react/no-danger-with-children`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-danger-with-children.md) |
   * | [`eslint-react/dom-no-find-dom-node`](https://eslint-react.xyz/docs/rules/dom-no-find-dom-node) | [`react/no-find-dom-node`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-find-dom-node.md) |
   * | [`eslint-react/dom-no-missing-button-type`](https://eslint-react.xyz/docs/rules/dom-no-missing-button-type) | [`react/button-has-type`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/button-has-type.md) |
   * | [`eslint-react/dom-no-missing-iframe-sandbox`](https://eslint-react.xyz/docs/rules/dom-no-missing-iframe-sandbox) | [`react/iframe-missing-sandbox`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/iframe-missing-sandbox.md) |
   * | [`eslint-react/jsx-no-namespace`](https://eslint-react.xyz/docs/rules/jsx-no-namespace) | [`react/no-namespace`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-namespace.md) |
   * | [`eslint-react/dom-no-render-return-value`](https://eslint-react.xyz/docs/rules/dom-no-render-return-value) | [`react/no-render-return-value`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-render-return-value.md) |
   * | [`eslint-react/dom-no-script-url`](https://eslint-react.xyz/docs/rules/dom-no-script-url) | [`react/jsx-no-script-url`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-script-url.md) |
   * | [`eslint-react/dom-no-unknown-property`](https://eslint-react.xyz/docs/rules/dom-no-unknown-property) | [`react/no-unknown-property`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unknown-property.md) |
   * | [`eslint-react/dom-no-unsafe-iframe-sandbox`](https://eslint-react.xyz/docs/rules/dom-no-unsafe-iframe-sandbox) | [`react/iframe-missing-sandbox`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/iframe-missing-sandbox.md) |
   * | [`eslint-react/dom-no-unsafe-target-blank`](https://eslint-react.xyz/docs/rules/dom-no-unsafe-target-blank) | [`react/jsx-no-target-blank`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-target-blank.md) |
   * | [`eslint-react/dom-no-void-elements-with-children`](https://eslint-react.xyz/docs/rules/dom-no-void-elements-with-children) | [`react/void-dom-elements-no-children`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/void-dom-elements-no-children.md) |
   * | [`eslint-react/dom-no-string-style-prop`](https://eslint-react.xyz/docs/rules/dom-no-string-style-prop) | [`react/style-prop-object`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/style-prop-object.md) |
   * @default 'prefer'
   */
  pluginX?: 'prefer' | 'avoid' | 'only' | 'never';

  /**
   * Detected automatically from a major version of the installed version of `react` package, but
   * can also be specified manually here.
   * Pass a string like `'19.10'` for a minor version that a number can't express
   */
  reactVersion?: number | string;

  /**
   * A flag indicating
   * [the new JSX Transform](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)
   * is used.
   *
   * Affected rules:
   * - [`react/jsx-uses-react`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-uses-react.md)
   * - [`react/react-in-jsx-scope`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/react-in-jsx-scope.md)
   * @default true // if React version is 17 or higher
   */
  newJsxTransform?: boolean;

  /**
   * A list of disallowed React or HTML elements.
   * Pass `true` to disallow or `string` to also provide a custom error message.
   *
   * By default, all deprecated or non-standard HTML tags are disallowed.
   * Pass `false` to re-allow any of them.
   *
   * Affected rule:
   * - [`react/forbid-elements`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-elements.md)
   * @example {center: false, pre: true, button: 'use <Button> instead'}
   */
  disallowedElements?: Partial<Record<string, boolean | string>>;

  /**
   * Whether to prefer or avoid boolean shorthand syntax in JSX (i.e.
   * `<foo bar />` over `<foo bar={true} />`).
   * - `prefer`/`avoid`: prefer/avoid boolean shorthand syntax, use `warn` severity.
   * - `prefer-error`/`avoid-error`: prefer/avoid boolean shorthand syntax, use `error` severity.
   * - `off`: allow both syntaxes.
   *
   * Affected rule:
   * - [`react/jsx-boolean-value`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-boolean-value.md)
   * @default 'prefer'
   */
  shorthandBoolean?: 'prefer' | 'prefer-error' | 'avoid' | 'avoid-error' | 'off';

  /**
   * Whether to prefer or avoid Fragment shorthand syntax in JSX (i.e.
   * `<>...</>` over `<Fragment>...</Fragment>`).
   * - `prefer`/`avoid`: prefer/avoid Fragment shorthand syntax, use `warn` severity.
   * - `prefer-error`/`avoid-error`: prefer/avoid Fragment shorthand syntax, use `error` severity.
   * - `off`: allow both syntaxes.
   *
   * Affected rule:
   * - [`react/jsx-fragments`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-fragments.md)
   * @default 'prefer'
   */
  shorthandFragment?: 'prefer' | 'prefer-error' | 'avoid' | 'avoid-error' | 'off';
}

const LATEST_REACT_VERSION = 19;

const getSeverity = (severity: boolean | 'warn' = true) =>
  severity === 'warn' ? WARNING : severity ? ERROR : OFF;

const NO_ACCESS_STATE_IN_SETSTATE_SEVERITY = ERROR;
const NO_ARRAY_INDEX_KEY_SEVERITY = WARNING;
const NO_CHILDREN_PROP_SEVERITY = ERROR;
const NO_COMMENT_TEXTNODES_SEVERITY = ERROR;
const NO_DIRECT_MUTATION_STATE_SEVERITY = ERROR;
const NO_DUPLICATE_OR_MISSING_KEY_SEVERITY = ERROR;
const NO_LEAKED_CONDITIONAL_RENDERING_SEVERITY = ERROR;
const NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY = WARNING;
const NO_NESTED_COMPONENT_DEFINITIONS_SEVERITY = ERROR;
const NO_SET_STATE_IN_COMPONENT_DID_MOUNT_SEVERITY = WARNING;
const NO_SET_STATE_IN_COMPONENT_DID_UPDATE_SEVERITY = WARNING;
const NO_SET_STATE_IN_COMPONENT_WILL_UPDATE_SEVERITY = WARNING;
const NO_UNSTABLE_CONTEXT_VALUE_SEVERITY = WARNING;
const NO_UNSTABLE_DEFAULT_PROPS_SEVERITY = WARNING;
const NO_UNUSED_CLASS_COMPONENT_MEMBERS_SEVERITY = WARNING;
const NO_UNUSED_STATE_SEVERITY = WARNING;
const NO_USELESS_FRAGMENT_SEVERITY = WARNING;

const REACT_ORIGINAL_DOM_RULES: ReadonlySet<string> = new Set([
  'button-has-type',
  'checked-requires-onchange-or-readonly',
  'forbid-dom-props',
  'iframe-missing-sandbox',
  'jsx-no-script-url',
  'jsx-no-target-blank',
  'no-invalid-html-attribute',
  'no-danger',
  'no-danger-with-children',
  'no-find-dom-node',
  'no-is-mounted',
  'no-namespace',
  'no-render-return-value',
  'no-unknown-property',
  'void-dom-elements-no-children',
] satisfies readonly GetRuleNamesInPlugin<'react'>[]);

const REACT_X_TYPE_AWARE_RULES: ReadonlySet<string> = new Set(
  allUnionMembers<ReactXTypeAwareRules>()([
    'no-implicit-children',
    'no-implicit-key',
    'no-implicit-ref',
    'no-leaked-conditional-rendering',
    'no-unused-props',
  ] satisfies readonly GetRuleNamesInPlugin<'eslint-react'>[]),
);

const DEFAULT_FILES = [GLOB_JS_TS_X] as const;

export default defineUnConfig<ReactEslintConfigOptions, readonly ['ts']>('react', {
  enabledBy: {package: 'react'},
  needs: ['ts'],
})((context, optionsRaw, {ts: tsConfigResult}) => {
  const isReactDomInstalled = context.packagesInfo['react-dom'] != null;
  const reactPackageInfo = context.packagesInfo.react;

  const optionsResolved = assignDefaults(optionsRaw, {
    configAllowDefaultExportsInJsxFiles: true,
    configHooks: true,
    configReactX: true,
    configDom: isReactDomInstalled,
    configRefresh: true,
    configYouMightNotNeedAnEffect: true,
    configHtml: true,
    pluginX: 'prefer',
    shorthandBoolean: 'prefer',
    shorthandFragment: 'prefer',
    reactVersion: reactPackageInfo?.versions.major ?? LATEST_REACT_VERSION,
  });

  const {
    configAllowDefaultExportsInJsxFiles,
    configHooks,
    configReactX,
    configDom,
    configRefresh,
    configYouMightNotNeedAnEffect,
    configHtml,
    pluginX,
    shorthandBoolean,
    shorthandFragment,
    reactVersion,
  } = optionsResolved;
  const isMinVersion17 = isVersionAtLeast(reactVersion, '17');

  optionsResolved.newJsxTransform ??= isMinVersion17;

  /**
   * These are read from the root of the `settings` object by the plugin, unlike the rest which are
   * read from its `react` property
   */
  type ReactRootPluginSettingName =
    | 'componentWrapperFunctions'
    | 'formComponents'
    | 'linkComponents'
    | 'propWrapperFunctions';

  const isReactXEnabled = pluginX !== 'never';

  const pluginSettings = context.getPluginSettings('react');

  const {
    componentWrapperFunctions,
    formComponents,
    linkComponents,
    propWrapperFunctions,
    ...namespacedPluginSettings
  } = pluginSettings || {};

  const isReactEnabled = pluginX !== 'only';
  const isReactPreferred = pluginX === 'avoid' || pluginX === 'never';
  const isReactXPreferred = pluginX === 'prefer' || pluginX === 'only';
  const isConfigXDisabled = configReactX === false;

  const getDoubleRuleSeverity = (severity: RuleSeverity, isXRule?: boolean) =>
    (isReactXPreferred && !isReactXEnabled) ||
    (isReactPreferred && !isReactEnabled) ||
    (!isReactXPreferred && isXRule === true) ||
    (!isReactPreferred && isXRule === false)
      ? OFF
      : severity;

  const reactFullVersion = String(
    (optionsRaw && typeof optionsRaw === 'object' ? optionsRaw.reactVersion : null) ??
      reactPackageInfo?.versions.full ??
      optionsResolved.reactVersion,
  );

  const reactOriginalSettings = isReactEnabled
    ? ({
        version: reactFullVersion,
        ...namespacedPluginSettings,
      } satisfies OmitStrict<ReactPluginSettings, ReactRootPluginSettingName>)
    : null;

  const reactOriginalRootSettings = isReactEnabled
    ? ({
        componentWrapperFunctions,
        formComponents,
        linkComponents,
        propWrapperFunctions,
      } satisfies Pick<ReactPluginSettings, ReactRootPluginSettingName>)
    : null;

  const {newJsxTransform} = optionsResolved;
  const isMinVersion19 = isVersionAtLeast(reactVersion, '19');

  const extraFlatConfigForReactOriginal: EslintFlatConfigEntry = {
    // Copied from https://github.com/jsx-eslint/eslint-plugin-react/blob/e6b5b41191690ee166d0cca1e9db27092b910f03/index.js#L86
    ...(isReactEnabled &&
      newJsxTransform && {
        languageOptions: {
          parserOptions: {
            jsxPragma: null, // for `@typescript/eslint-parser`
          },
        },
      }),
  };

  const configBuilderReactOriginal = context.createConfigBuilder(optionsResolved, 'react');

  const noUnsafeClassComponentMethodsSeverity = isMinVersion17 ? WARNING : OFF;

  // Legend:
  // 🟢 - in recommended
  // Check rule usage: https://github.com/search?q=path%3A%2F.*eslint%5B%5E%5C%2F%5D*%24%2F+%22react%2Fboolean-prop-naming%22&type=code

  configBuilderReactOriginal
    ?.addConfig(
      [
        'react/plugin-original',
        {
          filesDefault: DEFAULT_FILES,
          settings: {
            '': reactOriginalRootSettings,
            react: reactOriginalSettings,
          },
        },
      ],
      extraFlatConfigForReactOriginal,
    )
    .addRule('boolean-prop-naming', OFF)
    .addRule('default-props-match-prop-types', ERROR)
    .addRule('destructuring-assignment', OFF)
    .addRule(
      'display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, false),
    ) // 🟢
    .addRule('forbid-component-props', OFF)
    .addRule('forbid-elements', ERROR, [
      {
        forbid: Object.entries({
          ...noRestrictedHtmlElementsDefault,
          ...optionsResolved.disallowedElements,
        })
          .map(([element, isDisallowedOrErrorMessage]) =>
            typeof isDisallowedOrErrorMessage === 'string'
              ? {element, message: isDisallowedOrErrorMessage}
              : isDisallowedOrErrorMessage
                ? element
                : null,
          )
          .filter((value) => value != null),
      },
    ])
    .addRule('forbid-foreign-prop-types', isMinVersion19 ? OFF : ERROR) // propTypes only rule
    .addRule('forbid-prop-types', OFF) // propTypes only rule
    .addRule('forward-ref-uses-ref', ERROR)
    .addRule('function-component-definition', ERROR, [
      {
        namedComponents: 'arrow-function',
        unnamedComponents: 'arrow-function',
      },
    ])
    .addRule('hook-use-state', ERROR, [{allowDestructuredState: true}])
    .addRule(
      'jsx-boolean-value',
      shorthandBoolean === 'prefer-error' || shorthandBoolean === 'avoid-error'
        ? ERROR
        : shorthandBoolean === 'prefer' || shorthandBoolean === 'avoid'
          ? WARNING
          : OFF,
      [shorthandBoolean === 'prefer-error' || shorthandBoolean === 'prefer' ? 'never' : 'always'],
    )
    .addRule('jsx-child-element-spacing', OFF)
    .addRule('jsx-closing-bracket-location', OFF)
    .addRule('jsx-closing-tag-location', OFF)
    .addRule('jsx-curly-brace-presence', WARNING, [
      {props: 'never', children: 'never', propElementValues: 'always'},
    ])
    .addRule('jsx-curly-newline', OFF)
    .addRule('jsx-curly-spacing', OFF)
    .addRule('jsx-equals-spacing', OFF)
    .addRule('jsx-filename-extension', WARNING, [
      {
        extensions: [...JSX_FILE_EXTENSIONS],
        ignoreFilesWithoutCode: true,
      },
    ])
    .addRule('jsx-first-prop-new-line', OFF)
    .addRule(
      'jsx-fragments',
      shorthandFragment === 'prefer-error' || shorthandFragment === 'avoid-error'
        ? ERROR
        : shorthandFragment === 'prefer' || shorthandFragment === 'avoid'
          ? WARNING
          : OFF,
      [
        shorthandFragment === 'prefer-error' || shorthandFragment === 'prefer'
          ? 'syntax'
          : 'element',
      ],
    )
    .addRule('jsx-handler-names', OFF)
    .addRule('jsx-indent', OFF)
    .addRule('jsx-indent-props', OFF)
    .addRule('jsx-key', getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, false), [
      {
        checkFragmentShorthand: true,
        checkKeyMustBeforeSpread: true,
        warnOnDuplicates: true,
      },
    ]) // 🟢
    .addRule('jsx-max-depth', OFF)
    .addRule('jsx-max-props-per-line', OFF)
    .addRule('jsx-newline', OFF)
    .addRule('jsx-no-bind', ERROR, [
      {
        // Disallowing functions would require `useCallback` for every handler, though it only
        // matters for `memo` components and hook dependencies, and the React Compiler memoizes
        // handlers on its own
        allowArrowFunctions: true,
        allowFunctions: true,

        ignoreRefs: true,
      },
    ])
    .addRule(
      'jsx-no-comment-textnodes',
      getDoubleRuleSeverity(NO_COMMENT_TEXTNODES_SEVERITY, false),
    ) /** @aka no-comment-textnodes */ // 🟢
    .addRule(
      'jsx-no-constructed-context-values',
      getDoubleRuleSeverity(NO_UNSTABLE_CONTEXT_VALUE_SEVERITY, false),
    )
    .addRule('jsx-no-duplicate-props', ERROR) // 🟢
    // 🤔 Has many issues like https://github.com/jsx-eslint/eslint-plugin-react/issues/3292
    .addRule(
      'jsx-no-leaked-render',
      isReactXEnabled && !isConfigXDisabled
        ? OFF
        : getDoubleRuleSeverity(NO_LEAKED_CONDITIONAL_RENDERING_SEVERITY, false),
    )
    // 🤔 From my understanding a rather niche rule, mostly useful in i18n apps
    .addRule('jsx-no-literals', OFF)
    .addRule('jsx-no-undef', ERROR) // 🟢
    .addRule(
      'jsx-no-useless-fragment',
      getDoubleRuleSeverity(NO_USELESS_FRAGMENT_SEVERITY, false),
      [{allowExpressions: true}],
    )
    .addRule('jsx-one-expression-per-line', OFF)
    .addRule('jsx-pascal-case', WARNING, [{allowNamespace: true}])
    .addRule('jsx-props-no-multi-spaces', OFF)
    .addRule('jsx-props-no-spread-multi', ERROR)
    .addRule('jsx-props-no-spreading', ERROR, [
      {custom: 'ignore' /* Only enforced on HTML elements */},
    ])
    .addRule('jsx-sort-props', OFF)
    .addRule('jsx-tag-spacing', OFF)
    .addRule('jsx-uses-react', newJsxTransform ? OFF : ERROR) // 🟢
    .addRule('jsx-uses-vars', ERROR) // 🟢
    .addRule('jsx-wrap-multilines', OFF) /** @aka wrap-multilines */
    .addRule(
      'no-access-state-in-setstate',
      getDoubleRuleSeverity(NO_ACCESS_STATE_IN_SETSTATE_SEVERITY, false),
    )
    .addRule('no-adjacent-inline-elements', OFF)
    .addRule('no-array-index-key', getDoubleRuleSeverity(NO_ARRAY_INDEX_KEY_SEVERITY, false))
    .addRule('no-arrow-function-lifecycle', ERROR)
    .addRule('no-children-prop', getDoubleRuleSeverity(NO_CHILDREN_PROP_SEVERITY, false)) // 🟢
    // TODO
    .addRule('no-deprecated', ERROR) // 🟢
    .addRule(
      'no-did-mount-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_MOUNT_SEVERITY, false),
    )
    .addRule(
      'no-did-update-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_UPDATE_SEVERITY, false),
    )
    .addRule(
      'no-direct-mutation-state',
      getDoubleRuleSeverity(NO_DIRECT_MUTATION_STATE_SEVERITY, false),
    ) // 🟢
    .addRule('no-multi-comp', ERROR)
    .addRule(
      'no-object-type-as-default-prop',
      getDoubleRuleSeverity(NO_UNSTABLE_DEFAULT_PROPS_SEVERITY, false),
    )
    .addRule('no-redundant-should-component-update', ERROR)
    .addRule('no-set-state', OFF)
    .addRule('no-string-refs', ERROR, [{noTemplateLiterals: true}]) // 🟢
    .addRule('no-this-in-sfc', ERROR)
    .addRule('no-typos', ERROR)
    .addRule('no-unescaped-entities', OFF) // 🟢
    .addRule('no-unsafe', getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, false)) // 🟢(off)
    .addRule(
      'no-unstable-nested-components',
      getDoubleRuleSeverity(NO_NESTED_COMPONENT_DEFINITIONS_SEVERITY, false),
      [{allowAsProps: true}],
    )
    .addRule(
      'no-unused-class-component-methods',
      getDoubleRuleSeverity(NO_UNUSED_CLASS_COMPONENT_MEMBERS_SEVERITY, false),
    )
    .addRule('no-unused-prop-types', WARNING)
    .addRule('no-unused-state', getDoubleRuleSeverity(NO_UNUSED_STATE_SEVERITY, false))
    .addRule(
      'no-will-update-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_WILL_UPDATE_SEVERITY, false),
    )
    .addRule('prefer-es6-class', ERROR)
    .addRule('prefer-exact-props', OFF) // propTypes only rule
    .addRule('prefer-read-only-props', OFF)
    .addRule('prefer-stateless-function', ERROR)
    .addRule('prop-types', ERROR) // 🟢
    .addRule('react-in-jsx-scope', newJsxTransform ? OFF : ERROR) // 🟢
    .addRule('require-default-props', OFF)
    .addRule('require-optimization', OFF)
    // TODO disable in ts?
    .addRule('require-render-return', ERROR) // 🟢
    .addRule('self-closing-comp', OFF)
    .addRule('sort-comp', ERROR)
    .addRule('sort-default-props', OFF) // propTypes only rule
    .addRule('sort-prop-types', OFF) // propTypes only rule
    .addRule('state-in-constructor', ERROR, ['never'])
    .addRule('static-property-placement', ERROR)
    .addRule('style-prop-object', OFF)
    .enableConfigTesterForPlugin('react', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => REACT_ORIGINAL_DOM_RULES.has(ruleName),
    })
    .addOverrides();

  const configBuilderAllowDefaultExportsInJsxFiles = context.createConfigBuilder(
    configAllowDefaultExportsInJsxFiles,
    null,
  );
  configBuilderAllowDefaultExportsInJsxFiles
    ?.addConfig([
      'react/allow-default-export-in-jsx-files',
      {
        filesDefault: [GLOB_JSX_TSX],
      },
    ])
    .disableAnyRule('import', 'no-default-export')
    .addOverrides();

  const configBuilderHooks = context.createConfigBuilder(configHooks, 'react-hooks');
  const configHooksOptions = typeof configHooks === 'object' ? configHooks : {};
  const {enableReactCompilerRules = true} = configHooksOptions;

  const parentConfigFiles = resolveFilesOption(optionsResolved.files, DEFAULT_FILES);
  const parentConfigIgnores = resolveIgnoresOption(optionsResolved.ignores, []);
  const reactCompilerRulesSeverity = enableReactCompilerRules ? ERROR : OFF;
  const reactCompilerRulesWarnSeverity = enableReactCompilerRules ? WARNING : OFF;

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🟣 - in recommended-latest

  configBuilderHooks
    ?.addConfig([
      'react/hooks',
      {
        filesDefault: parentConfigFiles,
        ignoresDefault: parentConfigIgnores,
        settings: {
          'react-hooks': context.getPluginSettings('react-hooks'),
        },
      },
    ])
    // Severity of react compiler rules correspond to the recommended ones from
    // https://github.com/react/react/blob/bf45a68dd35ed08860b6a70fed641dfe6d7d290d/compiler/packages/babel-plugin-react-compiler/src/CompilerError.ts#L777
    .addRule('capitalized-calls', reactCompilerRulesSeverity)
    .addRule('config', reactCompilerRulesSeverity) // 🟢
    .addRule('error-boundaries', reactCompilerRulesSeverity) // 🟢
    .addRule('exhaustive-deps', ERROR) // 🟡
    .addRule('exhaustive-effect-dependencies', reactCompilerRulesSeverity)
    .addRule('fbt', reactCompilerRulesSeverity)
    .addRule('gating', reactCompilerRulesSeverity) // 🟢
    .addRule('globals', reactCompilerRulesSeverity) // 🟢
    // Almost the same as `rules-of-hooks`, see
    // https://github.com/react/react/blob/614a945d9d1031fadcf211a632cb2d7fda495a4f/compiler/packages/babel-plugin-react-compiler/src/CompilerError.ts#L840
    .addRule('hooks', OFF)
    .addRule('immutability', reactCompilerRulesSeverity) // 🟢
    .addRule('incompatible-library', reactCompilerRulesSeverity) // 🟡
    .addRule('invariant', reactCompilerRulesSeverity)
    .addRule('memo-dependencies', reactCompilerRulesSeverity)
    .addRule('memoized-effect-dependencies', reactCompilerRulesSeverity)
    .addRule('no-deriving-state-in-effects', reactCompilerRulesSeverity)
    .addRule('preserve-manual-memoization', reactCompilerRulesSeverity) // 🟢
    .addRule('purity', reactCompilerRulesSeverity) // 🟢
    .addRule('refs', reactCompilerRulesSeverity) // 🟢
    .addRule('rule-suppression', reactCompilerRulesSeverity)
    .addRule('rules-of-hooks', ERROR) // 🟢
    .addRule('set-state-in-effect', reactCompilerRulesSeverity) // 🟢
    .addRule('set-state-in-render', reactCompilerRulesSeverity) // 🟢
    .addRule('static-components', reactCompilerRulesSeverity) // 🟢
    .addRule('syntax', reactCompilerRulesSeverity)
    .addRule('todo', OFF)
    .addRule('unsupported-syntax', reactCompilerRulesWarnSeverity) // 🟡
    .addRule('use-memo', reactCompilerRulesWarnSeverity) // 🟢
    .addRule('void-use-memo', reactCompilerRulesSeverity) // 🟣
    .enableConfigTesterForPlugin('react-hooks')
    .addOverrides();

  const configReactXOptions = typeof configReactX === 'object' ? configReactX : {};
  const reactXSettings = isReactXEnabled
    ? ({
        version: reactFullVersion,
        ...context.getPluginSettings('eslint-react'),
      } satisfies ReactXPluginSettings)
    : null;

  const getXRuleSeverity = (severity: RuleSeverity) => (isReactXEnabled ? severity : OFF);

  const {
    noLegacyApis = {},
    configTypeAwareRules: configReactXTypeAwareRules = context.configsMeta.ts.enabled,
  } = configReactXOptions;

  const configBuilderReactX = context.createConfigBuilder(configReactX, 'eslint-react');

  // Legend:
  // 🟢 - in recommended, severity is `error`
  // 🟡 - in recommended, severity is `warn`
  // 🔄️ - Name of the same rule in `eslint-plugin-react` that will be disabled if `reactX`
  // sub-config is enabled (name is also same if it is not specified)
  // 🔢 - min React version in which the rule works (otherwise does nothing)

  configBuilderReactX
    ?.addConfig([
      'react/x',
      {
        filesDefault: parentConfigFiles,
        ignoresDefault: parentConfigIgnores,
        settings: {
          'react-x': reactXSettings,
        },
      },
    ])
    .markCategory('X')
    .addRule('error-boundaries', ERROR) // 🟢
    .addRule('exhaustive-deps', ERROR) // 🟡
    .addRule('globals', ERROR)
    .addRule('immutability', ERROR)
    .addRule('jsx-no-children-prop', getDoubleRuleSeverity(NO_CHILDREN_PROP_SEVERITY, true)) // 🔄️
    .addRule('jsx-no-children-prop-with-children', ERROR) // 🟢
    .addRule(
      'jsx-no-comment-textnodes',
      getDoubleRuleSeverity(NO_COMMENT_TEXTNODES_SEVERITY, true),
    ) /** @aka no-comment-textnodes */ // 🟡 🔄️`jsx-no-comment-textnodes`
    .addRule(
      'jsx-no-key-after-spread',
      getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true),
    ) // 🟡 🔄️`jsx-key` (`checkKeyMustBeforeSpread` option)
    .addRule('jsx-no-leaked-dollar', ERROR)
    .addRule('jsx-no-leaked-semicolon', ERROR) // 🟡
    .addRule('jsx-no-useless-fragment', getDoubleRuleSeverity(NO_USELESS_FRAGMENT_SEVERITY, true)) // 🔄️`jsx-no-useless-fragment`
    .addRule(
      'no-access-state-in-setstate',
      getDoubleRuleSeverity(NO_ACCESS_STATE_IN_SETSTATE_SEVERITY, true),
    ) // 🟢 🔄️
    .addRule('no-array-index-key', getDoubleRuleSeverity(NO_ARRAY_INDEX_KEY_SEVERITY, true)) // 🟡 🔄️
    .addRule('no-children-count', getSeverity(noLegacyApis.Children)) // 🟡
    .addRule('no-children-for-each', getSeverity(noLegacyApis.Children)) // 🟡
    .addRule('no-children-map', getSeverity(noLegacyApis.Children)) // 🟡
    .addRule('no-children-only', getSeverity(noLegacyApis.Children)) // 🟡
    .addRule('no-children-to-array', getSeverity(noLegacyApis.Children)) // 🟡
    .addRule('no-class-component', getSeverity(noLegacyApis.classComponent ?? 'warn'))
    .addRule('no-clone-element', getSeverity(noLegacyApis.cloneElement)) // 🟡
    .addRule('no-component-will-mount', getSeverity(noLegacyApis.componentWillMount)) // 🟢
    .addRule('no-component-will-receive-props', getSeverity(noLegacyApis.componentWillReceiveProps)) // 🟢
    .addRule('no-component-will-update', getSeverity(noLegacyApis.componentWillUpdate)) // 🟢
    .addRule('no-context-provider', ERROR) // 🟡 🔢19.0.0
    .addRule('no-create-ref', getSeverity(noLegacyApis.createRef)) // 🟢
    .addRule(
      'no-direct-mutation-state',
      getDoubleRuleSeverity(NO_DIRECT_MUTATION_STATE_SEVERITY, true),
    ) // 🟢 🔄️
    .addRule('no-duplicate-key', getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true)) // 🔄️`jsx-key` (`warnOnDuplicates` option)
    // "In React 19, forwardRef is no longer necessary. Pass ref as a prop instead."
    .addRule('no-forward-ref', getSeverity(noLegacyApis.forwardRef)) // 🟡 🔢19.0.0
    .addRule(
      'no-missing-component-display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, true),
    ) // 🔄️`display-name`
    .addRule(
      'no-missing-context-display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, true),
    ) // 🔄️`display-name` (`checkContextObjects` option)
    .addRule('no-missing-key', getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true)) // 🟢 🔄️`jsx-key`
    .addRule('no-misused-capture-owner-stack', ERROR)
    .addRule(
      'no-nested-component-definitions',
      getDoubleRuleSeverity(NO_NESTED_COMPONENT_DEFINITIONS_SEVERITY, true),
    ) /** @aka no-nested-components */ /** @aka no-unstable-nested-components */ // 🟢 🔄️`no-unstable-nested-components`
    .addRule('no-nested-lazy-component-declarations', ERROR) // 🟢
    .addRule(
      'no-set-state-in-component-did-mount',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_MOUNT_SEVERITY, true),
    ) // 🟡 🔄️`no-did-mount-set-state`
    .addRule(
      'no-set-state-in-component-did-update',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_UPDATE_SEVERITY, true),
    ) // 🟡 🔄️`no-did-update-set-state`
    .addRule(
      'no-set-state-in-component-will-update',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_WILL_UPDATE_SEVERITY, true),
    ) // 🟡 🔄️`no-will-update-set-state`
    .addRule(
      'no-unnecessary-use-prefix',
      getXRuleSeverity(OFF),
    ) /** @aka no-useless-custom-hooks */ /** @aka no-redundant-custom-hook */ /** @aka ensure-custom-hooks-using-other-hooks */ // 🟡
    .addRule(
      'no-unsafe-component-will-mount',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unsafe-component-will-receive-props',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unsafe-component-will-update',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unstable-context-value',
      getDoubleRuleSeverity(NO_UNSTABLE_CONTEXT_VALUE_SEVERITY, true),
    ) /** @aka no-constructed-context-value */ // 🟡 🔄️`jsx-no-constructed-context-values`
    .addRule(
      'no-unstable-default-props',
      getDoubleRuleSeverity(NO_UNSTABLE_DEFAULT_PROPS_SEVERITY, true),
    ) // 🟡 🔄️`no-object-type-as-default-prop`
    .addRule(
      'no-unused-class-component-members',
      getDoubleRuleSeverity(NO_UNUSED_CLASS_COMPONENT_MEMBERS_SEVERITY, true),
    ) // 🟡 🔄️`no-unused-class-component-methods`
    .addRule('no-unused-state', getDoubleRuleSeverity(NO_UNUSED_STATE_SEVERITY, true)) // 🟡 🔄️
    .addRule('no-use-context', WARNING) // 🟡 🔢19.0.0
    .addRule('purity', ERROR) // 🟡
    .addRule('refs', ERROR)
    .addRule('rsc-function-definition', ERROR) // 🟢
    .addRule('rules-of-hooks', ERROR) // 🟢
    .addRule(
      'set-state-in-effect',
      getXRuleSeverity(WARNING),
    ) /** @aka no-direct-set-state-in-use-layout-effect (until 2.0.0) */ /** @aka no-direct-set-state-in-use-effect (until 3.0.0) */ // 🟡
    .addRule('set-state-in-render', ERROR) // 🟢
    .addRule('static-components', ERROR) // 🟢
    // Experimental fork of `exhaustive-deps` which reports the same problems unless its `hooks`
    // option is set
    .addRule('unstable-exhaustive-deps', OFF)
    .addRule('unsupported-syntax', ERROR) // 🟢
    .addRule('use-memo', ERROR) // 🟢
    .addRule('use-state', getXRuleSeverity(WARNING)) // 🟡
    .markCategory('Naming Convention')
    .addRule('naming-convention-context-name', WARNING) // 🟡
    .addRule('naming-convention-id-name', WARNING) // 🟡
    .addRule('naming-convention-ref-name', ERROR) // 🟡
    .markCategory('Debug')
    .addAnyRule('react-debug', 'function-component', OFF)
    .addAnyRule('react-debug', 'hook', OFF)
    .addAnyRule('react-debug', 'is-from-react', OFF)
    .addAnyRule('react-debug', 'jsx', OFF)
    .enableConfigTesterForPlugin('eslint-react', {
      /* v8 ignore start Only called in the test mode */
      rulesToSkipInConfig: (ruleName) =>
        REACT_X_TYPE_AWARE_RULES.has(ruleName) ||
        ['x', 'dom', 'web-api'].some((prefix) => ruleName.startsWith(`${prefix}-`)) ||
        ruleName === 'jsx-no-namespace',
      /* v8 ignore stop */
    })
    .addOverrides();

  const tsIgnoresTypeAware = tsConfigResult?.ignoresTypeAware || [];
  const tsFilesTypeAware = tsConfigResult?.filesTypeAware || [];
  const configBuilderReactXTypeAware = context.createConfigBuilder(
    tsFilesTypeAware.length > 0 && configReactXTypeAwareRules,
    'eslint-react',
  );
  configBuilderReactXTypeAware
    ?.addConfig([
      'react/x/rules-type-aware',
      {
        filesDefault: tsFilesTypeAware,
        ignoresDefault: tsIgnoresTypeAware,
      },
    ])
    .addRule('no-implicit-children', ERROR)
    .addRule('no-implicit-key', ERROR)
    .addRule('no-implicit-ref', ERROR)
    .addRule(
      'no-leaked-conditional-rendering',
      getDoubleRuleSeverity(NO_LEAKED_CONDITIONAL_RENDERING_SEVERITY, true),
    ) // 🟡 🔄️`jsx-no-leaked-render` (worse)
    .addRule('no-unused-props', WARNING)
    .enableConfigTesterForPlugin('eslint-react', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !REACT_X_TYPE_AWARE_RULES.has(ruleName),
    })
    .addOverrides();

  const getDoubleRuleName = <
    NameX extends GetRuleNamesInPlugin<'eslint-react'>,
    NameOriginal extends GetRuleNamesInPlugin<'react'>,
  >(
    nameXUnprefixed: NameX,
    nameOriginal: NameOriginal,
  ) => {
    const prefix = isReactXPreferred ? 'eslint-react' : 'react';
    const name = isReactXPreferred ? nameXUnprefixed : nameOriginal;
    return [prefix, name] as const;
  };

  const configBuilderDom = context.createConfigBuilder(configDom, 'eslint-react');
  configBuilderDom
    ?.addConfig(
      [
        'react/dom',
        {
          filesDefault: parentConfigFiles,
          ignoresDefault: parentConfigIgnores,
          settings: {
            '': reactOriginalRootSettings,
            react: reactOriginalSettings,
            'react-x': reactXSettings,
          },
        },
      ],
      extraFlatConfigForReactOriginal,
    )
    .addAnyRule(
      ...getDoubleRuleName('dom-no-dangerously-set-innerhtml', 'no-danger'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`no-danger`
    .addAnyRule(
      ...getDoubleRuleName(
        'dom-no-dangerously-set-innerhtml-with-children',
        'no-danger-with-children',
      ),
      getDoubleRuleSeverity(ERROR),
    ) // 🟢 🔄️`no-danger-with-children`
    // Deprecated API, removed in v19
    .addAnyRule(
      ...getDoubleRuleName('dom-no-find-dom-node', 'no-find-dom-node'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟢 🔄️
    .addRule('dom-no-flush-sync', getXRuleSeverity(ERROR)) // 🟢
    // Deprecated API, removed in v19
    .addRule('dom-no-hydrate', getXRuleSeverity(ERROR)) // 🟢 🔢18.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-missing-button-type', 'button-has-type'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`button-has-type`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-missing-iframe-sandbox', 'iframe-missing-sandbox'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`iframe-missing-sandbox`
    .addAnyRule(
      ...getDoubleRuleName('jsx-no-namespace', 'no-namespace'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟢 🔄️
    // Deprecated API, removed in v19
    .addRule('dom-no-render', getXRuleSeverity(ERROR)) // 🟢 🔢18.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-render-return-value', 'no-render-return-value'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟢 🔄️
    .addAnyRule(
      ...getDoubleRuleName('dom-no-script-url', 'jsx-no-script-url'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`jsx-no-script-url`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unknown-property', 'no-unknown-property'),
      getDoubleRuleSeverity(ERROR),
      [{requireDataLowercase: true}],
    ) // 🔄️
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unsafe-iframe-sandbox', 'iframe-missing-sandbox'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`iframe-missing-sandbox`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unsafe-target-blank', 'jsx-no-target-blank'),
      getDoubleRuleSeverity(ERROR),
    ) // 🟡 🔄️`jsx-no-target-blank`
    // React 19 docs: "In earlier React Canary versions, this API was part of React DOM and called
    // useFormState."
    .addRule('dom-no-use-form-state', getXRuleSeverity(ERROR)) // 🟢 🔢19.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-string-style-prop', 'style-prop-object'),
      getDoubleRuleSeverity(OFF),
    ) // 🟢 🔄️`style-prop-object`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-void-elements-with-children', 'void-dom-elements-no-children'),
      getDoubleRuleSeverity(ERROR),
    ) /** @aka no-children-in-void-dom-elements */ // 🟢 🔄️`void-dom-elements-no-children`
    .markCategory('Web API')
    .addRule('web-api-no-leaked-event-listener', getXRuleSeverity(ERROR)) // 🟡
    .addRule('web-api-no-leaked-fetch', getXRuleSeverity(ERROR)) // 🟡
    .addRule('web-api-no-leaked-intersection-observer', getXRuleSeverity(ERROR)) // 🟡
    .addRule('web-api-no-leaked-interval', getXRuleSeverity(ERROR)) // 🟡
    .addRule('web-api-no-leaked-resize-observer', getXRuleSeverity(ERROR)) // 🟡
    .addRule('web-api-no-leaked-timeout', getXRuleSeverity(ERROR)) // 🟡
    .markCategory('DOM (eslint-plugin-react)')
    .addAnyRule('react', 'checked-requires-onchange-or-readonly', ERROR, [
      {ignoreMissingProperties: true},
    ])
    .addAnyRule('react', 'forbid-dom-props', OFF)
    .addAnyRule('react', 'no-invalid-html-attribute', ERROR)
    .addAnyRule('react', 'no-is-mounted', ERROR) // 🟢
    .addOverrides();

  const isRemixOrReactRouterInstalled = [...REMIX_PACKAGES, ...REACT_ROUTER_PACKAGES].some(
    (packageName) => context.packagesInfo[packageName] != null,
  );
  const isViteInstalled = context.packagesInfo.vite != null;
  const configBuilderRefresh = context.createConfigBuilder(configRefresh, 'react-refresh');
  const configReactRefreshOptions = typeof configRefresh === 'object' ? configRefresh : {};

  configBuilderRefresh
    ?.addConfig([
      'react/refresh',
      {
        filesDefault: [GLOB_JSX_TSX],
      },
    ])
    .addRule('only-export-components', ERROR, [
      {
        allowExportNames: mergeArrayOrBooleanRecords(
          isRemixOrReactRouterInstalled && REMIX_AND_REACT_ROUTER_EXPORTS,
          context.packagesInfo.next && NEXT_EXPORTS,
          configReactRefreshOptions.allowExportNames,
        ),
        allowConstantExport: isViteInstalled,
        ...configReactRefreshOptions.options,
      },
    ])
    .enableConfigTesterForPlugin('react-refresh')
    .addOverrides();

  const configBuilderYouMightNotNeedAnEffect = context.createConfigBuilder(
    configYouMightNotNeedAnEffect,
    'react-you-might-not-need-an-effect',
  );
  configBuilderYouMightNotNeedAnEffect
    ?.addConfig([
      'react/you-might-not-need-an-effect',
      {
        filesDefault: parentConfigFiles,
        ignoresDefault: parentConfigIgnores,
      },
    ])
    .addRule('no-adjust-state-on-prop-change', ERROR) // 🟡 (renamed, original rules added in 0.4.5)
    .addRule('no-chain-state-updates', ERROR) // 🟡
    .addRule('no-derived-state', ERROR) // 🟡
    .addRule('no-event-handler', ERROR) // 🟡
    .addRule('no-external-store-subscription', ERROR) // 🟡
    .addRule('no-initialize-state', ERROR) // 🟡
    .addRule('no-pass-data-to-parent', ERROR) // 🟡
    .addRule('no-pass-live-state-to-parent', ERROR) // 🟡
    .addRule('no-reset-all-state-on-prop-change', ERROR) // 🟡 (renamed, original rules added in 0.3.0)
    .enableConfigTesterForPlugin('react-you-might-not-need-an-effect')
    .addOverrides();

  const configBuilderHtml = context.createConfigBuilder(configHtml, 'html-react');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilderHtml
    ?.addConfig([
      'react/html',
      {
        filesDefault: parentConfigFiles,
        ignoresDefault: parentConfigIgnores,
      },
    ])
    .addRule('classname-spacing', ERROR) // 🟢
    .addRule('id-naming-convention', OFF) // 🟢
    .addRule('no-duplicate-classname', ERROR) // 🟢
    .addRule('no-ineffective-attrs', ERROR) // 🟢
    .addRule('no-invalid-attr-value', ERROR) // 🟢
    .addRule('no-obsolete-attrs', ERROR) // 🟢
    .addRule('no-obsolete-tags', ERROR) // 🟢
    .addRule('no-restricted-attr-values', OFF)
    .addRule('no-restricted-attrs', OFF)
    // `react/forbid-elements` covers this and respects `disallowedElements`
    .addRule('no-restricted-tags', OFF) // 🟢
    .addRule('require-attrs', OFF)
    .addRule('require-li-container', ERROR) // 🟢
    .addRule('use-baseline', WARNING, [generateUseBaselineRuleOptions(context)]) // 🟡
    .enableConfigTesterForPlugin('html-react')
    .addOverrides();
});
