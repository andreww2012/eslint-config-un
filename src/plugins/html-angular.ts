import {definePluginMetadata, getHtmlEslintFrameworkRuleDocsUrl} from './shared';

export default definePluginMetadata('html-angular', {
  configs: ['angular'],
  locations: {
    repoUrl: 'https://github.com/yeonjuan/html-eslint',
    docsUrl: 'https://html-eslint.org/docs/angular-template/getting-started',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: getHtmlEslintFrameworkRuleDocsUrl('angular-template', ruleName),
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-angular-template/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  suggestedPrefix: [
    '@html-eslint/angular-template',
    'more concise and convenient to use; `@` feels redundant',
  ],
  prettierLanguage: 'html',
  rules: {
    'class-spacing': {stylistic: true, prettierIncompatible: true},
    'no-restricted-attr-values': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-li-container': {disableInCodeBlocks: 'tooStrict'},
    'use-baseline': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
