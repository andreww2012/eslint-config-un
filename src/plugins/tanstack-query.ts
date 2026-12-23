import {definePluginMetadata} from './shared';

export default definePluginMetadata('tanstack-query', {
  configs: ['tanstackQuery'],
  locations: {
    repoUrl: 'https://github.com/TanStack/query',
    docsUrl: 'https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://tanstack.com/query/latest/docs/eslint/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-query/src/rules/${ruleName}/${ruleName}.rule.ts`,
      published: `src/rules/${ruleName}/${ruleName}.rule.ts`,
    }),
  },
  gitTag: (version) => `@tanstack/eslint-plugin-query@${version}`,
  suggestedPrefix: ['@tanstack/query', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-rest-destructuring': {requiresTypeInfo: 'optional', disableInCodeBlocks: 'performance'},
  },
});
