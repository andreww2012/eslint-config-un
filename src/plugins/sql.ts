import {definePluginMetadata, ruleNameToCamelCase} from './shared';

export default definePluginMetadata('sql', {
  configs: ['sql'],
  locations: {
    repoUrl: 'https://github.com/gajus/eslint-plugin-sql',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/tree/HEAD?tab=readme-ov-file#${ruleName}`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleNameToCamelCase(ruleName)}.ts`,
      published: `dist/rules/${ruleNameToCamelCase(ruleName)}.js`,
    }),
  },
  rules: {
    format: {stylistic: true},
  },
});
