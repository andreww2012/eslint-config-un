import {definePluginMetadata} from './shared';

export default definePluginMetadata('vue-i18n', {
  configs: ['vue'],
  locations: {
    repoUrl: 'https://github.com/intlify/eslint-plugin-vue-i18n',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://eslint-plugin-vue-i18n.intlify.dev/rules/${ruleName}`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  predecessorPackage: 'eslint-plugin-vue-i18n',
  suggestedPrefix: ['@intlify/vue-i18n', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-duplicate-keys-in-locale': {disableInCodeBlocks: 'tooStrict'},
    'no-dynamic-keys': {disableInCodeBlocks: 'tooStrict'},
    'no-missing-keys': {disableInCodeBlocks: 'tooStrict'},
    'no-missing-keys-in-other-locales': {disableInCodeBlocks: 'tooStrict'},
    'no-raw-text': {disableInCodeBlocks: 'tooStrict'},
    'no-unused-keys': {disableInCodeBlocks: 'unused'},
    'prefer-linked-key-with-paren': {stylistic: true},
  },
});
