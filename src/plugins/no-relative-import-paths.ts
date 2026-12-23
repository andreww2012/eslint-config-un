import {definePluginMetadata} from './shared';

export default definePluginMetadata('no-relative-import-paths', {
  configs: ['noRelativeImportPaths'],
  locations: {
    repoUrl: 'https://github.com/MelvinVermeer/eslint-plugin-no-relative-import-paths',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/index.js`,
      published: 'index.js',
    }),
  },
  rules: {
    'no-relative-import-paths': {disableInCodeBlocks: 'imports'},
  },
});
