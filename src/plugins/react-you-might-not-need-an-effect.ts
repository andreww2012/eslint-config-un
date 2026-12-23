import {definePluginMetadata} from './shared';

export default definePluginMetadata('react-you-might-not-need-an-effect', {
  configs: ['react'],
  locations: {
    repoUrl: 'https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {},
});
