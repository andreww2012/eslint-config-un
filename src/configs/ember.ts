import globals from 'globals';
import {intersectParentConfigFilesWithProvidedFiles} from '../config-un/shared';
import {ERROR, GLOB_JS_TS, GLOB_JS_TS_EXTENSION, OFF, WARNING} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import type {Prettify} from '../types';
import {arrayIncludes} from '../utils';
import {
  CORE_RULES_HANDLED_BY_TS_COMPILER,
  type NoOnlyTestsSubConfigEnabledByDefault,
  generateConfigNoOnlyTests,
  generateDefaultTestFiles,
  resolveFilesOption,
  resolveIgnoresOption,
} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-ember`](https://npmx.dev/eslint-plugin-ember) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `ember` property of the `settings` flat config option
 */
export interface EmberPluginSettings {
  /**
   * The `ember-source` version, like `7.3.0`, that the rules and the parser assume instead of the
   * installed one.
   * Some rules only report when this version supports their fix, and the parser only treats the
   * Ember 7.1 template keywords (such as `eq` and `on`) as defined from 7.1 on.
   * The parser gets it as its `emberSourceVersion` option
   * @see https://github.com/ember-cli/eslint-plugin-ember#3-set-your-ember-version-optional
   */
  version?: string;
}

/**
 * [Ember](https://emberjs.com) specific rules.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*.?([cm])[jt]s</code>
 * - <code>**&#47;*.{gjs,gts}</code>
 *
 * Default exports
 * ([`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md)
 * rule) are allowed in the `app` and `addon` directories, in the directories for classes like
 * `components` and `services` inside of `src` and `tests`, and in `*.{gjs,gts}` files, as Ember finds
 * the classes and components by them.
 */
export interface EmberEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'ember'> {
  /**
   * Rules specific to files with tests.
   *
   * 📁 Default `files`:
   * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s</code>
   * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s</code>
   * @default true
   */
  configTestFiles?:
    | boolean
    | Prettify<
        UnFlatConfigEntryBase<ExtraPlugins, 'ember'> &
          NoOnlyTestsSubConfigEnabledByDefault<ExtraPlugins>
      >;

  /**
   * Enforces a consistent use of getters in computed properties:
   * - `always-with-setter`: getters are required when a setter is present;
   * - `always`: getters are always required;
   * - `never`: getters are not allowed.
   *
   * Not enforced by default.
   *
   * Affected rule:
   * - [`ember/computed-property-getters`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/computed-property-getters.md)
   */
  enforceGettersInComputedProperties?: GetRuleOptions<'ember', 'computed-property-getters'>;

  /**
   * Affected rule:
   * - [`ember/no-classic-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-classic-components.md)
   * @default true
   */
  enforceGlimmerComponents?: boolean;
}

const GLIMMER_TEMPLATES_FILES = ['**/*.{gjs,gts}'] as const;

// The resolver of Ember finds the classes in these directories by their default exports
const RESOLVED_DIRECTORIES = [
  'adapters',
  'components',
  'controllers',
  'helpers',
  'initializers',
  'instance-initializers',
  'models',
  'modifiers',
  'routes',
  'serializers',
  'services',
  'transforms',
] as const;

const FILES_WITH_DEFAULT_EXPORT = [
  ...GLIMMER_TEMPLATES_FILES,
  `**/{app,addon}/**/*.${GLOB_JS_TS_EXTENSION}`,
  // Addons in the v2 format, and classes only used in tests
  `**/{src,tests}/{${RESOLVED_DIRECTORIES.join(',')}}/**/*.${GLOB_JS_TS_EXTENSION}`,
] as const;

// Apps with the strict resolver may define the router together with the app, or in tests
const FILES_WITH_ROUTER = [
  `**/{app,router,test-helper}.${GLOB_JS_TS_EXTENSION}`,
  '**/{app,router}.{gjs,gts}',
] as const;

const EMBER_TESTING_RELATED_RULES = RULE_CATEGORIES_PER_PLUGIN.ember.testing;

export default defineUnConfig<EmberEslintConfigOptions>('ember', {
  enabledBy: {package: 'ember-source'},
  // Turns off rules of other configs
  phase: 'late',
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configTestFiles: true,
    enforceGlimmerComponents: true,
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'ember');

  configBuilder?.addConfig(
    [
      'ember/glimmer-templates',
      {
        applyUserFilesAndIgnores: false,
        filesDefault: [...GLIMMER_TEMPLATES_FILES],
        parseWith: 'ember',
      },
    ],
    {languageOptions: {globals: globals.browser}},
  );

  const pluginSettings = context.getPluginSettings('ember');
  const {configTestFiles, enforceGettersInComputedProperties, enforceGlimmerComponents} =
    optionsResolved;

  // Legend:
  // 🟢 - in recommended
  // 🟠 - in recommended-gjs
  // 🔵 - in recommended-gts

  configBuilder
    ?.addConfig([
      'ember',
      {
        filesDefault: [GLOB_JS_TS, ...GLIMMER_TEMPLATES_FILES],
        parsingIgnoresInheritedFrom: ['ember'],
        settings: {
          ember: pluginSettings,
        },
      },
    ])
    .markCategory('Accessibility')
    .addRule('template-link-href-attributes', ERROR)
    .addRule('template-no-abstract-roles', ERROR)
    .addRule('template-no-accesskey-attribute', ERROR)
    .addRule('template-no-aria-hidden-body', ERROR)
    .addRule('template-no-aria-unsupported-elements', ERROR)
    .addRule('template-no-autofocus-attribute', ERROR)
    .addRule('template-no-duplicate-landmark-elements', ERROR)
    .addRule('template-no-empty-headings', ERROR)
    .addRule('template-no-heading-inside-button', ERROR)
    .addRule('template-no-invalid-aria-attributes', ERROR)
    .addRule('template-no-invalid-interactive', ERROR)
    .addRule('template-no-invalid-link-text', OFF)
    .addRule('template-no-invalid-link-title', ERROR)
    .addRule('template-no-invalid-role', ERROR)
    .addRule('template-no-nested-interactive', ERROR)
    .addRule('template-no-nested-landmark', ERROR)
    .addRule('template-no-pointer-down-event-binding', ERROR)
    .addRule('template-no-positive-tabindex', ERROR)
    .addRule('template-no-redundant-role', ERROR)
    .addRule('template-no-unsupported-role-attributes', ERROR)
    .addRule('template-no-whitespace-within-word', WARNING)
    .addRule('template-require-aria-activedescendant-tabindex', ERROR)
    .addRule('template-require-context-role', ERROR)
    .addRule('template-require-iframe-title', ERROR)
    .addRule('template-require-input-label', ERROR)
    .addRule('template-require-lang-attribute', ERROR)
    .addRule('template-require-mandatory-role-attributes', ERROR)
    .addRule('template-require-media-caption', ERROR)
    .addRule('template-require-presentational-children', ERROR)
    .addRule('template-require-valid-alt-text', ERROR)
    .addRule('template-require-valid-form-groups', ERROR)
    .addRule('template-table-groups', ERROR)
    .markCategory('Best Practices')
    .addRule('no-modifier-without-element-usage', ERROR)
    .addRule('template-builtin-component-arguments', ERROR) // 🟢
    .addRule('template-no-action-modifiers', ERROR)
    .addRule('template-no-action-on-submit-button', OFF)
    .addRule('template-no-args-paths', ERROR)
    .addRule('template-no-arguments-for-html-elements', ERROR)
    .addRule('template-no-array-prototype-extensions', ERROR)
    .addRule('template-no-at-ember-render-modifiers', ERROR)
    .addRule('template-no-bare-strings', OFF)
    .addRule('template-no-bare-yield', ERROR)
    .addRule('template-no-block-params-for-html-elements', ERROR)
    .addRule('template-no-builtin-form-components', ERROR)
    .addRule('template-no-capital-arguments', ERROR)
    .addRule('template-no-chained-this', ERROR)
    .addRule('template-no-class-bindings', ERROR)
    .addRule('template-no-curly-component-invocation', ERROR)
    .addRule('template-no-debugger', ERROR)
    .addRule('template-no-duplicate-attributes', ERROR)
    .addRule('template-no-duplicate-id', ERROR)
    .addRule(
      'template-no-dynamic-subexpression-invocations', // cspell:disable-line
      ERROR,
    )
    .addRule('template-no-element-event-actions', ERROR)
    // TODO bring on par with vue/no-restricted-html-elements?
    .addRule('template-no-forbidden-elements', ERROR)
    .addRule('template-no-html-comments', OFF)
    .addRule('template-no-implicit-this', ERROR)
    .addRule('template-no-index-component-invocation', ERROR)
    .addRule('template-no-inline-event-handlers', ERROR)
    .addRule(
      'template-no-inline-linkto', // cspell:disable-line
      ERROR,
    )
    .addRule('template-no-inline-styles', ERROR)
    .addRule('template-no-input-block', ERROR)
    .addRule('template-no-input-tagname', ERROR)
    .addRule('template-no-invalid-meta', ERROR)
    .addRule('template-no-log', ERROR)
    .addRule('template-no-model-argument-in-route-templates', ERROR)
    .addRule('template-no-multiple-empty-lines', ERROR)
    .addRule('template-no-mut-helper', ERROR)
    .addRule('template-no-negated-condition', ERROR)
    .addRule('template-no-nested-splattributes', ERROR)
    .addRule('template-no-obscure-array-access', ERROR)
    .addRule('template-no-obsolete-elements', ERROR)
    .addRule('template-no-outlet-outside-routes', ERROR)
    .addRule('template-no-page-title-component', ERROR)
    .addRule('template-no-passed-in-event-handlers', ERROR)
    .addRule('template-no-positional-data-test-selectors', ERROR)
    .addRule('template-no-potential-path-strings', ERROR)
    .addRule('template-no-redundant-fn', ERROR)
    .addRule('template-no-restricted-invocations', OFF)
    .addRule('template-no-splattributes-with-class', ERROR)
    .addRule('template-no-template-lint-directives', OFF)
    .addRule('template-no-this-in-template-only-components', ERROR)
    .addRule('template-no-trailing-spaces', ERROR)
    .addRule('template-no-unavailable-this', ERROR)
    .addRule('template-no-unnecessary-component-helper', ERROR)
    .addRule('template-no-unnecessary-concat', ERROR)
    .addRule('template-no-unnecessary-curly-parens', ERROR)
    .addRule('template-no-unused-block-params', ERROR)
    .addRule('template-no-valueless-arguments', ERROR)
    .addRule('template-no-whitespace-for-layout', ERROR)
    .addRule('template-no-yield-block-params-to-else-inverse', ERROR)
    .addRule('template-no-yield-only', ERROR)
    .addRule('template-no-yield-to-default', ERROR)
    .addRule('template-require-button-type', ERROR)
    .addRule('template-require-each-key', ERROR)
    .addRule('template-require-form-method', OFF)
    .addRule('template-require-has-block-helper', ERROR)
    .addRule('template-require-iframe-src-attribute', ERROR)
    .addRule('template-require-input-type', ERROR)
    .addRule('template-require-splattributes', OFF)
    .addRule('template-require-strict-mode', OFF)
    .addRule('template-require-valid-named-block-naming-format', ERROR)
    .addRule('template-self-closing-void-elements', ERROR)
    .addRule('template-simple-modifiers', ERROR)
    .addRule('template-simple-unless', ERROR)
    .addRule('template-sort-invocations', ERROR)
    .addRule('template-splat-attributes-only', ERROR)
    .addRule('template-style-concatenation', ERROR)
    .markCategory('Components')
    .addRule('no-attrs-in-components', ERROR) // 🟢
    .addRule('no-attrs-snapshot', ERROR) // 🟢
    .addRule('no-builtin-form-components', WARNING)
    .addRule('no-classic-components', enforceGlimmerComponents ? ERROR : OFF) // 🟢
    .addRule('no-component-lifecycle-hooks', ERROR) // 🟢
    .addRule('no-on-calls-in-components', ERROR) // 🟢
    .addRule(
      'require-tagless-components', // cspell:disable-line
      ERROR,
    ) // 🟢
    .markCategory('Computed Properties')
    .addRule(
      'computed-property-getters',
      enforceGettersInComputedProperties == null ? OFF : ERROR,
      enforceGettersInComputedProperties == null ? [] : [enforceGettersInComputedProperties],
    )
    .addRule('no-arrow-function-computed-properties', ERROR) // 🟢
    .addRule('no-assignment-of-untracked-properties-used-in-tracking-contexts', ERROR) // 🟢
    .addRule('no-computed-properties-in-native-classes', ERROR) // 🟢
    .addRule('no-deeply-nested-dependent-keys-with-each', ERROR) // 🟢
    .addRule('no-duplicate-dependent-keys', ERROR) // 🟢
    .addRule('no-incorrect-computed-macros', ERROR) // 🟢
    .addRule('no-invalid-dependent-keys', ERROR) // 🟢
    .addRule('no-legacy-computed', ERROR)
    .addRule('no-side-effects', ERROR) // 🟢
    .addRule('no-volatile-computed-properties', ERROR) // 🟢
    .addRule('require-computed-macros', ERROR) // 🟢
    .addRule('require-computed-property-dependencies', ERROR) // 🟢
    .addRule('require-return-from-computed', ERROR) // 🟢
    .addRule('use-brace-expansion', ERROR) // 🟢
    .markCategory('Controllers')
    .addRule('alias-model-in-controller', OFF)
    .addRule('avoid-using-needs-in-controllers', ERROR) // 🟢
    // "This rule will not be added to the recommended configuration until controller usage has
    // become less common / deprecated"
    .addRule('no-controllers', OFF)
    .markCategory('Deprecations')
    .addRule('closure-actions', ERROR) // 🟢
    .addRule('new-module-imports', ERROR) // 🟢
    // "This rule is not in the recommended configuration because of the risk of false positives"
    .addRule('no-array-prototype-extensions', ERROR)
    .addRule('no-at-ember-render-modifiers', ERROR) // 🟢
    // Without it, the deprecations the used Ember version doesn't have yet are reported too
    .addRule('no-deprecated-imports', ERROR, [{reportAll: false}])
    .addRule('no-deprecated-router-transition-methods', ERROR) // 🟢
    .addRule('no-function-prototype-extensions', ERROR) // 🟢
    .addRule('no-implicit-injections', ERROR) // 🟢
    .addRule('no-legacy-helper-imports', ERROR)
    .addRule('no-mixins', ERROR) // 🟢
    .addRule('no-new-mixins', ERROR) // 🟢
    .addRule('no-observers', ERROR) // 🟢
    .addRule('no-old-shims', ERROR) // 🟢
    .addRule('no-string-prototype-extensions', ERROR) // 🟢
    .addRule('template-deprecated-inline-view-helper', ERROR)
    .addRule('template-deprecated-render-helper', ERROR)
    .addRule('template-no-action', ERROR)
    .addRule('template-no-attrs-in-components', ERROR)
    .addRule('template-no-link-to-positional-params', ERROR)
    .addRule('template-no-link-to-tagname', ERROR)
    .addRule('template-no-route-action', ERROR)
    .addRule('template-no-unbound', ERROR)
    .addRule('template-no-with', ERROR)
    .markCategory('Ember Data')
    // "This rule is not in the recommended configuration because the Ember Data team recommends not
    // using transforms unless you actually want to transform something"
    .addRule('no-empty-attrs', OFF)
    .addRule('require-async-inverse-relationship', ERROR)
    .addRule('use-ember-data-rfc-395-imports', ERROR) // 🟢
    .markCategory('Ember Object')
    .addRule('avoid-leaking-state-in-ember-objects', ERROR) // 🟢
    .addRule('no-get', ERROR) // 🟢
    .addRule('no-get-with-default', ERROR) // 🟢
    .addRule('no-modifier-argument-destructuring', ERROR)
    // "This rule is not in the recommended configuration because there are legitimate usages of
    // proxies"
    .addRule('no-proxies', ERROR)
    .addRule('no-try-invoke', ERROR) // 🟢
    .addRule('require-super-in-lifecycle-hooks', ERROR) // 🟢
    .addRule('use-ember-get-and-set', OFF)
    .markCategory('Ember Octane')
    .addRule('classic-decorator-hooks', ERROR) // 🟢
    .addRule('classic-decorator-no-classic-methods', ERROR) // 🟢
    .addRule('no-actions-hash', ERROR) // 🟢
    .addRule('no-args-in-class-fields', ERROR)
    .addRule('no-classic-classes', ERROR) // 🟢
    .addRule('no-ember-super-in-es-classes', ERROR) // 🟢
    .addRule('no-empty-glimmer-component-classes', ERROR) // 🟢
    .addRule('no-tracked-built-ins', ERROR)
    .addRule('no-tracked-properties-from-args', ERROR) // 🟢
    // TODO
    .addRule('template-no-deprecated', ERROR)
    .addRule('template-no-let-reference', ERROR) // 🟠🔵
    .markCategory('jQuery')
    .addRule('jquery-ember-run', ERROR) // 🟢
    .addRule('no-global-jquery', ERROR) // 🟢
    .addRule('no-jquery', ERROR) // 🟢
    .markCategory('Miscellaneous')
    .addRule('named-functions-in-promises', OFF)
    // "This rule is not in the recommended configuration because there are legitimate usages of
    // `htmlSafe`"
    .addRule('no-html-safe', ERROR)
    .addRule('no-incorrect-calls-with-inline-anonymous-functions', ERROR) // 🟢
    .addRule('no-invalid-debug-function-arguments', ERROR) // 🟢
    .addRule('no-restricted-property-modifications', OFF)
    .addRule(
      'no-runloop', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule('require-fetch-import', OFF)
    .markCategory('Possible Errors')
    .addRule('template-no-extra-mut-helper-argument', ERROR)
    .addRule('template-no-jsx-attributes', ERROR)
    .addRule('template-no-scope-outside-table-headings', ERROR)
    .addRule('template-no-shadowed-elements', ERROR)
    .addRule('template-no-unbalanced-curlies', ERROR)
    .addRule('template-no-unknown-arguments-for-builtin-components', ERROR)
    .markCategory('Routes')
    // Not stylistic because "when you accidentally uppercase any of your routes or create
    // upper-cased route using ember-cli the application will crash without any clear information
    // what's wrong"
    .addRule('no-capital-letters-in-routes', ERROR) // 🟢
    .addRule('no-controller-access-in-routes', ERROR) // 🟢
    .addRule('no-private-routing-service', ERROR) // 🟢
    .addRule('no-shadow-route-definition', ERROR) // 🟢
    .addRule('no-unnecessary-index-route', ERROR)
    .addRule('no-unnecessary-route-path-option', ERROR) // 🟢
    // "Enforces usage of kebab-case (instead of snake_case or camelCase) in route paths"
    .addRule('route-path-style', ERROR)
    .addRule('routes-segments-snake-case', ERROR) // 🟢
    .markCategory('Security')
    .addRule('template-link-rel-noopener', ERROR)
    .addRule('template-no-triple-curlies', ERROR)
    .markCategory('Services')
    // "This rule is not in the recommended configuration because it is somewhat of a stylistic
    // preference and it's not always necessary to explicitly include the service injection
    // argument"
    .addRule('no-implicit-service-injection-argument', OFF)
    .addRule('no-restricted-service-injections', OFF)
    // "This rule is not in the recommended configuration because this is more of a stylistic
    // preference and some developers may prefer to use the explicit service injection argument to
    // avoid potentially costly lookup/normalization of the service name"
    .addRule('no-unnecessary-service-injection-argument', OFF)
    // "This rule can exhibit false positives <...> Given these significant limitations, the rule is
    // not currently recommended for production usage, but some may find it useful to experiment
    // with. The rule will not be added to the recommended configuration unless the limitations can
    // be addressed"
    .addRule('no-unused-services', ERROR)
    .markCategory('Style')
    .addRule(
      'template-no-quoteless-attributes', // cspell:disable-line
      ERROR,
    )
    .addRule('template-no-unnecessary-curly-strings', ERROR)
    .markCategory('Stylistic Issues')
    .addRule('order-in-components', ERROR)
    .addRule('order-in-controllers', ERROR)
    .addRule('order-in-models', ERROR)
    .addRule('order-in-routes', ERROR)
    .addRule('template-attribute-indentation', OFF)
    .addRule('template-attribute-order', ERROR)
    .addRule('template-block-indentation', OFF)
    .addRule('template-eol-last', OFF)
    .addRule('template-linebreak-style', OFF)
    .addRule('template-modifier-name-case', ERROR)
    .addRule('template-no-only-default-slot', ERROR)
    .addRule('template-quotes', ERROR)
    .addRule('template-tag-position', ERROR)
    .addRule('template-tag-spacing', ERROR)
    .addRule('template-template-length', OFF)
    .markCategory('Testing')
    .addRule('no-test-support-import', ERROR) // 🟢
    .enableConfigTesterForPlugin('ember', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => arrayIncludes(EMBER_TESTING_RELATED_RULES, ruleName),
    })
    .addOverrides();

  const configBuilderTests = context.createConfigBuilder(configTestFiles, 'ember');

  configBuilder
    ?.addConfig(['ember/gts', {applyUserFilesAndIgnores: false}], {files: ['**/*.gts']})
    .disableBulkRules(CORE_RULES_HANDLED_BY_TS_COMPILER);

  const userFiles = resolveFilesOption(optionsResolved.files, []);
  const entryOptions = {
    applyUserFilesAndIgnores: false,
    ignoresDefault: resolveIgnoresOption(optionsResolved.ignores, []),
  } as const;
  const limitToUserFiles = (files: readonly string[]) =>
    userFiles.length > 0
      ? intersectParentConfigFilesWithProvidedFiles(userFiles, [...files])
      : [...files];

  configBuilder
    ?.addConfig(['ember/allow-default-export', entryOptions], {
      files: limitToUserFiles(FILES_WITH_DEFAULT_EXPORT),
    })
    .disableAnyRule('import', 'no-default-export')
    .addOverrides({onlyAny: true});

  configBuilder
    ?.addConfig(['ember/router', entryOptions], {files: limitToUserFiles(FILES_WITH_ROUTER)})
    // Takes `Router.map(function () {...})` for the method of arrays
    .disableAnyRule('', 'array-callback-return')
    .addOverrides({onlyAny: true});

  const configTestsFilesFallback = generateDefaultTestFiles(GLOB_JS_TS_EXTENSION);

  configBuilderTests
    ?.addConfig([
      'ember/tests',
      {
        filesDefault: configTestsFilesFallback,
        settings: {
          ember: pluginSettings,
        },
      },
    ])
    .addRule('no-current-route-name', ERROR)
    .addRule('no-ember-testing-in-module-scope', ERROR) // 🟢
    .addRule('no-invalid-test-waiters', ERROR) // 🟢
    .addRule('no-legacy-test-waiters', ERROR) // 🟢
    .addRule('no-noop-setup-on-error-in-before', ERROR) // 🟢
    .addRule('no-pause-test', ERROR) // 🟢
    // "This rule will not be added to the recommended configuration because it would cause the
    // default ember-cli blueprint to contain lint violations"
    .addRule('no-replace-test-comments', WARNING)
    .addRule('no-restricted-resolver-tests', ERROR) // 🟢
    .addRule('no-settled-after-test-helper', ERROR) // 🟢
    .addRule('no-test-and-then', ERROR) // 🟢
    .addRule('no-test-import-export', ERROR) // 🟢
    .addRule('no-test-module-for', ERROR) // 🟢
    .addRule('no-test-this-render', ERROR) // 🟢
    .addRule('no-test-this-set-get', ERROR)
    .addRule('prefer-ember-test-helpers', ERROR) // 🟢
    .addRule('require-valid-css-selector-in-test-helpers', ERROR) // 🟢
    .enableConfigTesterForPlugin('ember', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !arrayIncludes(EMBER_TESTING_RELATED_RULES, ruleName),
    })
    .addOverrides();

  generateConfigNoOnlyTests(
    context,
    'ember',
    (typeof configTestFiles === 'object' ? configTestFiles.configNoOnlyTests : null) ?? true,
    configTestFiles,
    {filesDefault: configTestsFilesFallback},
  );
});
