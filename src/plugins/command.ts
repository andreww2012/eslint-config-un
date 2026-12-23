import {definePluginMetadata} from './shared';

export default definePluginMetadata('command', {
  configs: ['command'],
  locations: {
    repoUrl: 'https://github.com/made-in-common/eslint-plugin-command',
    docsUrl: 'https://eslint-plugin-command.antfu.me',
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/src/rule.ts`,
      published: 'dist/src-*.mjs',
    }),
  },
  rules: {command: {disableInCodeBlocks: 'tooStrict'}},
});
