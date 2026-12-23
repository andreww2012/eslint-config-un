import {definePluginMetadata} from './shared';

export default definePluginMetadata('html-scripts', {
  configs: ['htmlScripts'],
  locations: {
    repoUrl: null,
    rules: (ruleName) => ({
      source: {isOwn: true, path: `src/plugin-html-scripts/${ruleName}.ts`},
      published: `dist/plugin-html-scripts/${ruleName}.mjs`,
    }),
  },
  rules: {},
});
