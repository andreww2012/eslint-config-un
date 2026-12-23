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
   * | [`eslint-react/no-duplicate-key`](https://eslint-react.xyz/docs/rules/no-duplicate-key), [`eslint-react/no-missing-key`](https://eslint-react.xyz/docs/rules/no-missing-key) | [`react/jsx-key`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-key.md) |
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
    .addRule('boolean-prop-naming', OFF) /** @since 7.2.0 */
    .addRule('default-props-match-prop-types', ERROR) /** @since 7.1.0 */
    .addRule('destructuring-assignment', OFF) /** @since 7.5.0 */
    .addRule(
      'display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, false),
    ) /** @since 1.1.0 */ // 🟢
    .addRule('forbid-component-props', OFF) /** @since 6.1.0 */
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
    ]) /** @since 6.10.0 */
    .addRule('forbid-foreign-prop-types', isMinVersion19 ? OFF : ERROR) /** @since 6.10.0 */ // propTypes only rule
    .addRule('forbid-prop-types', OFF) /** @since 3.5.0 */ // propTypes only rule
    .addRule('forward-ref-uses-ref', ERROR) /** @since 7.36.0 */
    .addRule('function-component-definition', ERROR, [
      {
        namedComponents: 'arrow-function',
        unnamedComponents: 'arrow-function',
      },
    ]) /** @since 7.18.0 */
    .addRule('hook-use-state', ERROR, [{allowDestructuredState: true}]) /** @since 7.29.0 */
    .addRule(
      'jsx-boolean-value',
      shorthandBoolean === 'prefer-error' || shorthandBoolean === 'avoid-error'
        ? ERROR
        : shorthandBoolean === 'prefer' || shorthandBoolean === 'avoid'
          ? WARNING
          : OFF,
      [shorthandBoolean === 'prefer-error' || shorthandBoolean === 'prefer' ? 'never' : 'always'],
    ) /** @since 2.1.0 */
    .addRule('jsx-child-element-spacing', OFF) /** @since 7.6.0 */
    .addRule('jsx-closing-bracket-location', OFF) /** @since 3.3.0 */
    .addRule('jsx-closing-tag-location', OFF) /** @since 7.1.0 */
    .addRule('jsx-curly-brace-presence', WARNING, [
      {props: 'never', children: 'never', propElementValues: 'always'},
    ]) /** @since 7.4.0-rc.0 */
    .addRule('jsx-curly-newline', OFF) /** @since 7.14.0 */
    .addRule('jsx-curly-spacing', OFF) /** @since 2.7.0 */
    .addRule('jsx-equals-spacing', OFF) /** @since 3.16.0 */
    .addRule('jsx-filename-extension', WARNING, [
      {
        extensions: [...JSX_FILE_EXTENSIONS],
        ignoreFilesWithoutCode: true,
      },
    ]) /** @since 5.2.0 */
    .addRule('jsx-first-prop-new-line', OFF) /** @since 5.0.0 */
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
    ) /** @since 7.12.0 */
    .addRule('jsx-handler-names', OFF) /** @since 3.11.0 */
    .addRule('jsx-indent', OFF) /** @since 3.14.0 */
    .addRule('jsx-indent-props', OFF) /** @since 3.3.0 */
    .addRule('jsx-key', getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true), [
      {
        checkFragmentShorthand: true,
        checkKeyMustBeforeSpread: true,
        warnOnDuplicates: true,
      },
    ]) /** @since 3.9.0 */ // 🟢
    .addRule('jsx-max-depth', OFF) /** @since 7.7.0 */
    .addRule('jsx-max-props-per-line', OFF) /** @since 3.2.0 */
    .addRule('jsx-newline', OFF) /** @since 7.22.0 */
    .addRule('jsx-no-bind', ERROR, [
      {
        // Disallowing functions would require `useCallback` for every handler, though it only
        // matters for `memo` components and hook dependencies, and the React Compiler memoizes
        // handlers on its own
        allowArrowFunctions: true,
        allowFunctions: true,

        ignoreRefs: true,
      },
    ]) /** @since 3.7.0 */
    .addRule(
      'jsx-no-comment-textnodes',
      getDoubleRuleSeverity(NO_COMMENT_TEXTNODES_SEVERITY, false),
    ) /** @since 5.2.0 */ /** @aka no-comment-textnodes */ // 🟢
    .addRule(
      'jsx-no-constructed-context-values',
      getDoubleRuleSeverity(NO_UNSTABLE_CONTEXT_VALUE_SEVERITY, false),
    ) /** @since 7.22.0 */
    .addRule('jsx-no-duplicate-props', ERROR) /** @since 3.0.0 */ // 🟢
    // 🤔 Has many issues like https://github.com/jsx-eslint/eslint-plugin-react/issues/3292
    .addRule(
      'jsx-no-leaked-render',
      isReactXEnabled && !isConfigXDisabled
        ? OFF
        : getDoubleRuleSeverity(NO_LEAKED_CONDITIONAL_RENDERING_SEVERITY, false),
    ) /** @since 7.30.0 */
    // 🤔 From my understanding a rather niche rule, mostly useful in i18n apps
    .addRule('jsx-no-literals', OFF) /** @since 3.2.0 */
    .addRule('jsx-no-undef', ERROR) /** @since 1.6.0 */ // 🟢
    .addRule(
      'jsx-no-useless-fragment',
      getDoubleRuleSeverity(NO_USELESS_FRAGMENT_SEVERITY, false),
      [{allowExpressions: true}],
    ) /** @since 7.15.0 */
    .addRule('jsx-one-expression-per-line', OFF) /** @since 7.5.0 */
    .addRule('jsx-pascal-case', WARNING, [{allowNamespace: true}]) /** @since 3.10.0 */
    .addRule('jsx-props-no-multi-spaces', OFF) /** @since 7.9.0 */
    .addRule('jsx-props-no-spread-multi', ERROR) /** @since 7.35.0 */
    .addRule('jsx-props-no-spreading', ERROR, [
      {custom: 'ignore' /* Only enforced on HTML elements */},
    ]) /** @since 7.13.0 */
    .addRule('jsx-sort-props', OFF) /** @since 2.0.0 */
    .addRule('jsx-tag-spacing', OFF) /** @since 6.7.0 */
    .addRule('jsx-uses-react', newJsxTransform ? OFF : ERROR) /** @since 1.4.0 */ // 🟢
    .addRule('jsx-uses-vars', ERROR) /** @since 1.5.0 */ // 🟢
    .addRule('jsx-wrap-multilines', OFF) /** @since 1.1.0 */ /** @aka wrap-multilines */
    .addRule(
      'no-access-state-in-setstate',
      getDoubleRuleSeverity(NO_ACCESS_STATE_IN_SETSTATE_SEVERITY, false),
    ) /** @since 7.5.0 */
    .addRule('no-adjacent-inline-elements', OFF) /** @since 7.18.0 */
    .addRule(
      'no-array-index-key',
      getDoubleRuleSeverity(NO_ARRAY_INDEX_KEY_SEVERITY, false),
    ) /** @since 6.8.0 */
    .addRule('no-arrow-function-lifecycle', ERROR) /** @since 7.27.0 */
    .addRule(
      'no-children-prop',
      getDoubleRuleSeverity(NO_CHILDREN_PROP_SEVERITY, false),
    ) /** @since 6.3.0 */ // 🟢
    // TODO
    .addRule('no-deprecated', ERROR) /** @since 3.12.0 */ // 🟢
    .addRule(
      'no-did-mount-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_MOUNT_SEVERITY, false),
    ) /** @since 1.3.0 */
    .addRule(
      'no-did-update-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_UPDATE_SEVERITY, false),
    ) /** @since 1.3.0 */
    .addRule(
      'no-direct-mutation-state',
      getDoubleRuleSeverity(NO_DIRECT_MUTATION_STATE_SEVERITY, false),
    ) /** @since 3.5.0 */ // 🟢
    .addRule('no-multi-comp', ERROR) /** @since 1.0.0 */
    .addRule(
      'no-object-type-as-default-prop',
      getDoubleRuleSeverity(NO_UNSTABLE_DEFAULT_PROPS_SEVERITY, false),
    ) /** @since 7.32.0 */
    .addRule('no-redundant-should-component-update', ERROR) /** @since 7.1.0 */
    .addRule('no-set-state', OFF) /** @since 3.3.0 */
    .addRule('no-string-refs', ERROR, [{noTemplateLiterals: true}]) /** @since 3.13.0 */ // 🟢
    .addRule('no-this-in-sfc', ERROR) /** @since 7.6.0 */
    .addRule('no-typos', ERROR) /** @since 7.2.0 */
    .addRule('no-unescaped-entities', OFF) /** @since 6.7.0 */ // 🟢
    .addRule(
      'no-unsafe',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, false),
    ) /** @since 7.10.0 */ // 🟢(off)
    .addRule(
      'no-unstable-nested-components',
      getDoubleRuleSeverity(NO_NESTED_COMPONENT_DEFINITIONS_SEVERITY, false),
      [{allowAsProps: true}],
    ) /** @since 7.23.0 */
    .addRule(
      'no-unused-class-component-methods',
      getDoubleRuleSeverity(NO_UNUSED_CLASS_COMPONENT_MEMBERS_SEVERITY, false),
    ) /** @since 7.27.0 */
    .addRule('no-unused-prop-types', WARNING) /** @since 6.2.0 */
    .addRule(
      'no-unused-state',
      getDoubleRuleSeverity(NO_UNUSED_STATE_SEVERITY, false),
    ) /** @since 7.2.0 */
    .addRule(
      'no-will-update-set-state',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_WILL_UPDATE_SEVERITY, false),
    ) /** @since 7.0.0-rc.0 */
    .addRule('prefer-es6-class', ERROR) /** @since 3.6.0 */
    .addRule('prefer-exact-props', OFF) /** @since 7.25.0 */ // propTypes only rule
    .addRule('prefer-read-only-props', OFF) /** @since 7.13.0 */
    .addRule('prefer-stateless-function', ERROR) /** @since 4.2.0 */
    .addRule('prop-types', ERROR) /** @since 1.0.0 */ // 🟢
    .addRule('react-in-jsx-scope', newJsxTransform ? OFF : ERROR) /** @since 1.4.0 */ // 🟢
    .addRule('require-default-props', OFF) /** @since 6.8.0 */
    .addRule('require-optimization', OFF) /** @since 5.2.0 */
    // TODO disable in ts?
    .addRule('require-render-return', ERROR) /** @since 4.3.0 */ // 🟢
    .addRule('self-closing-comp', OFF) /** @since 1.2.0 */
    .addRule('sort-comp', ERROR) /** @since 2.3.0 */
    .addRule('sort-default-props', OFF) /** @since 7.32.0 */ // propTypes only rule
    .addRule('sort-prop-types', OFF) /** @since 4.0.0-rc.0 */ // propTypes only rule
    .addRule('state-in-constructor', ERROR, ['never']) /** @since 7.13.0 */
    .addRule('static-property-placement', ERROR) /** @since 7.13.0 */
    .addRule('style-prop-object', OFF) /** @since 6.2.0 */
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
    .addRule('capitalized-calls', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('config', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('error-boundaries', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('exhaustive-deps', ERROR) /** @since 1.1.0-rc.0 */ // 🟡
    .addRule('exhaustive-effect-dependencies', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('fbt', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('gating', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('globals', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    // Almost the same as `rules-of-hooks`, see
    // https://github.com/react/react/blob/614a945d9d1031fadcf211a632cb2d7fda495a4f/compiler/packages/babel-plugin-react-compiler/src/CompilerError.ts#L840
    .addRule('hooks', OFF) /** @since 6.1.0 */
    .addRule('immutability', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('incompatible-library', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟡
    .addRule('invariant', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('memo-dependencies', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('memoized-effect-dependencies', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('no-deriving-state-in-effects', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('preserve-manual-memoization', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('purity', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('refs', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('rule-suppression', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('rules-of-hooks', ERROR) /** @since 0.0.0 */ // 🟢
    .addRule('set-state-in-effect', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('set-state-in-render', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('static-components', reactCompilerRulesSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('syntax', reactCompilerRulesSeverity) /** @since 6.1.0 */
    .addRule('todo', OFF) /** @since 6.1.0 */
    .addRule('unsupported-syntax', reactCompilerRulesWarnSeverity) /** @since 6.1.0 */ // 🟡
    .addRule('use-memo', reactCompilerRulesWarnSeverity) /** @since 6.1.0 */ // 🟢
    .addRule('void-use-memo', reactCompilerRulesSeverity) /** @since 7.0.0 */ // 🟣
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
    .addRule('error-boundaries', ERROR) /** @since 3.0.0-beta.0 */ // 🟢
    .addRule('exhaustive-deps', ERROR) /** @since 3.0.0-beta.0 */ // 🟡
    .addRule('globals', ERROR) /** @since 5.3.1-beta.0 */
    .addRule('immutability', ERROR) /** @since 3.0.0-beta.31 */
    .addRule(
      'jsx-no-children-prop',
      getDoubleRuleSeverity(NO_CHILDREN_PROP_SEVERITY, true),
    ) /** @since 0.8.6 */ // 🔄️
    .addRule('jsx-no-children-prop-with-children', ERROR) /** @since 4.0.0-beta.1 */ // 🟢
    .addRule(
      'jsx-no-comment-textnodes',
      getDoubleRuleSeverity(NO_COMMENT_TEXTNODES_SEVERITY, true),
    ) /** @since 0.7.0 */ /** @aka no-comment-textnodes */ // 🟡 🔄️`jsx-no-comment-textnodes`
    .addRule('jsx-no-key-after-spread', ERROR) /** @since 1.49.0 */ // 🟡
    .addRule('jsx-no-leaked-dollar', ERROR) /** @since 4.2.3 */
    .addRule('jsx-no-leaked-semicolon', ERROR) /** @since 4.2.3 */ // 🟡
    .addRule(
      'jsx-no-useless-fragment',
      getDoubleRuleSeverity(NO_USELESS_FRAGMENT_SEVERITY, true),
    ) /** @since 0.5.9 */ // 🔄️`jsx-no-useless-fragment`
    .addRule(
      'no-access-state-in-setstate',
      getDoubleRuleSeverity(NO_ACCESS_STATE_IN_SETSTATE_SEVERITY, true),
    ) /** @since 0.10.11-beta.2 */ // 🟢 🔄️
    .addRule(
      'no-array-index-key',
      getDoubleRuleSeverity(NO_ARRAY_INDEX_KEY_SEVERITY, true),
    ) /** @since 0.3.6 */ // 🟡 🔄️
    .addRule('no-children-count', getSeverity(noLegacyApis.Children)) /** @since 0.8.4 */ // 🟡
    .addRule('no-children-for-each', getSeverity(noLegacyApis.Children)) /** @since 0.8.4 */ // 🟡
    .addRule('no-children-map', getSeverity(noLegacyApis.Children)) /** @since 0.8.4 */ // 🟡
    .addRule('no-children-only', getSeverity(noLegacyApis.Children)) /** @since 0.8.4 */ // 🟡
    .addRule('no-children-to-array', getSeverity(noLegacyApis.Children)) /** @since 0.8.4 */ // 🟡
    .addRule(
      'no-class-component',
      getSeverity(noLegacyApis.classComponent ?? 'warn'),
    ) /** @since 0.5.4 */
    .addRule('no-clone-element', getSeverity(noLegacyApis.cloneElement)) /** @since 0.5.7 */ // 🟡
    .addRule(
      'no-component-will-mount',
      getSeverity(noLegacyApis.componentWillMount),
    ) /** @since 0.9.1 */ // 🟢
    .addRule(
      'no-component-will-receive-props',
      getSeverity(noLegacyApis.componentWillReceiveProps),
    ) /** @since 0.9.2 */ // 🟢
    .addRule(
      'no-component-will-update',
      getSeverity(noLegacyApis.componentWillUpdate),
    ) /** @since 0.9.2 */ // 🟢
    .addRule('no-context-provider', ERROR) /** @since 1.19.0 */ // 🟡 🔢19.0.0
    .addRule('no-create-ref', getSeverity(noLegacyApis.createRef)) /** @since 0.5.5 */ // 🟢
    .addRule(
      'no-direct-mutation-state',
      getDoubleRuleSeverity(NO_DIRECT_MUTATION_STATE_SEVERITY, true),
    ) /** @since 0.9.3 */ // 🟢 🔄️
    .addRule(
      'no-duplicate-key',
      getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true),
    ) /** @since 0.3.6 */ // 🔄️`jsx-key` (`warnOnDuplicates` option)
    // "In React 19, forwardRef is no longer necessary. Pass ref as a prop instead."
    .addRule('no-forward-ref', getSeverity(noLegacyApis.forwardRef)) /** @since 1.18.0 */ // 🟡 🔢19.0.0
    .addRule(
      'no-missing-component-display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, true),
    ) /** @since 0.8.8 */ // 🔄️`display-name`
    .addRule(
      'no-missing-context-display-name',
      getDoubleRuleSeverity(NO_MISSING_COMPONENT_OR_CONTEXT_DISPLAY_NAME_SEVERITY, true),
    ) /** @since 1.27.0 */ // 🔄️`display-name` (`checkContextObjects` option)
    .addRule(
      'no-missing-key',
      getDoubleRuleSeverity(NO_DUPLICATE_OR_MISSING_KEY_SEVERITY, true),
    ) /** @since 0.3.5 */ // 🟢 🔄️`jsx-key`
    .addRule('no-misused-capture-owner-stack', ERROR) /** @since 1.45.0 */
    .addRule(
      'no-nested-component-definitions',
      getDoubleRuleSeverity(NO_NESTED_COMPONENT_DEFINITIONS_SEVERITY, true),
    ) /** @since 0.3.3 */ /** @aka no-nested-components */ /** @aka no-unstable-nested-components */ // 🟢 🔄️`no-unstable-nested-components`
    .addRule('no-nested-lazy-component-declarations', ERROR) /** @since 1.45.0 */ // 🟢
    .addRule(
      'no-set-state-in-component-did-mount',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_MOUNT_SEVERITY, true),
    ) /** @since 0.9.2 */ // 🟡 🔄️`no-did-mount-set-state`
    .addRule(
      'no-set-state-in-component-did-update',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_DID_UPDATE_SEVERITY, true),
    ) /** @since 0.9.2 */ // 🟡 🔄️`no-did-update-set-state`
    .addRule(
      'no-set-state-in-component-will-update',
      getDoubleRuleSeverity(NO_SET_STATE_IN_COMPONENT_WILL_UPDATE_SEVERITY, true),
    ) /** @since 0.9.2 */ // 🟡 🔄️`no-will-update-set-state`
    .addRule(
      'no-unnecessary-use-prefix',
      getXRuleSeverity(OFF),
    ) /** @since 0.8.8-beta.0 */ /** @aka no-useless-custom-hooks */ /** @aka no-redundant-custom-hook */ /** @aka ensure-custom-hooks-using-other-hooks */ // 🟡
    .addRule(
      'no-unsafe-component-will-mount',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) /** @since 0.9.1 */ // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unsafe-component-will-receive-props',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) /** @since 0.9.2 */ // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unsafe-component-will-update',
      getDoubleRuleSeverity(noUnsafeClassComponentMethodsSeverity, true),
    ) /** @since 0.9.2 */ // 🟡 🔄️`no-unsafe`
    .addRule(
      'no-unstable-context-value',
      getDoubleRuleSeverity(NO_UNSTABLE_CONTEXT_VALUE_SEVERITY, true),
    ) /** @since 0.3.0 */ /** @aka no-constructed-context-value */ // 🟡 🔄️`jsx-no-constructed-context-values`
    .addRule(
      'no-unstable-default-props',
      getDoubleRuleSeverity(NO_UNSTABLE_DEFAULT_PROPS_SEVERITY, true),
    ) // 🟡 🔄️`no-object-type-as-default-prop`
    .addRule(
      'no-unused-class-component-members',
      getDoubleRuleSeverity(NO_UNUSED_CLASS_COMPONENT_MEMBERS_SEVERITY, true),
    ) /** @since 0.10.5-beta.0 */ // 🟡 🔄️`no-unused-class-component-methods`
    .addRule(
      'no-unused-state',
      getDoubleRuleSeverity(NO_UNUSED_STATE_SEVERITY, true),
    ) /** @since 0.10.7 */ // 🟡 🔄️
    .addRule('no-use-context', WARNING) /** @since 1.26.0 */ // 🟡 🔢19.0.0
    .addRule('purity', ERROR) /** @since 3.0.0-beta.1 */ // 🟡
    .addRule('refs', ERROR) /** @since 3.0.0-beta.12 */
    .addRule('rsc-function-definition', ERROR) /** @since 4.0.0-beta.1 */ // 🟢
    .addRule('rules-of-hooks', ERROR) /** @since 3.0.0-beta.0 */ // 🟢
    .addRule(
      'set-state-in-effect',
      getXRuleSeverity(WARNING),
    ) /** @since 1.5.26 */ /** @aka no-direct-set-state-in-use-layout-effect (until 2.0.0) */ /** @aka no-direct-set-state-in-use-effect (until 3.0.0) */ // 🟡
    .addRule('set-state-in-render', ERROR) /** @since 3.0.0-beta.0 */ // 🟢
    .addRule('static-components', ERROR) /** @since 3.0.0-beta.29 */ // 🟢
    // Experimental fork of `exhaustive-deps` which reports the same problems unless its `hooks`
    // option is set
    .addRule('unstable-exhaustive-deps', OFF) /** @since 5.30.0 */
    .addRule('unsupported-syntax', ERROR) /** @since 1.51.0 */ // 🟢
    .addRule('use-memo', ERROR) /** @since 3.0.0-beta.20 */ // 🟢
    .addRule('use-state', getXRuleSeverity(WARNING)) /** @since 0.9.6 */ // 🟡
    .markCategory('Naming Convention')
    .addRule('naming-convention-context-name', WARNING) /** @since 1.29.0 */ // 🟡
    .addRule('naming-convention-id-name', WARNING) /** @since 4.0.0-beta.1 */ // 🟡
    .addRule('naming-convention-ref-name', ERROR) /** @since 2.5.0 */ // 🟡
    .markCategory('Debug')
    .addAnyRule('react-debug', 'function-component', OFF) /** @since 0.3.0 */
    .addAnyRule('react-debug', 'hook', OFF) /** @since 1.13.0 */
    .addAnyRule('react-debug', 'is-from-react', OFF) /** @since 1.10.0 */
    .addAnyRule('react-debug', 'jsx', OFF) /** @since 1.41.0 */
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
    .addRule('no-implicit-children', ERROR) /** @since 3.0.0-beta.76 */
    .addRule('no-implicit-key', ERROR) /** @since 1.5.0-beta.0 */
    .addRule('no-implicit-ref', ERROR) /** @since 3.0.0-beta.76 */
    .addRule(
      'no-leaked-conditional-rendering',
      getDoubleRuleSeverity(NO_LEAKED_CONDITIONAL_RENDERING_SEVERITY, true),
    ) /** @since 0.3.0 */ // 🟡 🔄️`jsx-no-leaked-render` (worse)
    .addRule('no-unused-props', WARNING) /** @since 2.0.0 */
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
    ) /** @since 0.3.0 */ /** @since 2.7.0 */ // 🟡 🔄️`no-danger`
    .addAnyRule(
      ...getDoubleRuleName(
        'dom-no-dangerously-set-innerhtml-with-children',
        'no-danger-with-children',
      ),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.3.0 */ /** @since 6.1.0 */ // 🟢 🔄️`no-danger-with-children`
    // Deprecated API, removed in v19
    .addAnyRule(
      ...getDoubleRuleName('dom-no-find-dom-node', 'no-find-dom-node'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.8.11 */ /** @since 6.0.0-alpha.2 */ // 🟢 🔄️
    .addRule('dom-no-flush-sync', getXRuleSeverity(ERROR)) /** @since 1.28.0 */ // 🟢
    // Deprecated API, removed in v19
    .addRule('dom-no-hydrate', getXRuleSeverity(ERROR)) /** @since 1.35.0 */ // 🟢 🔢18.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-missing-button-type', 'button-has-type'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.6.1 */ /** @since 7.5.0 */ // 🟡 🔄️`button-has-type`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-missing-iframe-sandbox', 'iframe-missing-sandbox'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.6.1 */ /** @since 7.29.0 */ // 🟡 🔄️`iframe-missing-sandbox`
    .addAnyRule(
      ...getDoubleRuleName('jsx-no-namespace', 'no-namespace'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.5.5 */ /** @since 7.26.0 */ // 🟢 🔄️
    // Deprecated API, removed in v19
    .addRule('dom-no-render', getXRuleSeverity(ERROR)) /** @since 1.35.0 */ // 🟢 🔢18.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-render-return-value', 'no-render-return-value'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.8.12 */ /** @since 5.2.0 */ // 🟢 🔄️
    .addAnyRule(
      ...getDoubleRuleName('dom-no-script-url', 'jsx-no-script-url'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.3.8 */ /** @since 7.18.0 */ // 🟡 🔄️`jsx-no-script-url`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unknown-property', 'no-unknown-property'),
      getDoubleRuleSeverity(ERROR),
      [{requireDataLowercase: true}],
    ) /** @since 1.16.1 */ /** @since 2.0.0 */ // 🔄️
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unsafe-iframe-sandbox', 'iframe-missing-sandbox'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.6.1 */ /** @since 7.29.0 */ // 🟡 🔄️`iframe-missing-sandbox`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-unsafe-target-blank', 'jsx-no-target-blank'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 0.6.2 */ /** @since 5.1.0 */ // 🟡 🔄️`jsx-no-target-blank`
    // React 19 docs: "In earlier React Canary versions, this API was part of React DOM and called
    // useFormState."
    .addRule('dom-no-use-form-state', getXRuleSeverity(ERROR)) /** @since 1.35.0 */ // 🟢 🔢19.0.0
    .addAnyRule(
      ...getDoubleRuleName('dom-no-string-style-prop', 'style-prop-object'),
      getDoubleRuleSeverity(OFF),
    ) /** @since 20.0.0 */ /** @since 6.2.0 */ // 🟢 🔄️`style-prop-object`
    .addAnyRule(
      ...getDoubleRuleName('dom-no-void-elements-with-children', 'void-dom-elements-no-children'),
      getDoubleRuleSeverity(ERROR),
    ) /** @since 1.22.0 */ /** @aka no-children-in-void-dom-elements */ /** @since 6.10.0 */ // 🟢 🔄️`void-dom-elements-no-children`
    .markCategory('Web API')
    .addRule('web-api-no-leaked-event-listener', getXRuleSeverity(ERROR)) /** @since 4.0.0-beta.1 */ // 🟡
    .addRule('web-api-no-leaked-fetch', getXRuleSeverity(ERROR)) /** @since 1.11.0 */ // 🟡
    .addRule('web-api-no-leaked-intersection-observer', getXRuleSeverity(ERROR)) /** @since 5.9.0 */ // 🟡
    .addRule('web-api-no-leaked-interval', getXRuleSeverity(ERROR)) /** @since 1.11.0 */ // 🟡
    .addRule('web-api-no-leaked-resize-observer', getXRuleSeverity(ERROR)) /** @since 1.13.0 */ // 🟡
    .addRule('web-api-no-leaked-timeout', getXRuleSeverity(ERROR)) /** @since 1.11.0 */ // 🟡
    .markCategory('DOM (eslint-plugin-react)')
    .addAnyRule('react', 'checked-requires-onchange-or-readonly', ERROR, [
      {ignoreMissingProperties: true},
    ]) /** @since 7.34.0 */
    .addAnyRule('react', 'forbid-dom-props', OFF) /** @since 7.6.0 */
    .addAnyRule('react', 'no-invalid-html-attribute', ERROR) /** @since 7.27.0 */
    .addAnyRule('react', 'no-is-mounted', ERROR) /** @since 3.12.0 */ // 🟢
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
    ]) /** @since 0.1.0 */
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
    .addRule('no-adjust-state-on-prop-change', ERROR) /** @since 0.5.0 */ // 🟡 (renamed, original rules added in 0.4.5)
    .addRule('no-chain-state-updates', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-derived-state', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-event-handler', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-external-store-subscription', ERROR) /** @since 0.11.0 */ // 🟡
    .addRule('no-initialize-state', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-pass-data-to-parent', ERROR) /** @since 0.4.0 */ // 🟡
    .addRule('no-pass-live-state-to-parent', ERROR) /** @since 0.3.0 */ // 🟡
    .addRule('no-reset-all-state-on-prop-change', ERROR) /** @since 0.5.0 */ // 🟡 (renamed, original rules added in 0.3.0)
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
    .addRule('classname-spacing', ERROR) /** @since 0.57.0 */ // 🟢
    .addRule('id-naming-convention', OFF) /** @since 0.67.0 */ // 🟢
    .addRule('no-duplicate-classname', ERROR) /** @since 0.57.0 */ // 🟢
    .addRule('no-ineffective-attrs', ERROR) /** @since 0.56.0 */ // 🟢
    .addRule('no-invalid-attr-value', ERROR) /** @since 0.56.0 */ // 🟢
    .addRule('no-obsolete-attrs', ERROR) /** @since 0.56.0 */ // 🟢
    .addRule('no-obsolete-tags', ERROR) /** @since 0.56.0 */ // 🟢
    .addRule('no-restricted-attr-values', OFF) /** @since 0.66.0 */
    .addRule('no-restricted-attrs', OFF) /** @since 0.66.0 */
    // `react/forbid-elements` covers this and respects `disallowedElements`
    .addRule('no-restricted-tags', OFF) /** @since 0.67.0 */ // 🟢
    .addRule('require-attrs', OFF) /** @since 0.66.0 */
    .addRule('require-li-container', ERROR) /** @since 0.67.0 */ // 🟢
    .addRule('use-baseline', WARNING, [
      generateUseBaselineRuleOptions(context),
    ]) /** @since 0.56.0 */ // 🟡
    .enableConfigTesterForPlugin('html-react')
    .addOverrides();
});
