import {definePluginMetadata} from './shared';

export default definePluginMetadata('effector', {
  configs: ['effector'],
  locations: {
    repoUrl: 'https://github.com/effector/eslint-plugin',
    docsUrl: 'https://eslint.effector.dev',
    rules: (ruleName, {repoUrl, ref}) => ({
      // The site redirects the URLs with uppercase letters
      docs: `https://eslint.effector.dev/rules/${ruleName.toLowerCase()}`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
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
