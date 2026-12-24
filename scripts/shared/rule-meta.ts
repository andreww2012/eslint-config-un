import type {EslintPlugin} from '../../src/eslint/eslint-types';
import type {RuleDeprecation, RuleMeta} from '../../src/plugins/shared';
import {allUnionMembers, isPlainObject, setHas} from '../../src/utils';

type RuleDefinition = NonNullable<EslintPlugin['rules']>[string];

type RuleType = NonNullable<RuleMeta['type']>;

const readString = (value: unknown, key: string) => {
  const property = isPlainObject(value) ? value[key] : null;
  return typeof property === 'string' ? property : undefined;
};

const readReplacement = (replacement: unknown) => {
  if (typeof replacement === 'string') {
    return {ruleName: replacement};
  }

  const {rule, plugin} = isPlainObject(replacement) ? replacement : {};
  const ruleName = readString(rule, 'name');
  if (!ruleName) {
    return [];
  }

  const pluginName = readString(plugin, 'name');
  const url = readString(rule, 'url');
  return {ruleName, ...(pluginName && {pluginName}), ...(url && {url})};
};

const readRuleDeprecation = ({meta}: RuleDefinition): RuleDeprecation | null => {
  if (!meta?.deprecated) {
    return null;
  }

  // Plugins don't always follow the types. A legacy `replacedBy` may be an object with a note, and
  // the replacements in the current format may be plain rule names
  // eslint-disable-next-line ts/no-deprecated -- Many plugins still use the legacy format
  const legacyReplacedBy: unknown = 'replacedBy' in meta ? meta.replacedBy : null;
  const currentReplacedBy: unknown =
    typeof meta.deprecated === 'object' ? meta.deprecated.replacedBy : null;
  const replacements = [currentReplacedBy, legacyReplacedBy].find(
    (candidate) => Array.isArray(candidate) && candidate.length > 0,
  );

  const message = readString(meta.deprecated, 'message') || readString(legacyReplacedBy, 'note');
  const replacedBy = Array.isArray(replacements) ? replacements.flatMap(readReplacement) : [];
  return {...(message && {message}), ...(replacedBy.length > 0 && {replacedBy})};
};

// Some plugins give their rules types that ESLint doesn't have, like `code`
const RULE_TYPES: ReadonlySet<RuleType> = new Set(
  allUnionMembers<RuleType>()(['problem', 'suggestion', 'layout']),
);

/**
 * A schema that is missing or is an empty array allows no options, and `false` allows any
 */
const hasOptions = (schema: unknown) =>
  Array.isArray(schema)
    ? schema.length > 0
    : isPlainObject(schema) && Object.keys(schema).length > 0;

export const readRuleMeta = (rule: RuleDefinition): RuleMeta => {
  const {meta} = rule;
  const description = meta?.docs?.description?.trim();
  const deprecation = readRuleDeprecation(rule);
  return {
    ...(description && {description}),
    ...(setHas(RULE_TYPES, meta?.type) && {type: meta.type}),
    ...(meta?.fixable && {isFixable: true}),
    ...(meta?.hasSuggestions && {hasSuggestions: true}),
    ...(hasOptions(meta?.schema) && {hasOptions: true}),
    ...(deprecation && {deprecation}),
  };
};
