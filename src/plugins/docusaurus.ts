import {definePluginMetadata} from './shared';

export default definePluginMetadata('docusaurus', {
  configs: ['docusaurus'],
  locations: {
    repoUrl: 'https://github.com/meta/docusaurus',
    docsUrl: 'https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  suggestedPrefix: ['@docusaurus', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-html-links': {disableInCodeBlocks: 'tooStrict'},
    'no-untranslated-text': {disableInCodeBlocks: 'tooStrict'},
    'prefer-docusaurus-heading': {disableInCodeBlocks: 'tooStrict'},
  },
});
