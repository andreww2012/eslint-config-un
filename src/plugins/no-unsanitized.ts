import {definePluginMetadata} from './shared';

export default definePluginMetadata('no-unsanitized', {
  configs: ['noUnsanitized'],
  locations: {
    repoUrl: 'https://github.com/mozilla/eslint-plugin-no-unsanitized',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {},
});
