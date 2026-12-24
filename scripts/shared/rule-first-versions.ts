import fs from 'node:fs/promises';
import jsonStringifyCompact from 'json-stringify-pretty-compact';
import pathe from 'pathe';
import {jsonParse} from 'utilery';

const DATA_PATH = pathe.join(import.meta.dirname, '../../data/rule-first-versions.json');

export interface FirstVersion {
  version: string;

  /**
   * As `YYYY-MM-DD`
   */
  date: string;
}

export interface FirstVersions {
  /**
   * The first version of any kind, only set for a rule that a prerelease had before the first stable
   * version, or that no stable version has yet
   */
  first?: FirstVersion;

  /**
   * The first stable version
   */
  stable?: FirstVersion;
}

export interface RuleFirstVersions extends FirstVersions {
  /**
   * The oldest name or package of the rule, if it had other ones before
   */
  origin?: FirstVersions & {
    /**
     * Only set if it's another package
     */
    package?: string;

    /**
     * Only set if it's another name
     */
    rule?: string;
  };
}

/**
 * When the rules of each plugin were added, by the plugin prefix
 */
export type RulesFirstVersions = Partial<
  Record<
    string,
    {
      /**
       * The package the versions are of
       */
      package: string;
      rules: Partial<Record<string, RuleFirstVersions>>;
    }
  >
>;

export const readRulesFirstVersions = async () =>
  jsonParse<RulesFirstVersions>(await fs.readFile(DATA_PATH, 'utf8'));

const collator = new Intl.Collator('en');

const sortByName = <Value>(record: Partial<Record<string, Value>>) =>
  Object.entries(record)
    .flatMap(([name, value]) => (value == null ? [] : {name, value}))
    .sort((a, b) => collator.compare(a.name, b.name));

/**
 * Writes every rule on its own line, whatever its length is
 */
export const writeRulesFirstVersions = async (rulesFirstVersions: RulesFirstVersions) => {
  const plugins = sortByName(rulesFirstVersions).map(({name: prefix, value: plugin}) => {
    const rules = sortByName(plugin.rules).map(
      ({name, value}) =>
        `      ${JSON.stringify(name)}: ${jsonStringifyCompact(value, {maxLength: Number.POSITIVE_INFINITY})}`,
    );
    return `  ${JSON.stringify(prefix)}: {
    "package": ${JSON.stringify(plugin.package)},
    "rules": {${rules.length > 0 ? `\n${rules.join(',\n')}\n    ` : ''}}
  }`;
  });
  await fs.writeFile(DATA_PATH, `{\n${plugins.join(',\n')}\n}\n`);
};
