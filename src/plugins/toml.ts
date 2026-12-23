import {definePluginMetadata} from './shared';

export default definePluginMetadata('toml', {
  configs: ['toml'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-toml',
    docsUrl: 'https://ota-meshi.github.io/eslint-plugin-toml',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-toml/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.mjs',
    }),
  },
  prettierLanguage: 'toml',
  rules: {
    'array-bracket-newline': {stylistic: true, prettierIncompatible: true},
    'array-bracket-spacing': {stylistic: true, prettierIncompatible: true},
    'array-element-newline': {stylistic: true, prettierIncompatible: true},
    'comma-style': {stylistic: true, prettierIncompatible: true},
    indent: {stylistic: true, prettierIncompatible: true},
    'inline-table-curly-newline': {stylistic: true, prettierIncompatible: true},
    'inline-table-curly-spacing': {stylistic: true, prettierIncompatible: true},
    'inline-table-key-value-newline': {stylistic: true, prettierIncompatible: true},
    'key-spacing': {stylistic: true, prettierIncompatible: true},
    'no-mixed-type-in-array': {disableInCodeBlocks: 'runtimeOnly'},
    'no-space-dots': {stylistic: true, prettierIncompatible: true},
    'no-unreadable-number-separator': {stylistic: true},
    'padding-line-between-pairs': {stylistic: true},
    'padding-line-between-tables': {stylistic: true},
    'quoted-keys': {stylistic: true},
    'space-eq-sign': {prettierIncompatible: true},
    'spaced-comment': {stylistic: true},
    'table-bracket-spacing': {stylistic: true, prettierIncompatible: true},
    'tables-order': {stylistic: true},
  },
});
