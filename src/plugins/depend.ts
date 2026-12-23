import {definePluginMetadata, gitTagAsVersion} from './shared';

export default definePluginMetadata('depend', {
  configs: ['depend'],
  locations: {
    repoUrl: 'https://github.com/es-tooling/eslint-plugin-depend',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  gitTag: gitTagAsVersion,
  rules: {'ban-dependencies': {disableInCodeBlocks: 'imports'}},
});
