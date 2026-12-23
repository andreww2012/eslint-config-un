import {definePluginMetadata} from './shared';

export default definePluginMetadata('storybook', {
  configs: ['storybook'],
  locations: {
    repoUrl: 'https://github.com/storybookjs/storybook',
    docsUrl: 'https://storybook.js.org/docs/configure/integration/eslint-plugin',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/code/lib/eslint-plugin/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/code/lib/eslint-plugin/src/rules/${ruleName}.ts`,
      published: 'dist/index.js',
    }),
  },
  rules: {
    'csf-component': {disableInCodeBlocks: 'tooStrict'},
    'default-exports': {disableInCodeBlocks: 'imports'},
    'meta-satisfies-type': {disableInCodeBlocks: 'typeStrictness'},
    'no-title-property-in-meta': {disableInCodeBlocks: 'tooStrict'},
    'no-uninstalled-addons': {disableInCodeBlocks: 'imports'},
    'story-exports': {disableInCodeBlocks: 'imports'},
    'use-storybook-expect': {disableInCodeBlocks: 'imports'},
  },
});
