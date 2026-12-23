import type {EslintConfigUnOptions} from '../config-un/shared';
import {ERROR, GLOB_CSS, OFF, WARNING} from '../constants';
import type {PathsBracketed, RequireExactlyOne} from '../types';
import {allUnionMembers, arrayWithoutFalsy, getKeysOfTruthyValues} from '../utils';
import {resolveFilesOption, resolveIgnoresOption} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

type AnyRuleOptions = GetRuleOptions<'better-tailwindcss', 'enforce-shorthand-classes'>;

/**
 * [`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `better-tailwindcss` property of the `settings` flat config option.
 *
 * Strongly recommended: specify exactly one of `entryPoint` (for Tailwind 4) or `tailwindConfig`
 * (for Tailwind 3), as `eslint-plugin-better-tailwindcss` needs it to work properly, and its
 * absence is reported at runtime.
 * If specified, you must provide exactly one of them
 */
export type BetterTailwindPluginSettings = RequireExactlyOne<{
  /**
   * [Tailwind 4 only] The path to the entry file of the css based Tailwind config
   */
  entryPoint?: string;

  /**
   * [Tailwind 3 only] The path to the Tailwind config file (e.g.: `tailwind.config.js`)
   */
  tailwindConfig?: string;
}> & {
  /**
   * "The working directory used to resolve `tailwindcss` and related config files.
   * This is useful for monorepos where linting runs from the repository root but each project has
   * its own `node_modules` and Tailwind setup." -
   * [plugin docs](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#cwd)
   */
  cwd?: string;

  /**
   * From plugin docs: The path to the `tsconfig.json` file.
   * If not specified, the plugin will try to find it automatically
   */
  tsconfig?: string;

  /**
   * The name of the attribute that contains the tailwind classes
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/v4.2.0/docs/settings/settings.md#attributes
   */
  attributes?: AnyRuleOptions['attributes'];

  /**
   * List of function names whose arguments should also get linted
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/v4.2.0/docs/settings/settings.md#callees
   */
  callees?: AnyRuleOptions['callees'];

  /**
   * List of variable names whose initializer should also get linted
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/v4.2.0/docs/settings/settings.md#variables
   */
  variables?: AnyRuleOptions['variables'];

  /**
   * List of template literal tag names whose content should get linted
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/v4.2.0/docs/settings/settings.md#tags
   */
  tags?: AnyRuleOptions['tags'];

  /**
   * The font size of the `<html>` element in pixels
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#rootfontsize
   */
  rootFontSize?: AnyRuleOptions['rootFontSize'];

  /**
   * Customize how linting messages are displayed
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#messagestyle
   */
  messageStyle?: AnyRuleOptions['messageStyle'];

  /**
   * [Custom component classes](https://tailwindcss.com/docs/adding-custom-styles#adding-component-classes)
   * that should not be reported as unknown
   * @see https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#detectcomponentclasses
   */
  detectComponentClasses?: AnyRuleOptions['detectComponentClasses'];

  /**
   * "Selectors that determine where Tailwind class strings are linted" -
   * [plugin docs](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#selectors).
   *
   * An array replaces the default selectors, and an object with an `extends` array keeps them and
   * lints additional ones
   */
  selectors?: AnyRuleOptions['selectors'];
};

type SupportedTailwindVersion = 3 | 4;

/**
 * [TailwindCSS](https://tailwindcss.com) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface BetterTailwindEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'better-tailwindcss'> {
  /**
   * Detected automatically from a major version of the installed version of `tailwindcss` package,
   * but can also be specified manually here
   */
  tailwindVersion?: SupportedTailwindVersion;

  /**
   * Not enforced by default.
   *
   * Affected rule:
   * - [`better-tailwindcss/enforce-consistent-line-wrapping`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-consistent-line-wrapping.md)
   */
  breakUpClassesIntoMultipleLines?: GetRuleOptions<
    'better-tailwindcss',
    'enforce-consistent-line-wrapping'
  >;

  /**
   * A dedicated config entry for CSS files.
   * [Read more about CSS linting in the docs](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/parsers/css.md).
   *
   * Its files are parsed as CSS even if `css` config is disabled, so only `parsing.css` set to
   * `false` keeps this sub-config off every file.
   *
   * CSS patterns cannot be guessed from the files the other rules lint, so setting `files` of the
   * parent config turns this sub-config off.
   * Set it to `true` to lint CSS files anyway, or pass `files` to choose which ones, which is
   * useful in monorepos where only some packages use Tailwind.
   *
   * 📁 Default `files`: `files` of the `css` config, or all CSS files if it lints none
   * @default true // if `files` option of the parent config is not specified
   */
  configCss?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'better-tailwindcss'>;

  /**
   * Enforces consistent Tailwind class order.
   * `true` is the same as the default value, `false` disables the corresponding rule.
   *
   * Affected rule:
   * - [`better-tailwindcss/enforce-consistent-class-order`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-consistent-class-order.md)
   * @default 'official'
   */
  classOrder?:
    | boolean
    | GetRuleOptions<'better-tailwindcss', 'enforce-consistent-class-order'>['order'];

  /**
   * Class names, as regular expressions, that are not allowed to be used.
   * Using the object notation, you can specify a string instead of `true` to set the message
   * reported for the class.
   *
   * Nothing is restricted by default, in which case the rule is disabled.
   *
   * Affected rule:
   * - [`better-tailwindcss/no-restricted-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/no-restricted-classes.md)
   */
  restrictedClasses?: ArrayOrBooleanRecord<string, 'booleanOrMessage'>;
}

const SUPPORTED_TAILWIND_VERSIONS: ReadonlySet<number> = new Set(
  allUnionMembers<SupportedTailwindVersion>()([3, 4]),
);

export default defineUnConfig<BetterTailwindEslintConfigOptions, readonly ['css']>(
  'betterTailwind',
  {
    enabledBy: {package: 'tailwindcss'},
    needs: ['css'],
  },
)((context, optionsRaw, {css}) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    classOrder: true,
  });

  const tailwindPackageInfo = context.packagesInfo.tailwindcss;
  const tailwindMajorVersion =
    optionsResolved.tailwindVersion || tailwindPackageInfo?.versions.major;

  const pluginSettings = context.getPluginSettings('better-tailwindcss');
  const requiredSettingsKey =
    tailwindMajorVersion === 4
      ? 'entryPoint'
      : tailwindMajorVersion === 3
        ? 'tailwindConfig'
        : null;

  if (requiredSettingsKey != null && !pluginSettings?.[requiredSettingsKey]) {
    context.logger.warn(
      `[betterTailwind] You haven't specified \`${`plugins['better-tailwindcss'].settings.${requiredSettingsKey}` satisfies PathsBracketed<Pick<EslintConfigUnOptions, 'plugins'>>}\` root option, which is required for \`eslint-plugin-better-tailwindcss\` to work properly with Tailwind ${tailwindMajorVersion}`,
    );
  }

  if (tailwindMajorVersion != null && !SUPPORTED_TAILWIND_VERSIONS.has(tailwindMajorVersion)) {
    context.logger.warn(
      '[betterTailwind] The detected Tailwind version is not supported by `eslint-plugin-better-tailwindcss`',
    );
  }

  const cssResolvedOptions = css?.optionsResolved;
  const cssFilesFromCssConfig = resolveFilesOption(cssResolvedOptions?.files, []);

  if (optionsResolved.configCss == null && optionsResolved.files != null) {
    context.logger.warn(
      '[betterTailwind] CSS files are not linted because you have specified the `files` option. Set `configCss` to `true` to lint them too, or specify `configCss.files` to narrow them down',
    );
  }

  const {
    breakUpClassesIntoMultipleLines,
    classOrder,
    restrictedClasses: restrictedClassesRaw,
  } = optionsResolved;
  const restrictedClasses = Object.entries(
    getKeysOfTruthyValues(restrictedClassesRaw, 'object'),
  ).map(([pattern, maybeMessage]) =>
    typeof maybeMessage === 'string' ? {pattern, message: maybeMessage} : pattern,
  );
  const cssFiles = cssFilesFromCssConfig.length > 0 ? cssFilesFromCssConfig : [GLOB_CSS];
  const isV3 = tailwindMajorVersion === 3;

  // Legend:
  // 🟢 - in recommended
  // 4️⃣ - only Tailwind 4

  (
    [
      ['', optionsResolved],
      [
        'css',
        // Only an enabled `css` config linting nothing means "no CSS files"
        optionsResolved.configCss ??
          (optionsResolved.files == null &&
            (cssResolvedOptions == null || cssFilesFromCssConfig.length > 0)),
      ],
    ] as const
  ).forEach(([configPostfix, options]) => {
    const configBuilder = context.createConfigBuilder(options, 'better-tailwindcss');

    configBuilder
      ?.addConfig([
        arrayWithoutFalsy(['better-tailwindcss', configPostfix]).join('/'),
        {
          ...(configPostfix === 'css' && {
            filesDefault: cssFiles,
            ignoresDefault: resolveIgnoresOption(cssResolvedOptions?.ignores, []),
            ignoresDefaultMergedWithUserIgnores: true,
            parseWith: 'css',
          }),
          settings: {
            'better-tailwindcss': pluginSettings,
          },
        },
      ])
      .markCategory('Stylistic rules')
      .addRule('enforce-canonical-classes', isV3 ? OFF : ERROR) /** @since 4.0.0 */ // 🟢
      .addRule(
        'enforce-consistent-class-order',
        classOrder ? WARNING : OFF,
        classOrder ? [{order: classOrder === true ? 'official' : classOrder}] : [],
      ) /** @since 3.0.0 */ /** @aka sort-classes */ // 🟢
      .addRule('enforce-consistent-important-position', isV3 ? ERROR : OFF, [
        {position: 'legacy'},
      ]) /** @since 3.6.0 */
      .addRule(
        'enforce-consistent-line-wrapping',
        breakUpClassesIntoMultipleLines ? WARNING : OFF,
        breakUpClassesIntoMultipleLines ? [breakUpClassesIntoMultipleLines] : [],
      ) /** @since 3.0.0 */ /** @aka multiline */ // 🟢
      .addRule(
        'enforce-consistent-variable-syntax',
        // Do not enable in v3 because it doesn't support `parentheses` syntax (`bg-(--primary)`)
        OFF,
      ) /** @since 3.1.0 */
      .addRule('enforce-consistent-variant-order', isV3 ? OFF : ERROR) /** @since 4.4.0 */
      .addRule('enforce-logical-properties', OFF) /** @since 4.4.0 */
      .addRule('enforce-shorthand-classes', isV3 ? ERROR : OFF) /** @since 3.5.0 */
      .addRule('no-deprecated-classes', WARNING) /** @since 3.6.0 */
      .addRule('no-duplicate-classes', WARNING) /** @since 3.0.0 */ // 🟢
      .addRule('no-unnecessary-whitespace', WARNING) /** @since 3.0.0 */ // 🟢
      .markCategory('Correctness rules')
      .addRule('no-concatenated-classes', ERROR) /** @since 4.7.0 */ // 🟢
      .addRule('no-conflicting-classes', ERROR) /** @since 3.0.0 */ // 🟢
      .addRule(
        'no-restricted-classes',
        restrictedClasses.length > 0 ? ERROR : OFF,
        restrictedClasses.length > 0 ? [{restrict: restrictedClasses}] : [],
      ) /** @since 3.0.0 */ // 4️⃣
      .addRule('no-unknown-classes', OFF) /** @since 3.0.0 */ /** @aka no-unregistered-classes */ // 🟢
      .enableConfigTesterForPlugin('better-tailwindcss')
      .addOverrides();
  });
});
