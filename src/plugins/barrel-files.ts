import {definePluginMetadata} from './shared';

export default definePluginMetadata('barrel-files', {
  configs: ['barrelFiles'],
  locations: {
    repoUrl: 'https://github.com/thepassle/eslint-plugin-barrel-files',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'avoid-barrel-files': {disableInCodeBlocks: 'imports'},
    'avoid-importing-barrel-files': {disableInCodeBlocks: 'imports'},
    'avoid-namespace-import': {disableInCodeBlocks: 'performance'},
    'avoid-re-export-all': {disableInCodeBlocks: 'imports'},
  },
});
