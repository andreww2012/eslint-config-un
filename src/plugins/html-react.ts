import {definePluginMetadata, getHtmlEslintFrameworkRuleDocsUrl} from './shared';

export default definePluginMetadata('html-react', {
  configs: ['react'],
  locations: {
    repoUrl: 'https://github.com/yeonjuan/html-eslint',
    docsUrl: 'https://html-eslint.org/docs/react/getting-started',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: getHtmlEslintFrameworkRuleDocsUrl('react', ruleName),
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-react/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  suggestedPrefix: [
    '@html-eslint/react',
    'more concise and convenient to use; `@` feels redundant',
  ],
  rules: {
    'classname-spacing': {stylistic: true},
    'no-restricted-attr-values': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-li-container': {disableInCodeBlocks: 'tooStrict'},
    'use-baseline': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
