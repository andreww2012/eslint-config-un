import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('wc', {
  configs: ['webComponents'],
  locations: {
    repoUrl: 'https://github.com/43081j/eslint-plugin-wc',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  gitTag: gitTagAsVersion,
  rules: {
    'expose-class-on-global': {disableInCodeBlocks: 'tooStrict'},
    'file-name-matches-element': {stylistic: true},
    'guard-define-call': {disableInCodeBlocks: 'runtimeOnly'},
    'guard-super-call': {disableInCodeBlocks: 'runtimeOnly'},
    'max-elements-per-file': {stylistic: true},
    'no-constructor': {disableInCodeBlocks: 'runtimeOnly'},
    'no-customized-built-in-elements': {disableInCodeBlocks: 'runtimeOnly'},
    'no-exports-with-element': {disableInCodeBlocks: 'imports'},
  },
});
