import {definePluginMetadata} from './shared';

export default definePluginMetadata('functional', {
  configs: ['functional'],
  locations: {
    repoUrl: 'https://github.com/eslint-functional/eslint-plugin-functional',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.js',
    }),
  },
  predecessorPackage: 'eslint-plugin-ts-immutable',
  rules: {
    'functional-parameters': {requiresTypeInfo: 'optional', disableInCodeBlocks: 'tooStrict'},
    'immutable-data': {requiresTypeInfo: true},
    'no-class-inheritance': {disableInCodeBlocks: 'tooStrict'},
    'no-classes': {disableInCodeBlocks: 'tooStrict'},
    'no-conditional-statements': {requiresTypeInfo: true},
    'no-expression-statements': {requiresTypeInfo: 'optional', disableInCodeBlocks: 'tooStrict'},
    'no-let': {disableInCodeBlocks: 'tooStrict'},
    'no-loop-statements': {disableInCodeBlocks: 'tooStrict'},
    'no-mixed-types': {requiresTypeInfo: true},
    'no-promise-reject': {disableInCodeBlocks: 'tooStrict'},
    'no-return-void': {requiresTypeInfo: true},
    'no-this-expressions': {disableInCodeBlocks: 'tooStrict'},
    'no-throw-statements': {requiresTypeInfo: 'optional', disableInCodeBlocks: 'tooStrict'},
    'no-try-statements': {disableInCodeBlocks: 'tooStrict'},
    'prefer-immutable-types': {requiresTypeInfo: true},
    'prefer-property-signatures': {requiresTypeInfo: true},
    'prefer-readonly-type': {requiresTypeInfo: true},
    'prefer-tacit': {requiresTypeInfo: true},
    'readonly-type': {requiresTypeInfo: true, stylistic: true},
    'type-declaration-immutability': {requiresTypeInfo: true},
  },
});
