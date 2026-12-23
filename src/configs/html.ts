import type {ParserOptions as HtmlEslintParserOptions} from '@html-eslint/parser';
import {ERROR, GLOB_HTM_HTML, OFF, WARNING} from '../constants';
import {getKeysOfTruthyValues} from '../utils';
import {generateUseBaselineRuleOptions, noRestrictedHtmlElementsDefault} from './shared';
import type {VueEslintConfigOptions} from './vue';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `html` property of the `settings` flat config option
 */
export interface HtmlPluginSettings {
  // TODO

  /**
   * This plugin allows you to lint not only HTML files but also HTML written in JavaScript
   * template literals.
   *
   * Not all template literals are recognized as HTML: only the ones whose tag or leading comment
   * matches one of the specified regular expressions
   * @default {tags: ["^html$"], comments: ["^\\s*html\\s*$"]}
   */
  templateLiterals?: {
    /**
     * Regular expressions of the tag names marking a template literal as HTML
     */
    tags?: readonly string[];

    /**
     * Regular expressions of the leading comments marking a template literal as HTML
     */
    comments?: readonly string[];
  };
}

/**
 * Rules for linting plain HTML files.
 *
 * 📁 Default `files`: <code>**&#47;*.{htm,html}</code>
 */
export interface HtmlEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends
    UnFlatConfigEntryBase<ExtraPlugins, 'html'>,
    Pick<VueEslintConfigOptions, 'disallowedHtmlTags'> {
  /**
   * HTML parser options:
   * - `templateEngineSyntax`: to configure template engine syntax to support different template
   *   engines (such as Twig or Handlebars).
   * - `frontmatter`: tells the parser to ignore the frontmatter part if you're using one.
   * - `rawContentTags`: the list of HTML tags for which contents should be treated as raw text.
   *
   * Will be assigned to `languageOptions.parserOptions` in the resulting flat config and applied to
   * the specified `files` and `ignores`
   * @see https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/integrating-template-engine.md
   */
  parserOptions?: HtmlEslintParserOptions;
}

export default defineUnConfig<HtmlEslintConfigOptions>('html', {
  // Multiple parsers (in this case, angular and html) cannot be applied to the same file:
  // https://github.com/eslint/eslint/issues/14286
  enabledBy: {configDisabled: 'angular'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const {parserOptions} = optionsResolved;

  const pluginSettings = context.getPluginSettings('html');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'html');

  // Legend:
  // 🟢 - in recommended
  // TODO actually check that and maybe disable those rules if prettier is installed?
  // 💅 - may conflict with Prettier
  // 🎨 - CSS related

  configBuilder
    ?.addConfig(
      [
        'html',
        {
          filesDefault: [GLOB_HTM_HTML],
          parseWith: 'html',
          settings: {
            html: pluginSettings,
          },
        },
      ],
      {
        languageOptions: {
          ...(parserOptions && {parserOptions}),
        },
      },
    )
    .markCategory('Best Practice')
    .addRule('css-no-empty-blocks', ERROR) // 🎨
    .addRule('head-order', ERROR, [{enforceMetaOrder: true}])
    .addRule('max-element-depth', OFF)
    .addRule('no-duplicate-attrs', ERROR) // 🟢
    .addRule('no-duplicate-class', ERROR)
    .addRule('no-duplicate-id', ERROR) // 🟢
    .addRule('no-duplicate-in-head', ERROR)
    .addRule('no-ineffective-attrs', ERROR)
    .addRule('no-inline-styles', OFF)
    .addRule('no-invalid-attr-value', ERROR)
    .addRule('no-invalid-entity', ERROR)
    .addRule('no-nested-interactive', ERROR)
    .addRule('no-obsolete-attrs', ERROR) // 🟢
    .addRule('no-obsolete-tags', ERROR) // 🟢
    .addRule('no-restricted-attr-values', OFF)
    .addRule('no-restricted-attrs', OFF)
    .addRule('no-restricted-tags', ERROR, [
      {
        tagPatterns: getKeysOfTruthyValues({
          ...noRestrictedHtmlElementsDefault,
          ...optionsResolved.disallowedHtmlTags,
        }).map((tagName) => `^${tagName}$`),
      },
    ])
    .addRule('no-script-style-type', ERROR)
    .addRule('no-target-blank', ERROR)
    .addRule('no-whitespace-only-children', ERROR)
    .addRule('prefer-https', ERROR)
    .addRule('require-attrs', OFF)
    .addRule('require-button-type', ERROR)
    .addRule('require-closing-tags', ERROR) // 🟢
    .addRule('require-details-summary', ERROR)
    .addRule('require-doctype', ERROR) // 🟢
    .addRule('require-explicit-size', ERROR)
    .addRule('require-li-container', ERROR) // 🟢
    .addRule('require-meta-charset', ERROR)
    .addRule('svg-require-viewbox', ERROR)
    .addRule('use-baseline', WARNING, [generateUseBaselineRuleOptions(context)]) // 🟢
    .markCategory('SEO')
    .addRule('no-multiple-h1', ERROR) // 🟢
    .addRule('require-lang', ERROR) // 🟢
    .addRule('require-meta-description', OFF)
    .addRule('require-open-graph-protocol', OFF)
    .addRule('require-title', ERROR) // 🟢
    .markCategory('Accessibility')
    .addRule('no-abstract-roles', ERROR)
    .addRule('no-accesskey-attrs', ERROR)
    .addRule('no-aria-hidden-body', ERROR)
    .addRule('no-aria-hidden-on-focusable', ERROR)
    .addRule('no-empty-headings', ERROR)
    .addRule('no-heading-inside-button', ERROR)
    .addRule('no-invalid-role', ERROR)
    .addRule('no-non-scalable-viewport', ERROR)
    .addRule('no-positive-tabindex', ERROR)
    .addRule('no-redundant-role', ERROR)
    .addRule('no-skip-heading-levels', OFF)
    .addRule('require-content', ERROR)
    .addRule('require-form-method', OFF)
    .addRule('require-frame-title', ERROR)
    .addRule('require-img-alt', ERROR) // 🟢
    .addRule('require-input-label', ERROR)
    .addRule('require-meta-viewport', ERROR)
    .markCategory('Style')
    .addRule('attrs-newline', OFF) // 🟢
    .addRule('class-spacing', ERROR) // 🟢
    .addRule('element-newline', OFF) // 🟢
    .addRule('id-naming-convention', OFF)
    .addRule('indent', OFF) // 🟢
    .addRule('lowercase', ERROR)
    .addRule('no-extra-spacing-tags', ERROR, [{disallowMissing: true, disallowInAssignment: true}]) // 🟢💅
    .addRule('no-extra-spacing-text', WARNING, [{skip: ['pre', 'textarea'], skipComments: true}])
    .addRule('no-multiple-empty-lines', WARNING)
    .addRule('no-trailing-spaces', WARNING)
    .addRule('quotes', ERROR, ['double', {enforceTemplatedAttrValue: true}]) // 🟢
    .addRule('sort-attrs', OFF) // TODO find and enforce a good sorting order?
    .enableConfigTesterForPlugin('html')
    .addOverrides();
});
