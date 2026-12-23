import {definePluginMetadata} from './shared';

export default definePluginMetadata('zod-core', {
  configs: ['zod'],
  locations: {
    repoUrl: 'https://github.com/marcalexiei/eslint-zod',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/plugins/eslint-plugin-zod-core/src/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.mjs`,
    }),
  },
  gitTag: (version) => `eslint-plugin-zod-core@${version}`,
  rules: {
    'consistent-import': {stylistic: true},
    'consistent-schema-output-type-style': {stylistic: true},
    'prefer-validate': {
      stylistic: [false, 'validation stops at the first failure, so later refinements may not run'],
      disableInCodeBlocks: 'runtimeOnly',
    },
  },
});
