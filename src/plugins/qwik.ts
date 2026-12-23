import {definePluginMetadata, ruleNameToCamelCase} from './shared';

export default definePluginMetadata('qwik', {
  configs: ['qwik'],
  locations: {
    repoUrl: 'https://github.com/QwikDev/qwik',
    docsUrl: 'https://qwik.dev/docs/advanced/eslint',
    ruleDocsRefs: {
      'no-async-prevent-default': null,
    },
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://qwik.dev/docs/advanced/eslint#${ruleName}`,
      // cspell:disable-next-line
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-qwik/src/${ruleName === 'jsx-a' ? 'jsxAtag' : ruleNameToCamelCase(ruleName)}.ts`,
      published: 'dist/index.js',
    }),
  },
  gitTag: (version) => `eslint-plugin-qwik@${version}`,
  rules: {
    'jsx-a': {disableInCodeBlocks: 'runtimeOnly'},
    'jsx-img': {disableInCodeBlocks: 'performance'},
    'loader-location': {disableInCodeBlocks: 'fileName'},
    'no-use-visible-task': {disableInCodeBlocks: 'performance'},
    'prefer-classlist': {stylistic: true},
    'unused-server': {disableInCodeBlocks: 'unused'},
    'use-method-usage': {disableInCodeBlocks: 'tooStrict'},
    'valid-lexical-scope': {requiresTypeInfo: true},
  },
});
