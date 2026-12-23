import {definePluginMetadata} from './shared';

export default definePluginMetadata('lockfile', {
  configs: ['lockfile'],
  locations: {
    repoUrl: 'https://github.com/ljharb/lockfile-tools',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/packages/eslint-plugin/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/rules/${ruleName}.mjs`,
      published: `rules/${ruleName}.mjs`,
    }),
  },
  gitTag: (tag) => `eslint-plugin-lockfile@${tag}`,
  rules: {
    'binary-conflicts': {requiresNetwork: true},
    integrity: {requiresNetwork: true},
    'minimum-release-age': {requiresNetwork: true},
    shrinkwrap: {requiresNetwork: true},
  },
});
