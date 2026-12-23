import {definePluginMetadata} from './shared';

export default definePluginMetadata('css', {
  configs: ['css'],
  isMainPlugin: true,
  locations: {
    repoUrl: 'https://github.com/eslint/css',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.js`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  gitTag: (version) => `css-v${version}`,
  rules: {
    'font-family-fallbacks': {disableInCodeBlocks: 'runtimeOnly'},
    'no-duplicate-imports': {
      disableInCodeBlocks: [
        false,
        'unlike core `no-duplicate-imports`, it flags one stylesheet loaded twice by `@import`, not alternative import styles',
      ],
    },
    'no-empty-blocks': {disableInCodeBlocks: 'emptiness'},
    'no-important': {disableInCodeBlocks: 'tooStrict'},
    'prefer-logical-properties': {disableInCodeBlocks: 'runtimeOnly'},
    'relative-font-units': {disableInCodeBlocks: 'runtimeOnly'},
    'use-baseline': {disableInCodeBlocks: 'runtimeOnly'},
    'use-layers': {disableInCodeBlocks: 'tooStrict'},
  },
});
