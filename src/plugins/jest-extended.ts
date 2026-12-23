import {definePluginMetadata} from './shared';

export default definePluginMetadata('jest-extended', {
  configs: ['jest'],
  locations: {
    repoUrl: 'https://github.com/jest-community/eslint-plugin-jest-extended',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  allRulesStylistic: true,
  rules: {},
});
