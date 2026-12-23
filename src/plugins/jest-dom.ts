import {definePluginMetadata} from './shared';

export default definePluginMetadata('jest-dom', {
  configs: ['jestDom'],
  locations: {
    repoUrl: 'https://github.com/testing-library/eslint-plugin-jest-dom',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.js`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  rules: {},
});
