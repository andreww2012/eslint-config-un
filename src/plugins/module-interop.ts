import {definePluginMetadata} from './shared';

export default definePluginMetadata('module-interop', {
  configs: ['moduleInterop'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-module-interop',
    docsUrl: 'https://ota-meshi.github.io/eslint-plugin-module-interop',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-module-interop/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.js',
    }),
  },
  rules: {
    'no-import-cjs': {disableInCodeBlocks: 'imports'},
    'no-require-esm': {disableInCodeBlocks: 'imports'},
    'prefer-json-modules': {disableInCodeBlocks: 'imports'},
  },
});
