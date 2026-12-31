import {createDocsCategoryCategorization} from './docs-category';
import {e18eRuleCategorization} from './e18e';
import {fioriToolsRuleCategorization} from './fiori-tools';
import {pnpmRuleCategorization} from './pnpm';
import type {PluginRuleCategorizations} from './shared';
import {typeAwareRuleCategorization} from './type-aware';
import {unicornRuleCategorization} from './unicorn';

/**
 * Rule categorizations per plugin prefix, which the rule categories are generated from.
 *
 * A plugin needs one if its Configs split its rules into several Sub-configs, or if a category
 * describes something about the rules themselves, like requiring type information
 */
export const RULE_CATEGORIZATIONS: Readonly<Record<string, PluginRuleCategorizations>> = {
  e18e: e18eRuleCategorization,
  ember: createDocsCategoryCategorization('testing', 'Testing', {
    rulesToExclude: [
      // Bans importing test support code *from production code*, so it must not be limited to tests
      'no-test-support-import',
    ],
  }),
  'eslint-plugin': [
    createDocsCategoryCategorization('tests', 'Tests'),
    typeAwareRuleCategorization,
  ],
  'expect-type': typeAwareRuleCategorization,
  'fiori-tools': fioriToolsRuleCategorization,
  jest: typeAwareRuleCategorization,
  ngrx: typeAwareRuleCategorization,
  pnpm: pnpmRuleCategorization,
  svelte: createDocsCategoryCategorization('system', 'System'),
  'tanstack-router': typeAwareRuleCategorization,
  ts: typeAwareRuleCategorization,
  unicorn: unicornRuleCategorization,
  vitest: typeAwareRuleCategorization,
};
