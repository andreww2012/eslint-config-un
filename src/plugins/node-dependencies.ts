import {definePluginMetadata} from './shared';

export default definePluginMetadata('node-dependencies', {
  configs: ['nodeDependencies'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-node-dependencies',
    docsUrl: 'https://ota-meshi.github.io/eslint-plugin-node-dependencies',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'compat-engines': {requiresNetwork: true},
    'no-deprecated': {requiresNetwork: true},
    'no-restricted-deps': {requiresNetwork: true},
    'require-provenance-deps': {requiresNetwork: true},
    'valid-engines': {requiresNetwork: true},
  },
});
