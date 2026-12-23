import {definePluginMetadata, gitTagUnknown} from './shared';

export default definePluginMetadata('tanstack-router', {
  configs: ['tanstackRouter'],
  locations: {
    repoUrl: 'https://github.com/TanStack/router',
    docsUrl: 'https://tanstack.com/router/latest/docs/eslint/eslint-plugin-router',
    ruleDocsRefs: {
      'route-param-names': null,
    },
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://tanstack.com/router/latest/docs/eslint/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-router/src/rules/${ruleName}/${ruleName}.rule.ts`,
      published: `dist/esm/rules/${ruleName}/${ruleName}.rule.js`,
    }),
  },
  gitTag: gitTagUnknown,
  suggestedPrefix: ['@tanstack/router', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-unselected-router-state': {disableInCodeBlocks: 'performance'},
  },
});
