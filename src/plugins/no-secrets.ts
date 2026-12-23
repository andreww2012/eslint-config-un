import {definePluginMetadata} from './shared';

export default definePluginMetadata('no-secrets', {
  configs: ['noSecrets'],
  locations: {
    repoUrl: 'https://github.com/nickdeis/eslint-plugin-no-secrets',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => {
      const fileName = ruleName === 'no-secrets' ? 'index' : ruleName;
      return {
        source: `${repoUrl}/blob/${ref}/src/${fileName}.ts`,
        published: `dist/${fileName}.js`,
      };
    },
  },
  rules: {},
});
