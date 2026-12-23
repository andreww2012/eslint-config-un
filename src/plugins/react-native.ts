import {definePluginMetadata} from './shared';

const DOCS_URL =
  'https://github.com/react/react-native/blob/HEAD/packages/eslint-plugin-react-native/README.md';

export default definePluginMetadata('react-native', {
  configs: ['reactNative'],
  docsUrl: DOCS_URL,
  ruleDocsUrl: (ruleName) => `${DOCS_URL}#${ruleName}`,
  ruleDocsRefs: {
    'no-deep-imports': null,
  },
  predecessorPackage: '@react-native-community/eslint-plugin',
  suggestedPrefix: ['@react-native', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-deep-imports': {
      autofixDisabled: [
        true,
        'always imports the export under its own name, so the code using another local name breaks',
      ],
    },
    'platform-colors': {disableInCodeBlocks: 'performance'},
  },
});
