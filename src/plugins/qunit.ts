import {definePluginMetadata} from './shared';

export default definePluginMetadata('qunit', {
  configs: ['qunit'],
  locations: {
    repoUrl: 'https://github.com/qunitjs/eslint-plugin-qunit',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.js`,
      published: `dist/lib/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'no-arrow-tests': {disableInCodeBlocks: 'runtimeOnly'},
    'no-assert-ok': {disableInCodeBlocks: 'tooStrict'},
    'no-async-in-loops': {disableInCodeBlocks: 'tooStrict'},
    'no-commented-tests': {disableInCodeBlocks: 'alternatives'},
    'no-early-return': {disableInCodeBlocks: 'tooStrict'},
    'no-global-module-test': {disableInCodeBlocks: 'imports'},
    'no-identical-names': {disableInCodeBlocks: 'alternatives'},
    'no-loose-assertions': {disableInCodeBlocks: 'tooStrict'},
    'require-expect': {disableInCodeBlocks: 'tooStrict'},
  },
});
