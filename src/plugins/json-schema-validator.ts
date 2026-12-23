import {definePluginMetadata} from './shared';

export default definePluginMetadata('json-schema-validator', {
  configs: ['jsonSchemaValidator'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-json-schema-validator',
    docsUrl: ({repoUrl}) => ({
      label: 'the single rule docs',
      url: `${repoUrl}/blob/HEAD/docs/rules/no-invalid.md`,
    }),
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-json-schema-validator/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.mjs',
    }),
  },
  rules: {
    'no-invalid': {requiresNetwork: true},
  },
});
