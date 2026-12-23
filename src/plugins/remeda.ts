import {definePluginMetadata} from './shared';

export default definePluginMetadata('remeda', {
  configs: ['remeda'],
  locations: {
    repoUrl: 'https://github.com/AndreaPontrandolfo/eslint-plugin-remeda',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'collection-method-value': {disableInCodeBlocks: 'unused'},
    'prefer-constant': {stylistic: true},
    'prefer-do-nothing': {stylistic: true},
    'prefer-find': {stylistic: true},
    'prefer-flat-map': {stylistic: true},
    'prefer-has-atleast': {stylistic: true},
    'prefer-is-empty': {stylistic: true},
    'prefer-is-nullish': {stylistic: true},
    'prefer-nullish-coalescing': {stylistic: true},
    'prefer-remeda-typecheck': {stylistic: true},
    'prefer-some': {stylistic: true},
    'prefer-times': {stylistic: true},
  },
});
