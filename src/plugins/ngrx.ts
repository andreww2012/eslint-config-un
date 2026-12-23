import {definePluginMetadata, gitTagAsVersion} from './shared';

const RULE_DIRECTORIES: Readonly<Partial<Record<string, string>>> = {
  'avoid-combining-component-store-selectors': 'component-store',
  'avoid-cyclic-effects': 'effects',
  'avoid-mapping-component-store-selectors': 'component-store',
  'enforce-type-call': 'signals',
  'no-dispatch-in-effects': 'effects',
  'no-effects-in-providers': 'effects',
  'no-multiple-actions-in-effects': 'effects',
  'prefer-action-creator-in-of-type': 'effects',
  'prefer-concat-latest-from': 'operators',
  'prefer-effect-callback-in-block-statement': 'effects',
  'prefer-protected-state': 'signals',
  'require-super-ondestroy': 'component-store',
  'signal-state-no-arrays-at-root-level': 'signals',
  'signal-store-feature-should-use-generic-type': 'signals',
  'updater-explicit-return-type': 'component-store',
  'use-effects-lifecycle-interface': 'effects',
  'with-state-no-arrays-at-root-level': 'signals',
};

export default definePluginMetadata('ngrx', {
  configs: ['ngrx'],
  locations: {
    repoUrl: 'https://github.com/ngrx/platform',
    docsUrl: 'https://ngrx.io/guide/eslint-plugin',
    rules: (ruleName, {repoUrl, ref}) => {
      const filePath = `src/rules/${RULE_DIRECTORIES[ruleName] || 'store'}/${ruleName}`;
      return {
        docs: `https://ngrx.io/guide/eslint-plugin/rules/${ruleName}`,
        source: `${repoUrl}/blob/${ref}/modules/eslint-plugin/${filePath}.ts`,
        published: `${filePath}.js`,
      };
    },
  },
  gitTag: gitTagAsVersion,
  predecessorPackage: 'eslint-plugin-ngrx',
  suggestedPrefix: ['@ngrx', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'avoid-combining-component-store-selectors': {disableInCodeBlocks: 'tooStrict'},
    'avoid-combining-selectors': {disableInCodeBlocks: 'tooStrict'},
    'avoid-dispatching-multiple-actions-sequentially': {disableInCodeBlocks: 'tooStrict'},
    'avoid-mapping-component-store-selectors': {disableInCodeBlocks: 'tooStrict'},
    'avoid-mapping-selectors': {disableInCodeBlocks: 'tooStrict'},
    'no-store-subscription': {disableInCodeBlocks: 'runtimeOnly'},
    'no-typed-global-store': {disableInCodeBlocks: 'typeStrictness'},
    'on-function-explicit-return-type': {disableInCodeBlocks: 'typeStrictness'},
    'prefer-concat-latest-from': {disableInCodeBlocks: 'performance'},
    'prefer-protected-state': {disableInCodeBlocks: 'tooStrict'},
    'select-style': {stylistic: true},
    'updater-explicit-return-type': {disableInCodeBlocks: 'typeStrictness'},
    'use-effects-lifecycle-interface': {disableInCodeBlocks: 'typeStrictness'},
  },
});
