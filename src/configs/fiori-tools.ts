// cspell:ignore gulpfile localservice sapux
import {
  ERROR,
  GLOB_FIORI,
  GLOB_FIORI_MANIFEST,
  GLOB_JS_TS_EXTENSION,
  GLOB_MD_X_CODE_BLOCKS,
  OFF,
  WARNING,
} from '../constants';
import {RULE_CATEGORIES_PER_PLUGIN} from '../eslint-rule-categories.gen';
import {arrayIncludes} from '../utils';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

const GLOB_WEBAPP_TESTS = '**/webapp/test/**';

const {manifestAndAnnotations: MANIFEST_AND_ANNOTATIONS_RULES, tests: TESTS_RULES} =
  RULE_CATEGORIES_PER_PLUGIN['fiori-tools'];

/**
 * [SAP Fiori](https://www.sap.com/design-system/fiori-design-web) specific rules for the code of
 * the apps built with [SAPUI5](https://ui5.sap.com).
 *
 * 📁 Default `files`: <code>**&#47;webapp&#47;**&#47;*.?([cm])[jt]s</code>
 *
 * ❌ Default `ignores`:
 * - <code>**&#47;webapp&#47;test&#47;**</code>
 * - <code>**&#47;webapp&#47;{localService,localservice}&#47;mockserver.js</code>
 * - <code>**&#47;*.d.?([cm])ts</code>
 * - <code>**&#47;changes_preview.{js,ts}</code>
 * - <code>**&#47;{Gruntfile,gulpfile}.js</code>
 * - <code>**&#47;{backup,target}&#47;**&#47;webapp&#47;**</code>
 *
 * ⚠️ Will be merged with the user provided `ignores`.
 * Use the function form of `ignores` to replace them instead
 */
export interface FioriToolsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'fiori-tools'> {
  /**
   * Lints the files of the app that aren't code:
   * - its manifest, also called the app descriptor (`manifest.json`);
   * - OData annotations, which tell the UI how to show the data of a service (`.xml` and `.cds`);
   * - flexibility changes, which adapt the UI without changing the code (`.change`);
   * - translations (`.properties`).
   *
   * The rules only report something if the `package.json` of the project marks it as a Fiori
   * project with the `sapux` field, which SAP Fiori tools add.
   * The plugin looks for the app in the current working directory, so ESLint has to run from the
   * folder of the app, not from the root of a monorepo.
   *
   * ⚠️ Most other Configs skip the files this sub-config lints, except for the manifest, which the
   * JSON Configs lint too.
   *
   * 📁 Default `files`:
   * - <code>**&#47;webapp&#47;manifest.json</code>
   * - <code>**&#47;*.{cds,change,properties,xml}</code>
   *
   * ❌ Default `ignores`: <code>**&#47;*.md?(x)&#47;**&#47;*.*</code>
   *
   * ⚠️ Will be merged with the user provided `ignores`.
   * Use the function form of `ignores` to replace them instead
   * @default true
   */
  configManifestAndAnnotations?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'fiori-tools'>;

  /**
   * Lints the tests of the app.
   *
   * 📁 Default `files`: <code>**&#47;webapp&#47;test&#47;**&#47;*.?([cm])[jt]s</code>
   *
   * ❌ Default `ignores`: <code>**&#47;*.d.?([cm])ts</code>
   *
   * ⚠️ Will be merged with the user provided `ignores`.
   * Use the function form of `ignores` to replace them instead
   * @default true
   */
  configTests?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'fiori-tools'>;
}

export default defineUnConfig<FioriToolsEslintConfigOptions>('fioriTools', {
  enabledBy: {package: '@sap/ux-ui5-tooling'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configManifestAndAnnotations: true,
    configTests: true,
  });

  const {configManifestAndAnnotations, configTests} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'fiori-tools');

  // Legend:
  // 🔴 - NOT in `recommended`, only in `recommended-for-s4hana`

  configBuilder
    ?.addConfig([
      'fiori-tools',
      {
        filesDefault: [`**/webapp/**/*.${GLOB_JS_TS_EXTENSION}`],
        ignoresDefault: [
          GLOB_WEBAPP_TESTS,
          '**/webapp/{localService,localservice}/mockserver.js',
          '**/*.d.?([cm])ts',
          '**/changes_preview.{js,ts}',
          '**/{Gruntfile,gulpfile}.js',
          '**/{backup,target}/**/webapp/**',
        ],
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule('sap-bookmark-performance', ERROR) /** @since 9.0.0 */
    // Almost everything these two report is also reported by the separate rules for each browser
    // API, like `fiori-tools/sap-no-localstorage`
    .addRule('sap-browser-api-error', OFF) /** @since 9.0.0 */ // 🔴
    .addRule('sap-browser-api-warning', OFF) /** @since 9.0.0 */
    .addRule('sap-concatenated-strings', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-controller-hook-bad-callback-signature', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-controller-hook-missing-callback-signature', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-controller-hook-name-convention', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-cross-application-navigation', ERROR) /** @since 9.0.0 */
    // Reports every disable directive, even the ones that explain why the rule is disabled
    .addRule('sap-eslint-disable-count', OFF) /** @since 10.18.0 */ // 🔴
    .addRule('sap-forbidden-window-property', ERROR) /** @since 9.0.0 */
    .addRule('sap-message-toast', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-absolute-component-path', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-br-on-return', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-commons-usage', ERROR) /** @since 9.0.0 */
    // `no-console` already reports these calls, and the `js` config has an option to allow some of
    // them
    .addRule('sap-no-console-log', OFF) /** @since 10.18.0 */ // 🔴
    .addRule('sap-no-core-model-usage', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-no-dom-access', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-dom-insertion', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-dynamic-style-insertion', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-element-creation', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-encode-file-service', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-exec-command', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-global-define', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-global-event', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-global-selection', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-global-variable', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-hardcoded-color', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-hardcoded-url', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-history-manipulation', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-inner-html-access', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-inner-html-write', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-jquery-device-api', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-localhost', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-localstorage', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-location-reload', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-location-usage', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-navigator', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-override-rendering', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-override-storage-prototype', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-proprietary-browser-api', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-sessionstorage', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-ui5-prop-warning', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-ui5base-prop', ERROR) /** @since 9.0.0 */
    .addRule('sap-no-upload', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-not-localized', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-timeout-usage', ERROR) /** @since 9.0.0 */
    .addRule('sap-ui5-forms', ERROR) /** @since 9.0.0 */
    .addRule('sap-ui5-global-eval', ERROR) /** @since 9.0.0 */
    .addRule('sap-ui5-legacy-factories', ERROR) /** @since 9.0.0 */
    .addRule('sap-ui5-legacy-jquerysap-usage', ERROR) /** @since 9.0.0 */
    .addRule('sap-ui5-no-private-prop', ERROR) /** @since 9.0.0 */
    .addRule('sap-unescaped-write', ERROR) /** @since 10.18.0 */ // 🔴
    .addRule('sap-usage-basemastercontroller', ERROR) /** @since 9.0.0 */
    .enableConfigTesterForPlugin('fiori-tools', {
      rulesToSkipInConfig: [...MANIFEST_AND_ANNOTATIONS_RULES, ...TESTS_RULES],
    })
    .addOverrides();

  const configBuilderTests = context.createConfigBuilder(configTests, 'fiori-tools');

  configBuilderTests
    ?.addConfig([
      'fiori-tools/tests',
      {
        filesDefault: [`${GLOB_WEBAPP_TESTS}/*.${GLOB_JS_TS_EXTENSION}`],
        ignoresDefault: ['**/*.d.?([cm])ts'],
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule('sap-opa5-autowait-true', ERROR) /** @since 9.0.0 */
    .enableConfigTesterForPlugin('fiori-tools', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !arrayIncludes(TESTS_RULES, ruleName),
    })
    .addOverrides();

  const configBuilderManifestAndAnnotations = context.createConfigBuilder(
    configManifestAndAnnotations,
    'fiori-tools',
  );

  configBuilderManifestAndAnnotations
    ?.addConfig([
      'fiori-tools/manifest-and-annotations',
      {
        filesDefault: [GLOB_FIORI_MANIFEST, GLOB_FIORI],
        // Unlike most rules, these only work on the files of an app that are on the disk. They
        // can't report anything in code blocks of Markdown files, and a `cds` one even crashes
        // ESLint
        ignoresDefault: [GLOB_MD_X_CODE_BLOCKS],
        ignoresDefaultMergedWithUserIgnores: true,
        // Otherwise, the files of all other languages would be ignored, including JSON ones, and so
        // the manifest
        ignoresInternal: false,
        // TODO remove this comment once https://github.com/SAP/open-ux-tools/issues/5536 is fixed.
        // The language has bugs we don't work around. It throws, which stops the whole ESLint run:
        // - on a manifest that stops being valid JSON after it was already linted, like in an
        //   editor, instead of reporting a parsing error;
        // - on any `.cds` file of an app that isn't in a project of CAP, the SAP framework such
        //   files are for
        parseWith: 'fiori',
      },
    ])
    // Why these rules are warnings and not errors:
    // - most of them only check for what SAP recommends, and an app may do without it on purpose;
    // - they can't be disabled for a single line of `manifest.json`, as JSON can't have comments
    .addRule('sap-anchor-bar-visible', WARNING) /** @since 9.7.0 */ // 🔴
    .addRule('sap-cloud-dev-adaptation-status', WARNING) /** @since 10.8.0 */ // 🔴
    .addRule('sap-condensed-table-layout', WARNING) /** @since 9.10.0 */ // 🔴
    .addRule('sap-copy-to-clipboard', WARNING) /** @since 9.3.0 */ // 🔴
    .addRule('sap-creation-mode-for-table', WARNING) /** @since 9.1.0 */ // 🔴
    .addRule('sap-description-column-label', WARNING) /** @since 10.2.0 */ // 🔴
    .addRule('sap-enable-export', WARNING) /** @since 9.4.0 */ // 🔴
    .addRule('sap-enable-paste', WARNING) /** @since 9.4.0 */ // 🔴
    // An error, unlike the rules around it, as such a table doesn't show the grouped fields at all
    .addRule('sap-field-group-in-table-type-restriction', ERROR) /** @since 10.12.0 */ // 🔴
    .addRule('sap-flex-enabled', WARNING) /** @since 9.1.0 */ // 🔴
    .addRule('sap-micro-chart-requires-navigation-entity', WARNING) /** @since 10.17.0 */ // 🔴
    .addRule('sap-no-comma-in-section-title', WARNING) /** @since 10.15.0 */ // 🔴
    .addRule('sap-no-data-field-intent-based-navigation', WARNING) /** @since 9.11.0 */ // 🔴
    .addRule('sap-no-deep-collection-facets', WARNING) /** @since 10.11.0 */ // 🔴
    // An error, unlike the rules around it, as the app fails to start with such a table
    .addRule('sap-no-inline-delete-with-multiselect', ERROR) /** @since 10.16.0 */ // 🔴
    .addRule('sap-no-live-mode', WARNING) /** @since 10.7.1 */ // 🔴
    .addRule('sap-no-path-hidden-on-interactive-columns', WARNING) /** @since 10.14.0 */ // 🔴
    .addRule('sap-no-single-facet-in-collection', WARNING) /** @since 10.10.0 */ // 🔴
    .addRule('sap-state-preservation-mode', WARNING) /** @since 9.3.1 */ // 🔴
    .addRule('sap-strict-uom-filtering', WARNING) /** @since 9.9.0 */ // 🔴
    .addRule('sap-table-column-vertical-alignment', WARNING) /** @since 9.5.0 */ // 🔴
    .addRule('sap-table-personalization', WARNING) /** @since 9.8.0 */ // 🔴
    .addRule('sap-text-arrangement-hidden', WARNING) /** @since 9.12.0 */ // 🔴
    .addRule('sap-width-including-column-header', WARNING) /** @since 9.1.0 */ // 🔴
    .enableConfigTesterForPlugin('fiori-tools', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => !arrayIncludes(MANIFEST_AND_ANNOTATIONS_RULES, ruleName),
    })
    .addOverrides();
});
