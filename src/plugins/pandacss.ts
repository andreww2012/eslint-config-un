import {definePluginMetadata} from './shared';

export default definePluginMetadata('pandacss', {
  configs: ['pandacss'],
  locations: {
    repoUrl: 'https://github.com/chakra-ui/panda',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      // The rules have no docs pages of their own
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin/README.md#rules`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName === 'no-invalid-token-paths' ? 'tokens' : ruleName}.ts`,
      published: 'dist/chunk-*.js',
    }),
  },
  gitTag: (version) => `@pandacss/eslint-plugin@${version}`,
  suggestedPrefix: ['@pandacss', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'consistent-property-style': {stylistic: true},
    'extraction-diagnostics': {
      disableInOxlint: [
        'componentFiles',
        'parses the text it gets as a whole component, which is only the script part in oxlint',
      ],
    },
    'file-not-included': {
      disableInCodeBlocks: [
        'fragment',
        'a virtual file is never within the `include` globs of the Panda config',
      ],
    },
    'no-dynamic-styling': {
      disableInCodeBlocks: ['fragment', 'snippets often style with values declared elsewhere'],
    },
    'sort-properties': {stylistic: true},
  },
});
