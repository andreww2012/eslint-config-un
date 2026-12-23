import {definePluginMetadata} from './shared';

export default definePluginMetadata('better-tailwindcss', {
  configs: ['betterTailwind'],
  locations: {
    repoUrl: 'https://github.com/schoero/eslint-plugin-better-tailwindcss',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  predecessorPackage: 'eslint-plugin-readable-tailwind',
  rules: {
    'enforce-canonical-classes': {stylistic: true},
    'enforce-consistent-class-order': {stylistic: true},
    'enforce-consistent-important-position': {stylistic: true},
    'enforce-consistent-line-wrapping': {stylistic: true},
    'enforce-consistent-variable-syntax': {stylistic: true},
    'enforce-consistent-variant-order': {stylistic: true},
    'enforce-logical-properties': {disableInCodeBlocks: 'runtimeOnly'},
    'enforce-shorthand-classes': {stylistic: true},
    'no-duplicate-classes': {stylistic: true},
    'no-restricted-classes': {disableInCodeBlocks: 'tooStrict'},
    'no-unknown-classes': {disableInCodeBlocks: 'runtimeOnly'},
    'no-unnecessary-whitespace': {stylistic: true},
  },
});
