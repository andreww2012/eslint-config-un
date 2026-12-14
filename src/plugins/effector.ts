import {definePluginMetadata} from './shared';

export default definePluginMetadata('effector', {
  configs: ['effector'],
  docsUrl: 'https://eslint.effector.dev',
  // The site redirects the URLs with uppercase letters
  ruleDocsUrl: (ruleName) => `https://eslint.effector.dev/rules/${ruleName.toLowerCase()}`,
  rules: {
    'enforce-effect-naming-convention': {requiresTypeInfo: true},
    'enforce-gate-naming-convention': {requiresTypeInfo: true},
    'enforce-store-naming-convention': {requiresTypeInfo: true},
    'keep-options-order': {stylistic: true},
    'mandatory-scope-binding': {requiresTypeInfo: true},
    'no-ambiguity-target': {stylistic: true},
    'no-domain-unit-creators': {
      requiresTypeInfo: true,
      stylistic: [
        false,
        'creating an effect with the `domain` option also runs its `onCreateEvent` hooks',
      ],
    },
    'no-duplicate-on': {requiresTypeInfo: true},
    'no-effect-use': {requiresTypeInfo: true},
    'no-forward': {disableInCodeBlocks: 'runtimeOnly'},
    'no-getState': {requiresTypeInfo: true},
    'no-guard': {disableInCodeBlocks: 'runtimeOnly'},
    'no-patronum-debug': {disableInCodeBlocks: 'runtimeOnly'},
    'no-units-spawn-in-render': {requiresTypeInfo: true},
    'no-unnecessary-combination': {requiresTypeInfo: true, stylistic: true},
    'no-unnecessary-duplication': {stylistic: true},
    'no-useless-methods': {disableInCodeBlocks: 'unused'},
    'no-watch': {requiresTypeInfo: true},
    'prefer-useUnit': {disableInCodeBlocks: 'runtimeOnly'},
    'require-pickup-in-persist': {disableInCodeBlocks: 'runtimeOnly'},
    'strict-effect-handlers': {requiresTypeInfo: true},
  },
});
