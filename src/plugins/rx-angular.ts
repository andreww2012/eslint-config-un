import {definePluginMetadata} from './shared';

export default definePluginMetadata('rx-angular', {
  configs: ['rxAngular'],
  docsUrl: 'https://www.rx-angular.io/docs/packages/eslint-plugin',
  ruleDocsUrl: (ruleName) =>
    `https://www.rx-angular.io/docs/packages/eslint-plugin/reference/${ruleName}`,
  gitTag: (version) => `eslint-plugin@${version}`,
  suggestedPrefix: ['@rx-angular', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'no-explicit-change-detection-apis': {disableInCodeBlocks: 'tooStrict'},
    'no-rxstate-subscriptions-outside-constructor': {disableInCodeBlocks: 'tooStrict'},
    'no-zone-critical-browser-apis': {disableInCodeBlocks: 'performance'},
    'no-zone-critical-lodash-apis': {disableInCodeBlocks: 'performance'},
    'no-zone-critical-rxjs-creation-apis': {disableInCodeBlocks: 'performance'},
    'no-zone-critical-rxjs-operators': {disableInCodeBlocks: 'performance'},
    'no-zone-critical-rxjs-schedulers': {disableInCodeBlocks: 'performance'},
    'no-zone-run-apis': {disableInCodeBlocks: 'performance'},
    'prefer-no-layout-sensitive-apis': {disableInCodeBlocks: 'performance'},
    'prefer-no-lodash-clone-deep': {disableInCodeBlocks: 'performance'},
    'prefer-no-lodash-is-equal': {disableInCodeBlocks: 'performance'},
  },
});
