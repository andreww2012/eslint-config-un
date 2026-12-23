import {definePluginMetadata} from './shared';

export default definePluginMetadata('turbo', {
  configs: ['turbo'],
  locations: {
    repoUrl: 'https://github.com/vercel/turborepo',
    docsUrl: 'https://turborepo.dev/docs/reference/eslint-plugin-turbo',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-turbo/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-turbo/lib/rules/${ruleName}.ts`,
      published: 'dist/index.js',
    }),
  },
  rules: {
    'no-undeclared-env-vars': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
