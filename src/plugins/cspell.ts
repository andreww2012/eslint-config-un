import {definePluginMetadata} from './shared';

export default definePluginMetadata('cspell', {
  configs: ['cspell'],
  locations: {
    repoUrl: 'https://github.com/streetsidesoftware/cspell',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/cspell-eslint-plugin/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/packages/cspell-eslint-plugin/src/plugin/cspell-eslint-plugin.cts`,
      published: 'dist/plugin/cspell-eslint-plugin.cjs',
    }),
  },
  suggestedPrefix: ['@cspell', 'more concise and convenient to use; `@` feels redundant'],
  rules: {spellchecker: {disableInCodeBlocks: 'tooStrict'}},
});
