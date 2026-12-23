import {definePluginMetadata} from './shared';

export default definePluginMetadata('case-police', {
  configs: ['casePolice'],
  locations: {
    repoUrl: 'https://github.com/made-in-common/case-police',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-case-police/src/rule/${ruleName}.ts`,
      published: 'dist/index.cjs',
    }),
  },
  rules: {
    'string-check': {
      stylistic: true,
      autofixDisabled: [true, 'may alter JS strings, object properties, etc'],
    },
  },
});
