import {definePluginMetadata} from './shared';

export default definePluginMetadata('tsrx', {
  configs: ['tsrx'],
  locations: {
    repoUrl: 'https://github.com/tsrx-org/tsrx',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}.ts`,
      published: 'dist/index.js',
    }),
  },
  gitTag: (version) => `@tsrx/eslint-plugin@${version}`,
  predecessorPackage: '@ripple-ts/eslint-plugin',
  rules: {
    'jsx-curly-brace-presence': {stylistic: true},
    'no-await-in-loop': {disableInCodeBlocks: 'performance'},
    'no-unreachable': {disableInCodeBlocks: 'alternatives'},
    'no-unused-vars': {
      disableInCodeBlocks: 'unused',
      disableInOxlint: ['componentFiles', 'does not see the variables the template uses'],
    },
    'no-useless-assignment': {disableInCodeBlocks: 'unused'},
  },
});
