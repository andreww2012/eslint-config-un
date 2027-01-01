import globals from 'globals';
import type {SvelteConfig} from 'svelte-eslint-parser';
import {ERROR, GLOB_SVELTE, GLOB_SVELTE_SCRIPT, OFF, WARNING} from '../constants';
import type {EslintSeverity} from '../eslint/eslint-types';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import {generatePackageToLoadProperty} from '../loaders';
import {arrayIncludes, getKeysOfTruthyValues, isVersionAtLeast} from '../utils';
import {
  generateUseBaselineRuleOptions,
  noRestrictedHtmlElementsDefault,
  resolveFilesOption,
  resolveIgnoresOption,
  resolveUnusedDisableDirectivesReporting,
} from './shared';
import type {VueEslintConfigOptions} from './vue';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-svelte`](https://npmx.dev/eslint-plugin-svelte) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `svelte` property of the `settings` flat config option
 * @see [settings docs](https://sveltejs.github.io/eslint-plugin-svelte/user-guide#settings-svelte)
 */
export interface SveltePluginSettings {
  /**
   * "Specifies an array of rules to ignore reports within the template.
   * For example, use this to disable rules in the template that may produce unavoidable false
   * positives" -
   * plugin docs
   */
  ignoreWarnings?: readonly string[];

  /**
   * "Specifies options for Svelte compilation.
   * This affects rules that rely on Svelte compilation, such as `svelte/valid-compile` and
   * `svelte/no-unused-svelte-ignore`.
   * Note that this setting does not impact ESLint's custom parser" - plugin docs
   */
  compileOptions?: {
    /**
     * "Specifies options related to PostCSS.
     * You can disable the PostCSS processing by setting it to `false`" - plugin docs
     */
    postcss?:
      | false
      | {
          /**
           * "Specifies the path to the directory that contains the PostCSS configuration" -
           * plugin docs
           */
          configFilePath?: string;
        };
  };

  /**
   * "Even if `settings.svelte.kit` is not specified, the rules will attempt to load information
   * from `svelte.config.js`.
   * However, if the default behavior does not work as expected, you should specify
   * `settings.svelte.kit` explicitly.
   * If you are using SvelteKit with a non-default configuration, you need to set the following
   * options.
   * The schema is a subset of SvelteKit's configuration, so refer to the SvelteKit documentation
   * for more details: https://svelte.dev/docs/kit/@sveltejs-kit-vite" - plugin docs
   *
   * SvelteKit 3 has no `svelte.config.js`, so for it, non-default options must be set explicitly
   */
  kit?: SvelteConfig['kit'];
}

/**
 * [Svelte](https://svelte.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.svelte</code> and <code>**&#47;*.svelte.{js,ts}</code> (runes
 * modules)
 */
export interface SvelteEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'svelte'>,
    Pick<VueEslintConfigOptions, 'disallowedHtmlTags'> {
  /**
   * Enforces the presence of `lang="ts"` in `<script>` blocks.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config, without runes modules.
   * Specifying them explicitly here will *override* the respective property of the parent config.
   *
   * Affected rule:
   * - [`svelte/block-lang`](https://sveltejs.github.io/eslint-plugin-svelte/rules/block-lang)
   * @default true // if `ts` config is enabled
   */
  configEnforceTypescriptInScriptSection?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'svelte'>, 'svelte/block-lang'>
      >;

  /**
   * Enables or specifies the configuration for the HTML rules applied to Svelte components.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config, without runes modules
   *
   * 🧩 Main plugin: [`@html-eslint/eslint-plugin-svelte`](https://npmx.dev/@html-eslint/eslint-plugin-svelte)
   * @default true
   */
  configHtml?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'html-svelte'>;

  /**
   * Disables the rules that wrongly report the
   * [SvelteKit app template](https://svelte.dev/docs/kit/project-structure#Project-files-src),
   * which lacks what SvelteKit adds to every page when rendering it.
   *
   * 📁 Default `files`:
   * - <code>**&#47;src&#47;app.html</code>
   *
   * Affected rule:
   * - [`html/require-title`](https://html-eslint.org/docs/rules/require-title): the title comes
   *   from `%sveltekit.head%`
   * @default true // if `@sveltejs/kit` is installed and `html` config is enabled
   */
  configKitAppTemplate?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'html'>;

  /**
   * Used by some rules like
   * [`svelte/valid-compile`](https://sveltejs.github.io/eslint-plugin-svelte/rules/valid-compile).
   * Will be assigned to `languageOptions.parserOptions.svelteConfig` if specified (but only if
   * the `ts` Config is enabled).
   *
   * The plugin docs
   * [recommend that you specify this](https://sveltejs.github.io/eslint-plugin-svelte/user-guide#type-script-project).
   *
   * SvelteKit 3 has no `svelte.config.js` for the parser to load, so for it, this is the only way
   * to pass the config.
   * Note that it uses the SvelteKit 2 shape: SvelteKit's own options go under `kit`
   */
  svelteKitConfig?: SvelteConfig;

  /**
   * `svelte` package version, possibly including a minor version.
   * Pass a string like `'5.10'` for a minor version that a number can't express.
   * Normally should not be set manually as it will be detected automatically
   * @default // auto-detected or `5` if cannot be detected
   */
  svelteVersion?: number | string;

  /**
   * Whether [`prettier-plugin-svelte`](https://npmx.dev/prettier-plugin-svelte) is used.
   * If `true`, will disable
   * [a number of stylistic rules](https://github.com/sveltejs/eslint-plugin-svelte/blob/HEAD/packages/eslint-plugin-svelte/src/configs/flat/prettier.ts).
   *
   * If `oxfmt` is installed, set this explicitly: `true` if it formats Svelte files (its `svelte`
   * option), `false` otherwise.
   * Its config cannot be read to detect that, so a warning is printed until this is set
   * @default // detected automatically
   */
  isPrettierPluginSvelteUsed?: boolean;

  /**
   * Severity to report the `eslint-disable` comments inside the markup that turn off nothing with,
   * `off` meaning not to report them at all.
   * Note that `off` leaves the rule itself enabled, as it is also what makes the directives inside
   * the markup work, so it will still be listed with a non-zero severity.
   *
   * Affected rule:
   * - [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive)
   * @default // what the `linterOptionsReportUnusedDisableDirectives` root option sets for all files
   */
  reportUnusedDisableDirectives?: EslintSeverity;
}

export interface SvelteConfigResult {
  optionsResolved: SvelteEslintConfigOptions;
}

const LATEST_SVELTE_MAJOR_VERSION = 5;
const DEFAULT_SVELTE_FILES = [GLOB_SVELTE] as const;

const SVELTE_SYSTEM_RULES = RULE_CATEGORIES_PER_PLUGIN.svelte.system;

// The style languages `svelte-preprocess` and `vitePreprocess` compile
const STYLE_LANGS = [
  null,
  'css',
  'less',
  'pcss', // cspell:disable-line
  'postcss',
  'sass',
  'scss',
  'sss',
  'styl', // cspell:disable-line
  'stylus',
  'sugarss',
] as const;

export default defineUnConfig<SvelteEslintConfigOptions, readonly [], SvelteConfigResult>(
  'svelte',
  {
    enabledBy: {package: 'svelte'},
    requires: {pluginLoadable: 'svelte'},
    phase: 'late',
    after: ['ts'],
  },
)((context, optionsRaw) => {
  const isTypescriptEnabled = context.configsMeta.ts.enabled;
  const isPrettierPluginSvelteInstalled = context.packagesInfo['prettier-plugin-svelte'] != null;

  const optionsResolved = assignDefaults(optionsRaw, {
    configEnforceTypescriptInScriptSection: isTypescriptEnabled,
    configHtml: true,
    configKitAppTemplate:
      context.configsMeta.html.enabled && context.packagesInfo['@sveltejs/kit'] != null,
    isPrettierPluginSvelteUsed: isPrettierPluginSvelteInstalled,
  });
  // The option must be read before the default files are assigned to it below
  const svelteRulesFiles = resolveFilesOption(optionsResolved.files, [
    ...DEFAULT_SVELTE_FILES,
    GLOB_SVELTE_SCRIPT,
  ]);

  // Must be assigned to options for `ts` config
  optionsResolved.files = resolveFilesOption(optionsResolved.files, DEFAULT_SVELTE_FILES);
  if (optionsResolved.configEnforceTypescriptInScriptSection === true) {
    optionsResolved.configEnforceTypescriptInScriptSection = {
      files: optionsResolved.files,
      ignores: optionsResolved.ignores,
    };
  }

  if (
    !isPrettierPluginSvelteInstalled &&
    context.packagesInfo.oxfmt &&
    (typeof optionsRaw !== 'object' || optionsRaw.isPrettierPluginSvelteUsed == null)
  ) {
    context.logger.warn(
      "[svelte] `oxfmt` is installed, but its config can't be read to tell whether it formats Svelte files (its `svelte` option). Set `isPrettierPluginSvelteUsed` to `true` if it does, or to `false` otherwise",
    );
  }

  const {
    configEnforceTypescriptInScriptSection,
    configHtml,
    configKitAppTemplate,
    svelteKitConfig,
    isPrettierPluginSvelteUsed,
    reportUnusedDisableDirectives,
  } = optionsResolved;

  context.requestParsing('svelte', {
    kind: 'setUpOnly',
    languageOptions: {
      // Components and runes modules run in browsers too
      globals: globals.browser,
      parserOptions: {
        ...(isTypescriptEnabled &&
          generatePackageToLoadProperty('parser', 'typescriptEslintParser')),
        ...(svelteKitConfig && {svelteConfig: svelteKitConfig}),
      },
      sourceType: 'module',
    },
    entryProperties: generatePackageToLoadProperty('processor', 'svelteProcessor'),
  });

  const pluginSettings = context.getPluginSettings('svelte');
  const configBuilderSystem = context.createConfigBuilder({}, 'svelte');

  const commentDirective = resolveUnusedDisableDirectivesReporting(
    context,
    reportUnusedDisableDirectives,
  );

  configBuilderSystem
    ?.addConfig([
      'svelte/system',
      {
        // They only make the other rules work, and the plugin scopes them the same way
        filesDefault: DEFAULT_SVELTE_FILES,
        inheritFilesAndIgnoresFrom: optionsResolved,
        parseWith: 'svelte',
        settings: {
          svelte: pluginSettings,
        },
      },
    ])
    .addRule('comment-directive', commentDirective.severity, [
      {reportUnusedDisableDirectives: commentDirective.shouldReport},
    ]) // 🟢
    // "This rule is a system rule for working the this plugin. This rule does not report any
    // errors, but make sure the rule is enabled for the this plugin to work properly"
    .addRule('system', ERROR) // 🟢
    // Crashes on `statement.expression.type` (`expression` is null)
    .disableAnyRule('sonar', 'no-unused-collection')
    // False positives in component scripts, which are compiled into a function
    .disableAnyRule('node', 'no-top-level-await')
    .enableConfigTesterForPlugin('svelte', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !arrayIncludes(SVELTE_SYSTEM_RULES, ruleName),
    });

  const svelteVersion =
    optionsResolved.svelteVersion ??
    context.packagesInfo.svelte?.versions.majorAndMinor ??
    LATEST_SVELTE_MAJOR_VERSION;
  const areClassDirectivesDeprecated = isVersionAtLeast(svelteVersion, '5.62');

  const configBuilder = context.createConfigBuilder(
    {...optionsResolved, files: svelteRulesFiles},
    'svelte',
  );

  // Legend:
  // 🟢 - in recommended
  // 4️⃣ - not relevant in Svelte >=5, unless legacy features are used
  // 💅 - included in Prettier config:
  // https://github.com/sveltejs/eslint-plugin-svelte/blob/HEAD/packages/eslint-plugin-svelte/src/configs/flat/prettier.ts

  configBuilder
    ?.addConfig(['svelte', {parseWith: 'svelte'}])
    .markCategory('Possible Errors')
    .addRule('infinite-reactive-loop', ERROR) // 🟢4️⃣
    .addRule('no-bind-value-on-checkable-inputs', ERROR)
    .addRule('no-conflicting-module-names', ERROR)
    .addRule('no-dom-manipulating', ERROR) // 🟢
    .addRule('no-dupe-else-if-blocks', ERROR) // 🟢
    .addRule('no-dupe-on-directives', ERROR) // 🟢4️⃣
    .addRule('no-dupe-style-properties', ERROR) // 🟢
    .addRule('no-dupe-use-directives', ERROR) // 🟢
    .addRule('no-nested-style-tag', ERROR)
    .addRule('no-not-function-handler', ERROR) // 🟢
    .addRule('no-object-in-text-mustaches', ERROR) // 🟢
    .addRule('no-raw-special-elements', ERROR) // 🟢
    .addRule('no-reactive-reassign', ERROR) // 🟢4️⃣
    .addRule('no-shorthand-style-property-overrides', ERROR) // 🟢
    .addRule('no-store-async', ERROR) // 🟢
    .addRule('no-top-level-browser-globals', ERROR) // 🟢
    .addRule('no-unknown-style-directive-property', ERROR) // 🟢
    .addRule('prefer-svelte-reactivity', ERROR) // 🟢
    .addRule('require-store-callbacks-use-set-param', ERROR)
    .addRule('require-store-reactive-access', ERROR) // 🟢
    .addRule('valid-compile', ERROR)
    .addRule('valid-style-parse', ERROR)
    .markCategory('Security Vulnerability')
    .addRule('no-at-html-tags', ERROR) // 🟢
    // TODO should also set to `off` in `react` config, like in `vue`?
    .addRule('no-target-blank', OFF)
    .markCategory('Best Practices')
    .addRule('block-lang', OFF)
    .addRule('button-has-type', ERROR)
    .addRule('no-add-event-listener', ERROR)
    .addRule('no-at-const-tags', ERROR)
    .addRule('no-at-debug-tags', ERROR) // 🟢
    .addRule('no-class-directive', areClassDirectivesDeprecated ? ERROR : OFF)
    .addRule('no-event-directive', ERROR)
    .addRule('no-ignored-unsubscribe', ERROR)
    .addRule('no-immutable-reactive-statements', ERROR) // 🟢
    .addRule('no-inline-styles', OFF)
    .addRule('no-inspect', ERROR) // 🟢
    .addRule('no-legacy-component-creation', ERROR)
    .addRule('no-legacy-slots', ERROR)
    .addRule('no-reactive-functions', ERROR) // 🟢
    .addRule('no-reactive-literals', ERROR) // 🟢
    .addRule('no-script-context-module', ERROR)
    .addRule('no-svelte-component', ERROR)
    .addRule('no-svelte-internal', ERROR) // 🟢
    .addRule('no-svelte-self', ERROR)
    .addRule('no-unnecessary-state-wrap', ERROR) // 🟢
    .addRule('no-unused-class-name', OFF)
    .addRule('no-unused-props', ERROR) // 🟢
    .addRule('no-unused-svelte-ignore', ERROR) // 🟢
    .addRule('no-useless-children-snippet', ERROR) // 🟢
    .addRule('no-useless-mustaches', ERROR, [
      {ignoreIncludesComment: true, ignoreStringEscape: true},
    ]) // 🟢
    .addRule('prefer-attachments', ERROR)
    // "This rule reports the same as the base ESLint `prefer-const` rule, except that ignores
    // Svelte reactive values such as `$derived` and `$props` as default. If this rule is active,
    // make sure to disable the base `prefer-const` rule, as it will conflict with this rule."
    .addRule('prefer-const', ERROR, [{destructuring: 'all', ignoreReadBeforeAssign: true}])
    .disableAnyRule('', 'prefer-const')
    .addRule('prefer-derived-over-derived-by', ERROR)
    .addRule('prefer-destructured-store-props', OFF)
    .addRule('prefer-writable-derived', ERROR)
    .addRule('require-each-key', ERROR) // 🟢
    .addRule('require-event-dispatcher-types', ERROR) // 🟢
    .addRule('require-optimized-style-attribute', ERROR)
    .addRule('require-stores-init', ERROR)
    .addRule('valid-each-key', ERROR) // 🟢
    .markCategory('Stylistic Issues')
    .addRule('consistent-selector-style', OFF)
    .addRule('derived-has-same-inputs-outputs', WARNING)
    .addRule('first-attribute-linebreak', OFF) // 💅
    .addRule('html-closing-bracket-new-line', OFF) // 💅
    .addRule('html-closing-bracket-spacing', ERROR) // 💅
    .addRule('html-quotes', ERROR) // 💅
    .addRule('html-self-closing', ERROR, [
      {
        void: 'always', // default: always
        normal: 'never', // never
        svg: 'never', // always
        math: 'never', // never
        component: 'never', // always
        svelte: 'always', // always
      },
    ]) // 💅
    .addRule('indent', OFF) // 💅
    .addRule('max-attributes-per-line', OFF) // 💅
    .addRule('max-lines-per-block', OFF)
    .addRule('mustache-spacing', ERROR) // 💅
    .addRule('no-extra-reactive-curlies', ERROR)
    .addRule(
      'no-restricted-html-elements',
      ERROR,
      getKeysOfTruthyValues(
        {
          ...noRestrictedHtmlElementsDefault,
          ...optionsResolved.disallowedHtmlTags,
        },
        'nonEmptyArray',
      ),
    )
    .addRule('no-spaces-around-equal-signs-in-attribute', ERROR) // 💅
    .addRule('prefer-attribute-interpolation', ERROR) // 💅
    // The opposite of `no-class-directive`
    .addRule('prefer-class-directive', areClassDirectivesDeprecated ? OFF : ERROR)
    // "Style directive were added in Svelte v3.46"
    .addRule('prefer-style-directive', isVersionAtLeast(svelteVersion, '3.46') ? WARNING : OFF)
    .addRule('require-event-prefix', isVersionAtLeast(svelteVersion, '5') ? ERROR : OFF) // 💅
    .addRule('shorthand-attribute', ERROR) // 💅
    .addRule('shorthand-directive', ERROR) // 💅
    .addRule('sort-attributes', ERROR)
    .addRule('spaced-html-comment', ERROR) // Yes, not supported by `prettier-plugin-svelte`
    .markCategory('Extension Rules')
    .addRule('no-inner-declarations', ERROR) // 🟢
    .disableAnyRule('', 'no-inner-declarations')
    .addRule('no-trailing-spaces', OFF) // 💅
    .markCategory('SvelteKit')
    .addRule('no-export-load-in-svelte-module-in-kit-pages', ERROR) // 🟢
    .addRule('no-navigation-without-resolve', ERROR) // 🟢
    .addRule('valid-prop-names-in-kit-pages', ERROR) // 🟢
    .markCategory('Experimental')
    .addRule('experimental-require-slot-types', OFF)
    .addRule('experimental-require-strict-events', OFF)
    .markCategory('System')
    // Added in the system config
    .enableConfigTesterForPlugin('svelte', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => arrayIncludes(SVELTE_SYSTEM_RULES, ruleName),
    })
    .addOverrides();

  const configBuilderEnforceTypescriptInScriptSection = context.createConfigBuilder(
    // Special case: this config is always created to enable `svelte/block-lang` rule
    configEnforceTypescriptInScriptSection || optionsResolved,
    'svelte',
  );
  configBuilderEnforceTypescriptInScriptSection
    ?.addConfig([
      'svelte/enforce-typescript-in-script-section',
      {
        filesDefault: DEFAULT_SVELTE_FILES,
        ignoresDefault: resolveIgnoresOption(optionsResolved.ignores, []),
        parseWith: 'svelte',
      },
    ])
    .addRule('block-lang', ERROR, [
      {
        script: ['ts', ...(configEnforceTypescriptInScriptSection ? [] : [null])],
        // Without it, the rule only allows `<style>` without `lang`
        style: [...STYLE_LANGS],
      },
    ])
    .addOverrides();

  context
    .createConfigBuilder(configKitAppTemplate, 'html')
    ?.addConfig(['svelte/kit-app-template', {filesDefault: ['**/src/app.html'], parseWith: 'html'}])
    .disableAnyRule('html', 'require-title')
    .addOverrides();

  const configBuilderHtml = context.createConfigBuilder(configHtml, 'html-svelte');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilderHtml
    ?.addConfig([
      'svelte/html',
      {
        filesDefault: optionsResolved.files,
        ignoresDefault: resolveIgnoresOption(optionsResolved.ignores, []),
        parseWith: 'svelte',
      },
    ])
    .addRule('class-spacing', ERROR) // 🟢
    .addRule('id-naming-convention', OFF) // 🟢
    .addRule('no-duplicate-class', ERROR) // 🟢
    .addRule('no-ineffective-attrs', ERROR) // 🟢
    .addRule('no-invalid-attr-value', ERROR) // 🟢
    .addRule('no-obsolete-attrs', ERROR) // 🟢
    .addRule('no-obsolete-tags', ERROR) // 🟢
    .addRule('no-restricted-attr-values', OFF)
    .addRule('no-restricted-attrs', OFF)
    // `svelte/no-restricted-html-elements` covers this and respects `disallowedHtmlTags`
    .addRule('no-restricted-tags', OFF) // 🟢
    .addRule('require-attrs', OFF)
    .addRule('require-li-container', ERROR) // 🟢
    .addRule('use-baseline', WARNING, [generateUseBaselineRuleOptions(context)]) // 🟡
    .enableConfigTesterForPlugin('html-svelte')
    .addOverrides();

  if (isPrettierPluginSvelteUsed) {
    // From `prettier` config
    configBuilder
      ?.addConfig(['svelte/prettier', {applyUserFilesAndIgnores: false}])
      .addRule('first-attribute-linebreak', OFF)
      .addRule('html-closing-bracket-new-line', OFF)
      .addRule('html-closing-bracket-spacing', OFF)
      .addRule('html-quotes', OFF)
      .addRule('html-self-closing', OFF)
      .addRule('indent', OFF)
      .addRule('max-attributes-per-line', OFF)
      .addRule('mustache-spacing', OFF)
      .addRule('no-spaces-around-equal-signs-in-attribute', OFF)
      .addRule('no-trailing-spaces', OFF)
      .addRule('shorthand-attribute', OFF)
      .addRule('shorthand-directive', OFF);
  }

  return {
    optionsResolved,
  };
});
