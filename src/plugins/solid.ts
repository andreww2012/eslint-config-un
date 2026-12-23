import {definePluginMetadata} from './shared';

export default definePluginMetadata('solid', {
  configs: ['solid'],
  locations: {
    repoUrl: 'https://github.com/solidjs/eslint-plugin-solid',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-solid/docs/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-solid/src/rules/${ruleName}.ts`,
      published: `src/rules/${ruleName}.ts`,
    }),
  },
  rules: {
    imports: {stylistic: true},
    'jsx-no-undef': {disableInCodeBlocks: 'tooStrict'},
    'no-array-handlers': {disableInCodeBlocks: 'typeStrictness'},
    'no-innerhtml': {disableInCodeBlocks: 'runtimeOnly'},
    'no-module-scope-reactive-primitive': {disableInCodeBlocks: 'runtimeOnly'},
    'no-proxy-apis': {disableInCodeBlocks: 'runtimeOnly'},
    'no-restated-default-options': {stylistic: true},
    'no-unassigned-vars': {disableInCodeBlocks: 'tooStrict'},
    'no-unused-signal': {disableInCodeBlocks: 'unused'},
    'prefer-for': {disableInCodeBlocks: 'performance'},
    'prefer-onSettled-for-side-effects': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-show': {stylistic: true},
    'prefer-structured-class': {stylistic: true},
    'self-closing-comp': {stylistic: true},
    'style-prop': {stylistic: true},
  },
});
