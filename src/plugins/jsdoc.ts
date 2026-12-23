import {definePluginMetadata, ruleNameToCamelCase} from './shared';

const GENERATED_RULE_REGEX =
  /^reject-|^require-(?:next|template|throws|yields)-(?:description|type)$/;

export default definePluginMetadata('jsdoc', {
  configs: ['jsdoc'],
  locations: {
    repoUrl: 'https://github.com/gajus/eslint-plugin-jsdoc',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => {
      const filePath = `src/${GENERATED_RULE_REGEX.test(ruleName) ? 'index' : `rules/${ruleNameToCamelCase(ruleName)}`}.js`;
      return {
        docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
        source: `${repoUrl}/blob/${ref}/${filePath}`,
        published: filePath,
      };
    },
  },
  rules: {
    'check-alignment': {stylistic: true},
    'check-examples': {disableInCodeBlocks: 'runtimeOnly'},
    'check-indentation': {stylistic: true},
    'check-line-alignment': {stylistic: true},
    'imports-as-dependencies': {disableInCodeBlocks: 'imports'},
    'lines-before-block': {stylistic: true},
    'match-name': {disableInCodeBlocks: 'tooStrict'},
    'multiline-blocks': {stylistic: true},
    'no-blank-block-descriptions': {stylistic: true},
    'no-blank-blocks': {disableInCodeBlocks: 'emptiness'},
    'no-missing-syntax': {disableInCodeBlocks: 'tooStrict'},
    'no-multi-asterisks': {stylistic: true},
    'no-restricted-syntax': {disableInCodeBlocks: 'tooStrict'},
    'no-undefined-types': {disableInCodeBlocks: 'tooStrict'},
    'no-unnecessary-type-assertion': {
      requiresTypeInfo: [true, 'prints a warning and reports nothing instead of throwing'],
    },
    'prefer-import-tag': {stylistic: true},
    'reject-any-type': {disableInCodeBlocks: 'typeStrictness'},
    'reject-function-type': {disableInCodeBlocks: 'typeStrictness'},
    'require-asterisk-prefix': {stylistic: true},
    'require-description': {disableInCodeBlocks: 'tooStrict'},
    'require-example': {disableInCodeBlocks: 'tooStrict'},
    'require-file-overview': {disableInCodeBlocks: 'tooStrict'},
    'require-jsdoc': {disableInCodeBlocks: 'tooStrict'},
    'require-next-description': {disableInCodeBlocks: 'tooStrict'},
    'require-next-type': {disableInCodeBlocks: 'tooStrict'},
    'require-param': {disableInCodeBlocks: 'tooStrict'},
    'require-param-description': {disableInCodeBlocks: 'tooStrict'},
    'require-param-type': {disableInCodeBlocks: 'tooStrict'},
    'require-property': {disableInCodeBlocks: 'tooStrict'},
    'require-property-description': {disableInCodeBlocks: 'tooStrict'},
    'require-property-type': {disableInCodeBlocks: 'tooStrict'},
    'require-rejects': {disableInCodeBlocks: 'tooStrict'},
    'require-returns': {disableInCodeBlocks: 'tooStrict'},
    'require-returns-description': {disableInCodeBlocks: 'tooStrict'},
    'require-returns-type': {disableInCodeBlocks: 'tooStrict'},
    'require-tags': {disableInCodeBlocks: 'tooStrict'},
    'require-template': {disableInCodeBlocks: 'tooStrict'},
    'require-template-description': {disableInCodeBlocks: 'tooStrict'},
    'require-throws': {disableInCodeBlocks: 'tooStrict'},
    'require-throws-description': {disableInCodeBlocks: 'tooStrict'},
    'require-throws-type': {disableInCodeBlocks: 'tooStrict'},
    'require-yields': {disableInCodeBlocks: 'tooStrict'},
    'require-yields-description': {disableInCodeBlocks: 'tooStrict'},
    'require-yields-type': {disableInCodeBlocks: 'tooStrict'},
    'sort-tags': {stylistic: true},
    'tag-lines': {stylistic: true},
    'ts-ban-ts-comment': {disableInCodeBlocks: 'tooStrict'},
    'ts-method-signature-style': {disableInCodeBlocks: 'typeStrictness'},
    'ts-no-empty-object-type': {disableInCodeBlocks: 'emptiness'},
    'type-formatting': {stylistic: true},
  },
});
