import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import type {
  ObjectValues,
  OmitStrict,
  PickKeysStartingWith,
  Prettify,
  PrettifyDeep,
} from '../types';
import {mapKeys, objectEntriesUnsafe, toKebabCase} from '../utils';
import {
  type NoOnlyTestsSubConfigEnabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-testing-library`](https://npmx.dev/eslint-plugin-testing-library) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `settings` flat config option with keys transformed to
 * `testing-library/<original property name in kebab case>`.
 *
 * Each of these narrows down what the plugin treats as a Testing Library usage.
 * Setting one to `off` disables the corresponding
 * [Aggressive Reporting](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/migration-guides/v4.md#aggressive-reporting)
 * mechanism instead
 * @see https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/README.md#shared-settings
 */
export interface TestingLibraryPluginSettings {
  /**
   * The custom module re-exporting everything from the Testing Library package
   * @see https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/README.md#testing-libraryutils-module
   */
  utilsModule?: (string & {}) | 'off';

  /**
   * The names of the functions that count as custom renders
   * @see https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/README.md#testing-librarycustom-renders
   */
  customRenders?: readonly string[] | 'off';

  /**
   * The names or the patterns of the custom queries
   * @see https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/README.md#testing-librarycustom-queries
   */
  customQueries?: readonly string[] | 'off';
}

interface SharedConfigOptions<ExtraPlugins extends ExtraPluginsType> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  'testing-library'
> {
  /**
   * By default, DOM traversal using native HTML methods and properties is disallowed.
   * This option allows the use of `firstChild` property
   * [to get the root element of the rendered element](https://testing-library.com/docs/react-testing-library/api#container-1).
   *
   * Affected rule:
   * - [`testing-library/no-node-access`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-node-access.md)
   * @default true
   */
  allowContainerFirstChild?: boolean;

  /**
   * The setup hook (`beforeEach` or `beforeAll`) that is allowed to call `render`.
   * By default, `render` is not allowed in any setup hook.
   *
   * Affected rule:
   * - [`testing-library/no-render-in-lifecycle`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-render-in-lifecycle.md)
   */
  allowTestingFrameworkSetupHook?: GetRuleOptions<
    'testing-library',
    'no-render-in-lifecycle'
  >['allowTestingFrameworkSetupHook'];

  /**
   * Enforces either the explicit or the implicit assert style.
   * By default, assert style is not enforced.
   *
   * Affected rules:
   * - `explicit`:
   *   [`testing-library/prefer-explicit-assert`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-explicit-assert.md)
   * - `implicit`:
   *   [`testing-library/prefer-implicit-assert`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-implicit-assert.md)
   */
  preferAssertStyle?: 'explicit' | 'implicit';

  /**
   * Pairs of a query variant (`get` or `query`) and a matcher which must be used with it, for
   * example `{query: 'get', matcher: 'toBeVisible'}` requires `getBy*` queries for `toBeVisible`.
   *
   * Nothing is enforced by default, in which case the rule is disabled.
   *
   * Affected rule:
   * - [`testing-library/prefer-query-matchers`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-query-matchers.md)
   */
  preferQueryMatchers?: PrettifyDeep<
    (GetRuleOptions<'testing-library', 'prefer-query-matchers'>['validEntries'] & {})[number][]
  >;

  /**
   * Affected rule:
   * - [`testing-library/prefer-user-event`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-user-event.md)
   * @default true // if `@testing-library/user-event` package is installed
   */
  preferUserEventOverFireEvent?: boolean | GetRuleOptions<'testing-library', 'prefer-user-event'>;
}

interface ReactSubConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends SharedConfigOptions<ExtraPlugins>, NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins> {
  /**
   * Enforces the naming of test IDs: `testIdPattern` is required, `{fileName}` in it is replaced
   * with the name of the linted file.
   *
   * Not enforced by default.
   *
   * Affected rule:
   * - [`testing-library/consistent-data-testid`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/consistent-data-testid.md)
   */
  consistentDataTestId?: GetRuleOptions<'testing-library', 'consistent-data-testid'>;
}

/**
 * [Testing Library](https://testing-library.com) specific rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 */
export interface TestingLibraryEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    OmitStrict<SharedConfigOptions<ExtraPlugins>, 'allowTestingFrameworkSetupHook'>,
    NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins> {
  /**
   * Rules for
   * [Angular Testing Library](https://testing-library.com/docs/angular-testing-library/intro).
   *
   * 📁 Default `files`: same as the parent config's default `files`
   * @default true // if `angular` config is enabled
   */
  configAngular?:
    | boolean
    | Prettify<
        SharedConfigOptions<ExtraPlugins> & NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins>
      >;

  /**
   * Rules for
   * [Marko Testing Library](https://testing-library.com/docs/marko-testing-library/intro).
   *
   * 📁 Default `files`: same as the parent config's default `files`
   * @default true // if `marko` package is installed
   */
  configMarko?:
    | boolean
    | Prettify<
        SharedConfigOptions<ExtraPlugins> & NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins>
      >;

  /**
   * Rules for
   * [React Testing Library](https://testing-library.com/docs/react-testing-library/intro).
   *
   * 📁 Default `files`: same as the parent config's default `files`
   * @default true // if `react` config is enabled
   */
  configReact?: boolean | ReactSubConfigOptions<ExtraPlugins>;

  /**
   * Rules for
   * [Svelte Testing Library](https://testing-library.com/docs/svelte-testing-library/intro).
   *
   * 📁 Default `files`: same as the parent config's default `files`
   * @default true // if `svelte` config is enabled
   */
  configSvelte?:
    | boolean
    | Prettify<
        SharedConfigOptions<ExtraPlugins> & NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins>
      >;

  /**
   * Rules for [Vue Testing Library](https://testing-library.com/docs/vue-testing-library/intro).
   *
   * 📁 Default `files`: same as the parent config's default `files`
   * @default true // if `vue` config is enabled
   */
  configVue?:
    | boolean
    | Prettify<
        SharedConfigOptions<ExtraPlugins> & NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins>
      >;

  /**
   * Disable root (DOM) config if any framework config is enabled
   * @default true
   */
  disableRootConfigIfFrameworkConfigIsEnabled?: boolean;
}

const FRAMEWORK_PACKAGES = {
  angular: '@testing-library/angular',
  marko: '@marko/testing-library',
  react: '@testing-library/react',
  svelte: '@testing-library/svelte',
  vue: '@testing-library/vue',
} as const;

export default defineUnConfig<TestingLibraryEslintConfigOptions>('testingLibrary', {
  enabledBy: {package: '@testing-library/dom'},
})((context, optionsRaw) => {
  type ModuleConfigOptions = PickKeysStartingWith<
    OmitStrict<TestingLibraryEslintConfigOptions, 'configNoOnlyTests'>,
    'config'
  >;
  type SupportedModules = keyof {
    [
      Key in keyof ModuleConfigOptions as Key extends `config${infer ModuleName}`
        ? Lowercase<ModuleName>
        : never
    ]: unknown;
  };
  type AllPossibleModuleOptions = ObjectValues<ModuleConfigOptions> & {};

  const optionsResolved = assignDefaults(optionsRaw, {
    configAngular: context.configsMeta.angular.enabled,
    configMarko: context.packagesInfo.marko != null,
    configReact: context.configsMeta.react.enabled,
    configSvelte: context.configsMeta.svelte.enabled,
    configVue: context.configsMeta.vue.enabled,
    disableRootConfigIfFrameworkConfigIsEnabled: true,
  });

  const pluginSettings = context.getPluginSettings('testing-library');

  const {
    configAngular,
    configMarko,
    configReact,
    configSvelte,
    configVue,
    disableRootConfigIfFrameworkConfigIsEnabled,
  } = optionsResolved;

  const isVitestUsed = context.configsMeta.vitest.enabled || context.packagesInfo.vitest != null;
  const vitestConfigOptions = context.rootOptions.configs?.vitest;
  const hasGlobalHooks =
    !isVitestUsed ||
    (typeof vitestConfigOptions === 'object' && vitestConfigOptions.useGlobalApis === 'always');

  const generateConfigsForModule = (
    module: 'dom' | SupportedModules,
    options: AllPossibleModuleOptions,
  ) => {
    if (!options) {
      return;
    }

    const moduleOptionsResolved = assignDefaults(options, {
      configNoOnlyTests: true,
      allowContainerFirstChild: true,
      preferUserEventOverFireEvent: context.packagesInfo['@testing-library/user-event'] != null,
    });

    const isForFramework = module !== 'dom';
    const isFrameworkPackageInstalled =
      isForFramework && context.packagesInfo[FRAMEWORK_PACKAGES[module]] != null;
    const isFireEventAsync = module === 'marko' || module === 'svelte' || module === 'vue';
    const {
      configNoOnlyTests,
      allowContainerFirstChild,
      allowTestingFrameworkSetupHook,
      preferQueryMatchers,
      preferUserEventOverFireEvent,
    } = moduleOptionsResolved;

    const configBuilder = context.createConfigBuilder(moduleOptionsResolved, 'testing-library');

    const configFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION);

    // Legend:
    // 🟣 - in dom
    // 🔴 - in angular
    // 🟡 - in marko
    // 🔵 - in react
    // 🟠 - in svelte
    // 🟢 - in vue
    // 🩷 - in all the above
    // 💚 - in all the above, except `dom`

    // 1.2.0 prefer-expect-query-by
    // 2.0.0 no-get-by-for-checking-element-not-present
    // 3.0.0 no-wait-for-empty-callback
    // 3.0.0 prefer-wait-for
    // 3.5.0 no-render-in-setup
    // 4.0.0-alpha.0 no-multiple-assertions-wait-for
    // 4.0.0-alpha.0 no-side-effects-wait-for

    configBuilder
      ?.addConfig([
        `testing-library/${module}`,
        {
          filesDefault: configFilesFallback,
          settings: {
            '': mapKeys(
              pluginSettings || {},
              (_, settingName) => `testing-library/${toKebabCase(settingName)}`,
            ),
          },
        },
      ])
      .addRule('await-async-events', ERROR, [
        {eventModule: ['userEvent', ...(isFireEventAsync ? ['fireEvent' as const] : [])]},
      ]) /** @aka await-fire-event */ /** @aka await-async-event */ // 🩷
      .addRule('await-async-queries', ERROR) /** @aka await-async-query */ // 🩷
      .addRule('await-async-utils', ERROR) // 🩷
      // Plugin only supports `@testing-library/react`
      .addRule(
        'consistent-data-testid',
        module === 'react' &&
          'consistentDataTestId' in moduleOptionsResolved &&
          moduleOptionsResolved.consistentDataTestId
          ? ERROR
          : OFF,
        'consistentDataTestId' in moduleOptionsResolved &&
          moduleOptionsResolved.consistentDataTestId
          ? [moduleOptionsResolved.consistentDataTestId]
          : [],
      )
      .addRule(
        'no-await-sync-events',
        ERROR,
        isFireEventAsync ? [] : [{eventModules: ['fire-event']}],
      ) // 🟣🔴🔵
      .addRule('no-await-sync-queries', ERROR) /** @aka no-await-sync-query */ // 🩷
      .addRule('no-container', isForFramework ? ERROR : OFF) // 💚
      .addRule('no-debugging-utils', isForFramework ? ERROR : OFF) // 💚(warns)
      .addRule(
        'no-dom-import',
        isFrameworkPackageInstalled ? ERROR : OFF,
        isForFramework ? [module] : [],
      ) // 💚
      .addRule('no-global-regexp-flag-in-query', ERROR) // 🩷
      .addRule(
        'no-manual-cleanup',
        // React and Vue Testing Library only clean up on their own if there is a global `afterEach`,
        // which Vitest doesn't have by default. The one for Svelte has a Vite plugin for that
        module === 'svelte' || (hasGlobalHooks && (module === 'react' || module === 'vue'))
          ? ERROR
          : OFF,
      ) // 🔵🟠🟢
      .addRule('no-node-access', ERROR, [{allowContainerFirstChild}]) // 🩷
      .addRule('no-promise-in-fire-event', ERROR) // 🩷
      .addRule(
        'no-render-in-lifecycle',
        isForFramework ? ERROR : OFF,
        allowTestingFrameworkSetupHook ? [{allowTestingFrameworkSetupHook}] : [],
      ) // 💚
      .addRule('no-test-id-queries', WARNING)
      .addRule('no-unnecessary-act', module === 'marko' || module === 'react' ? ERROR : OFF) // 🟡🔵
      .addRule('no-wait-for-multiple-assertions', ERROR) // 🩷
      .addRule('no-wait-for-side-effects', ERROR) // 🩷
      .addRule('no-wait-for-snapshot', ERROR) // 🩷
      .addRule(
        'prefer-explicit-assert',
        moduleOptionsResolved.preferAssertStyle === 'explicit' ? ERROR : OFF,
      )
      .addRule('prefer-find-by', ERROR) // 🩷
      .addRule(
        'prefer-implicit-assert',
        moduleOptionsResolved.preferAssertStyle === 'implicit' ? ERROR : OFF,
      )
      .addRule('prefer-presence-queries', ERROR) // 🩷
      .addRule('prefer-query-by-disappearance', ERROR) // 🩷
      .addRule(
        'prefer-query-matchers',
        preferQueryMatchers?.length ? ERROR : OFF,
        preferQueryMatchers?.length ? [{validEntries: preferQueryMatchers}] : [],
      )
      .addRule('prefer-screen-queries', ERROR) // 🩷
      .addRule(
        'prefer-user-event',
        preferUserEventOverFireEvent ? ERROR : OFF,
        typeof preferUserEventOverFireEvent === 'object' ? [preferUserEventOverFireEvent] : [],
      )
      .addRule('prefer-user-event-setup', ERROR)
      .addRule('render-result-naming-convention', isForFramework ? ERROR : OFF) // 💚
      .enableConfigTesterForPlugin('testing-library')
      .addOverrides();

    generateConfigNoOnlyTests(
      context,
      `testing-library/${module}`,
      configNoOnlyTests,
      moduleOptionsResolved,
      {filesDefault: configFilesFallback},
    );
  };

  const isAnyFrameworkConfigEnabled = Boolean(
    configAngular || configMarko || configReact || configSvelte || configVue,
  );

  generateConfigsForModule(
    'dom',
    !(isAnyFrameworkConfigEnabled && disableRootConfigIfFrameworkConfigIsEnabled) &&
      optionsResolved,
  );

  objectEntriesUnsafe({
    angular: configAngular,
    marko: configMarko,
    react: configReact,
    svelte: configSvelte,
    vue: configVue,
  } satisfies Record<SupportedModules, AllPossibleModuleOptions>).forEach(([module, options]) => {
    generateConfigsForModule(module, options);
  });
});
