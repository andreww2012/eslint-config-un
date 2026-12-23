import {definePluginMetadata} from './shared';

export default definePluginMetadata('unnecessary-abstractions', {
  configs: ['unnecessaryAbstractions'],
  locations: {
    repoUrl: 'https://github.com/personalyisus/eslint-plugin-unnecessary-abstractions',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.js`,
      published: `src/rules/${ruleName}.js`,
    }),
  },
  rules: {},
});
