import {definePluginMetadata} from './shared';

export default definePluginMetadata('zod-openapi', {
  configs: ['zodOpenapi'],
  locations: {
    repoUrl: 'https://github.com/samchungy/eslint-plugin-zod-openapi',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}/rule.ts`,
      published: `lib-commonjs/rules/${ruleName}/rule.js`,
    }),
  },
  rules: {
    'prefer-meta-last': {requiresTypeInfo: true},
    'prefer-zod-default': {requiresTypeInfo: true},
    'require-comment': {requiresTypeInfo: true},
    'require-example': {requiresTypeInfo: true},
    'require-meta': {requiresTypeInfo: true},
  },
});
