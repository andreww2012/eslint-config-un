import {definePluginMetadata} from './shared';

export default definePluginMetadata('file-progress', {
  configs: ['fileProgress'],
  locations: {
    repoUrl: 'https://github.com/sibiraj-s/eslint-plugin-file-progress',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/rules/progress.js`,
      published: 'rules/progress.js',
    }),
  },
  directDependencyReason: 'Tiny and commonly enabled',
  rules: {},
});
