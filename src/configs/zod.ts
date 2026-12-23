import {satisfies} from 'verkit';
import {ERROR, OFF, WARNING} from '../constants';
import type {SetRequired} from '../types';
import {allUnionMembers} from '../utils';
import {resolveAllowedValues} from './shared';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * of [`eslint-plugin-zod`](https://npmx.dev/eslint-plugin-zod),
 * [`eslint-plugin-zod-mini`](https://npmx.dev/eslint-plugin-zod-mini) and
 * [`eslint-plugin-zod-core`](https://npmx.dev/eslint-plugin-zod-core) plugins that will be assigned
 * to the `zod`, `zod-mini` and `zod-core` properties of the `settings` flat config option
 * respectively
 */
export interface ZodPluginSettings {
  /**
   * Modules the rules treat as Zod, in addition to its own ones:
   * - module name: the module re-exports everything Zod exports;
   * - object: the module exports the Zod namespace under the name specified in `export`
   * (`'default'` for the default export).
   *
   * Matched against the import path as written, so prefer path aliases to relative paths.
   * Listing a module twice or one of Zod's own modules is a fatal error
   * @see https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/README.md#importsources
   * @example ['~/lib/zod', {source: '@hono/zod-openapi', export: 'z'}]
   */
  importSources?: readonly (string | {source: string; export?: string})[];
}

type ZodObjectSchemaType = (GetRuleOptions<
  'zod',
  'consistent-object-schema-type'
>['allow'] & {})[number];

type ZodSchemaCompiler = 'zodCompilerPackage' | 'zodCompileBuiltIn';

interface MiniSubConfigOptions<ExtraPlugins extends ExtraPluginsType> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  'zod-mini'
> {
  /**
   * Same as the respective option of the parent config.
   *
   * Affected rule:
   * - [`zod-mini/consistent-object-schema-type`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-object-schema-type.md)
   * @default // inherited from the respective option of the parent config
   */
  allowedObjectSchemaTypes?: ArrayOrBooleanRecord<ZodObjectSchemaType>;

  /**
   * Same as the respective option of the parent config, except that default import can't be
   * enforced: `'default'` inherited from the parent config is treated as `true`.
   *
   * Affected rule:
   * - [`zod-mini/consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-import.md)
   * @default // inherited from the respective option of the parent config
   */
  enforceConsistentImport?: boolean | GetRuleOptions<'zod-mini', 'consistent-import'>['syntax'];

  /**
   * Same as the respective option of the parent config.
   * `true` is the same as not specifying the option.
   *
   * Affected rules:
   * - [`zod-mini/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-dynamic-schema-value.md)
   * - [`zod-mini/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-function-scoped-schema.md)
   * @default // inherited from the respective option of the parent config
   */
  schemaCompiler?: ZodSchemaCompiler | boolean;

  /**
   * Same as the respective option of the parent config.
   *
   * Affected rule:
   * - [`zod-mini/consistent-schema-var-name`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-schema-var-name.md)
   * @default // inherited from the respective option of the parent config
   */
  schemaVariableName?: boolean | string | GetRuleOptions<'zod-mini', 'consistent-schema-var-name'>;
}

interface CoreSubConfigOptions<ExtraPlugins extends ExtraPluginsType> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  'zod-core'
> {
  /**
   * Same as the respective option of the parent config, except that only namespace import
   * (`import * as core from 'zod/v4/core'`) can be enforced, since `zod/v4/core` has no `z` export.
   * `'named'` and `'default'` inherited from the parent config are treated as `true`.
   *
   * Affected rule:
   * - [`zod-core/consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/consistent-import.md)
   * @default // inherited from the respective option of the parent config
   */
  enforceConsistentImport?: boolean | GetRuleOptions<'zod-core', 'consistent-import'>['syntax'];
}

/**
 * An ESLint plugin to enforce best practices when using Zod.
 *
 * **Officially only supports zod v4**, but a good portion of its rules also apply to zod v3.
 * The rules that only make sense for zod v4 are automatically disabled when zod v3 is detected.
 *
 * 📁 Default `files`: all files
 */
export interface ZodEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'zod'> {
  /**
   * Specify which object schema types will be allowed.
   * - If object is used, it will be merged with the default value.
   * - Disallowing all types, including with an empty array, will be ignored.
   *
   * ⚠️ The option value will propagate to the option of the same name in `mini` sub-config, unless
   * explicitly overridden there.
   *
   * Affected rule:
   * - [`zod/consistent-object-schema-type`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-object-schema-type.md)
   * @default {object: true, looseObject: true, strictObject: true}
   */
  allowedObjectSchemaTypes?: ArrayOrBooleanRecord<ZodObjectSchemaType>;

  /**
   * Enforce zod array style:
   * - `'function'`: `z.array(z.string())`
   * - `'method'`: `z.string().array()`
   * - `true`: same as the default value
   * - `false`: not enforced
   *
   * Affected rule:
   * - [`zod/array-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/array-style.md)
   * @default 'method'
   */
  arrayStyle?: boolean | GetRuleOptions<'zod', 'array-style'>['style'];

  /**
   * Rules for [`zod/v4/core`](https://zod.dev/packages/core).
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config unless any of these
   * properties is specified
   *
   * 🧩 Main plugin: [`eslint-plugin-zod-core`](https://npmx.dev/eslint-plugin-zod-core)
   * ([docs](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/README.md))
   *
   * Inherits `enforceConsistentImport` from the parent config; pass an object to override
   * @default true
   */
  configCore?: boolean | CoreSubConfigOptions<ExtraPlugins>;

  /**
   * Rules for [`zod/mini`](https://zod.dev/packages/mini).
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config unless any of these
   * properties is specified
   *
   * 🧩 Main plugin: [`eslint-plugin-zod-mini`](https://npmx.dev/eslint-plugin-zod-mini)
   * ([docs](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/README.md))
   *
   * Inherits `allowedObjectSchemaTypes`, `enforceConsistentImport`, `schemaCompiler` and
   * `schemaVariableName` from the parent config; pass an object to override
   * @default true
   */
  configMini?: boolean | MiniSubConfigOptions<ExtraPlugins>;

  /**
   * Enforces either namespace import of zod (`import * as z from 'zod'`), named import
   * (`import { z } from 'zod'`) or default import (`import z from 'zod'`).
   *
   * By default, namespace import is enforced.
   *
   * ⚠️ The option value will propagate to the option of the same name in `zod/core` and
   * `zod/mini` sub-configs, unless explicitly overridden there.
   * `mini` sub-config gets `true` instead of `'default'`, and `core` sub-config gets `true` instead
   * of `'named'` and `'default'`.
   *
   * Affected rule:
   * - [`zod/consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-import.md)
   * @default true
   */
  enforceConsistentImport?: boolean | GetRuleOptions<'zod', 'consistent-import'>['syntax'];

  /**
   * Zod schema compiler used in the project, enabling the rules that help it compile more schemas:
   * - `'zodCompilerPackage'`: [`zod-compiler`](https://npmx.dev/zod-compiler) package, enables
   * `zod/no-dynamic-schema-value`;
   * - `'zodCompileBuiltIn'`: Zod's own [compiler](https://zod.dev/compile) used via
   * `import 'zod/compile'` or `z.compile()`, enables `zod/no-function-scoped-schema`;
   * - `true`: same as not specifying the option;
   * - `false`: none of the rules are enabled.
   *
   * ⚠️ The option value will propagate to the option of the same name in `mini` sub-config, unless
   * explicitly overridden there.
   *
   * Affected rules:
   * - [`zod/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-dynamic-schema-value.md)
   * - [`zod/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-function-scoped-schema.md)
   * @default false
   * @default 'zodCompilerPackage' // if `zod-compiler` package is installed
   */
  schemaCompiler?: ZodSchemaCompiler | boolean;

  /**
   * Enforces a consistent naming convention for Zod schema variables by requiring them to start
   * and/or end with a specified string.
   *
   * Possible values:
   * - Not provided or `true`: enforces that schema variable names end with `Zod`;
   * - string: enforces that schema variable names end with the provided string;
   * - object: enforces that schema variable names follow the provided naming convention;
   * - `false`: does not enforce anything.
   *
   * ⚠️ The option value will propagate to the option of the same name in `mini` sub-config, unless
   * explicitly overridden there.
   *
   * Affected rule:
   * - [`zod/consistent-schema-var-name`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-schema-var-name.md)
   * @default 'Zod'
   */
  schemaVariableName?: boolean | string | GetRuleOptions<'zod', 'consistent-schema-var-name'>;
}

const resolveConsistentImportOptions = <Syntax extends string>(userOptions: {
  enforceConsistentImport: boolean | Syntax;
}) => {
  const {enforceConsistentImport} = userOptions;

  const severity = enforceConsistentImport === false ? OFF : ERROR;
  const options: [] | [{syntax: Syntax}] =
    typeof enforceConsistentImport === 'string' ? [{syntax: enforceConsistentImport}] : [];

  return [severity, options] as const;
};

const ALL_ZOD_OBJECT_SCHEMA_TYPES = allUnionMembers<ZodObjectSchemaType, {readonly: true}>()([
  'object',
  'looseObject',
  'strictObject',
]);

const resolveConsistentObjectSchemaTypeOptions = (
  userOptions: Pick<ZodEslintConfigOptions, 'allowedObjectSchemaTypes'>,
) => {
  const allowedObjectSchemaTypes = resolveAllowedValues(
    userOptions.allowedObjectSchemaTypes,
    ALL_ZOD_OBJECT_SCHEMA_TYPES,
  );

  const options: GetRuleOptions<'zod', 'consistent-object-schema-type', 'all'> =
    allowedObjectSchemaTypes ? [{allow: allowedObjectSchemaTypes}] : [];

  return [allowedObjectSchemaTypes ? ERROR : OFF, options] as const;
};

const resolveSchemaCompiler = (
  schemaCompiler: ZodSchemaCompiler | boolean | undefined,
  schemaCompilerDefault: ZodSchemaCompiler | false,
) => (schemaCompiler == null || schemaCompiler === true ? schemaCompilerDefault : schemaCompiler);

const DEFAULT_SCHEMA_VARIABLE_NAME = 'Zod';

const resolveConsistentSchemaVarNameOptions = (
  userOptions: Pick<
    SetRequired<ZodEslintConfigOptions, 'schemaVariableName'>,
    'schemaVariableName'
  >,
) => {
  const {schemaVariableName} = userOptions;

  const severity = schemaVariableName ? ERROR : OFF;
  const schemaNameOptions: GetRuleOptions<'zod', 'consistent-schema-var-name', 'all'> =
    schemaVariableName
      ? [
          typeof schemaVariableName === 'object'
            ? schemaVariableName
            : {
                after:
                  typeof schemaVariableName === 'string'
                    ? schemaVariableName
                    : DEFAULT_SCHEMA_VARIABLE_NAME,
              },
        ]
      : [];

  return [severity, schemaNameOptions] as const;
};

export default defineUnConfig<ZodEslintConfigOptions>('zod', {
  enabledBy: {package: 'zod@^3||^4'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    arrayStyle: true,
    configCore: true,
    configMini: true,
    enforceConsistentImport: true,
    schemaVariableName: DEFAULT_SCHEMA_VARIABLE_NAME,
  });

  const zodPackageVersions = context.packagesInfo.zod?.versions;
  const {arrayStyle, configCore, configMini} = optionsResolved;

  const severityForRulesOnlyForV4 = (zodPackageVersions?.major ?? 4) >= 4 ? ERROR : OFF;
  // `.validate()` added in v4.6
  const severityForPreferValidate =
    zodPackageVersions == null || satisfies(zodPackageVersions.full, '>=4.6') ? ERROR : OFF;
  // Before v4.3, most methods reshaping an object schema drop its refinements instead of throwing
  const severityForNoReshapeOnRefinedObject =
    zodPackageVersions == null || satisfies(zodPackageVersions.full, '>=4.3') ? ERROR : OFF;

  const schemaCompiler = resolveSchemaCompiler(
    optionsResolved.schemaCompiler,
    context.packagesInfo['zod-compiler'] ? 'zodCompilerPackage' : false,
  );

  const configBuilder = context.createConfigBuilder(optionsResolved, 'zod');

  // Legend:
  // 🟢 - in `recommended` and `strict`
  // 🔵 - in `strict` only
  // 🎨 - in `stylistic`

  configBuilder
    ?.addConfig([
      'zod',
      {
        settings: {
          zod: context.getPluginSettings('zod'),
        },
      },
    ])
    .addRule(
      'array-style',
      arrayStyle ? ERROR : OFF,
      arrayStyle ? [{style: arrayStyle === true ? 'method' : arrayStyle}] : [],
    ) // 🎨
    .addRule('consistent-import', ...resolveConsistentImportOptions(optionsResolved)) // 🟢
    .addRule('consistent-import-source', OFF) // 🎨
    .addRule('consistent-object-property-key-style', OFF)
    .addRule(
      'consistent-object-schema-type',
      ...resolveConsistentObjectSchemaTypeOptions(optionsResolved),
    )
    .addRule('consistent-schema-output-type-style', ERROR) // 🎨
    .addRule(
      'consistent-schema-var-name',
      ...resolveConsistentSchemaVarNameOptions(optionsResolved),
    ) // 🟢
    .addRule('no-any-schema', WARNING) /** @aka no-any (before 2.0.0) */ // 🟢
    .addRule('no-coerce-boolean', ERROR) // 🟢
    .addRule('no-conflicting-checks', ERROR) // 🟢
    .addRule('no-duplicate-schema-methods', ERROR) // 🟢
    .addRule('no-duplicate-union-members', ERROR) // 🟢
    .addRule('no-dynamic-schema-value', schemaCompiler === 'zodCompilerPackage' ? ERROR : OFF) // 🔵
    .addRule('no-empty-custom-schema', ERROR) // 🟢
    .addRule('no-function-scoped-schema', schemaCompiler === 'zodCompileBuiltIn' ? ERROR : OFF) // 🔵
    .addRule('no-native-enum', severityForRulesOnlyForV4) // 🟢
    // `.int()` added in v4
    .addRule('no-number-schema-with-finite', severityForRulesOnlyForV4) // 🟢
    .addRule('no-number-schema-with-int', severityForRulesOnlyForV4) // 🟢
    .addRule('no-number-schema-with-is-finite', severityForRulesOnlyForV4) // 🟢
    .addRule('no-number-schema-with-is-int', severityForRulesOnlyForV4) // 🟢
    .addRule('no-number-schema-with-safe', severityForRulesOnlyForV4) // 🟢
    .addRule('no-number-schema-with-step', severityForRulesOnlyForV4) // 🟢
    .addRule('no-optional-and-default-together', ERROR) // 🟢
    .addRule('no-promise-schema', severityForRulesOnlyForV4) // 🟢
    .addRule('no-reshape-on-refined-object', severityForNoReshapeOnRefinedObject) // 🟢
    .addRule('no-schema-with-is-nullable', severityForRulesOnlyForV4) // 🟢
    .addRule('no-schema-with-is-optional', severityForRulesOnlyForV4) // 🟢
    .addRule('no-throw-in-refine', ERROR) // 🟢
    .addRule('no-transform-in-record-key', ERROR) // 🟢
    .addRule('no-unknown-schema', OFF) // 🔵
    .addRule('no-unnecessary-readonly', ERROR) // 🔵
    .addRule('prefer-enum-over-literal-union', ERROR) // 🎨
    .addRule('prefer-loose-object', severityForRulesOnlyForV4) // 🎨
    .addRule('prefer-map-set-size-over-min-max', ERROR) // 🎨
    // `.meta()` added in v4
    .addRule('prefer-meta', severityForRulesOnlyForV4) // 🎨
    .addRule('prefer-meta-last', ERROR) // 🎨
    .addRule('prefer-nullish', ERROR) // 🎨
    .addRule('prefer-strict-object', severityForRulesOnlyForV4) // 🎨
    .addRule('prefer-string-length-over-min-max', ERROR) // 🎨
    .addRule('prefer-string-schema-with-trim', OFF) // 🎨
    .addRule('prefer-top-level-string-formats', severityForRulesOnlyForV4) // 🟢
    .addRule('prefer-trim-before-string-length-checks', ERROR) // 🔵
    // Note: not considered stylistic because may change types
    .addRule('prefer-tuple-over-array-length', ERROR) // 🎨
    .addRule('prefer-validate', severityForPreferValidate) // 🎨
    .addRule('require-brand-type-parameter', ERROR) // 🟢
    .addRule('require-error-message', ERROR) // 🟢
    .addRule('schema-error-property-style', OFF) // 🎨
    .addRule('union-intersection-style', ERROR) // 🎨
    .enableConfigTesterForPlugin('zod')
    .addOverrides();

  const optionsMiniResolved = assignDefaults(configMini, {
    // `zod-mini/consistent-import` has no `default` syntax
    enforceConsistentImport:
      optionsResolved.enforceConsistentImport === 'default'
        ? true
        : optionsResolved.enforceConsistentImport,
  });
  optionsMiniResolved.allowedObjectSchemaTypes ||= optionsResolved.allowedObjectSchemaTypes;
  const miniSchemaVariableName =
    optionsMiniResolved.schemaVariableName ?? optionsResolved.schemaVariableName;
  const miniSchemaCompiler = resolveSchemaCompiler(
    optionsMiniResolved.schemaCompiler,
    schemaCompiler,
  );

  const configBuilderMini = context.createConfigBuilder(configMini, 'zod-mini');

  configBuilderMini
    ?.addConfig([
      'zod/mini',
      {
        inheritFilesAndIgnoresFrom: optionsResolved,
        settings: {
          'zod-mini': context.getPluginSettings('zod-mini'),
        },
      },
    ])
    .addRule('consistent-import', ...resolveConsistentImportOptions(optionsMiniResolved)) // 🟢
    .addRule('consistent-import-source', OFF) // 🎨
    .addRule('consistent-object-property-key-style', OFF)
    .addRule(
      'consistent-object-schema-type',
      ...resolveConsistentObjectSchemaTypeOptions(optionsMiniResolved),
    ) // 🎨
    .addRule('consistent-schema-output-type-style', ERROR) // 🎨
    .addRule(
      'consistent-schema-var-name',
      ...resolveConsistentSchemaVarNameOptions({schemaVariableName: miniSchemaVariableName}),
    ) // 🟢
    .addRule('no-any-schema', WARNING) // 🟢
    .addRule('no-coerce-boolean', ERROR) // 🟢
    .addRule('no-conflicting-checks', ERROR) // 🟢
    .addRule('no-duplicate-schema-methods', ERROR) // 🟢
    .addRule('no-duplicate-union-members', ERROR) // 🟢
    .addRule('no-dynamic-schema-value', miniSchemaCompiler === 'zodCompilerPackage' ? ERROR : OFF) // 🔵
    .addRule('no-empty-custom-schema', ERROR) // 🟢
    .addRule('no-function-scoped-schema', miniSchemaCompiler === 'zodCompileBuiltIn' ? ERROR : OFF) // 🔵
    .addRule('no-native-enum', severityForRulesOnlyForV4) // 🟢
    .addRule('no-promise-schema', severityForRulesOnlyForV4) // 🟢
    .addRule('no-reshape-on-refined-object', severityForNoReshapeOnRefinedObject) // 🟢
    .addRule('no-throw-in-refine', ERROR) // 🟢
    .addRule('no-transform-in-record-key', ERROR) // 🟢
    .addRule('no-unknown-schema', OFF) // 🔵
    .addRule('no-unnecessary-readonly', ERROR) // 🔵
    .addRule('prefer-enum-over-literal-union', ERROR) // 🎨
    .addRule('prefer-map-set-size-over-min-max', ERROR) // 🎨
    .addRule('prefer-meta', ERROR) // 🎨
    .addRule('prefer-nullish', ERROR) // 🎨
    .addRule('prefer-string-length-over-min-max', ERROR) // 🎨
    // Note: not considered stylistic because may change types
    .addRule('prefer-tuple-over-array-length', ERROR) // 🎨
    .addRule('prefer-validate', severityForPreferValidate) // 🎨
    .addRule('require-brand-type-parameter', ERROR) // 🟢
    .addRule('require-error-message', ERROR) // 🟢
    .addRule('schema-error-property-style', OFF) // 🎨
    .enableConfigTesterForPlugin('zod-mini')
    .addOverrides();

  const optionsCoreResolved = assignDefaults(configCore, {
    // `zod/v4/core` has no `z` export, so the namespace import is the only one to enforce
    enforceConsistentImport:
      typeof optionsResolved.enforceConsistentImport === 'string' ||
      optionsResolved.enforceConsistentImport,
  });

  const configBuilderCore = context.createConfigBuilder(configCore, 'zod-core');

  configBuilderCore
    ?.addConfig([
      'zod/core',
      {
        inheritFilesAndIgnoresFrom: optionsResolved,
        settings: {
          'zod-core': context.getPluginSettings('zod-core'),
        },
      },
    ])
    .addRule('consistent-import', ...resolveConsistentImportOptions(optionsCoreResolved)) // 🟢
    .addRule('consistent-schema-output-type-style', ERROR)
    .addRule('no-duplicate-union-members', ERROR) // 🟢
    .addRule('prefer-validate', severityForPreferValidate)
    .enableConfigTesterForPlugin('zod-core')
    .addOverrides();
});
