import {definePluginMetadata, gitTagUnknown} from './shared';

export default definePluginMetadata('civet', {
  configs: ['civet'],
  locations: {
    repoUrl: 'https://github.com/DanielXMoore/Civet',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/integration/eslint/README.md`,
    rules: null,
  },
  gitTag: gitTagUnknown,
  rules: {},
});
