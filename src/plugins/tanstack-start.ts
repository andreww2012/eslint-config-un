import {definePluginMetadata, gitTagUnknown} from './shared';

export default definePluginMetadata('tanstack-start', {
  configs: ['tanstackStart'],
  locations: {
    repoUrl: 'https://github.com/TanStack/router',
    docsUrl: {label: 'docs (not plugin-specific)', url: 'https://tanstack.com/start/latest'},
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-start/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-start/src/rules/${ruleName}/${ruleName}.rule.ts`,
      published: `dist/esm/rules/${ruleName}/${ruleName}.rule.js`,
    }),
  },
  gitTag: gitTagUnknown,
  suggestedPrefix: ['@tanstack/start', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-async-client-component': {requiresTypeInfo: true},
    'no-client-code-in-server-component': {
      requiresTypeInfo: true,
    },
  },
});
