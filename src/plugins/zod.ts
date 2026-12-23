import {definePluginMetadata} from './shared';

export default definePluginMetadata('zod', {
  configs: ['zod'],
  isMainPlugin: true,
  locations: {
    repoUrl: 'https://github.com/marcalexiei/eslint-zod',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/plugins/eslint-plugin-zod/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/plugins/eslint-plugin-zod/src/rules/${ruleName}.ts`,
      published: `dist/rules/${ruleName}.mjs`,
    }),
  },
  gitTag: (version) => `eslint-plugin-zod@${version}`,
  predecessorPackage: 'eslint-plugin-zod-x',
  rules: {
    'array-style': {stylistic: true},
    'consistent-import': {stylistic: true},
    'consistent-import-source': {disableInCodeBlocks: 'imports'},
    'consistent-object-property-key-style': {
      stylistic: [false, 'renaming a key changes which input key the schema reads'],
      disableInCodeBlocks: 'tooStrict',
    },
    'consistent-schema-output-type-style': {stylistic: true},
    'consistent-schema-var-name': {stylistic: true},
    'no-any-schema': {disableInCodeBlocks: 'typeStrictness'},
    'no-dynamic-schema-value': {disableInCodeBlocks: 'runtimeOnly'},
    'no-function-scoped-schema': {disableInCodeBlocks: 'performance'},
    'no-number-schema-with-int': {stylistic: true},
    'no-unknown-schema': {disableInCodeBlocks: 'typeStrictness'},
    'prefer-map-set-size-over-min-max': {stylistic: true},
    'prefer-nullish': {stylistic: true},
    'prefer-strict-object': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-string-length-over-min-max': {stylistic: true},
    'prefer-string-schema-with-trim': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-tuple-over-array-length': {disableInCodeBlocks: 'typeStrictness'},
    'prefer-validate': {
      stylistic: [false, 'validation stops at the first failure, so later refinements may not run'],
      disableInCodeBlocks: 'runtimeOnly',
    },
    'require-error-message': {disableInCodeBlocks: 'runtimeOnly'},
    'schema-error-property-style': {stylistic: true},
    'union-intersection-style': {stylistic: true},
  },
});
