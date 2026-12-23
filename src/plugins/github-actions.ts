import {definePluginMetadata} from './shared';

export default definePluginMetadata('github-actions', {
  configs: ['githubActions'],
  locations: {
    repoUrl: 'https://github.com/ntnyq/eslint-plugin-github-action',
    docsUrl: 'https://eslint-plugin-github-action.ntnyq.com',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://eslint-plugin-github-action.ntnyq.com/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.js',
    }),
  },
  suggestedPrefix: [
    'github-action',
    'consistent with the platform name (and `eslint-plugin-github-actions` looks unmaintained)',
  ],
  rules: {
    'action-name-casing': {
      autofixDisabled: [
        true,
        'mangles acronyms and punctuation, like `Deploy to AWS (CI)` into `Deploy To Aws Ci`, and other workflows match a workflow by its name',
      ],
    },
    'prefer-file-extension': {stylistic: true},
  },
});
