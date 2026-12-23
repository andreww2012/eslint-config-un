import {definePluginMetadata} from './shared';

export default definePluginMetadata('sentences-per-line', {
  configs: ['markdown'],
  locations: {
    repoUrl: 'https://github.com/JoshuaKGoldberg/sentences-per-line',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin-sentences-per-line/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-sentences-per-line/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  gitTag: (version) => `eslint-plugin-sentences-per-line@v${version}`,
  rules: {
    one: {stylistic: true},
  },
});
