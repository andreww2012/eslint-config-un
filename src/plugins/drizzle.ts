import {definePluginMetadata} from './shared';

export default definePluginMetadata('drizzle', {
  configs: ['drizzle'],
  locations: {
    repoUrl: 'https://github.com/drizzle-team/drizzle-orm',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/eslint-plugin-drizzle/readme.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/main/eslint-plugin-drizzle/readme.md#:~:text=${ruleName}:`,
      source: `${repoUrl}/blob/${ref}/eslint-plugin-drizzle/src/${ruleName}.ts`,
      published: `src/${ruleName}.js`,
    }),
  },
  rules: {
    'enforce-delete-with-where': {disableInCodeBlocks: 'runtimeOnly'},
    'enforce-update-with-where': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
