import {definePluginMetadata} from './shared';

export default definePluginMetadata('soml', {
  configs: ['soml'],
  locations: {
    repoUrl: 'https://github.com/soml-lang/eslint-soml',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/readme.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.js`,
      published: `rules/${ruleName}.js`,
    }),
  },
  rules: {
    format: {stylistic: true},
    'key-name-casing': {disableInCodeBlocks: 'tooStrict'},
    'no-block-string-edge-blank-lines': {stylistic: true},
    'no-invisible-characters': {
      stylistic: [
        false,
        'an invisible character is usually a mistake, and removing it from a string changes the value',
      ],
    },
    'no-negative-zero': {stylistic: true},
    'no-placeholder-values': {disableInCodeBlocks: 'tooStrict'},
    'no-zero-duration-parts': {stylistic: true},
    'numeric-separators-style': {stylistic: true},
    'prefer-bare-keys': {stylistic: true},
    'prefer-block-strings': {stylistic: true},
    'prefer-literal-strings': {stylistic: true},
    'prefer-utc-instants': {stylistic: true},
    'sort-keys': {stylistic: true},
    'spaced-comment': {stylistic: true},
  },
});
