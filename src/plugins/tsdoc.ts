import {definePluginMetadata} from './shared';

export default definePluginMetadata('tsdoc', {
  configs: ['tsdoc'],
  locations: {
    repoUrl: 'https://github.com/microsoft/tsdoc',
    docsUrl: 'https://tsdoc.org/pages/packages/eslint-plugin-tsdoc',
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/eslint-plugin/src/index.ts`,
      published: 'lib/index.js',
    }),
  },
  gitTag: (version) => `eslint-plugin-tsdoc_v${version}`,
  rules: {
    syntax: {
      requiresTypeInfo: [
        false,
        'only reads `baseUrl` off the compiler options, never checks a type',
      ],
    },
  },
});
