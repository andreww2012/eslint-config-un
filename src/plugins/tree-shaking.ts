import {definePluginMetadata} from './shared';

export default definePluginMetadata('tree-shaking', {
  configs: ['treeShaking'],
  locations: {
    repoUrl: 'https://github.com/lukastaegert/eslint-plugin-tree-shaking',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  rules: {
    'no-side-effects-in-initialization': {
      disableInCodeBlocks: 'runtimeOnly',
      disableInOxlint: [
        'componentFiles',
        'does not see the compiler macros and the stores the framework parsers define',
      ],
    },
  },
});
