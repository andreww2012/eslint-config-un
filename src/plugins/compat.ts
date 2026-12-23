import {definePluginMetadata} from './shared';

export default definePluginMetadata('compat', {
  configs: ['compat'],
  locations: {
    repoUrl: 'https://github.com/amilajack/eslint-plugin-compat',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/esm/src/rules/${ruleName}.js`,
    }),
  },
  rules: {compat: {disableInCodeBlocks: 'runtimeOnly'}},
});
