import type {ImportIntegrityPluginSettings} from '../configs/import-integrity';
import type {EslintFullRuleName} from '../eslint/eslint-types';
import {type BuiltinReplacedRules, RULES_WITH_BUILTIN_REPLACEMENT} from '../plugins.gen';
import {mapValues} from '../utils';
import {type RuleReplacementRequests, toReplacementRequests} from './rule-replacements';
import type {EslintConfigUnOptions} from './shared';

/**
 * Returns the settings with `packageRootDir` defaulted to the project directory, unless they are in
 * the monorepo form
 */
// The plugin rejects `packageRootDir` in the monorepo form
export const withDefaultPackageRootDirectory = (
  settings: ImportIntegrityPluginSettings | undefined,
  projectDirectory: string,
): ImportIntegrityPluginSettings =>
  settings && 'monorepoRootDir' in settings
    ? settings
    : {packageRootDir: projectDirectory, ...settings};

type RuleNameInPlugin<Name extends EslintFullRuleName, Prefix extends string> =
  Name extends EslintFullRuleName<Prefix, infer RuleName> ? RuleName : never;

/**
 * The `import` rules `useImportIntegrity` can replace
 */
export type ImportPluginReplaceableRules = RuleNameInPlugin<BuiltinReplacedRules, 'import'>;

/**
 * Returns the rule replacements `useImportIntegrity` enables, keyed by the plugin prefix: every
 * built-in replacement of an `import` rule, except the ones `replaceRules` turns off
 */
export const getImportIntegrityRuleReplacements = (
  useImportIntegrity: EslintConfigUnOptions['useImportIntegrity'],
): Partial<Record<string, RuleReplacementRequests>> => {
  if (!useImportIntegrity) {
    return {};
  }

  const replaceRules: Partial<Record<string, boolean>> =
    (typeof useImportIntegrity === 'object' && useImportIntegrity.replaceRules) || {};
  return {
    import: toReplacementRequests(
      mapValues(
        RULES_WITH_BUILTIN_REPLACEMENT['import'] || {},
        (_replacement, ruleName) => replaceRules[ruleName] !== false,
      ),
      'option:useImportIntegrity',
    ),
  };
};
