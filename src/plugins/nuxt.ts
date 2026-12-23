import {definePluginMetadata} from './shared';

export default definePluginMetadata('nuxt', {
  configs: ['vue'],
  locations: {
    repoUrl: 'https://github.com/nuxt/eslint',
    docsUrl: 'https://nuxt.com/modules/eslint/plugin',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://nuxt.com/modules/eslint/plugin#nuxt${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'nuxt-config-keys-order': {stylistic: true},
  },
});
