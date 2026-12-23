import {definePluginMetadata} from './shared';

export default definePluginMetadata('i18next', {
  configs: ['i18next'],
  locations: {
    repoUrl: 'https://github.com/edvardchen/eslint-plugin-i18next',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'no-literal-string': {
      requiresTypeInfo: 'optional',
      disableInCodeBlocks: 'tooStrict',
      disableInTestFiles: true,
    },
  },
});
