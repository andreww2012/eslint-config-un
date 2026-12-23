import {definePluginMetadata} from './shared';

export default definePluginMetadata('expo', {
  configs: ['expo'],
  locations: {
    repoUrl: 'https://github.com/expo/expo',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin-expo/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-expo/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-expo/src/rules/${ruleName}.ts`,
      published: `build/rules/${ruleName}.js`,
    }),
  },
  gitTag: 'https://github.com/expo/expo/blob/HEAD/packages/eslint-plugin-expo/CHANGELOG.md',
  rules: {
    'no-dynamic-env-var': {disableInCodeBlocks: 'runtimeOnly'},
    'no-env-var-destructuring': {disableInCodeBlocks: 'runtimeOnly'},
    'use-dom-exports': {disableInCodeBlocks: 'imports'},
  },
});
