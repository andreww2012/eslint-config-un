import {definePluginMetadata} from './shared';

export default definePluginMetadata('header', {
  configs: ['header'],
  locations: {
    repoUrl: 'https://github.com/Stuk/eslint-plugin-header',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {header: {disableInCodeBlocks: 'fileName'}},
});
