import {definePluginMetadata, ruleNameToCamelCase} from './shared';

const RULE_FILE_PATHS: Readonly<Partial<Record<string, string>>> = {
  'api-method-should-specify-api-operation':
    'apiMethodsShouldSpecifyApiOperation/apiMethodsShouldSpecifyApiOperation',
  'api-method-should-specify-api-response':
    'apiMethodsShouldSpecifyApiResponse/apiMethodsShouldSpecifyApiResponse',
  'controllers-should-supply-api-tags':
    'controllerDecoratedHasApiTags/controllerDecoratedHasApiTags',
  // cspell:disable-next-line
  'injectable-should-be-provided': 'injectablesShouldBeProvided/injectableShouldBeProvided',
  'provided-injected-should-match-factory-parameters':
    'providerInjectedShouldMatchFactory/ProviderInjectedShouldMatchFactory',
  'validated-non-primitive-property-needs-type-decorator':
    'validateNonPrimitiveNeedsTypeDecorator/validateNonPrimitiveNeedsDecorators',
  'validation-pipe-should-use-forbid-unknown':
    'shouldSpecifyForbidUnknownValues/shouldSpecifyForbidUnknownValuesRule',
};

export default definePluginMetadata('nestjs', {
  configs: [
    'nestJs', // eslint-disable-line case-police/string-check -- Preserve the public option name
  ],
  locations: {
    repoUrl: 'https://github.com/darraghoriordan/eslint-plugin-nestjs-typed',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => {
      const camelCasedRuleName = ruleNameToCamelCase(ruleName);
      const fileName = RULE_FILE_PATHS[ruleName] || `${camelCasedRuleName}/${camelCasedRuleName}`;
      return {
        docs: `${repoUrl}/blob/HEAD/src/docs/rules/${ruleName}.md`,
        source: `${repoUrl}/blob/${ref}/src/rules/${fileName}.ts`,
        published: `dist/rules/${fileName}.js`,
      };
    },
  },
  suggestedPrefix: [
    '@darraghor/nestjs-typed',
    'more concise and convenient to use; `@` feels redundant',
  ],
  rules: {
    'all-properties-have-explicit-defined': {requiresTypeInfo: true},
    'api-enum-property-best-practices': {requiresTypeInfo: true},
    'api-method-should-specify-api-operation': {disableInCodeBlocks: 'tooStrict'},
    'api-method-should-specify-api-response': {disableInCodeBlocks: 'tooStrict'},
    'api-methods-should-be-guarded': {disableInCodeBlocks: 'runtimeOnly'},
    'api-property-matches-property-optionality': {disableInCodeBlocks: 'tooStrict'},
    'api-property-returning-array-should-set-array': {disableInCodeBlocks: 'tooStrict'},
    'api-property-should-have-api-extra-models': {disableInCodeBlocks: 'tooStrict'},
    'controllers-should-supply-api-tags': {disableInCodeBlocks: 'tooStrict'},
    'forward-ref-injection-should-use-wrapper-type': {
      requiresTypeInfo: [true, 'does nothing without the compiler options instead of throwing'],
    },
    'injectable-should-be-provided': {disableInCodeBlocks: 'imports'},
    'sort-module-metadata-arrays': {stylistic: true},
    'swagger-file-upload-should-be-documented': {disableInCodeBlocks: 'tooStrict'},
    'uploaded-file-should-be-validated': {disableInCodeBlocks: 'runtimeOnly'},
    'use-dependency-injection': {disableInCodeBlocks: 'tooStrict'},
    'validated-non-primitive-property-needs-type-decorator': {requiresTypeInfo: true},
  },
});
