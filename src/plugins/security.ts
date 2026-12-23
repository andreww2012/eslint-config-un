import {definePluginMetadata} from './shared';

export default definePluginMetadata('security', {
  configs: ['security'],
  locations: {
    repoUrl: 'https://github.com/eslint-community/eslint-plugin-security',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.js`,
      published: `rules/${ruleName}.js`,
    }),
  },
  gitTag: (version) => `eslint-plugin-security-v${version}`,
  rules: {
    'detect-eval-with-expression': {disableInCodeBlocks: 'eval'},
    'detect-non-literal-fs-filename': {disableInCodeBlocks: 'runtimeOnly'},
    'detect-non-literal-regexp': {disableInCodeBlocks: 'runtimeOnly'},
    'detect-non-literal-require': {disableInCodeBlocks: 'runtimeOnly'},
    'detect-object-injection': {disableInCodeBlocks: 'runtimeOnly'},
    'detect-unsafe-regex': {disableInCodeBlocks: 'performance'},
  },
});
