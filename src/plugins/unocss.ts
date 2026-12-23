import {definePluginMetadata} from './shared';

export default definePluginMetadata('unocss', {
  configs: ['unocss'],
  locations: {
    repoUrl: 'https://github.com/unocss/unocss',
    docsUrl: 'https://unocss.dev/integrations/eslint',
    rules: (ruleName, {repoUrl, ref}) => ({
      // No rule has a page of its own
      docs: 'https://unocss.dev/integrations/eslint#rules',
      source: `${repoUrl}/blob/${ref}/packages-integrations/eslint-plugin/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  suggestedPrefix: ['@unocss', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    blocklist: {disableInCodeBlocks: 'runtimeOnly'},
    'enforce-class-compile': {disableInCodeBlocks: 'runtimeOnly'},
    order: {stylistic: true},
    'order-attributify': {stylistic: true},
  },
});
