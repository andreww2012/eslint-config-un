import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('lit', {
  configs: ['lit'],
  isMainPlugin: true,
  locations: {
    repoUrl: 'https://github.com/43081j/eslint-plugin-lit',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  gitTag: gitTagAsVersion,
  rules: {
    'ban-attributes': {disableInCodeBlocks: 'tooStrict'},
    'no-template-arrow': {disableInCodeBlocks: 'performance'},
    'no-template-bind': {disableInCodeBlocks: 'performance'},
    'prefer-static-styles': {disableInCodeBlocks: 'performance'},
    'quoted-expressions': {stylistic: true},
    'require-id-localization-msg': {disableInCodeBlocks: 'tooStrict'},
    'state-visibility': {disableInCodeBlocks: 'tooStrict'},
  },
});
