import {intersectParentConfigFilesWithProvidedFiles} from '../config-un/shared';
import {ERROR, GLOB_TS_X, OFF, WARNING} from '../constants';
import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import {getKeysOfTruthyValues, isArray, objectFromKeys} from '../utils';
import {resolveFilesOption, resolveIgnoresOption} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

export interface JsdocPluginSettings {
  /**
   * Disables all rules for the comment block on which a `@private` tag (or `@access private`)
   * occurs
   * @default false
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#allow-tags-private-or-internal-to-disable-rules-for-that-comment-block
   */
  ignorePrivate?: boolean;

  /**
   * Disables all rules for the comment block on which a `@internal` tag occurs
   * @default false
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#allow-tags-private-or-internal-to-disable-rules-for-that-comment-block
   */
  ignoreInternal?: boolean;

  /**
   * The minimum number of line breaks checked to find a JSDoc comment block before the given code
   * block
   * @default 0
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#maxlines-and-minlines
   */
  minLines?: number;

  /**
   * The maximum number of line breaks checked to find a JSDoc comment block before the given code
   * block
   * @default 1
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#maxlines-and-minlines
   */
  maxLines?: number;

  /**
   * The JSDoc flavor the comments are written in.
   * Determines which tags are valid, which of them may have types and how the types are parsed.
   * `permissive` tries to accept all the flavors, which the plugin does not recommend
   * @default 'typescript'
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#mode
   */
  mode?: 'typescript' | 'closure' | 'jsdoc' | 'permissive';

  /**
   * Preferred alias name for a JSDoc tag.
   * The format of the configuration is: `<primary tag name>`: `<preferred alias name>`
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#alias-preference
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#default-preferred-aliases
   * for the default list of aliases
   */
  tagNamePreference?: Record<
    string,
    | string
    | {
        /**
         * The message reported when the tag is used
         */
        message: string;

        /**
         * The tag name to use instead, omit to report without offering a replacement
         */
        replacement?: string;
      }
    | false
  >;

  /**
   * Allows the omission of the tags corresponding to `require-*` rules if `@ignore` is present
   * @default true
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#overrideaugmentsextendsimplementsignore-without-accompanying-paramdescriptionexamplereturnsthrowsyields
   */
  ignoreReplacesDocs?: boolean;

  /**
   * Allows the omission of the tags corresponding to `require-*` rules if `@override` is present
   * @default true
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#overrideaugmentsextendsimplementsignore-without-accompanying-paramdescriptionexamplereturnsthrowsyields
   */
  overrideReplacesDocs?: boolean;

  /**
   * Allows the omission of the tags corresponding to `require-*` rules if `@augments` or its alias
   * `@extends` is present
   * @default false
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#overrideaugmentsextendsimplementsignore-without-accompanying-paramdescriptionexamplereturnsthrowsyields
   */
  augmentsExtendsReplacesDocs?: boolean;

  /**
   * Allows the omission of the tags corresponding to `require-*` rules if `@implements` is present
   * @default false
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#overrideaugmentsextendsimplementsignore-without-accompanying-paramdescriptionexamplereturnsthrowsyields
   */
  implementsReplacesDocs?: boolean;

  /**
   * Configures
   * [`jsdoc/check-types`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-types.md)
   * and
   * [`jsdoc/no-undefined-types`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-undefined-types.md)
   * rules
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#settings-to-configure-check-types-and-no-undefined-types
   */
  preferredTypes?: Partial<
    Record<
      '*' | '[]' | '.<>' | '.' | '<>' | (string & {}),
      | false
      | string
      | {
          /**
           * Provides a specific error message when encountering the discouraged type
           */
          message: string;

          /**
           * Use string to specify the type to be preferred in its place (and which fix mode can
           * replace).
           * Use `false` for forbidding the type
           */
          replacement?: string | false;

          /**
           * Allow for this type in the context of a root (i.e., a parent object of some child type)
           */
          skipRootChecking?: boolean;
        }
    >
  >;

  /**
   * Set to `true` to allow JSDoc blocks to be found across invocations such as call expressions and
   * `new` expressions.
   * Used by
   * [`jsdoc/require-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-jsdoc.md)
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/main/.README/settings.md#skipinvokedexpressionsforcommentfinding
   */
  skipInvokedExpressionsForCommentFinding?: boolean;

  /**
   * An object indicating tags whose types and names/namepaths (whether defining or referencing
   * namepaths) will be checked, subject to configuration
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#structuredtags
   */
  structuredTags?: Record<
    string,
    {
      /**
       * How the name part of the tag is parsed, `false` to disallow it
       * @default 'text'
       */
      name?:
        | 'text'
        | 'namepath-defining'
        | 'namepath-referencing'
        | 'namepath-or-url-referencing'
        | false;

      /**
       * Whether the tag accepts a type, or the list of the types it accepts
       * @default true
       */
      type?: boolean | readonly string[];

      /**
       * The parts of the tag that must be present
       * @default []
       */
      required?: readonly ('name' | 'type' | 'typeOrNameRequired')[];
    }
  >;

  /**
   * Can be used as the default for any rules with a `contexts` property option
   * @see https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/settings.md#contexts
   */
  contexts?: readonly (
    | string
    | {
        /**
         * A regular expression of the names the rule must report
         */
        disallowName?: string;

        /**
         * A regular expression of the names the rule must ignore
         */
        allowName?: string;

        /**
         * An AST selector of the nodes the rule applies to
         */
        context?: string;

        /**
         * An AST selector the JSDoc comment itself must match
         */
        comment?: string;

        /**
         * The tags the rule looks at within the matched comments
         */
        tags?: readonly string[];

        /**
         * What a disallowed name is replaced with
         */
        replacement?: string;

        /**
         * The minimum number of the matched entities the rule requires
         */
        minimum?: number;

        /**
         * The message reported instead of the rule's own
         */
        message?: string;

        /**
         * Require a `@returns` tag even when the function returns nothing
         */
        forceRequireReturn?: boolean;
      }
  )[];

  /**
   * Configures
   * [`jsdoc/require-param-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param-type.md)
   * and
   * [`jsdoc/require-param-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param-description.md)
   * rules
   */
  // Note: undocumented on the settings readme, only on rule-specific docs:
  // https://github.com/gajus/eslint-plugin-jsdoc/blob/d2c60403bb55a14eadbf49fc9937caad14a29cde/docs/rules/require-param-type.md?plain=1#L17
  exemptDestructuredRootsFromChecks?: boolean;
}

type NormalizeSeeLinksRuleOptions = GetRuleOptions<'jsdoc', 'normalize-see-links'>;

/**
 * [JSDoc](https://jsdoc.app) related rules.
 *
 * 📁 Default `files`: all files
 */
export interface JsdocEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'jsdoc'> {
  /**
   * Explicitly specify or ignore files written in TypeScript.
   * Will be used to disable certain rules like
   * [`jsdoc/no-undefined-types`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-undefined-types.md)
   * or
   * [`jsdoc/require-param-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param-type.md),
   * and enable some rules like
   * [`jsdoc/no-types`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-types.md).
   *
   * Will create a separate ESLint config which by default will use `settings` from the root `jsdoc`
   * config, if specified.
   *
   * 📁 Default `files`: <code>**&#47;*.?([cm])ts?(x)</code> and the Astro, Svelte and Vue files
   * whose scripts are treated as TypeScript by the `ts` config, limited by `files` and `ignores` of
   * the parent config
   * @default true // if `ts` config is enabled
   */
  configTypescript?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'jsdoc'>;

  /**
   * Recognize the specified tags as valid JSDoc tags.
   *
   * Affected rule:
   * - [`jsdoc/check-tag-names`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-tag-names.md)
   */
  customTags?: ArrayOrBooleanRecord;

  /**
   * Will be merged with the default list.
   * When object notation is used, a default entry can be disabled by setting it to `false` (e.g.
   * `{'ts-nocheck': false}`); when array notation is used, all elements are added to the default
   * list.
   *
   * Affected rule:
   * - [`jsdoc/no-bad-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-bad-blocks.md)
   * @default {'ts-check': true, 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, '__PURE__': true, '__NO_SIDE_EFFECTS__': true, 'vite-ignore': true, 'once': true, 'refresh': true}
   */
  extraMultilineCommentsStartingWithToIgnore?: ArrayOrBooleanRecord;

  /**
   * Affected rule:
   * - [`jsdoc/type-formatting`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/type-formatting.md)
   * @default true
   */
  formatTypeValues?: boolean;

  /**
   * Rewrites labeled links inside `@see` tags to a single canonical `@link` form, so different
   * styles don't get mixed within a codebase.
   * Only two forms [officially supported by plain JSDoc](https://jsdoc.app/tags-inline-link) are
   * supported:
   *
   * - The "prefix" one, where the label goes first, in square brackets:
   *   <code>[label]&#123;@link url}</code>.
   * - The "pipe" one, where the label goes last, after a pipe:
   *   <code>&#123;@link url|label}</code>.
   *
   * Note that neither of them is a Markdown link (`[label](url)`), and the rule provides no way to
   * enforce that form.
   *
   * Accepted values:
   * - A string (`'prefix'` or `'pipe'`) is a shortcut for picking the canonical form.
   * - A boolean enables or disables the rule with its default options, i.e. the pipe form.
   * - An object is passed to the rule as its options as-is.
   *
   * Affected rule:
   * - [`jsdoc/normalize-see-links`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/normalize-see-links.md)
   * @default false
   */
  normalizeSeeLinks?:
    | boolean
    | NormalizeSeeLinksRuleOptions['canonicalForm']
    | NormalizeSeeLinksRuleOptions;
}

export const DEFAULT_MULTILINE_COMMENTS_STARTING_WITH_TO_IGNORE: Readonly<
  Partial<Record<string, boolean>>
> = {
  // TypeScript directives
  'ts-check': true,
  'ts-expect-error': true,
  'ts-ignore': true,
  'ts-nocheck': true,
  // https://github.com/javascript-compiler-hints/compiler-notations-spec
  __PURE__: true,
  __NO_SIDE_EFFECTS__: true,
  'vite-ignore': true,
  // Solid
  once: true,
  refresh: true,
};

// Same as in the presets of the plugin
const DISALLOWED_ROOT_TYPES = ['string', 'boolean', 'number', 'void', 'undefined', 'null'] as const;

export default defineUnConfig<JsdocEslintConfigOptions, readonly ['ts']>('jsdoc', {
  enabledBy: true,
  needs: ['ts'],
})((context, optionsRaw, {ts: tsConfigResult}) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configTypescript: context.configsMeta.ts.enabled,
    formatTypeValues: true,
    normalizeSeeLinks: false,
  });

  const {
    configTypescript,
    customTags,
    extraMultilineCommentsStartingWithToIgnore,
    formatTypeValues,
    normalizeSeeLinks,
  } = optionsResolved;

  const pluginSettings = context.getPluginSettings('jsdoc');

  const customTagsList = getKeysOfTruthyValues(customTags);

  const multilineCommentsStartingWithToIgnore = getKeysOfTruthyValues({
    ...DEFAULT_MULTILINE_COMMENTS_STARTING_WITH_TO_IGNORE,
    ...(isArray(extraMultilineCommentsStartingWithToIgnore)
      ? objectFromKeys(extraMultilineCommentsStartingWithToIgnore, () => true)
      : extraMultilineCommentsStartingWithToIgnore),
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'jsdoc');

  // Legend:
  // 🟢 - in recommended
  // 🔵 - in recommended-typescript
  // 1️⃣ - in Contents
  // 2️⃣ - in Logical
  // 3️⃣ - in Requirements
  // 4️⃣ - in Stylistic

  configBuilder
    ?.addConfig([
      'jsdoc',
      {
        settings: {
          jsdoc: pluginSettings,
        },
      },
    ])
    .addRule('check-access', ERROR) // 🟢2️⃣
    .addRule('check-alignment', ERROR) // 🟢4️⃣
    .addRule('check-indentation', ERROR, [{allowIndentedSections: true}])
    .addRule('check-line-alignment', ERROR) // 4️⃣
    .addRule('check-param-names', ERROR, [{disallowedRootTypes: [...DISALLOWED_ROOT_TYPES]}]) // 🟢2️⃣
    .addRule('check-property-names', ERROR, [{disallowedRootTypes: [...DISALLOWED_ROOT_TYPES]}]) // 🟢2️⃣
    .addRule('check-syntax', ERROR) // 2️⃣
    .addRule(
      'check-tag-names',
      ERROR,
      customTagsList.length > 0 ? [{definedTags: customTagsList}] : [],
    ) // 🟢2️⃣
    .addRule('check-template-names', ERROR) // 2️⃣
    .addRule('check-types', ERROR) // 🟢2️⃣
    .addRule('check-values', ERROR) // 🟢2️⃣
    .addRule('convert-to-jsdoc-comments', OFF) // Experimental rule
    .addRule('empty-tags', ERROR) // 🟢2️⃣
    .addRule('escape-inline-tags', ERROR) // 🔵2️⃣
    .addRule('implements-on-classes', ERROR) // 🟢2️⃣
    .addRule('imports-as-dependencies', OFF)
    .addRule('informative-docs', OFF) // 1️⃣
    .addRule('lines-before-block', ERROR) // 4️⃣
    .addRule('match-description', OFF) // 1️⃣
    .addRule('match-name', OFF)
    .addRule('multiline-blocks', ERROR) // 🟢4️⃣
    .addRule(
      'no-bad-blocks',
      ERROR,
      multilineCommentsStartingWithToIgnore.length > 0
        ? [{ignore: multilineCommentsStartingWithToIgnore}]
        : [],
    ) // 2️⃣
    .addRule('no-blank-block-descriptions', ERROR) // 1️⃣
    .addRule('no-blank-blocks', ERROR) // 1️⃣
    .addRule('no-defaults', ERROR) // TODO why is this recommended? 🟢2️⃣
    .addRule('no-missing-syntax', OFF)
    .addRule('no-multi-asterisks', ERROR, [{allowWhitespace: true}]) // 🟢4️⃣
    .addRule('no-restricted-syntax', OFF)
    .addRule('no-types', OFF) // 2️⃣
    .addRule('no-undefined-types', ERROR) // 🟢2️⃣
    .addRule('no-unnecessary-type-assertion', ERROR)
    .addRule('normalize-see-links', normalizeSeeLinks === false ? OFF : ERROR, [
      typeof normalizeSeeLinks === 'object'
        ? normalizeSeeLinks
        : {canonicalForm: typeof normalizeSeeLinks === 'string' ? normalizeSeeLinks : 'pipe'},
    ])
    .addRule('prefer-import-tag', OFF)
    .addRule('reject-any-type', OFF) // 🟢
    .addRule('reject-function-type', OFF) // 🟢
    .addRule('require-asterisk-prefix', ERROR) // 4️⃣
    .addRule('require-description', OFF)
    .addRule('require-description-complete-sentence', OFF)
    .addRule('require-example', OFF) // 3️⃣
    .addRule('require-file-overview', OFF)
    .addRule('require-hyphen-before-param-description', OFF) // 4️⃣
    .addRule('require-jsdoc', OFF) // 🟢3️⃣
    .addRule('require-next-description', OFF)
    .addRule('require-next-type', WARNING) // 🟢3️⃣
    .addRule('require-param', ERROR, [{ignoreWhenAllParamsMissing: true}]) // 🟢3️⃣
    .addRule('require-param-description', WARNING) // 🟢3️⃣ (error by default)
    .addRule('require-param-name', ERROR) // 🟢3️⃣
    .addRule('require-param-type', ERROR) // 🟢
    .addRule('require-property', ERROR) // 🟢3️⃣
    .addRule('require-property-description', WARNING) // 🟢3️⃣ (error by default)
    .addRule('require-property-name', ERROR) // 🟢3️⃣
    .addRule('require-property-type', ERROR) // 🟢
    .addRule('require-rejects', OFF)
    .addRule('require-returns', OFF) // 🟢3️⃣
    .addRule('require-returns-check', ERROR) // 🟢2️⃣
    .addRule('require-returns-description', WARNING) // 🟢3️⃣ (error by default)
    .addRule('require-returns-type', ERROR) // 🟢
    .addRule('require-tags', OFF) // Renamed to the actual name in 60.0.0
    .addRule('require-template', OFF)
    .addRule('require-template-description', OFF)
    .addRule('require-throws', OFF)
    .addRule('require-throws-description', OFF)
    .addRule('require-throws-type', WARNING) // 🟢3️⃣
    .addRule('require-yields', ERROR) // 🟢3️⃣
    .addRule('require-yields-check', ERROR) // 🟢2️⃣
    .addRule('require-yields-description', OFF)
    .addRule('require-yields-type', WARNING) // 🟢3️⃣
    .addRule('sort-tags', ERROR)
    .addRule('tag-lines', ERROR) // 🟢4️⃣
    .addRule('text-escaping', OFF) // 1️⃣
    .addRule('ts-ban-ts-comment', OFF)
    .addRule('ts-method-signature-style', ERROR, ['property' /* Default */])
    .addRule('ts-no-empty-object-type', ERROR) // 🟢
    .addRule('ts-no-unnecessary-template-expression', ERROR)
    .addRule('ts-prefer-function-type', ERROR)
    .addRule('type-formatting', formatTypeValues ? ERROR : OFF, [
      {stringQuotes: 'single', methodQuotes: 'single', objectFieldSeparator: 'semicolon'},
    ])
    .addRule('valid-types', ERROR) // 🟢2️⃣
    .markCategory('Deprecated')
    .addRule('check-examples', OFF) // Doesn't work in ESLint 9, deprecated since 59.0.1
    .enableConfigTesterForPlugin('jsdoc')
    .addOverrides();

  const configBuilderTypescript = context.createConfigBuilder(configTypescript, 'jsdoc');
  const addTypescriptConfig = (
    name: string,
    entryOptions: {
      filesDefault: readonly string[];
      ignoresDefault?: readonly string[];
      ignoresDefaultMergedWithUserIgnores?: boolean;
      parseWith?: 'ts';
    },
    config?: Pick<EslintFlatConfigEntry, 'files'>,
  ) =>
    configBuilderTypescript
      ?.addConfig([name, {...entryOptions, settings: {jsdoc: pluginSettings}}], config)
      .addRule('no-types', ERROR) // 🔵
      .addRule('no-undefined-types', OFF) // 🔵(off)
      .addRule('require-param-type', OFF) // 🔵(off)
      .addRule('require-property-type', OFF) // 🔵(off)
      .addRule('require-returns-type', OFF) // 🔵(off)
      .enableConfigTesterForPlugin('jsdoc', {
        /* v8 ignore next Only called in the test mode */
        rulesToSkipInConfig: () => true,
      })
      .addOverrides();

  addTypescriptConfig('jsdoc/ts', {filesDefault: [GLOB_TS_X], parseWith: 'ts'});

  const userFilesTypescript =
    typeof configTypescript === 'object' ? configTypescript.files : undefined;
  const {files: frameworkFilesDefault = [], ignores: frameworkIgnores = []} =
    tsConfigResult?.frameworkFiles || {};
  if (isArray(userFilesTypescript) || frameworkFilesDefault.length === 0) {
    return;
  }

  const parentFiles = resolveFilesOption(optionsResolved.files, []);
  const frameworkFiles = resolveFilesOption(userFilesTypescript, frameworkFilesDefault);

  // Separate, because these files have their own parsers
  addTypescriptConfig(
    'jsdoc/ts/frameworks',
    {
      filesDefault: frameworkFilesDefault,
      ignoresDefault: [...frameworkIgnores, ...resolveIgnoresOption(optionsResolved.ignores, [])],
      ignoresDefaultMergedWithUserIgnores: true,
    },
    parentFiles.length > 0 && frameworkFiles.length > 0
      ? {files: intersectParentConfigFilesWithProvidedFiles(parentFiles, frameworkFiles)}
      : undefined,
  );
});
