import {definePluginMetadata} from './shared';

export default definePluginMetadata('de-morgan', {
  configs: ['deMorgan'],
  locations: {
    repoUrl: 'https://github.com/azat-io/eslint-plugin-de-morgan',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/readme.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'no-negated-conjunction': {stylistic: true},
    'no-negated-disjunction': {stylistic: true},
  },
});
