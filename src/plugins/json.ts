import {definePluginMetadata} from './shared';

export default definePluginMetadata('json', {
  configs: ['json'],
  locations: {
    repoUrl: 'https://github.com/eslint/json',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.js`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  gitTag: (version) => `json-v${version}`,
  rules: {
    'no-duplicate-keys': {disableInCodeBlocks: 'alternatives'},
    'sort-keys': {stylistic: true},
  },
});
