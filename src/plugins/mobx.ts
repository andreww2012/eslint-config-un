import {definePluginMetadata} from './shared';

export default definePluginMetadata('mobx', {
  configs: ['mobx'],
  locations: {
    repoUrl: 'https://github.com/mobxjs/mobx',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/main/packages/eslint-plugin-mobx/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-mobx/README.md#mobx${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-mobx/src/${ruleName}.ts`,
      published: `dist/${ruleName}.js`,
    }),
  },
  gitTag: (tag) => `eslint-plugin-mobx@${tag}`,
  rules: {
    'exhaustive-make-observable': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
