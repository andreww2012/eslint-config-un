import {definePluginMetadata} from './shared';

export default definePluginMetadata('react-refresh', {
  configs: ['react'],
  locations: {
    repoUrl: 'https://github.com/ArnaudBarre/eslint-plugin-react-refresh',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/src/${ruleName}.ts`,
      published: 'index.js',
    }),
  },
  rules: {'only-export-components': {disableInCodeBlocks: 'imports'}},
});
