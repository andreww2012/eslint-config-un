import {definePluginMetadata} from './shared';

export default definePluginMetadata('check-file', {
  configs: ['checkFile'],
  locations: {
    repoUrl: 'https://github.com/dukeluo/eslint-plugin-check-file',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: 'dist/index.js',
    }),
  },
  rules: {
    'filename-blocklist': {disableInCodeBlocks: 'fileName'},
    'filename-naming-convention': {disableInCodeBlocks: 'fileName'},
    'folder-match-with-fex': {disableInCodeBlocks: 'fileName'},
    'folder-naming-convention': {disableInCodeBlocks: 'fileName'},
    'no-index': {disableInCodeBlocks: 'fileName'},
  },
});
