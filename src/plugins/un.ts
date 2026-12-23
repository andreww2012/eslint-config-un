import {REPORTS_MORE_WITHOUT_TYPE_INFO, definePluginMetadata} from './shared';

export default definePluginMetadata('un', {
  configs: ['un'],
  locations: {
    repoUrl: null,
    rules: (ruleName) => ({
      source: {isOwn: true, path: `src/plugin-un/rules/${ruleName}.ts`},
      published: `dist/plugin-un/rules/${ruleName}.mjs`,
    }),
  },
  rules: {
    'consistent-empty-string-check': {requiresTypeInfo: true, stylistic: true},
    'consistent-nullish-comparison': {requiresTypeInfo: 'optional', stylistic: true},
    'no-array-reverse': {
      requiresTypeInfo: 'optional',
      disableInOxlint: REPORTS_MORE_WITHOUT_TYPE_INFO,
    },
    'no-array-sort': {
      requiresTypeInfo: 'optional',
      disableInOxlint: REPORTS_MORE_WITHOUT_TYPE_INFO,
    },
    'no-array-splice': {
      requiresTypeInfo: 'optional',
      disableInOxlint: REPORTS_MORE_WITHOUT_TYPE_INFO,
    },
    'no-type-assertion': {
      requiresTypeInfo: 'optional',
      stylistic: [false, 'replacing an assertion that narrows the type takes a runtime check'],
      disableInCodeBlocks: 'typeStrictness',
    },
    'prefer-array-for-each': {requiresTypeInfo: 'optional', stylistic: true},
    'prefer-logical-or': {requiresTypeInfo: true, stylistic: true},
    'vue-no-leading-text-whitespace': {stylistic: true},
    'vue-no-trailing-element-whitespace': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
