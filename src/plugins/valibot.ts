import {definePluginMetadata} from './shared';

export default definePluginMetadata('valibot', {
  configs: ['valibot'],
  locations: {
    repoUrl: 'https://github.com/nimaebra/eslint-plugin-valibot',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/src/rules/${ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  rules: {
    'consistent-import': {stylistic: true},
    'no-any-schema': {disableInCodeBlocks: 'typeStrictness'},
    'no-discarded-safe-parse': {disableInCodeBlocks: 'runtimeOnly'},
    'no-loose-object': {disableInCodeBlocks: 'runtimeOnly'},
    'no-recreated-schemas': {disableInCodeBlocks: 'performance', disableInTestFiles: true},
    'no-redundant-transformation': {stylistic: true},
    'no-shared-mutable-default': {disableInCodeBlocks: 'runtimeOnly'},
    'no-single-member-union': {
      stylistic: [false, 'unwrapping an optional member lets the key it requires be missing'],
    },
    'no-unguarded-parse': {disableInCodeBlocks: 'runtimeOnly', disableInTestFiles: true},
    'no-unknown-schema': {disableInCodeBlocks: 'typeStrictness'},
    'prefer-exact-pipe-constraint': {
      stylistic: [false, 'the exact action reports a different validation issue'],
    },
    'prefer-nullable-over-union-null': {stylistic: true},
    'prefer-nullish': {stylistic: true},
    'prefer-optional-over-union-undefined': {stylistic: true},
    'prefer-picklist': {stylistic: true},
    'prefer-strict-tuple-over-array-length': {
      stylistic: [
        false,
        'a strict tuple reports different validation issues than an array with a length',
      ],
    },
    'require-issue-messages': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
