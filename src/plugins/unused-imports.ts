import {definePluginMetadata} from './shared';

export default definePluginMetadata('unused-imports', {
  configs: ['unusedImports'],
  locations: {
    repoUrl: 'https://github.com/sweepline/eslint-plugin-unused-imports',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'no-unused-imports': {
      disableInCodeBlocks: 'unused',
      disableInOxlint: ['componentFiles', 'does not see the variables the template uses'],
    },
    'no-unused-vars': {
      disableInCodeBlocks: 'unused',
      disableInOxlint: ['componentFiles', 'does not see the variables the template uses'],
    },
  },
});
