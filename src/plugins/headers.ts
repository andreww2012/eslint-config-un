import {definePluginMetadata} from './shared';

export default definePluginMetadata('headers', {
  configs: ['headers'],
  locations: {
    repoUrl: 'https://github.com/robmisasi/eslint-plugin-headers',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {'header-format': {disableInCodeBlocks: 'fileName'}},
});
