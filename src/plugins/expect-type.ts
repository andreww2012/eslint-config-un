import {definePluginMetadata} from './shared';

export default definePluginMetadata('expect-type', {
  configs: ['expectType'],
  locations: {
    repoUrl: 'https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.mjs`,
    }),
  },
  rules: {},
});
