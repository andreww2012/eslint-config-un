import {definePluginMetadata} from './shared';

export default definePluginMetadata('react-native', {
  configs: ['reactNative'],
  locations: {
    repoUrl: 'https://github.com/react/react-native',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin-react-native/README.md`,
    ruleDocsRefs: {
      'no-deep-imports': null,
    },
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-react-native/README.md#${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-react-native/${ruleName}.js`,
      published: `${ruleName}.js`,
    }),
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
