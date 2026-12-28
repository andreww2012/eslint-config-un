import {ERROR, GLOB_TS, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [NestJS](https://nestjs.com) specific rules.
 *
 * The rules about [Swagger](https://docs.nestjs.com/openapi/introduction) decorators are only
 * enabled if `@nestjs/swagger` package is installed.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])ts</code>
 */
export interface NestJsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'nestjs'> {}

export default defineUnConfig<NestJsEslintConfigOptions>(
  // eslint-disable-next-line case-police/string-check -- Preserve the public option name
  'nestJs',
  {
    enabledBy: {package: '@nestjs/core'},
  },
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'nestjs');

  const swaggerRulesSeverity = context.packagesInfo['@nestjs/swagger'] == null ? OFF : ERROR;

  // Legend:
  // 🔴 - NOT in recommended

  configBuilder
    ?.addConfig([
      'nest-js',
      {
        filesDefault: [GLOB_TS],
      },
    ])
    .markCategory('Nest Modules and Dependency Injection')
    .addRule('injectable-should-be-provided', ERROR)
    .addRule('provided-injected-should-match-factory-parameters', ERROR)
    .addRule('use-dependency-injection', OFF) // 🔴
    .addRule('use-injectable-provided-token', ERROR)
    .markCategory('Nest Swagger')
    .addRule('api-enum-property-best-practices', swaggerRulesSeverity)
    .addRule('api-method-should-specify-api-operation', swaggerRulesSeverity)
    .addRule('api-method-should-specify-api-response', swaggerRulesSeverity)
    .addRule('api-operation-summary-description-capitalized', swaggerRulesSeverity)
    .addRule('api-property-matches-property-optionality', swaggerRulesSeverity)
    .addRule('api-property-returning-array-should-set-array', swaggerRulesSeverity)
    .addRule('api-property-should-have-api-extra-models', swaggerRulesSeverity)
    .addRule('controllers-should-supply-api-tags', swaggerRulesSeverity)
    .addRule('swagger-file-upload-should-be-documented', swaggerRulesSeverity)
    .markCategory('Preventing bugs')
    .addRule('all-properties-are-whitelisted', ERROR)
    .addRule('all-properties-have-explicit-defined', ERROR)
    .addRule('forward-ref-injection-should-use-wrapper-type', ERROR)
    .addRule('no-duplicate-decorators', ERROR)
    .addRule('param-decorator-name-matches-route-param', ERROR)
    .addRule('uploaded-file-should-be-validated', ERROR)
    .addRule('validate-nested-of-array-should-set-each', ERROR)
    .addRule('validated-non-primitive-property-needs-type-decorator', ERROR)
    .addRule('validation-pipe-should-use-forbid-unknown', ERROR) // Renamed from `should-specify-forbid-unknown-values` in v7.0.0
    .markCategory('Security')
    .addRule('api-methods-should-be-guarded', OFF) // 🔴
    .markCategory('Code Consistency')
    .addRule('sort-module-metadata-arrays', OFF) // 🔴
    .addRule('use-correct-endpoint-naming-convention', OFF) // 🔴
    .enableConfigTesterForPlugin('nestjs')
    .addOverrides();
});
