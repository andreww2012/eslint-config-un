import {definePluginMetadata} from './shared';

export default definePluginMetadata('no-only-tests', {
  configs: ['noOnlyTests'],
  locations: {
    repoUrl: 'https://github.com/levibuzolic/eslint-plugin-no-only-tests',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.js`,
      published: `rules/${ruleName}.js`,
    }),
  },
  directDependencyReason:
    'Tiny and commonly enabled through the sub-configs of the test framework Configs',
  rules: {},
});
