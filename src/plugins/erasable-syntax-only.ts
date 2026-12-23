import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('erasable-syntax-only', {
  configs: ['erasableSyntaxOnly'],
  locations: {
    repoUrl: 'https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  gitTag: gitTagAsVersion,
  rules: {
    enums: {disableInCodeBlocks: 'runtimeOnly'},
    'export-aliases': {disableInCodeBlocks: 'runtimeOnly'},
    'import-aliases': {disableInCodeBlocks: 'runtimeOnly'},
    namespaces: {disableInCodeBlocks: 'runtimeOnly'},
    'parameter-properties': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
