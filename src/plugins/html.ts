import {definePluginMetadata} from './shared';

export default definePluginMetadata('html', {
  configs: ['html'],
  locations: {
    repoUrl: 'https://github.com/yeonjuan/html-eslint',
    docsUrl: 'https://html-eslint.org/docs/getting-started',
    rules: (ruleName, {repoUrl, ref}) => {
      const filePath = `lib/rules/${ruleName === 'indent' ? 'indent/' : ''}${ruleName}.js`;
      return {
        docs: `https://html-eslint.org/docs/rules/${ruleName}`,
        source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/${filePath}`,
        published: filePath,
      };
    },
  },
  suggestedPrefix: ['@html-eslint', 'more concise and convenient to use; `@` feels redundant'],
  prettierLanguage: 'html',
  rules: {
    'attrs-newline': {stylistic: true, prettierIncompatible: true},
    'class-spacing': {stylistic: true, prettierIncompatible: true},
    'css-no-empty-blocks': {disableInCodeBlocks: 'emptiness'},
    'element-newline': {stylistic: true, prettierIncompatible: true},
    'head-order': {
      stylistic: true,
      autofixDisabled: [
        true,
        // TODO reconsider once this is fixed: https://github.com/yeonjuan/html-eslint/issues/709
        'moving stylesheets and sync scripts past each other changes which styles win and when the scripts run',
      ],
    },
    indent: {stylistic: true, prettierIncompatible: true},
    lowercase: {
      stylistic: true,
      disableInCodeBlocks: [
        'tooStrict',
        'snippets of templates have components like `<VueEditor>`',
      ],
    },
    'no-accesskey-attrs': {disableInCodeBlocks: 'runtimeOnly'},
    'no-aria-hidden-on-focusable': {disableInCodeBlocks: 'runtimeOnly'},
    'no-empty-headings': {disableInCodeBlocks: 'runtimeOnly'},
    'no-extra-spacing-attrs': {stylistic: true, prettierIncompatible: true},
    'no-extra-spacing-tags': {stylistic: true, prettierIncompatible: true},
    'no-extra-spacing-text': {prettierIncompatible: true},
    'no-inline-styles': {disableInCodeBlocks: 'tooStrict'},
    'no-multiple-empty-lines': {stylistic: true, prettierIncompatible: true},
    'no-multiple-h1': {disableInCodeBlocks: 'runtimeOnly'},
    'no-non-scalable-viewport': {disableInCodeBlocks: 'runtimeOnly'},
    'no-positive-tabindex': {disableInCodeBlocks: 'runtimeOnly'},
    'no-redundant-role': {disableInCodeBlocks: 'runtimeOnly'},
    'no-restricted-attr-values': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-attrs': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-tags': {
      disableInCodeBlocks: [
        false,
        'our config uses it to flag obsolete and unknown elements like `<font>` and `<marquee>`',
      ],
    },
    'no-skip-heading-levels': {disableInCodeBlocks: 'runtimeOnly'},
    'no-trailing-spaces': {stylistic: true, prettierIncompatible: true},
    'no-whitespace-only-children': {prettierIncompatible: true},
    quotes: {stylistic: true, prettierIncompatible: true},
    'require-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-button-type': {disableInCodeBlocks: 'runtimeOnly'},
    'require-closing-tags': {
      prettierIncompatible: true,
      disableInCodeBlocks: [
        'tooStrict',
        'snippets of templates have self-closing components like `<VueEditor />`',
      ],
    },
    'require-content': {disableInCodeBlocks: 'emptiness'},
    'require-doctype': {disableInCodeBlocks: 'tooStrict'},
    'require-explicit-size': {disableInCodeBlocks: 'tooStrict'},
    'require-form-method': {disableInCodeBlocks: 'runtimeOnly'},
    'require-frame-title': {disableInCodeBlocks: 'runtimeOnly'},
    'require-img-alt': {disableInCodeBlocks: 'runtimeOnly'},
    'require-input-label': {disableInCodeBlocks: 'runtimeOnly'},
    'require-lang': {disableInCodeBlocks: 'tooStrict'},
    'require-li-container': {disableInCodeBlocks: 'tooStrict'},
    'require-meta-charset': {disableInCodeBlocks: 'tooStrict'},
    'require-meta-description': {disableInCodeBlocks: 'tooStrict'},
    'require-meta-viewport': {disableInCodeBlocks: 'tooStrict'},
    'require-open-graph-protocol': {disableInCodeBlocks: 'tooStrict'},
    'require-title': {disableInCodeBlocks: 'tooStrict'},
    'sort-attrs': {stylistic: true},
    'svg-require-viewbox': {disableInCodeBlocks: 'runtimeOnly'},
    'use-baseline': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
