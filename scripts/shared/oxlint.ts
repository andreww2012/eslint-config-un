import {createRequire} from 'node:module';
import os from 'node:os';
import pathe from 'pathe';
import {jsonParseSafe} from 'utilery';
import {exec} from 'utilery/server';
import type {OxlintNativeTypeAwareRules, PluginMetadata} from '../../src/plugins/shared';

const require = createRequire(import.meta.url);

/**
 * The path of the oxlint binary installed for this repository
 */
export const OXLINT_BIN_PATH = pathe.join(
  pathe.dirname(require.resolve('oxlint/package.json')),
  'bin/oxlint',
);

// oxlint only looks for it in the project, which the fixtures are outside of. It starts the file
// as a program, so this is the native binary the package wraps, as Windows can't start a JS file
const TYPE_AWARE_LINTER_PATH = createRequire(
  require.resolve('oxlint-tsgolint/package.json'),
).resolve(
  `@oxlint-tsgolint/${process.platform}-${process.arch}/tsgolint${process.platform === 'win32' ? '.exe' : ''}`,
);

const TSX_LOADER_URL = import.meta.resolve('tsx/esm');

/**
 * The environment to run the linters in, with which their config files can import TypeScript
 * modules, and oxlint finds the type-aware linter installed for this repository
 */
export const getLinterProcessEnv = () => ({
  ...process.env,
  NODE_OPTIONS: `--import ${TSX_LOADER_URL}`,
  OXLINT_TSGOLINT_PATH: TYPE_AWARE_LINTER_PATH,
});

/**
 * What `oxlint --format json` prints
 */
interface OxlintJsonOutput {
  diagnostics?: {
    message: string;
    code?: string;
    filename: string;
    labels?: {span: {line: number; column: number}}[];
  }[];
}

/**
 * Parses what `oxlint --format json` prints after anything the rules print themselves.
 * Returns the output as is when it is not JSON
 */
export const parseOxlintJsonOutput = (stdout: string) =>
  jsonParseSafe<OxlintJsonOutput | string>(
    stdout.slice(stdout.lastIndexOf('{', stdout.indexOf('"diagnostics"'))),
  );

const DIAGNOSTIC_CODE_REGEX = /^(?<plugin>[^(]+)\((?<rule>.+)\)$/;

/**
 * Returns the `plugin/rule` name of the rule an oxlint diagnostic with the given code comes from,
 * if any
 */
export const getOxlintDiagnosticRuleId = (code: string | undefined) => {
  // The code is `plugin(rule)`
  const groups = code == null ? undefined : DIAGNOSTIC_CODE_REGEX.exec(code)?.groups;
  return groups ? `${groups['plugin']}/${groups['rule']}` : undefined;
};

/**
 * A native rule of oxlint, as `oxlint --rules --format json` lists it
 */
export interface OxlintNativeRule {
  scope: string;
  value: string;
  type_aware: boolean;
  fix: string;
}

/**
 * Returns the native rules of oxlint, as `oxlint --rules` lists them
 */
export const readOxlintNativeRules = async () => {
  const {stdout} = await exec(process.execPath, [OXLINT_BIN_PATH, '--rules', '--format', 'json'], {
    // Outside this repository, so that oxlint does not load its config, which the list does not
    // depend on
    spawnOptions: {cwd: os.tmpdir()},
  });
  const rules = jsonParseSafe<OxlintNativeRule[] | string>(stdout);
  if (typeof rules === 'string') {
    throw new TypeError(`\`oxlint --rules\` printed something else than JSON: ${rules}`);
  }

  return rules;
};

/**
 * Returns the rules strictly requiring type information that oxlint runs as its own type-aware
 * rules, keyed by the prefixes of the plugins whose metadata names a plugin of oxlint
 */
export const resolveOxlintNativeTypeAwareRules = (
  plugins: readonly {prefix: string; metadata: Pick<PluginMetadata, 'oxlintNativePlugin'>}[],
  rulesRequiringTypeInfo: readonly {prefix: string; ruleName: string; value: unknown}[],
  nativeRules: readonly OxlintNativeRule[],
) => {
  const strictlyTypedRules = Map.groupBy(
    rulesRequiringTypeInfo.filter(({value}) => value === true),
    ({prefix}) => prefix,
  );
  const nativeTypeAwareRules = nativeRules.filter(({type_aware: isTypeAware}) => isTypeAware);
  return Object.fromEntries(
    plugins.flatMap(({prefix, metadata: {oxlintNativePlugin}}) => {
      const pluginRules = new Set(strictlyTypedRules.get(prefix)?.map(({ruleName}) => ruleName));
      const rules = Object.fromEntries(
        nativeTypeAwareRules.flatMap(({scope, value, fix}) => {
          // The kinds of fixes `oxlint --fix` applies, unlike suggestions and dangerous fixes
          const fixKindParts = new Set(fix.split('_'));
          return scope === oxlintNativePlugin && pluginRules.has(value)
            ? [
                [
                  value,
                  {
                    isFixable: fixKindParts.has('fix') && !fixKindParts.has('dangerous'),
                  },
                ] as const,
              ]
            : [];
        }),
      );
      return oxlintNativePlugin == null || Object.keys(rules).length === 0
        ? []
        : [[prefix, {plugin: oxlintNativePlugin, rules} satisfies OxlintNativeTypeAwareRules]];
    }),
  );
};

/**
 * Returns the type-aware rules of oxlint in the plugins of oxlint that no plugin metadata names
 */
export const findUnclaimedOxlintNativeTypeAwareRules = (
  plugins: readonly {metadata: Pick<PluginMetadata, 'oxlintNativePlugin'>}[],
  nativeRules: readonly OxlintNativeRule[],
) => {
  const claimedPlugins = new Set(plugins.map(({metadata}) => metadata.oxlintNativePlugin));
  return nativeRules.flatMap(({scope, value, type_aware: isTypeAware}) =>
    isTypeAware && !claimedPlugins.has(scope) ? `${scope}/${value}` : [],
  );
};
