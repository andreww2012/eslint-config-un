import type {MarkdownLanguageOptions} from '@eslint/markdown';
import type {BundledLanguage as ShikiLanguageCodesList} from 'shiki';
import {ERROR, GLOB_JS_TS_X_EXTENSION, GLOB_MARKDOWN, OFF} from '../constants';
import type {UnFilesAndIgnoresPatterns} from '../eslint/eslint-types';
import {generatePackageToLoadProperty} from '../loaders';
import type {Prettify} from '../types';
import {arrayUnique, capitalize} from '../utils';
import {
  determineRulesDisabledInEmbeddedCodeBlocks,
  resolveFilesOption,
  resolveIgnoresOption,
} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnAllRuleNames,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

type MarkdownDialect = 'commonmark' | 'gfm';

type CodeBlockLanguage = ShikiLanguageCodesList | (string & {});

const DEFAULT_FILES = [GLOB_MARKDOWN] as const;
// The blocks of the other languages are added once it's known which ones are parsed
const DEFAULT_FILES_FOR_CODE_BLOCKS = [`${GLOB_MARKDOWN}/**/*.${GLOB_JS_TS_X_EXTENSION}`] as const;

const GFM_ALERTS_TYPES = ['note', 'tip', 'important', 'warning', 'caution'] as const;

const generateNoMissingLabelRefsOptions = (
  dialect: MarkdownDialect,
): GetRuleOptions<'markdown', 'no-missing-label-refs', 'all'> => [
  {
    // TODO remove once https://github.com/eslint/markdown/issues/294 is landed
    ...(dialect === 'gfm' && {
      allowLabels: GFM_ALERTS_TYPES.flatMap((alertType) => [
        `!${alertType}`,
        `!${alertType.toUpperCase()}`,
        `!${capitalize(alertType)}`,
      ]),
    }),
  },
];

const GLOB_CHANGESETS = '.changeset/**/*.md';

// Changesets copies the text of a changeset into `CHANGELOG.md` and the release notes
const RULES_TO_DISABLE_IN_CHANGESETS: readonly UnAllRuleNames[] = [
  // Check links against the changeset file, which is never where the text is read
  'markdown/no-missing-link-fragments',
  'markdown-links/no-missing-fragments',
  'markdown-links/no-missing-path',
  'unicorn/no-missing-local-resource',
  // All the changesets in the changelog share one set of link definition labels
  'markdown-preferences/prefer-link-reference-definitions',
  // A wrapped line shows up as a line break in the release notes
  'markdown-preferences/max-len',
  // The front matter only lists the bumped packages
  'unicorn/require-frontmatter-fields',
];

/**
 * Markdown related rules.
 *
 * 📁 Default `files`: <code>**&#47;*.md</code>
 */
export interface MarkdownEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'markdown'> {
  /**
   * Turns off the rules that misjudge [changesets](https://github.com/changesets/changesets), the
   * text of which ends up in `CHANGELOG.md` and the release notes:
   * - the rules checking links against the changeset file, which is never where the text is read:
   *   [`markdown/no-missing-link-fragments`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-link-fragments.md),
   *   [`markdown-links/no-missing-fragments`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-fragments.html),
   *   [`markdown-links/no-missing-path`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-path.html)
   *   and
   *   [`unicorn/no-missing-local-resource`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-missing-local-resource.md);
   * - [`markdown-preferences/prefer-link-reference-definitions`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-link-reference-definitions.html):
   *   all the changesets in the changelog share one set of link definition labels, so a label
   *   defined twice silently links to the first definition;
   * - [`markdown-preferences/max-len`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/max-len.html):
   *   a wrapped line shows up as a line break in the release notes;
   * - [`unicorn/require-frontmatter-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-frontmatter-fields.md):
   *   the front matter of a changeset only lists the bumped packages.
   *
   * 📁 Default `files`: <code>.changeset/**&#47;*.md</code>
   * @default true // if `@changesets/cli` package is installed
   */
  configChangesets?: boolean | UnFlatConfigEntryBase<ExtraPlugins>;

  /**
   * Lint fenced code blocks (\```lang ... ```) inside Markdown files.
   *
   * `files` and `ignores` of this config select the ***Markdown*** files whose fenced code blocks
   * will be linted, not the code blocks themselves.
   *
   * In these Markdown files,
   * [`linterOptions.reportUnusedDisableDirectives`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects:~:text=reportUnusedDisableDirectives)
   * is set to `off`, so unused `eslint-disable` directives are only reported in their code blocks.
   * To report them in the Markdown text too, set it back for these files in an `extraConfigs` entry.
   *
   * 📁 Default `files`: <code>**&#47;*.md</code>
   * @default true
   * @example {files: ['**\/*.md'], ignores: ['CHANGELOG.md'], ignoredLanguages: ['yml']}
   */
  configCodeBlocks?:
    | boolean
    | Prettify<
        UnFlatConfigEntryBase<ExtraPlugins> & {
          /**
           * Note that these languages will be ignored regardless of the specified `files` and
           * `ignores`, i.e. this option will create a "global ignores" config with a
           * <code>\*\*&#47;*.md/\*\*&#47;\*.&lt;extension&gt;</code> pattern for each language.
           *
           * [Markdown only] Since some language codes
           * [get remapped](https://github.com/eslint/markdown/blob/e7e6f58f6a0181a0b6e61197d65ddd12ab32b443/src/processor.js#L244) (`javascript` -> `js`),
           * specifying `javascript` instead of `js` won't have any effect
           */
          ignoredLanguages?: readonly CodeBlockLanguage[];

          /**
           * Lint fenced code blocks as if their code is assumed to be running in JavaScript's
           * [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode).
           *
           * Likely you don't want to change this
           * @default true
           * @see https://github.com/eslint/markdown/blob/HEAD/docs/processors/markdown.md#strict-mode
           */
          impliedStrictMode?: boolean;
        }
      >;

  /**
   * Config with the plugin that allows you to enforce that no line in your Markdown files contains
   * more than one sentence.
   *
   * 📁 Default `files`: parent config's `files`
   *
   * ❌ Default `ignores`: `LICENSE.md` and <code>.changeset/**&#47;*.md</code> (only if
   * `@changesets/cli` package is installed)
   *
   * ⚠️ Will be merged with the user provided `ignores`, which default to the parent's `ignores`.
   * Use the function form of `ignores` to replace them instead
   *
   * 🧩 Main plugin: [`eslint-plugin-sentences-per-line`](https://npmx.dev/eslint-plugin-sentences-per-line)
   * ([docs](https://github.com/JoshuaKGoldberg/sentences-per-line/tree/main/packages/eslint-plugin-sentences-per-line#readme))
   * @default false
   */
  configSentencesPerLine?:
    | boolean
    | Prettify<
        UnFlatConfigEntryBase<ExtraPlugins, 'sentences-per-line'> & {
          /**
           * Options of
           * [the only rule in this sub-config, `sentences-per-line/one`](https://github.com/JoshuaKGoldberg/sentences-per-line/blob/HEAD/packages/eslint-plugin-sentences-per-line/docs/rules/one.md)
           */
          options?: GetRuleOptions<'sentences-per-line', 'one'>;
        }
      >;

  /**
   * Lint Markdown files themselves (***not*** fenced code blocks inside them)
   * @default true
   */
  lintMarkdown?: boolean;

  /**
   * Choose a Markdown language dialect globally or per specific files.
   * For each array item, a separate config entry will be created.
   * Its `files` default to the `files` of this config, and the `ignores` of this config are always
   * applied on top of its own.
   * `gfm` stands for [GitHub Flavored Markdown](https://github.github.com/gfm).
   *
   * If `gfm` syntax is used, the affected rule will be enabled and have its `allowLabels` option
   * set to
   * [GitHub alerts](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts).
   *
   * Affected rule:
   * - [`markdown/no-missing-label-refs`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-label-refs.md)
   * @default 'gfm'
   */
  language?:
    | MarkdownDialect
    | Prettify<
        UnFilesAndIgnoresPatterns & {
          /**
           * The dialect the matched files are parsed with
           */
          language: MarkdownDialect;
        }
      >[];

  /**
   * If array, only those tags will be allowed.
   * If `false`, no tags are allowed.
   * If `true`, all tags are allowed (default).
   *
   * Affected rule:
   * - [`markdown/no-html`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-html.md)
   * @default true
   */
  allowHtmlTags?: boolean | readonly string[];

  /**
   * Only these language codes are allowed in fenced code blocks (\```lang ... ```).
   * By default, all languages, including no language, are allowed.
   * To require any language to be explicitly specified, specify `any-lang-required`.
   *
   * Since some language codes
   * [get remapped](https://github.com/eslint/markdown/blob/e7e6f58f6a0181a0b6e61197d65ddd12ab32b443/src/processor.js#L244)
   * (`javascript` -> `js`), specifying `javascript` instead of `js` won't have any effect.
   *
   * There is no option to "allow only this set of languages or not specifying a language".
   *
   * Affected rule:
   * - [`markdown/fenced-code-language`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/fenced-code-language.md)
   * @default // all languages are allowed, including no language
   * @example ['js', 'ts', 'vue']
   */
  codeBlocksAllowedLanguages?:
    | readonly [CodeBlockLanguage, ...CodeBlockLanguage[]]
    | 'any-lang-required';

  /**
   * Enables Front Matter parsing in both `commonmark` and `gfm` dialects
   * @default 'yaml'
   */
  parseFrontmatter?: MarkdownLanguageOptions['frontmatter'];
}

export default defineUnConfig<MarkdownEslintConfigOptions>('markdown', {phase: 'last'})((
  context,
  optionsRaw,
) => {
  const isChangesetsCliInstalled = context.packagesInfo['@changesets/cli'] != null;

  const optionsResolved = assignDefaults(optionsRaw, {
    configChangesets: isChangesetsCliInstalled,
    configCodeBlocks: true,
    configSentencesPerLine: false,
    lintMarkdown: true,
    language: 'gfm',
    allowHtmlTags: true,
    parseFrontmatter: 'yaml',
  });
  optionsResolved.files = resolveFilesOption(optionsResolved.files, DEFAULT_FILES);

  const {
    files: parentConfigFiles,
    ignores: parentConfigIgnores,

    configChangesets,
    configCodeBlocks,
    configSentencesPerLine,

    lintMarkdown,
    language,
    allowHtmlTags,

    codeBlocksAllowedLanguages,

    parseFrontmatter,
  } = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'markdown');

  const defaultDialect: MarkdownDialect = typeof language === 'string' ? language : 'commonmark';

  const allowedFencedCodeBlocksLanguages =
    Array.isArray(codeBlocksAllowedLanguages) &&
    codeBlocksAllowedLanguages.length > 0 &&
    codeBlocksAllowedLanguages;

  // Legend:
  // 🟢 - in recommended

  if (lintMarkdown) {
    configBuilder
      ?.addConfig(
        [
          'markdown/markdown',
          {
            parseWith: ['markdown', defaultDialect],
          },
        ],
        {
          languageOptions: {
            frontmatter: parseFrontmatter,
          },
        },
      )
      .addRule(
        'fenced-code-language',
        allowedFencedCodeBlocksLanguages || codeBlocksAllowedLanguages === 'any-lang-required'
          ? ERROR
          : OFF,
        [
          {
            ...(allowedFencedCodeBlocksLanguages && {
              required: arrayUnique(codeBlocksAllowedLanguages satisfies readonly string[]),
            }),
          },
        ],
      ) /** @since 6.0.0 */ // 🟢
      .addRule('fenced-code-meta', OFF) /** @since 8.0.0 */
      .addRule('heading-increment', ERROR) /** @since 6.0.0 */ // 🟢
      .addRule('no-bare-urls', OFF) /** @since 6.6.0 */
      .addRule('no-duplicate-definitions', ERROR) /** @since 6.5.0 */ // 🟢
      .addRule('no-duplicate-headings', OFF) /** @since 6.0.0 */
      .addRule('no-empty-definitions', ERROR) /** @since 6.5.0 */ // 🟢
      .addRule('no-empty-images', ERROR) /** @since 6.5.0 */ // 🟢
      .addRule('no-empty-links', ERROR) /** @since 6.0.0 */ // 🟢
      .addRule('no-html', allowHtmlTags === true ? OFF : ERROR, [
        {
          ...(Array.isArray(allowHtmlTags) &&
            allowHtmlTags.length > 0 && {
              allowed: arrayUnique(allowHtmlTags),
            }),
        },
      ]) /** @since 6.0.0 */
      .addRule('no-invalid-label-refs', ERROR) /** @since 6.0.0 */ // 🟢
      .addRule('no-missing-atx-heading-space', ERROR, [
        {checkClosedHeadings: true} /** @since 6.5.0 */,
      ]) // 🟢
      .addRule(
        'no-missing-label-refs',
        ERROR,
        generateNoMissingLabelRefsOptions(defaultDialect) /** @since 6.0.0 */,
      ) // 🟢
      .addRule('no-missing-link-fragments', ERROR) /** @since 6.6.0 */ // 🟢
      .addRule('no-multiple-h1', ERROR, [{frontmatterTitle: ''}]) /** @since 6.5.0 */ // 🟢
      .addRule('no-reference-like-urls', ERROR) /** @since 7.3.0 */ // 🟢
      .addRule('no-reversed-media-syntax', ERROR) /** @since 6.6.0 */ // 🟢
      .addRule('no-space-in-emphasis', ERROR) /** @since 7.2.0 */ // 🟢
      .addRule('no-unused-definitions', ERROR) /** @since 7.0.0 */ // 🟢
      .addRule('require-alt-text', ERROR) /** @since 6.5.0 */ // 🟢
      .addRule('table-column-count', ERROR, [{checkMissingCells: true}]) /** @since 6.5.0 */
      .enableConfigTesterForPlugin('markdown')
      .addOverrides();

    if (Array.isArray(language)) {
      const parentConfigIgnoresResolved = resolveIgnoresOption(parentConfigIgnores, []);
      language.forEach(({language: dialect, files, ignores}, i) => {
        configBuilder
          ?.addConfig([
            `markdown/language-override/${i}`,
            {
              applyUserFilesAndIgnores: false,
              filesDefault: files?.length ? files : parentConfigFiles,
              ignoresDefault: [...parentConfigIgnoresResolved, ...(ignores || [])],
              parseWith: ['markdown', dialect],
            },
          ])
          .addRule('no-missing-label-refs', ERROR, generateNoMissingLabelRefsOptions(dialect));
      });
    }
  }

  const configBuilderCodeBlocks = context.createConfigBuilder(configCodeBlocks, null);

  const {ignoredLanguages: codeBlocksIgnoredLanguages, impliedStrictMode} = assignDefaults(
    configCodeBlocks,
    {impliedStrictMode: true},
  );

  configBuilderCodeBlocks?.addConfig(
    [
      'markdown/code-blocks-processor',
      {
        filesDefault: DEFAULT_FILES,
        parsingIgnoresInheritedFrom: ['markdown'],
      },
    ],
    {
      // Directives before a block are unused in the Markdown text, and `--fix` would remove them.
      // The blocks still report their own unused directives
      linterOptions: {reportUnusedDisableDirectives: 'off'},
      ...generatePackageToLoadProperty(
        'processor',
        ['eslintPluginMarkdown', 'eslintMergeProcessors'],
        {
          valueTransformFn: {
            fn: ({
              eslintPluginMarkdown,
              eslintMergeProcessors: {mergeProcessors, processorPassThrough},
            }) => {
              const processorAllowingLintingBothMarkdownAndCodeBlocks = mergeProcessors([
                eslintPluginMarkdown.processors.markdown,
                processorPassThrough,
              ]);
              return processorAllowingLintingBothMarkdownAndCodeBlocks;
            },
          },
        },
      ),
    },
  );

  const configCodeBlocksEntry = configBuilderCodeBlocks
    ?.addConfig(
      [
        'markdown/code-blocks',
        {
          applyUserFilesAndIgnores: false,
          filesDefault: DEFAULT_FILES_FOR_CODE_BLOCKS,
          ignoresInternal: false,
        },
      ],
      // TODO way to ignore ````js some-property`? way to allow using `with`, which is not allowed
      // in the strict mode?
      {
        languageOptions: {
          parserOptions: {
            ecmaFeatures: {
              impliedStrict: impliedStrictMode,
            },
          },
        },
      },
    )
    .disableBulkRules(determineRulesDisabledInEmbeddedCodeBlocks(context))
    .addOverrides().config;
  if (configCodeBlocksEntry) {
    context.codeBlocksConfigs.push({config: configCodeBlocksEntry, documentsGlob: GLOB_MARKDOWN});
  }

  if (codeBlocksIgnoredLanguages?.length) {
    configBuilderCodeBlocks?.addGlobalIgnores(
      'markdown/code-blocks/ignore',
      codeBlocksIgnoredLanguages.map((ignoredLanguage) => `**/*.md/**/*.${ignoredLanguage}`),
    );
  }

  const configBuilderSentencesPerLine = context.createConfigBuilder(
    configSentencesPerLine &&
      assignDefaults(configSentencesPerLine, {
        ignores: resolveIgnoresOption(parentConfigIgnores, []),
      }),
    'sentences-per-line',
  );

  const {options: oneRuleOptions} = assignDefaults(configSentencesPerLine, {});

  if (configSentencesPerLine) {
    configBuilderSentencesPerLine
      ?.addConfig([
        'markdown/sentences-per-line',
        {
          filesDefault: parentConfigFiles,
          ignoresDefault: ['LICENSE.md', ...(isChangesetsCliInstalled ? [GLOB_CHANGESETS] : [])],
          ignoresDefaultMergedWithUserIgnores: true,
          ignoresInternal: {
            markdown: false,
          },
        },
      ])
      .addRule('one', ERROR, oneRuleOptions ? [oneRuleOptions] : []) /** @since 0.0.0 */ // 🟢
      .enableConfigTesterForPlugin('sentences-per-line')
      .addOverrides();
  }

  context
    .createConfigBuilder(configChangesets, null)
    ?.addConfig(['markdown/changesets', {filesDefault: [GLOB_CHANGESETS], ignoresInternal: false}])
    .disableBulkRules(RULES_TO_DISABLE_IN_CHANGESETS)
    .addOverrides();
});
