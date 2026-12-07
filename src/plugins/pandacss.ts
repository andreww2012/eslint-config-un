import {definePluginMetadata} from './shared';

const DOCS_URL = 'https://github.com/chakra-ui/panda/blob/HEAD/packages/eslint-plugin/README.md';

export default definePluginMetadata('pandacss', {
  configs: ['pandacss'],
  docsUrl: DOCS_URL,
  // The rules have no docs pages of their own
  ruleDocsUrl: () => `${DOCS_URL}#rules`,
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
  },
});
