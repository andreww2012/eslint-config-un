import {definePluginMetadata} from './shared';

export default definePluginMetadata('eslint-comments', {
  configs: ['eslintComments'],
  locations: {
    repoUrl: 'https://github.com/eslint-community/eslint-plugin-eslint-comments',
    docsUrl: 'https://eslint-community.github.io/eslint-plugin-eslint-comments',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  predecessorPackage: 'eslint-plugin-eslint-comments',
  suggestedPrefix: [
    '@eslint-community/eslint-comments',
    'more concise and convenient to use; `@` feels redundant',
  ],
  rules: {
    'disable-enable-pair': {disableInCodeBlocks: 'tooStrict'},
    'no-restricted-disable': {disableInCodeBlocks: 'tooStrict'},
    'no-unlimited-disable': {
      disableInCodeBlocks: [
        false,
        'a snippet can skip linting with an `eslint-skip` comment, which stays out of the rendered code',
      ],
    },
    'no-unused-disable': {disableInCodeBlocks: 'runtimeOnly'},
    'no-use': {disableInCodeBlocks: 'tooStrict'},
    'require-description': {disableInCodeBlocks: 'tooStrict'},
  },
});
