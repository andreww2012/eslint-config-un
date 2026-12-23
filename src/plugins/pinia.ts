import {definePluginMetadata} from './shared';

export default definePluginMetadata('pinia', {
  configs: ['vue'],
  locations: {
    repoUrl: 'https://github.com/lisilinhart/eslint-plugin-pinia',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'no-duplicate-store-ids': {disableInCodeBlocks: 'tooStrict'},
    'no-store-to-refs-in-store': {disableInCodeBlocks: 'tooStrict'},
    'prefer-single-store-per-file': {disableInCodeBlocks: 'tooStrict'},
    'prefer-use-store-naming-convention': {stylistic: true},
    'require-setup-store-properties-export': {disableInCodeBlocks: 'tooStrict'},
  },
});
