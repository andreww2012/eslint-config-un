import {definePluginMetadata} from './shared';

export default definePluginMetadata('ava', {
  configs: ['ava'],
  locations: {
    repoUrl: 'https://github.com/avajs/eslint-plugin-ava',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/readme.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.js`,
      published: `rules/${ruleName}.js`,
    }),
  },
  rules: {
    'failing-test-url': {disableInCodeBlocks: 'tooStrict'},
    'hooks-order': {stylistic: true},
    'no-async-fn-without-await': {disableInCodeBlocks: 'tooStrict'},
    'no-commented-tests': {disableInCodeBlocks: 'alternatives'},
    'no-duplicate-hooks': {disableInCodeBlocks: 'alternatives'},
    'no-identical-title': {disableInCodeBlocks: 'alternatives'},
    'no-ignored-test-files': {disableInCodeBlocks: 'fileName'},
    'no-import-test-files': {disableInCodeBlocks: 'imports'},
    'no-negated-assertion': {stylistic: true},
    'no-todo-test': {disableInCodeBlocks: 'emptiness'},
    'no-useless-t-pass': {disableInCodeBlocks: 'emptiness'},
    'prefer-power-assert': {disableInCodeBlocks: 'tooStrict'},
    'prefer-t-throws': {stylistic: true},
    'require-assertion': {disableInCodeBlocks: 'emptiness'},
  },
});
