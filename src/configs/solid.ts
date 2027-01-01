import {ERROR, OFF, WARNING} from '../constants';
import {getJsxA11ySettingsForNativeLabels} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
  getRuleUnSeverityAndOptionsFromEntry,
} from './index';

/**
 * [`eslint-plugin-solid`](https://npmx.dev/eslint-plugin-solid) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `solid` property of the `settings` flat config option
 */
export interface SolidPluginSettings {
  /**
   * Names of the modules Solid's primitives are imported from besides `solid-js`,
   * `@solidjs/signals` and `@solidjs/web`, for example a custom renderer or a re-exporting wrapper
   * module.
   * The names are matched in whole and are added to the built-in ones instead of replacing them.
   *
   * Affected rules:
   * - [`solid/action-yield-after-await`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/action-yield-after-await.md)
   * - [`solid/no-accessor-as-prop`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-accessor-as-prop.md)
   * - [`solid/no-module-scope-reactive-primitive`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-module-scope-reactive-primitive.md)
   * - [`solid/no-proxy-apis`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-proxy-apis.md)
   * - [`solid/no-react-deps`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-react-deps.md)
   * - [`solid/no-restated-default-options`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-restated-default-options.md)
   * - [`solid/no-single-arg-create-effect`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-single-arg-create-effect.md)
   * - [`solid/no-store-mutation-outside-setter`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-store-mutation-outside-setter.md)
   * - [`solid/no-unused-signal`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unused-signal.md)
   * - [`solid/no-write-in-pure-computation`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-write-in-pure-computation.md)
   * - [`solid/reactivity`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/reactivity.md)
   * - [`solid/removed-api`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/removed-api.md)
   * @default []
   */
  moduleSources?: readonly string[];

  /**
   * Version of Solid the linted code targets.
   * Specifying the minor part too (`'1.5'`, `'2.0.3'`) is encouraged: a major-only value borrows
   * the minor from the installed `solid-js` package, falling back to `x.0`.
   *
   * Affected rules:
   * - [`solid/event-handlers`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/event-handlers.md)
   * - [`solid/imports`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/imports.md)
   * - [`solid/jsx-no-duplicate-props`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/jsx-no-duplicate-props.md)
   * - [`solid/jsx-no-undef`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/jsx-no-undef.md)
   * - [`solid/no-destructure`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-destructure.md)
   * - [`solid/no-react-deps`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-react-deps.md)
   * - [`solid/no-unknown-namespaces`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unknown-namespaces.md)
   * - [`solid/prefer-for`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-for.md)
   * - [`solid/reactivity`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/reactivity.md)
   *
   * Rules whose severity or options are also derived from this setting:
   * - [`solid/action-yield-after-await`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/action-yield-after-await.md)
   * - [`solid/no-accessor-as-prop`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-accessor-as-prop.md)
   * - [`solid/no-browser-globals-in-server-function`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-browser-globals-in-server-function.md)
   * - [`solid/no-invalid-server-capture`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-invalid-server-capture.md)
   * - [`solid/no-module-scope-reactive-primitive`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-module-scope-reactive-primitive.md)
   * - [`solid/no-react-specific-props`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-react-specific-props.md)
   * - [`solid/no-restated-default-options`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-restated-default-options.md)
   * - [`solid/no-single-arg-create-effect`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-single-arg-create-effect.md)
   * - [`solid/no-store-mutation-outside-setter`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-store-mutation-outside-setter.md)
   * - [`solid/no-unused-signal`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unused-signal.md)
   * - [`solid/no-write-in-pure-computation`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-write-in-pure-computation.md)
   * - [`solid/prefer-onSettled-for-side-effects`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-onSettled-for-side-effects.md)
   * - [`solid/prefer-structured-class`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-structured-class.md)
   * - [`solid/removed-api`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/removed-api.md)
   * - [`solid/require-async-server-function`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/require-async-server-function.md)
   * @default // version of the installed `solid-js` package
   */
  version?: number | string;
}

/**
 * [SolidJS](https://solidjs.com) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface SolidEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'solid'> {}

export default defineUnConfig<SolidEslintConfigOptions, readonly ['js']>('solid', {
  enabledBy: {package: 'solid-js'},
  // Turns off the `no-unassigned-vars` rule of the `js` config, so we must win
  after: ['js'],
  needs: ['js'],
})((context, optionsRaw, {js}) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'solid');

  const pluginSettings = context.getPluginSettings('solid');

  const solidPackageVersion = context.packagesInfo['solid-js']?.versions.full || '';
  const solidVersionFromUser = String(pluginSettings?.version ?? '');

  const solidMajorVersion = Number.parseInt(solidVersionFromUser || solidPackageVersion, 10) || 0;

  const isMinorVersionDetectedFromPackage =
    !solidVersionFromUser.includes('.') &&
    Number.parseInt(solidPackageVersion, 10) === solidMajorVersion;
  const errorIfSolidVersion2 = solidMajorVersion >= 2 ? ERROR : OFF;
  const solidMajorAndMinorVersionForLessComparisons =
    Number.parseFloat(
      isMinorVersionDetectedFromPackage ? solidPackageVersion : solidVersionFromUser,
    ) || Number.POSITIVE_INFINITY;

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🔵 - in v2
  // 🔷 - in v2 (warns)
  // 🟣 - in v2-strict (extends v2)
  // 🟪 - in v2-strict (warns)

  const config = configBuilder
    ?.addConfig([
      'solid',
      {
        settings: {
          solid: {
            ...(solidMajorVersion > 0 && {version: solidMajorVersion}),
            ...(pluginSettings?.moduleSources?.length && {
              moduleSources: pluginSettings.moduleSources,
            }),
          },
          'jsx-a11y-x': getJsxA11ySettingsForNativeLabels(context),
        },
      },
    ])
    .addRule('action-yield-after-await', errorIfSolidVersion2)
    .addRule('components-return-once', ERROR) // 🟡
    .addRule('event-handlers', WARNING, [
      {
        // Docs say "Enable for Solid < v1.6"
        warnOnSpread: solidMajorAndMinorVersionForLessComparisons < 1.6,
      },
    ]) // 🟡
    .addRule('imports', ERROR) // 🟡
    .addRule('jsx-no-duplicate-props', ERROR) // 🟢
    .addRule('jsx-no-script-url', ERROR) // 🟢
    .addRule('jsx-no-undef', ERROR, [
      {
        // I haven't tested this, but in general this could be disruptive
        autoImport: false,
        typescriptEnabled: context.configsMeta.ts.enabled,
      },
    ]) // 🟢
    .addRule('jsx-uses-vars', ERROR) // 🟢
    .addRule('no-accessor-as-prop', errorIfSolidVersion2) // 🔵
    .addRule('no-array-handlers', OFF) // TODO
    .addRule('no-boolean-enumerated-attribute', ERROR) // 🔵
    .addRule('no-browser-globals-in-server-function', errorIfSolidVersion2) // 🔵
    .addRule('no-destructure', ERROR) // 🟢
    .addRule('no-innerhtml', ERROR) // 🟢
    .addRule('no-invalid-server-capture', errorIfSolidVersion2) // 🔵
    .addRule('no-module-scope-reactive-primitive', errorIfSolidVersion2) // 🟣
    .addRule('no-proxy-apis', OFF)
    .addRule('no-react-deps', ERROR) // 🟡
    // "Disallow usage of React-specific className/htmlFor props, which were deprecated in v1.4.0."
    .addRule(
      'no-react-specific-props',
      solidMajorAndMinorVersionForLessComparisons < 1.4 ? WARNING : ERROR,
    ) // 🟡
    .addRule('no-restated-default-options', errorIfSolidVersion2) // 🟣
    .addRule('no-single-arg-create-effect', errorIfSolidVersion2) // 🔵
    .addRule('no-store-mutation-outside-setter', errorIfSolidVersion2) // 🔵
    // Replaces the core rule, so inherits its severity, which the user might have changed
    .addRule(
      'no-unassigned-vars',
      ...getRuleUnSeverityAndOptionsFromEntry(
        js?.finalFlatConfigRules['no-unassigned-vars'] ?? ERROR,
      ),
    ) // 🟢
    .disableAnyRule('', 'no-unassigned-vars') // 🟢
    .addRule('no-unknown-namespaces', ERROR) // 🟢
    .addRule('no-unused-signal', errorIfSolidVersion2) // 🔷
    .addRule('no-write-in-pure-computation', errorIfSolidVersion2) // 🔵
    .addRule('prefer-for', ERROR) // 🟢
    .addRule('prefer-onSettled-for-side-effects', errorIfSolidVersion2) // 🟪
    .addRule('prefer-show', OFF)
    .addRule('prefer-structured-class', errorIfSolidVersion2) // 🔷🟣
    .addRule('reactivity', ERROR) // 🟡
    .addRule('removed-api', errorIfSolidVersion2) // 🔵
    .addRule('require-async-server-function', errorIfSolidVersion2) // 🔵
    .addRule('self-closing-comp', ERROR, [
      {
        component: 'none',
        html: 'void',
      },
    ]) // 🟡
    .addRule('style-prop', WARNING) // 🟡
    .addRule('valid-use-server', ERROR) // 🔵
    .addRule('validate-jsx-nesting', ERROR) // 🟢
    .enableConfigTesterForPlugin('solid');

  const cssInJsOptions = context.rootOptions.configs?.cssInJs;
  if (typeof cssInJsOptions !== 'object' || cssInJsOptions.propertyCasing == null) {
    // Solid only supports `kebab-case` style properties, and `solid/style-prop` requires them
    config?.disableAnyRule('css-in-js', 'property-casing');
  }

  config?.addOverrides();
});
