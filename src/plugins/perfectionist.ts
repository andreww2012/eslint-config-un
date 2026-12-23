import {definePluginMetadata} from './shared';

export default definePluginMetadata('perfectionist', {
  configs: ['perfectionist'],
  locations: {
    repoUrl: 'https://github.com/azat-io/eslint-plugin-perfectionist',
    docsUrl: 'https://perfectionist.dev',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://perfectionist.dev/rules/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  allRulesStylistic: true,
  rules: {},
});
