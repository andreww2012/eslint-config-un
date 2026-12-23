import {definePluginMetadata} from './shared';

export default definePluginMetadata('antfu', {
  configs: ['antfu'],
  locations: {
    repoUrl: 'https://github.com/antfu/eslint-plugin-antfu',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/src/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  prettierLanguage: 'js',
  rules: {
    'consistent-chaining': {stylistic: true, prettierIncompatible: true},
    'consistent-list-newline': {stylistic: true, prettierIncompatible: true},
    curly: {stylistic: true, prettierIncompatible: true},
    'if-newline': {stylistic: true, prettierIncompatible: true},
    'no-import-dist': {disableInCodeBlocks: 'imports'},
    'no-import-node-modules-by-path': {disableInCodeBlocks: 'imports'},
    'no-top-level-await': {disableInCodeBlocks: 'runtimeOnly'},
    'no-ts-export-equal': {disableInCodeBlocks: 'imports'},
    'reasonable-newline': {stylistic: true, prettierIncompatible: true},
  },
});
