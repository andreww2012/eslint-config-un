import {definePluginMetadata} from './shared';

export default definePluginMetadata('clsx', {
  configs: ['clsx'],
  locations: {
    repoUrl: 'https://github.com/temoncher/eslint-plugin-clsx',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'forbid-array-expressions': {stylistic: true},
    'prefer-logical-over-objects': {stylistic: true},
    'prefer-merged-neighboring-elements': {stylistic: true},
    'prefer-objects-over-logical': {stylistic: true},
  },
});
