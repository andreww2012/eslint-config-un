import {definePluginMetadata} from './shared';

export default definePluginMetadata('css-in-js', {
  configs: ['cssInJs'],
  locations: {
    repoUrl: 'https://github.com/ota-meshi/eslint-plugin-css',
    docsUrl: 'https://ota-meshi.github.io/eslint-plugin-css',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `https://ota-meshi.github.io/eslint-plugin-css/rules/${ruleName}.html`,
      source: `${repoUrl}/blob/${ref}/lib/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.js`,
    }),
  },
  suggestedPrefix: [
    'css',
    '`css` is already taken by [`@eslint/css`](https://npmx.dev/@eslint/css), and our prefix describes the plugin better',
  ],
  rules: {
    'color-hex-style': {stylistic: true},
    'named-color': {stylistic: true},
    'property-casing': {stylistic: true},
  },
});
