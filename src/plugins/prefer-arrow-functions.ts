import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('prefer-arrow-functions', {
  configs: ['preferArrowFunctions'],
  docsUrl: 'https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/blob/HEAD/README.md',
  gitTag: gitTagAsVersion,
  predecessorPackage: 'eslint-plugin-prefer-arrow',
  rules: {
    'prefer-arrow-functions': {
      stylistic: true,
      disableInOxlint: ['componentFiles', 'does not see the template using the functions'],
    },
  },
});
