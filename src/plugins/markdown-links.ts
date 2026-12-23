import {definePluginMetadata} from './shared';

export default definePluginMetadata('markdown-links', {
  configs: ['markdownLinks'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-markdown-links',
    docsUrl: 'https://ota-meshi.github.io/eslint-plugin-markdown-links',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.js',
    }),
  },
  rules: {
    'no-dead-urls': {requiresNetwork: true, disableInCodeBlocks: 'emptiness'},
    'no-missing-fragments': {disableInCodeBlocks: 'fragment'},
    'no-missing-path': {disableInCodeBlocks: 'imports'},
  },
});
