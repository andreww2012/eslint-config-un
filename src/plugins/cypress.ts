import {definePluginMetadata} from './shared';

export default definePluginMetadata('cypress', {
  configs: ['cypress'],
  locations: {
    repoUrl: 'https://github.com/cypress-io/eslint-plugin-cypress',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'assertion-before-screenshot': {disableInCodeBlocks: 'tooStrict'},
    'no-and': {stylistic: true},
    'no-debug': {disableInCodeBlocks: 'runtimeOnly'},
    'no-force': {disableInCodeBlocks: 'tooStrict'},
    'no-pause': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-cypress-actions': {disableInCodeBlocks: 'runtimeOnly'},
    'require-data-selectors': {disableInCodeBlocks: 'tooStrict'},
    'unsafe-to-chain-command': {requiresTypeInfo: 'optional'},
  },
});
