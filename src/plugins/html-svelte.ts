import {definePluginMetadata, getHtmlEslintFrameworkRuleDocsUrl} from './shared';

export default definePluginMetadata('html-svelte', {
  configs: ['svelte'],
  locations: {
    repoUrl: 'https://github.com/yeonjuan/html-eslint',
    docsUrl: 'https://html-eslint.org/docs/svelte/getting-started',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: getHtmlEslintFrameworkRuleDocsUrl('svelte', ruleName),
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-svelte/lib/rules/${ruleName}.js`,
      published: 'dist/index.js',
    }),
  },
  suggestedPrefix: [
    '@html-eslint/svelte',
    'more concise and convenient to use; `@` feels redundant',
  ],
  rules: {
    'class-spacing': {stylistic: true},
    'no-restricted-attr-values': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-attrs': {disableInCodeBlocks: 'tooStrict'},
    'require-li-container': {disableInCodeBlocks: 'tooStrict'},
    'use-baseline': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
