import fs from 'node:fs/promises';
import path from 'node:path';
import {styleText} from 'node:util';
import * as diff from 'diff';
import {pluginsToRulesDTS} from 'eslint-typegen/core';
import type {Options as CompileOptions} from 'json-schema-to-typescript';
import {toSafeString as normalizeIdentifier} from 'json-schema-to-typescript/dist/src/utils.js';
import {
  type NonEmptyTuple,
  allKeyed,
  arrayWithoutFalsy,
  arrayify,
  capitalize,
  forEachAsync,
  invariant,
  regexEscape,
} from 'utilery';
import {readFileSafe} from 'utilery/server';
import {
  BUILTIN_RULE_REPLACEMENTS_DOCS_URL,
  withReplacedRules,
} from '../src/config-un/replace-plugin-rules';
import {eslintPluginVanillaRules} from '../src/eslint/eslint-shared';
import type {EslintPlugin} from '../src/eslint/eslint-types';
import {pluginsLoaders} from '../src/loaders/plugins';
import type {ModuleLoaderContext} from '../src/loaders/shared';
import {mapValues, pluralize, styleRuleName} from '../src/utils';
import {generateAngularPluginsWithOldRules} from './shared';
import {formatTypescript} from './shared/format';
import {PANDACSS_PLUGIN_OPTIONS} from './shared/pandacss';
import {collectRuleReplacementsOnByDefault, readPluginMetadata} from './shared/plugin-metadata';
import {readRuleMeta} from './shared/rule-meta';
import {writeBaselineArtifacts} from './src/generation/baseline';
import {writeConfigArtifacts} from './src/generation/configs';
import {RULE_CATEGORIZATIONS} from './src/rule-categorizations';
import {addMissingRuleOptionsSchemas} from './src/set-missing-rule-options-schemas';

const __dirname = import.meta.dirname;

// The functions below are called before they are declared, so the constants they use go first
const COMPILE_OPTIONS: Readonly<Partial<CompileOptions>> = {bannerComment: '', format: false};

const TYPE_ALIAS_DECLARATION_REGEX = /^type /gm;
const LINTER_RULE_ENTRY_REGEX = /: Linter.RuleEntry<([^>]*)>/g;

const PLUGIN_LOADER_CONTEXT: Readonly<ModuleLoaderContext> = {
  rootOptions: {plugins: {pandacss: PANDACSS_PLUGIN_OPTIONS}},
  missingPackages: new Map(),
};

// This is not a plugin prefix. It names the types of the rules that the replacements on by default
// hide
const ORIGINAL_RULES_PSEUDO_PLUGIN_NAME = 'original';

const {
  ruleTypes: {
    allRuleTypesCode: allRuleTypesCodeUnformatted,
    perPluginCode: perPluginCodeUnformatted,
    fixableRulesOnlyCode,
    allRulesCode,
    rulesMetaCode,
    ruleCategoriesCode,
  },
  baseline: {featuresCount},
} = await allKeyed({
  // eslint-disable-next-line unicorn/prefer-top-level-await -- `allKeyed` awaits the promise
  ruleTypes: generateRuleTypes(),
  outDirectory: fs.mkdir(resolveInOutDirectory(), {recursive: true}),
  baseline: writeBaselineArtifacts(formatTypescript),
});

console.log(
  `Generated the Baseline statuses of ${styleText('bold', String(featuresCount))} ${pluralize(featuresCount, 'feature')}`,
);

const {allRuleTypesCode, perPluginCode} = await allKeyed({
  allRuleTypesCode: formatTypescript(allRuleTypesCodeUnformatted),
  perPluginCode: formatTypescript(perPluginCodeUnformatted),
});

await printDiffBetweenMostRecentAndCurrentRuleTypes(allRuleTypesCode);

const derivedAllRuleTypesCode = `// Derived from \`eslint-types-per-plugin.gen.d.ts\` to avoid loading two copies
// of every rule's option type into the TypeScript program
import type {Linter} from 'eslint';
import type {UnionToIntersection} from 'utilery';
import type {RuleOptionsPerPlugin} from './eslint-types-per-plugin.gen';

type _RuleOptionsRaw = UnionToIntersection<
  {
    [P in keyof RuleOptionsPerPlugin]: {
      [R in keyof RuleOptionsPerPlugin[P] & string as P extends '' ? R : \`\${P & string}/\${R}\`]: RuleOptionsPerPlugin[P][R]
    }
  }[keyof RuleOptionsPerPlugin]
>

export type RuleOptions = {
  [K in keyof _RuleOptionsRaw]?: _RuleOptionsRaw[K] extends readonly unknown[]
    ? Linter.RuleEntry<_RuleOptionsRaw[K]>
    : never
}`;

await Promise.all([
  formatTypescript(derivedAllRuleTypesCode).then((formattedCode) =>
    fs.writeFile(path.join(__dirname, '../src/eslint-types.gen.d.ts'), formattedCode),
  ),
  fs.writeFile(path.join(__dirname, '../src/eslint-types-per-plugin.gen.d.ts'), perPluginCode),
  formatTypescript(fixableRulesOnlyCode).then((formattedCode) =>
    fs.writeFile(path.join(__dirname, '../src/eslint-types-fixable-only.gen.ts'), formattedCode),
  ),
  fs.writeFile(path.join(__dirname, '../src/eslint-rules.gen.ts'), allRulesCode),
  fs.writeFile(path.join(__dirname, '../src/eslint-rules-meta.gen.ts'), rulesMetaCode),
  formatTypescript(ruleCategoriesCode).then((formattedCode) =>
    fs.writeFile(path.join(__dirname, '../src/eslint-rule-categories.gen.ts'), formattedCode),
  ),
  fs.writeFile(
    resolveInOutDirectory(`eslint-types.${new Date().toISOString().replaceAll(':', '')}.d.ts`),
    allRuleTypesCode,
  ),
]);

const {pluginsCount, warnings: pluginMetadataWarnings} =
  // The module reads the rule artifacts written above, which may not exist yet
  await import('./src/generation/plugins').then(({writePluginMetadataArtifacts}) =>
    writePluginMetadataArtifacts(formatTypescript),
  );
console.log(
  `Generated the metadata of ${styleText('bold', String(pluginsCount))} ${pluralize(pluginsCount, 'plugin')}`,
);
pluginMetadataWarnings.forEach((warning) => {
  console.warn(`  ${styleText('yellow', '⚠', {stream: process.stderr})} ${warning}`);
});

// MUST come last: generating the config artifacts imports every Config module, and several of them
// may import the rule artifacts written above, which may not exist yet
const {configsCount} = await writeConfigArtifacts(formatTypescript);
console.log(
  `Generated the artifacts of ${styleText('bold', String(configsCount))} ${pluralize(configsCount, 'config')}`,
);

async function generateRuleTypes() {
  const {
    loadedPlugins,
    angularPlugins: {plugin: pluginAngular, pluginTemplate: pluginAngularTemplate},
    pluginsWithAddedRuleOptionSchemas,
    pluginsMetadata,
  } = await allKeyed({
    loadedPlugins: Promise.all(
      Object.entries(pluginsLoaders).map(
        async ([pluginPrefix, loadPlugin]) =>
          [pluginPrefix, (await loadPlugin(PLUGIN_LOADER_CONTEXT)).module] satisfies NonEmptyTuple,
      ),
    ),
    angularPlugins: generateAngularPluginsWithOldRules(),
    pluginsWithAddedRuleOptionSchemas: addMissingRuleOptionsSchemas(),
    // The metadata is read here, since the generated tables may not exist yet or be outdated
    pluginsMetadata: readPluginMetadata(),
  });

  const allPlugins: Record<string, EslintPlugin> = Object.fromEntries(
    loadedPlugins.flatMap(([pluginPrefix, plugin]) =>
      plugin ? [[pluginPrefix, plugin] satisfies NonEmptyTuple] : [],
    ),
  );
  Object.assign(
    allPlugins,
    {
      '': eslintPluginVanillaRules,
      angular: pluginAngular,
      'angular-template': pluginAngularTemplate,
    },
    pluginsWithAddedRuleOptionSchemas,
  );

  // The rule types, docs links and fixable lists describe what users get by default, while the
  // categorization reads the rules of each plugin itself
  const defaultReplacements = collectRuleReplacementsOnByDefault(pluginsMetadata);
  const pluginsWithDefaultReplacements: Record<string, EslintPlugin> = {
    ...allPlugins,
    ...Object.fromEntries(
      Array.from(
        Map.groupBy(defaultReplacements, ({targetPrefix}) => targetPrefix),
        ([pluginPrefix, replacements]) => {
          const plugin = allPlugins[pluginPrefix];
          invariant(
            plugin,
            `Cannot replace the rules of the not loaded \`${pluginPrefix}\` plugin`,
          );
          return [
            pluginPrefix,
            withReplacedRules(
              plugin,
              replacements.map(({targetRuleName, source, sourcePrefix = '', sourceRuleName}) => ({
                ruleName: targetRuleName,
                sourceName: source,
                getRule: () => allPlugins[sourcePrefix]?.rules?.[sourceRuleName],
                docsUrl: BUILTIN_RULE_REPLACEMENTS_DOCS_URL,
              })),
            ),
          ];
        },
      ),
    ),
  };
  const originalRulesPseudoPlugin: EslintPlugin = {
    rules: Object.fromEntries(
      defaultReplacements.flatMap(({targetPrefix, targetRuleName, target}) => {
        const rule = allPlugins[targetPrefix]?.rules?.[targetRuleName];
        return rule ? [[target, rule]] : [];
      }),
    ),
  };

  const {allRuleTypesCodeRaw, perPluginCodeRaw, originalRuleTypesCode} = await allKeyed({
    allRuleTypesCodeRaw: pluginsToRulesDTS(pluginsWithDefaultReplacements, {
      includeAugmentation: false,
      compileOptions: COMPILE_OPTIONS,
    }),
    perPluginCodeRaw: Promise.all(
      Object.entries(pluginsWithDefaultReplacements).map(async ([pluginName, plugin]) => {
        const exportTypeName = normalizeIdentifier(`Plugin${capitalize(pluginName || 'js')}`);
        return {
          code: await generatePluginRuleTypes(pluginName, plugin, exportTypeName),
          exportTypeName,
          pluginName,
          plugin,
          ruleNamesSorted: Object.keys(plugin.rules || {}).sort(),
        };
      }),
    ),
    originalRuleTypesCode: generatePluginRuleTypes(
      ORIGINAL_RULES_PSEUDO_PLUGIN_NAME,
      originalRulesPseudoPlugin,
      'OriginalOptionsOfRulesReplacedByDefault',
    ),
  });

  const perPluginCode = // eslint-disable-line ts/no-shadow -- Fine
    `${perPluginCodeRaw.map((pluginCode) => pluginCode.code).join('\n\n')}

${originalRuleTypesCode}

export type RuleOptionsPerPlugin = {
${perPluginCodeRaw.map((pluginCode) => `  '${pluginCode.pluginName}': ${pluginCode.exportTypeName};`).join('\n')}
}\n`.replaceAll(LINTER_RULE_ENTRY_REGEX, ': $1;');

  const fixableRulesPerPluginEntries = perPluginCodeRaw
    .map(({pluginName, plugin}) => {
      const fixableRuleNames = Object.entries(plugin.rules || {})
        .filter(([, ruleDefinition]) => ruleDefinition.meta?.fixable)
        .map(([ruleName]) => ruleName);
      return {pluginName, fixableRuleNames};
    })
    .filter(({fixableRuleNames}) => fixableRuleNames.length > 0);

  const fixableRulesOnlyCode = // eslint-disable-line ts/no-shadow -- Fine
    `const FIXABLE_RULES_PER_PLUGIN_RAW = /* ${fixableRulesPerPluginEntries.length} ${pluralize(fixableRulesPerPluginEntries.length, 'plugin')} */ {
${fixableRulesPerPluginEntries
  .map(
    ({pluginName, fixableRuleNames}) =>
      `  '${pluginName}': /* ${fixableRuleNames.length} ${pluralize(fixableRuleNames.length, 'rule')} */ {
${fixableRuleNames.map((ruleName) => `    '${ruleName}': true,`).join('\n')}
  },`,
  )
  .join('\n')}
} as const;

export const FIXABLE_RULES_PER_PLUGIN: Readonly<Partial<Record<string, Partial<Record<string, boolean>>>>> =
  FIXABLE_RULES_PER_PLUGIN_RAW;

export type FixableRuleNames = {
  [P in keyof typeof FIXABLE_RULES_PER_PLUGIN_RAW]: P extends ''
    ? keyof (typeof FIXABLE_RULES_PER_PLUGIN_RAW)[P] & string
    : \`\${P & string}/\${keyof (typeof FIXABLE_RULES_PER_PLUGIN_RAW)[P] & string}\`;
}[keyof typeof FIXABLE_RULES_PER_PLUGIN_RAW];
`;

  const allRulesCode = // eslint-disable-line ts/no-shadow -- Fine
    `export const ALL_RULES_PER_PLUGIN = /* ${perPluginCodeRaw.length} ${pluralize(perPluginCodeRaw.length, 'plugin')} */ {
${perPluginCodeRaw
  .map(({pluginName, plugin}) => {
    const pluginRules = Object.entries(plugin.rules || {});
    const rulesCount = pluginRules.length;
    return `  '${pluginName}': /* ${rulesCount} ${pluralize(rulesCount, 'rule')} */ [\n${pluginRules
      .map(([ruleName, ruleDefinition]) => {
        const {
          deprecated,
          docs,
          fixable,
          hasSuggestions,
          schema,
          languages,
          type: ruleType,
        } = ruleDefinition.meta || {};
        const comment = arrayWithoutFalsy(
          [
            [
              ruleType === 'problem' && '💥',
              ruleType === 'suggestion' && '🤔',
              ruleType === 'layout' && '💅',
            ],
            [languages?.join(',')],
            [docs?.dialects?.join(',')],
            [schema && !(Array.isArray(schema) && schema.length === 0) && '📄'],
            [deprecated && '⛔', fixable && '🔧', hasSuggestions && '💡'],
          ].map((icons) => arrayWithoutFalsy(icons).join('')),
        ).join('|');
        return `    '${ruleName}',${comment ? ` // ${comment}` : ''}`;
      })
      .join('\n')}\n  ],`;
  })
  .join('\n')}
} as const;
`;

  const rulesMeta = mapValues(allPlugins, ({rules = {}}) => mapValues(rules, readRuleMeta));
  const rulesMetaCode = // eslint-disable-line ts/no-shadow -- Fine
    `import type {RuleMeta, RulesPerPlugin} from './plugins/shared';

export const RULES_META_PER_PLUGIN: RulesPerPlugin<RuleMeta> = ${JSON.stringify(rulesMeta)};
`;

  const categorizedRulesPerPlugin = await Promise.all(
    Object.entries(RULE_CATEGORIZATIONS).map(async ([pluginName, categorizations]) => {
      const plugin = allPlugins[pluginName];
      invariant(plugin, `Cannot categorize the rules of the not loaded \`${pluginName}\` plugin`);

      const errors: string[] = [];
      const rulesPerCategory = new Map<string, string[]>();
      const rulesSorted = Object.entries(plugin.rules || {}).sort(([ruleNameA], [ruleNameB]) =>
        ruleNameA.localeCompare(ruleNameB),
      );

      await forEachAsync(
        arrayify(categorizations),
        async ({
          categories: categoriesDeclared,
          includeDeprecated = false,
          createRuleCategorizer,
        }) => {
          categoriesDeclared.forEach((category) => {
            rulesPerCategory.set(category, []);
          });

          const categorizeRule = await createRuleCategorizer(plugin, pluginName);

          rulesSorted
            .filter(([, {meta}]) => includeDeprecated || !meta?.deprecated)
            .forEach(([ruleName, rule]) => {
              const {categories: categoriesFound, errors: ruleErrors} = categorizeRule({
                rule,
                ruleName,
              });
              if (ruleErrors.length > 0) {
                errors.push(
                  `  ${styleRuleName(`${pluginName}/${ruleName}`)}: ${ruleErrors.join(', ')}`,
                );
              }

              categoriesFound.forEach((category) => {
                rulesPerCategory.get(category)?.push(ruleName);
              });
            });
        },
      );

      return {pluginName, rulesPerCategory, errors};
    }),
  );

  const categorizationErrors = categorizedRulesPerPlugin.flatMap(({errors}) => errors);

  if (categorizationErrors.length > 0) {
    throw new Error(
      `The following rules could not be sorted into a category. Update the corresponding categorization in \`scripts/src/rule-categorizations\`, creating a new category (and, most likely, a new Sub-config) if needed:\n${categorizationErrors.join('\n')}`,
    );
  }

  const ruleCategoriesCodeRaw = `export const RULE_CATEGORIES_PER_PLUGIN = {
${categorizedRulesPerPlugin
  .map(
    ({pluginName, rulesPerCategory}) =>
      `  '${pluginName}': {
${Array.from(
  rulesPerCategory,
  ([category, ruleNames]) =>
    `    ${category}: /* ${ruleNames.length} ${pluralize(ruleNames.length, 'rule')} */ [\n${ruleNames.map((ruleName) => `      '${ruleName}',`).join('\n')}\n    ],`,
).join('\n')}
  },`,
  )
  .join('\n')}
} as const;
`;

  return {
    allRuleTypesCode: allRuleTypesCodeRaw,
    perPluginCode,
    fixableRulesOnlyCode,
    allRulesCode,
    rulesMetaCode,
    ruleCategoriesCode: ruleCategoriesCodeRaw,
  };
}

/**
 * Generates the declarations of the rule option types of a single plugin.
 * The rule names are written without the plugin prefix, and every option type is exported
 */
async function generatePluginRuleTypes(
  pluginName: string,
  plugin: EslintPlugin,
  exportTypeName: string,
) {
  const code = await pluginsToRulesDTS(
    {[pluginName]: plugin},
    {
      includeAugmentation: false,
      exportTypeName,
      includeIgnoreComments: false,
      includeTypeImports: false,
      compileOptions: COMPILE_OPTIONS,
    },
  );
  return (
    code
      .replaceAll(
        new RegExp(
          String.raw`'${pluginName ? `${regexEscape(pluginName, {onlySyntaxCharacters: true})}/` : ''}([^']*)'\?:`,
          'g',
        ),
        "'$1':",
      )
      // When a config's emitted `.d.ts` references a per-rule option type by name,
      // `rolldown-plugin-dts` needs a matching export, or it warns with `IMPORT_IS_UNDEFINED`
      .replaceAll(TYPE_ALIAS_DECLARATION_REGEX, 'export type ')
  );
}

function resolveInOutDirectory(...paths: readonly string[]) {
  return path.join(__dirname, '../temp/eslint-types', ...paths);
}

function getDiffAsPatch(a: string, b: string) {
  const patch = diff.createPatch('', a, b);
  const patchDiff = patch
    .split('\n')
    .slice(4)
    .map((line) => {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        return styleText('green', line);
      }

      if (line.startsWith('-') && !line.startsWith('---')) {
        return styleText('red', line);
      }

      return line.startsWith('@@') ? styleText('cyan', line) : line;
    });
  return patchDiff;
}

async function printDiffBetweenMostRecentAndCurrentRuleTypes(currentRuleTypes: string) {
  const mostRecentRuleTypesFileName = (await fs.readdir(resolveInOutDirectory()))
    // eslint-disable-next-line unicorn/no-array-sort -- `toSorted` is redundant
    .sort()
    .at(-1);
  let diffString = '';
  if (mostRecentRuleTypesFileName) {
    const mostRecentRuleTypes = await readFileSafe(
      resolveInOutDirectory(mostRecentRuleTypesFileName),
    );
    if (mostRecentRuleTypes) {
      diffString =
        mostRecentRuleTypes === currentRuleTypes
          ? styleText('gray', 'No changes between the current and the most recent rule types')
          : getDiffAsPatch(mostRecentRuleTypes, currentRuleTypes).join('\n');
    }
  }

  console.log(diffString || styleText('gray', 'No most recent rule types found'));
}
