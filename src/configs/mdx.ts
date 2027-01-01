import {GLOB_JS_TS_X_EXTENSION, GLOB_MDX, OFF, WARNING} from '../constants';
import {keepEmptyLinesInCodeBlockFixes} from '../eslint/code-blocks-processor';
import {generatePackageToLoadProperty} from '../loaders';
import {mapKeys, toKebabCase} from '../utils';
import type {MarkdownEslintConfigOptions} from './markdown';
import {determineRulesDisabledInEmbeddedCodeBlocks} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-mdx`](https://npmx.dev/eslint-plugin-mdx) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `settings` flat config option with keys transformed to
 * `mdx/<property>` and applied to the resolved `files` and `ignores` of this config
 */
export interface MdxPluginSettings {
  /**
   * Whether to lint code blocks inside MDX files
   * @default false
   */
  codeBlocks?: boolean;

  /**
   * Maps a code block language to another one for the purpose of linting, e.g. `{js: 'jsx'}` will
   * treat ` ```js ` blocks as `jsx`.
   *
   * Set to `false` to disable the default mapping
   */
  languageMapper?: Record<string, string> | false;

  /**
   * Whether to ignore the `remark` configuration files when resolving the config for the
   * [`remark`](https://github.com/mdx-js/eslint-mdx/blob/HEAD/README.md#mdxremark) rule
   */
  ignoreRemarkConfig?: boolean;

  /**
   * Path to a `remark` configuration file to use for the
   * [`remark`](https://github.com/mdx-js/eslint-mdx/blob/HEAD/README.md#mdxremark) rule
   */
  remarkConfigPath?: string;
}

/**
 * [MDX](https://mdxjs.com) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.mdx</code>
 */
export interface MdxEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'mdx'>,
    Pick<MarkdownEslintConfigOptions, 'configCodeBlocks'> {}

const DEFAULT_FILES = [GLOB_MDX] as const;
// The blocks of the other languages are added once it's known which ones are parsed
const DEFAULT_FILES_FOR_CODE_BLOCKS = [`${GLOB_MDX}/**/*.${GLOB_JS_TS_X_EXTENSION}`] as const;

export default defineUnConfig<MdxEslintConfigOptions>('mdx', {phase: 'last'})((
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configCodeBlocks: true,
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'mdx');

  const {configCodeBlocks} = optionsResolved;
  const configBuilderCodeBlocks = context.createConfigBuilder(configCodeBlocks, null);

  const pluginSettings = context.getPluginSettings('mdx');

  // Legend:
  // 🟢 - in recommended
  // 🔵 - in `native`

  configBuilder
    ?.addConfig(
      [
        'mdx/mdx',
        {
          filesDefault: DEFAULT_FILES,
          parseWith: 'mdx',
          settings: {
            '': mapKeys(
              pluginSettings || {},
              (_, settingName) => `mdx/${toKebabCase(settingName)}`,
            ),
          },
        },
      ],
      {
        // Turns `mdx/remark` reports into readable ones, so it must run wherever the rule does
        ...generatePackageToLoadProperty('processor', 'eslintPluginMdx', {
          valueTransformFn: {
            fn: ({eslintPluginMdx}) =>
              eslintPluginMdx.createRemarkProcessor({lintCodeBlocks: false}),
          },
        }),
        languageOptions: {
          globals: {
            React: false,
          },
        },
      },
    )
    // TODO enable the native rules, along with the `native` option of `mdx/remark`, once they
    // follow the remark config like `mdx/remark` does. As of v3.10.1, they ignore the severity set
    // there, still report when turned off there with `[0]` or `'off'`, and misread options in the
    // `[severity, value]` form
    .addRule('blockquote-indentation', OFF) // 🔵
    .addRule('checkbox-character-style', OFF) // 🔵
    .addRule('code-block-style', OFF) // 🔵
    .addRule('definition-case', OFF) // 🔵
    .addRule('definition-spacing', OFF) // 🔵
    .addRule('emphasis-marker', OFF) // 🔵
    .addRule('fenced-code-flag', OFF) // 🔵
    .addRule('fenced-code-marker', OFF) // 🔵
    .addRule('final-definition', OFF) // 🔵
    .addRule('final-newline', OFF) // 🔵
    .addRule('hard-break-spaces', OFF) // 🔵
    .addRule('heading-increment', OFF) // 🔵
    .addRule('heading-style', OFF) // 🔵
    .addRule('link-title-style', OFF) // 🔵
    .addRule('list-item-bullet-indent', OFF) // 🔵
    .addRule('list-item-content-indent', OFF) // 🔵
    .addRule('list-item-indent', OFF) // 🔵
    .addRule('list-item-spacing', OFF) // 🔵
    .addRule('maximum-heading-length', OFF) // 🔵
    .addRule('maximum-line-length', OFF) // 🔵
    .addRule('no-blockquote-without-marker', OFF) // 🔵
    .addRule('no-consecutive-blank-lines', OFF) // 🔵
    .addRule('no-duplicate-definitions', OFF) // 🔵
    .addRule('no-duplicate-headings', OFF) // 🔵
    .addRule('no-duplicate-headings-in-section', OFF) // 🔵
    .addRule('no-emphasis-as-heading', OFF) // 🔵
    .addRule('no-file-name-articles', OFF) // 🔵
    .addRule('no-file-name-consecutive-dashes', OFF) // 🔵
    .addRule('no-file-name-irregular-characters', OFF) // 🔵
    .addRule('no-file-name-mixed-case', OFF) // 🔵
    .addRule('no-file-name-outer-dashes', OFF) // 🔵
    .addRule('no-heading-content-indent', OFF) // 🔵
    .addRule('no-heading-punctuation', OFF) // 🔵
    .addRule('no-literal-urls', OFF) // 🔵
    .addRule('no-multiple-toplevel-headings', OFF) // 🔵
    .addRule('no-shell-dollars', OFF) // 🔵
    .addRule('no-shortcut-reference-image', OFF) // 🔵
    .addRule('no-shortcut-reference-link', OFF) // 🔵
    .addRule('no-table-indentation', OFF) // 🔵
    .addRule('no-undefined-references', OFF) // 🔵
    .addRule('no-unused-definitions', OFF) // 🔵
    .addRule('ordered-list-marker-style', OFF) // 🔵
    .addRule('ordered-list-marker-value', OFF) // 🔵
    .addRule('remark', WARNING) // 🟢 🔵
    .addRule('rule-style', OFF) // 🔵
    .addRule('strong-marker', OFF) // 🔵
    .addRule('table-cell-padding', OFF) // 🔵
    .addRule('table-pipe-alignment', OFF) // 🔵
    .addRule('table-pipes', OFF) // 🔵
    .addRule('unordered-list-marker-style', OFF) // 🔵
    .enableConfigTesterForPlugin('mdx')
    .addOverrides();

  // Comes after `mdx/mdx`, so its processor wins.
  // It also passes the MDX text on, which needs parsing
  configBuilderCodeBlocks?.addConfig(
    [
      'mdx/code-blocks-processor',
      {
        filesDefault: DEFAULT_FILES,
        parseWith: 'mdx',
      },
    ],
    // @ts-expect-error Type '{ [packageToLoadSymbol]: ...' has no properties in common with type 'FlatConfigEntryForBuilder'
    {
      ...generatePackageToLoadProperty('processor', 'eslintPluginMdx', {
        valueTransformFn: {
          fn: ({eslintPluginMdx}) =>
            keepEmptyLinesInCodeBlockFixes(
              eslintPluginMdx.createRemarkProcessor({lintCodeBlocks: true}),
            ),
        },
      }),
    },
  );

  const {ignoredLanguages: codeBlocksIgnoredLanguages, impliedStrictMode} = assignDefaults(
    configCodeBlocks,
    {impliedStrictMode: true},
  );

  const configCodeBlocksEntry = configBuilderCodeBlocks
    ?.addConfig(
      [
        'mdx/code-blocks',
        {
          applyUserFilesAndIgnores: false,
          filesDefault: DEFAULT_FILES_FOR_CODE_BLOCKS,
          ignoresInternal: false,
        },
      ],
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
    context.codeBlocksConfigs.push({config: configCodeBlocksEntry, documentsGlob: GLOB_MDX});
  }

  if (codeBlocksIgnoredLanguages?.length) {
    configBuilderCodeBlocks?.addGlobalIgnores(
      'mdx/code-blocks/ignore',
      codeBlocksIgnoredLanguages.map((ignoredLanguage) => `**/*.mdx/**/*.${ignoredLanguage}`),
    );
  }
});
