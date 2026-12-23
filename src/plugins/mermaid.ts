import {definePluginMetadata} from './shared';

export default definePluginMetadata('mermaid', {
  configs: ['mermaid'],
  locations: {
    repoUrl: 'https://github.com/mmd-toolkit/mmd-toolkit',
    docsUrl: 'https://mmd-toolkit.github.io/mmd-toolkit/linter',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://mmd-toolkit.github.io/mmd-toolkit/linter/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${ruleName}.ts`,
      published: 'lib/index.mjs',
    }),
  },
  gitTag: (version) => `@mmd-toolkit/eslint-plugin@${version}`,
  suggestedPrefix: [
    '@mmd-toolkit',
    'consistent with the language name; `@mmd-toolkit` is the name of the project',
  ],
  rules: {},
});
