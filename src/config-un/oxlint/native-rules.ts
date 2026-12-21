// cspell:ignore tsrs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import * as findUp from 'empathic/find';
import type {JSONSchema4} from 'json-schema';
import {allKeyed, readAndParseJson} from '../../utils';
import {resolvePackageJsonPath} from '../../utils/package-detection';
import {createEslintRuleOptionsResolver, describeEslintOptionsError} from './eslint-rule-options';

// The executables of `tsrs` and `oxlint-tsgolint` that oxlint looks for. On Windows, these are the
// shims of package managers, which write the extension in either case
const TYPE_AWARE_LINTER_FILE_NAMES: readonly string[] = ['tsrs-lint', 'tsgolint'].flatMap((name) =>
  process.platform === 'win32'
    ? ['cmd', 'CMD', 'exe'].map((extension) => `${name}.${extension}`)
    : name,
);

// oxlint runs the type-aware linter at this path instead of looking for one in the project
const TYPE_AWARE_LINTER_PATH_ENV_VARIABLE = 'OXLINT_TSGOLINT_PATH';

/**
 * Whether oxlint has a type-aware linter to run its own type-aware rules with
 */
export const isTypeAwareLinterInstalled = () =>
  // oxlint only looks where the variable points, and says so itself when nothing is there
  process.env[TYPE_AWARE_LINTER_PATH_ENV_VARIABLE] != null ||
  // oxlint looks in the directories of the executables of the packages installed in the project and
  // in its parent directories, then in `PATH`
  findUp.any(
    TYPE_AWARE_LINTER_FILE_NAMES.map((fileName) => path.join('node_modules', '.bin', fileName)),
    {cwd: process.cwd()},
  ) != null ||
  (process.env['PATH'] || '')
    .split(path.delimiter)
    .some(
      (directory) =>
        directory.length > 0 &&
        TYPE_AWARE_LINTER_FILE_NAMES.some((fileName) =>
          fs.existsSync(path.join(directory, fileName)),
        ),
    );

const SCHEMA_REF_PREFIX = '#/definitions/';

const CONFIG_SCHEMA_FILE_NAME = 'configuration_schema.json';

/**
 * Returns the schema of the options of the rule in the schema of the oxlint config, `null` if the
 * schema has no entry for the rule
 */
const getRuleOptionsSchema = (configSchema: JSONSchema4 | null, ruleName: string) => {
  const definitions = configSchema?.definitions || {};
  const resolveRef = (schema: JSONSchema4 | undefined): JSONSchema4 | undefined =>
    schema?.$ref?.startsWith(SCHEMA_REF_PREFIX)
      ? resolveRef(definitions[schema.$ref.slice(SCHEMA_REF_PREFIX.length)])
      : schema;
  const ruleSchema = resolveRef(definitions['OxlintRules'])?.properties?.[ruleName];
  if (!ruleSchema) {
    return null;
  }

  // A rule taking options also accepts an array of the severity and the options
  const {items, maxItems} =
    (ruleSchema.anyOf || [ruleSchema]).find(({type}) => type === 'array') || {};
  return Array.isArray(items)
    ? ({
        type: 'array',
        items: items.slice(1),
        ...(maxItems != null && {maxItems: maxItems - 1}),
        definitions,
      } satisfies JSONSchema4)
    : [];
};

/**
 * Returns a function telling why oxlint would refuse the options of its own rule, `null` if it
 * accepts them or if its schema can't be read
 */
export const createNativeRuleOptionsChecker = async () => {
  const oxlintPackageJsonPath = resolvePackageJsonPath('oxlint');
  const {configSchema, resolveEslintRuleOptions} = await allKeyed({
    configSchema: oxlintPackageJsonPath
      ? readAndParseJson<JSONSchema4>(
          new URL(
            CONFIG_SCHEMA_FILE_NAME,
            typeof oxlintPackageJsonPath === 'string'
              ? url.pathToFileURL(oxlintPackageJsonPath)
              : oxlintPackageJsonPath,
          ),
        )
      : null,
    // ESLint checks the options against the same JSON schema oxlint does
    resolveEslintRuleOptions: createEslintRuleOptionsResolver(),
  });

  return (ruleName: string, options: readonly unknown[]) => {
    const optionsSchema = getRuleOptionsSchema(configSchema, ruleName);
    if (!optionsSchema) {
      return null;
    }

    try {
      resolveEslintRuleOptions({meta: {schema: optionsSchema}, create: () => ({})}, options);
      return null;
    } catch (error) {
      return describeEslintOptionsError(error);
    }
  };
};
