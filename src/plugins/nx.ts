import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('nx', {
  configs: ['nx'],
  locations: {
    repoUrl: 'https://github.com/nrwl/nx',
    docsUrl: 'https://nx.dev/docs/technologies/eslint/eslint-plugin',
    ruleDocsRefs: {
      'nx-plugin-checks': null,
    },
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://nx.dev/docs/kb/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}.ts`,
      published: `dist/src/rules/${ruleName}.js`,
    }),
  },
  gitTag: gitTagAsVersion,
  predecessorPackage: '@nrwl/eslint-plugin-nx',
  suggestedPrefix: ['@nx', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'dependency-checks': {disableInCodeBlocks: 'fileName'},
    'enforce-module-boundaries': {disableInCodeBlocks: 'imports'},
    'nx-plugin-checks': {disableInCodeBlocks: 'fileName'},
  },
});
