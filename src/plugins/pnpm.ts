import {definePluginMetadata} from './shared';

export default definePluginMetadata('pnpm', {
  configs: ['pnpm'],
  locations: {
    repoUrl: 'https://github.com/made-in-common/pnpm-workspace-utils',
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: null,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-pnpm/src/rules/${ruleName.startsWith('json-') ? 'json' : 'yaml'}/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'yaml-blank-lines': {stylistic: true},
  },
});
