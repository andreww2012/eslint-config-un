import type * as Eslint from 'eslint';
import type {EslintPluginRule} from '../../eslint/eslint-utils';
import {getErrorMessage} from '../../utils';

/**
 * Returns a deep copy of the value, or the value itself if it can't be copied
 */
const cloneIfPossible = <Value>(value: Value) => {
  try {
    return structuredClone(value);
  } catch {
    // A function, for example, can't be cloned
    return value;
  }
};

export type EslintRuleOptionsResolver = Awaited<ReturnType<typeof createEslintRuleOptionsResolver>>;

const PROBE_PLUGIN_PREFIX = 'options';
const PROBE_RULE_NAME = 'options';

/**
 * Returns a function giving the options ESLint gives the rule for the options of a rule entry,
 * with its default options and the defaults of its schema applied.
 * The function throws the error ESLint throws for the options
 */
export const createEslintRuleOptionsResolver = async () => {
  // ESLint is loaded on demand, as it is only needed for the options that oxlint can't get
  const {Linter} = await import('eslint');
  const linter = new Linter();
  return (rule: EslintPluginRule, ruleOptions: readonly unknown[]) => {
    let resolvedOptions: unknown[] = [];
    const probeRule: Eslint.Rule.RuleModule = {
      // ESLint may change the default options while applying the defaults of the schema
      ...(rule.meta && {
        meta: {
          ...rule.meta,
          ...(rule.meta.defaultOptions && {
            defaultOptions: cloneIfPossible(rule.meta.defaultOptions),
          }),
        },
      }),
      create: (context) => {
        resolvedOptions = context.options;
        return {};
      },
    };
    linter.verify(
      '',
      [
        {
          plugins: {[PROBE_PLUGIN_PREFIX]: {rules: {[PROBE_RULE_NAME]: probeRule}}},
          rules: {[`${PROBE_PLUGIN_PREFIX}/${PROBE_RULE_NAME}`]: ['error', ...ruleOptions]},
        },
      ],
      'file.js',
    );
    return resolvedOptions;
  };
};

// Matches everything up to the name of the rule, which is the one the function above gives it
const ESLINT_CONFIG_ERROR_PREFIX_REGEX = /^.*Key "[^"]*":/su;

/**
 * Returns the reason in the error ESLint throws for the options of a rule entry
 */
export const describeEslintOptionsError = (error: unknown) =>
  getErrorMessage(error, '')
    .replace(ESLINT_CONFIG_ERROR_PREFIX_REGEX, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ');
