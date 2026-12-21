import {definePluginMetadata} from './shared';

export default definePluginMetadata('promise', {
  configs: ['promise'],
  docsUrl: 'https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/README.md',
  ruleDocsUrl: (ruleName) =>
    `https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/${ruleName}.md`,
  rules: {
    'catch-or-return': {disableInCodeBlocks: 'tooStrict'},
    'no-callback-in-promise': {disableInCodeBlocks: 'runtimeOnly'},
    'no-native': {disableInCodeBlocks: 'runtimeOnly'},
    'no-promise-in-callback': {disableInCodeBlocks: 'runtimeOnly'},
    'param-names': {
      stylistic: true,
      disableInCivetCompiledCode: [true, 'parameters renamed by the compiler'],
    },
    'prefer-catch': {
      autofixDisabled: [
        true,
        // TODO reconsider once this is fixed:
        // https://github.com/eslint-community/eslint-plugin-promise/issues/613
        '`then(a, b)` becomes `catch(b).then(a)`, so `a` also runs after `b` recovers',
      ],
      disableInCodeBlocks: 'runtimeOnly',
    },
    'spec-only': {disableInCodeBlocks: 'runtimeOnly'},
    'valid-params': {disableInCodeBlocks: 'emptiness'},
  },
});
