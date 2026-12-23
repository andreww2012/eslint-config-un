import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('prefer-arrow-functions', {
  configs: ['preferArrowFunctions'],
  locations: {
    repoUrl: 'https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/src/rule.ts`,
      published: 'dist/rule.js',
    }),
  },
  gitTag: gitTagAsVersion,
  predecessorPackage: 'eslint-plugin-prefer-arrow',
  rules: {
    'prefer-arrow-functions': {
      stylistic: true,
      disableInOxlint: ['componentFiles', 'does not see the template using the functions'],
    },
  },
});
