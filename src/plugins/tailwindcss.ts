import {definePluginMetadata} from './shared';

export default definePluginMetadata('tailwindcss', {
  configs: ['tailwind'],
  locations: {
    repoUrl: 'https://github.com/francoismassart/eslint-plugin-tailwindcss',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'lib/index.mjs',
    }),
  },
  rules: {
    'classnames-order': {stylistic: true},
    'enforces-shorthand': {stylistic: true},
    'no-arbitrary-value': {disableInCodeBlocks: 'tooStrict'},
    'no-custom-classname': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
