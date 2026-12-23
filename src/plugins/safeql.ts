import {definePluginMetadata} from './shared';

export default definePluginMetadata('safeql', {
  configs: ['safeql'],
  locations: {
    repoUrl: 'https://github.com/ts-safeql/safeql',
    docsUrl: 'https://safeql.dev',
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}.rule.ts`,
      published: 'dist/shared/eslint-plugin.*.mjs',
    }),
  },
  gitTag: (version) => `@ts-safeql/eslint-plugin@${version}`,
  suggestedPrefix: ['@ts-safeql', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'check-sql': {
      requiresTypeInfo: [true, 'reports every matched query as invalid instead of throwing'],
      requiresNetwork: [true, 'connects to a PostgreSQL server, possibly a remote one'],
    },
  },
});
