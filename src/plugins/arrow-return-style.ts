import {definePluginMetadata} from './shared';

export default definePluginMetadata('arrow-return-style', {
  configs: ['arrowReturnStyle'],
  locations: {
    repoUrl: 'https://github.com/christopher-buss/eslint-plugin-arrow-return-style-x',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/src/rules/${ruleName}/documentation.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}/rule.ts`,
      published: 'dist/src/index.mjs',
    }),
  },
  predecessorPackage: 'eslint-plugin-arrow-return-style',
  suggestedPrefix: [
    'arrow-return-style-x',
    'a fork meant to replace the original plugin, so it keeps the original prefix',
  ],
  rules: {
    'arrow-return-style': {stylistic: true},
    'no-export-default-arrow': {
      requiresTypeInfo: [
        false,
        'the plugin sets `requiresTypeChecking`, but the rule never reads the parser services: its `program` is the AST node',
      ],
      disableInCodeBlocks: 'fileName',
    },
  },
});
