import {configKeyToSlug} from '../../src/data/slug';
import type {CodeSpanLinker} from './jsdoc';
import {npmxUrl} from './packages';

/**
 * What the code spans of the JSDoc can be linked to, by their full names
 */
export interface LinkTargets {
  configKeys: ReadonlySet<string>;

  /**
   * Like `vue/nuxt/nuxtConfig`
   */
  subConfigPaths: ReadonlySet<string>;

  /**
   * The rules documented on the built-in rules page, like `un/no-array-sort`
   */
  builtInRuleNames: ReadonlySet<string>;

  /**
   * The docs URLs of the other rules, like `ts/no-explicit-any` or `no-console`
   */
  ruleDocsUrls: ReadonlyMap<string, string>;

  packageNames: ReadonlySet<string>;

  /**
   * Names that also mean something else than a package, like a Config key or an option: a package
   * of such a name is only linked when the words around it say it is a package
   */
  ambiguousNames: ReadonlySet<string>;
}

/**
 * The key of the section documenting a Sub-config, by its full path
 */
export const subConfigLinkKey = (path: string) => `sub:${path}`;

/**
 * The key of the section documenting a built-in rule, by its full name
 */
export const ruleLinkKey = (ruleName: string) => `rule:${ruleName}`;

const DEFERRED_LINK_PREFIX = '@deferred:';

/**
 * A link to a section of another page, which is only known once all the pages are rendered and is
 * resolved by {@link resolveDeferredLinks}
 */
const deferredLink = (key: string) => `${DEFERRED_LINK_PREFIX}${key}`;

/**
 * Where a code span is: the Sub-configs a bare name is looked up in, in this order, and the Config
 * whose page it is on
 */
interface CodeSpanScope {
  subConfigScopes?: readonly string[];
  configKey?: string;
}

const RULE_WORD_REGEX = /^\s+rules?\b/i;

// Only ESLint's own rules have no prefix, and those without a dash read like ordinary words
const SINGLE_WORD_RULE_NAME_REGEX = /^[a-z]+$/;

/**
 * The link to the docs of the rule a code span names.
 * A single-word name of an ESLint rule only counts when the word "rule" follows it
 */
const getRuleLink = (
  {builtInRuleNames, ruleDocsUrls}: LinkTargets,
  code: string,
  following: string,
) => {
  if (SINGLE_WORD_RULE_NAME_REGEX.test(code) && !RULE_WORD_REGEX.test(following)) {
    return null;
  }

  return builtInRuleNames.has(code)
    ? deferredLink(ruleLinkKey(code))
    : ruleDocsUrls.get(code) || null;
};

const SUB_CONFIG_WORD_REGEX = /^\s+sub-configs?\b/i;

/**
 * The link to the section of the Sub-config a code span names by its full path, or by its bare
 * name followed by the word "sub-config", looked up in `subConfigScopes` in this order
 */
const getSubConfigLink = (
  subConfigPaths: ReadonlySet<string>,
  subConfigScopes: readonly string[],
  code: string,
  following: string,
) => {
  const path = [
    code,
    ...(SUB_CONFIG_WORD_REGEX.test(following)
      ? subConfigScopes.map((scope) => `${scope}/${code}`)
      : []),
  ].find((candidate) => subConfigPaths.has(candidate));
  return path == null ? null : deferredLink(subConfigLinkKey(path));
};

// Other code spans of a list the code span is in, like ", `b` or the `c`"
const LIST_REST = `${String.raw`(?:(?:,\s*|,?\s+(?:and|or)\s+)(?:the\s+)?`}\`[^\`]+\`)*`;

const CONFIG_WORD_REGEX = new RegExp(String.raw`^${LIST_REST}\s+configs?\b`, 'i');

/**
 * The link to the page of the Config a code span names, when the word "Config" follows it or the
 * list it is in.
 * A Config doesn't link to its own page
 */
const getConfigLink = (
  configKeys: ReadonlySet<string>,
  pageConfigKey: string | undefined,
  code: string,
  following: string,
) =>
  code !== pageConfigKey && configKeys.has(code) && CONFIG_WORD_REGEX.test(following)
    ? `/configs/${configKeyToSlug(code)}`
    : null;

const PACKAGE_WORDS_REGEX = new RegExp(
  String.raw`^${LIST_REST}\s+(?:packages?\b|(?:is|are)(?: not)? installed\b)`,
  'i',
);

/**
 * The link to the npm package a code span names.
 * An ambiguous name only counts when the word "package" or "installed" follows it or the list it is
 * in
 */
const getPackageLink = (
  {packageNames, ambiguousNames}: LinkTargets,
  code: string,
  following: string,
) =>
  packageNames.has(code) && (!ambiguousNames.has(code) || PACKAGE_WORDS_REGEX.test(following))
    ? npmxUrl(code)
    : null;

/**
 * Links a code span naming a rule, a Config, a Sub-config or an npm package
 */
export const createCodeSpanLinker =
  (targets: LinkTargets, {subConfigScopes = [], configKey}: CodeSpanScope = {}): CodeSpanLinker =>
  (code, following) => {
    const links = [
      getRuleLink(targets, code, following),
      getConfigLink(targets.configKeys, configKey, code, following),
      getSubConfigLink(targets.subConfigPaths, subConfigScopes, code, following),
      getPackageLink(targets, code, following),
    ].filter((link) => link != null);
    if (links.length > 1) {
      throw new Error(`\`${code}\` could be linked to any of ${links.join(', ')}`);
    }

    return links[0] || null;
  };

const DEFERRED_LINK_REGEX = /@deferred:([^\s)]+)/g;

/**
 * Replaces the links made with {@link deferredLink} with the URLs of the sections they point to
 */
export const resolveDeferredLinks = (markdown: string, urls: ReadonlyMap<string, string>) =>
  markdown.replaceAll(DEFERRED_LINK_REGEX, (_, key: string) => {
    const url = urls.get(key);
    if (url == null) {
      throw new Error(`No page has a section for the link \`${key}\``);
    }

    return url;
  });
