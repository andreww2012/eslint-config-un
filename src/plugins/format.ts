import {definePluginMetadata} from './shared';

export default definePluginMetadata('format', {
  configs: ['format'],
  locations: {
    repoUrl: null,
    rules: {
      source: {isOwn: true, path: 'src/plugin-format/index.ts'},
      published: 'dist/plugin-format/index.mjs',
    },
  },
  rules: {
    dprint: {stylistic: true},
    oxfmt: {stylistic: true},
    prettier: {stylistic: true},
  },
});
