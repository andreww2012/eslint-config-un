import {definePluginMetadata} from './shared';

export default definePluginMetadata('react-debug', {
  configs: ['react'],
  locations: {
    repoUrl: 'https://github.com/Rel1cx/eslint-react',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://eslint-react.xyz/docs/rules/debug-${ruleName}`,
      source: `${repoUrl}/blob/${ref}/plugins/eslint-plugin-react-debug/src/rules/${ruleName}/${ruleName}.ts`,
      published: 'dist/index.js',
    }),
  },
  rules: {
    'function-component': {stylistic: true},
    hook: {stylistic: true},
    'is-from-react': {stylistic: true},
    'is-from-ref': {disableInCodeBlocks: 'runtimeOnly'},
    jsx: {stylistic: true},
  },
});
