import {definePluginMetadata} from './shared';

export default definePluginMetadata('import-zod', {
  configs: ['importZod'],
  locations: {
    repoUrl: 'https://github.com/samchungy/eslint-plugin-import-zod',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {},
});
