import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type {StyleTextOptions} from 'node:util';
import * as tsParser from '@typescript-eslint/parser';
import {cli} from 'cleye';
import consola from 'consola';
import {Linter} from 'eslint';
import pathe from 'pathe';
import {allKeyed, mapGetOrInsertComputed} from 'utilery';
import {exec} from 'utilery/server';
import {COMPONENT_FILES, COMPONENT_LANGUAGES} from '../src/config-un/oxlint/globs';
import {
  PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL,
  getOxlintPluginName,
} from '../src/config-un/oxlint/plugins';
import {PARSING_LANGUAGES, type ParsingDialectDefinition} from '../src/config-un/parsing';
import {prefixRuleName} from '../src/eslint/eslint-utils';
import {parsersLoaders} from '../src/loaders';
import type {ModuleLoaderContext} from '../src/loaders/shared';
import type {OxlintNativeTypeAwareRules, RuleTraitValues} from '../src/plugins/shared';
import {
  RULES_REQUIRING_TYPE_INFORMATION,
  RULES_TO_DISABLE_IN_OXLINT,
  RULES_WITH_OXLINT_TYPE_AWARE_VERSION,
} from '../src/plugins.gen';
import {arrayPartition, pluralize, styleRuleName, styleText} from '../src/utils';
import {
  OXLINT_BIN_PATH,
  findUnclaimedOxlintNativeTypeAwareRules,
  getLinterProcessEnv,
  getOxlintDiagnosticRuleId,
  parseOxlintJsonOutput,
  readOxlintNativeRules,
  resolveOxlintNativeTypeAwareRules,
} from './shared/oxlint';
import {readPluginMetadata} from './shared/plugin-metadata';
import {
  FIXTURE_FILES_FOR_RULES_DISABLED_IN_OXLINT,
  OXLINT_FIXTURE_FILES,
} from './src/oxlint/fixtures';
import {
  NATIVE_RULES_LEFT_OUT,
  PROBE_ERROR_MESSAGE_PREFIX,
  type ProbeMode,
  resolveProbeConfig,
} from './src/oxlint/probe';

// The parsers of the frameworks, with the files they parse by default, as in the generated config
const frameworkParsers = COMPONENT_LANGUAGES.flatMap((language) => {
  const {
    dialects,
    dialectDefault,
  }: {dialects: Readonly<Record<string, ParsingDialectDefinition>>; dialectDefault: string} =
    PARSING_LANGUAGES[language];
  const dialect = dialects[dialectDefault];
  return dialect && 'parser' in dialect.mechanism
    ? {language, parserPrefix: dialect.mechanism.parser, files: dialect.filesDefault}
    : [];
});

const LOADER_CONTEXT: Readonly<ModuleLoaderContext> = {rootOptions: {}, missingPackages: new Map()};

const findFrameworkParser = (fileName: string) =>
  frameworkParsers.find(({files}) => files.some((pattern) => path.matchesGlob(fileName, pattern)));

/**
 * Returns the parser ESLint parses the fixture with, if it is a file of a framework, and its
 * options.
 * The other fixtures get `typescript-eslint` where the generated config says ESLint parses with it
 */
const loadFixtureParser = async (fileName: string): Promise<Linter.LanguageOptions> => {
  const frameworkParser = findFrameworkParser(fileName);
  if (frameworkParser == null) {
    return {parserOptions: {ecmaFeatures: {jsx: true}}};
  }

  const {module: parser} = await parsersLoaders[frameworkParser.parserPrefix](LOADER_CONTEXT);
  return {
    ...(parser && {parser}),
    parserOptions: {parser: tsParser, extraFileExtensions: [`.${frameworkParser.language}`]},
  };
};

interface Report {
  ruleId: string;
  fileName: string;
  line: number;
  column: number;
  message: string;
}

/**
 * Leaves out the reports in the fixtures only the rules declared with `disableInOxlint` are
 * compared in
 */
const inGeneralFixtures = (reports: readonly Report[]) =>
  reports.filter(
    ({fileName}) => !Object.hasOwn(FIXTURE_FILES_FOR_RULES_DISABLED_IN_OXLINT, fileName),
  );

const ALL_FIXTURE_FILES: Readonly<Record<string, string>> = {
  ...OXLINT_FIXTURE_FILES,
  ...FIXTURE_FILES_FOR_RULES_DISABLED_IN_OXLINT,
};

// oxlint refuses the options of a rule, or the rule itself when its `meta` does not fit together
const REFUSED_RULE_REGEX =
  /for rule '(?<ruleWithRefusedOptions>[^']+)'|Rule (?<ruleWithRefusedMeta>\S+):\n/;

const SCRIPT_FILE_REGEX = /\.[cm]?[jt]sx?$/;

const logger = consola.withTag('oxlint-rules');

const PROBE_MODULE_URL = import.meta.resolve('./src/oxlint/probe.ts');

const FIXTURE_FILE_NAMES: readonly string[] = Object.keys(ALL_FIXTURE_FILES).filter(
  (fileName) => SCRIPT_FILE_REGEX.test(fileName) || findFrameworkParser(fileName) != null,
);

/**
 * Lints the fixtures with oxlint, leaving out every rule that oxlint refuses to register.
 * Returns the reports and the refused rules with the reasons
 */
// oxlint would otherwise refuse the whole config
const runOxlint = async (
  directory: string,
  mode: ProbeMode,
  rulesRefused = new Map<string, string>(),
): Promise<{reports: Report[]; rulesRefused: Map<string, string>}> => {
  const configPath = pathe.join(directory, `oxlint-${mode}.config.mts`);

  await fs.writeFile(
    configPath,
    `import {createProbeConfig} from ${JSON.stringify(PROBE_MODULE_URL)};\n\nexport default createProbeConfig(${JSON.stringify(mode)}, ${JSON.stringify([...rulesRefused.keys()])});\n`,
  );

  const {stdout, stderr, exitCode} = await exec(
    process.execPath,
    [OXLINT_BIN_PATH, '--config', configPath, '--format', 'json', ...FIXTURE_FILE_NAMES],
    {
      spawnOptions: {cwd: directory, env: getLinterProcessEnv()},
      throwOnNonZeroExitCode: false,
    },
  );

  const output = parseOxlintJsonOutput(stdout);
  const diagnostics = typeof output === 'string' ? undefined : output.diagnostics;

  if (!diagnostics) {
    const failure = stderr || stdout;
    const refusedRuleMatch = REFUSED_RULE_REGEX.exec(failure);
    const refusedRuleId =
      refusedRuleMatch?.groups?.['ruleWithRefusedOptions'] ||
      refusedRuleMatch?.groups?.['ruleWithRefusedMeta'];
    if (refusedRuleId == null || rulesRefused.has(refusedRuleId)) {
      throw new Error(`oxlint exited with the code ${String(exitCode)}:\n${failure}`);
    }

    rulesRefused.set(
      refusedRuleId,
      failure.slice(refusedRuleMatch?.index).split('\n').slice(0, 3).join(' ').slice(0, 200),
    );
    return await runOxlint(directory, mode, rulesRefused);
  }

  const reports = diagnostics.flatMap(({message, code, filename, labels}) => {
    const ruleId = getOxlintDiagnosticRuleId(code);
    if (ruleId == null) {
      if (message.startsWith('Error running JS plugin')) {
        logger.error(message.slice(0, 500));
      }

      return [];
    }

    const span = labels?.[0]?.span;
    return {
      ruleId,
      fileName: pathe.basename(filename),
      line: span?.line || 0,
      column: span?.column || 0,
      message,
    };
  });
  return {reports, rulesRefused};
};

type DeclaredValue = NonNullable<RuleTraitValues['disableInOxlint']>;

/**
 * The values of `disableInOxlint` in the metadata, keyed by the names the rules have in oxlint
 */
const DECLARED_RULES: ReadonlyMap<string, DeclaredValue> = new Map(
  Object.entries(RULES_TO_DISABLE_IN_OXLINT).flatMap(([pluginPrefix, rules = {}]) =>
    Object.entries(rules).flatMap(([ruleName, value]) =>
      value == null ? [] : [[`${getOxlintPluginName(pluginPrefix)}/${ruleName}`, value] as const],
    ),
  ),
);

// The rules oxlint would run as its own rules only work with type information
const RULE_IDS_NEEDING_TYPE_INFORMATION: ReadonlySet<string> = new Set(
  NATIVE_RULES_LEFT_OUT.map(({ruleId}) => ruleId),
);

const TSCONFIG_FILE_NAME = 'tsconfig.json';

const TYPESCRIPT_FILE_REGEX = /\.[cm]?tsx?$/;

// The fixtures ESLint lints with type information
const TYPED_FIXTURE_FILE_NAMES: readonly string[] = FIXTURE_FILE_NAMES.filter(
  (fileName) => TYPESCRIPT_FILE_REGEX.test(fileName) && findFrameworkParser(fileName) == null,
);

// What they report in oxlint is compared with what ESLint reports with type information
const RULE_IDS_COMPARED_WITH_TYPE_INFORMATION: ReadonlySet<string> = new Set([
  ...RULE_IDS_NEEDING_TYPE_INFORMATION,
  ...Array.from(DECLARED_RULES, ([ruleId, declared]) =>
    declared === 'typedFiles' ? ruleId : [],
  ).flat(),
]);

const runEslint = async (directory: string, ruleIdsToSkip: readonly string[]) => {
  const {
    config: oxlintConfig,
    plugins,
    settings,
  } = await resolveProbeConfig('everyRule', ruleIdsToSkip, 'eslint');

  const rules = Object.entries(oxlintConfig.overrides.at(-1)?.rules || {});

  const fixtureParsers = await Promise.all(
    FIXTURE_FILE_NAMES.map(
      async (fileName) => [fileName, await loadFixtureParser(fileName)] as const,
    ),
  );

  const linter = new Linter({cwd: directory});

  // The same globals as in oxlint, and the parser of `typescript-eslint` where they say so. The
  // components get their parsers from the entry after these
  const globalsEntries = oxlintConfig.overrides.flatMap(({files, excludeFiles, globals}) =>
    globals
      ? {
          files,
          ...(excludeFiles && {ignores: excludeFiles}),
          languageOptions: {
            globals,
            ...(Object.hasOwn(globals, PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL) && {parser: tsParser}),
          },
        }
      : [],
  );

  const rulesWithoutTypeInformation = Object.fromEntries(
    rules.filter(([ruleId]) => !RULE_IDS_NEEDING_TYPE_INFORMATION.has(ruleId)),
  );
  const rulesWithTypeInformation = Object.fromEntries(
    rules.filter(([ruleId]) => RULE_IDS_COMPARED_WITH_TYPE_INFORMATION.has(ruleId)),
  );

  const lint = (
    fileName: string,
    languageOptions: Linter.LanguageOptions,
    rulesToRun: Linter.RulesRecord,
  ): Report[] =>
    linter
      .verify(
        ALL_FIXTURE_FILES[fileName] || '',
        [
          ...globalsEntries,
          {
            files: [fileName],
            languageOptions: {...languageOptions, sourceType: 'module'},
            linterOptions: {reportUnusedDisableDirectives: 'off'},
            plugins: Object.fromEntries(plugins),
            settings: settings || oxlintConfig.settings,
            rules: rulesToRun,
          },
        ],
        {filename: pathe.join(directory, fileName)},
      )
      .flatMap(({ruleId, line, column, message, fatal}) => {
        if (fatal) {
          logger.error(`ESLint could not lint ${fileName}: ${message}`);
        }

        return ruleId == null ? [] : {ruleId, fileName, line, column, message};
      });

  return {
    reports: fixtureParsers.flatMap(([fileName, languageOptions]) =>
      lint(fileName, languageOptions, rulesWithoutTypeInformation),
    ),
    reportsWithTypeInformation: TYPED_FIXTURE_FILE_NAMES.flatMap((fileName) =>
      lint(
        fileName,
        {
          parser: tsParser,
          parserOptions: {
            ecmaFeatures: {jsx: true},
            project: pathe.join(directory, TSCONFIG_FILE_NAME),
            tsconfigRootDir: directory,
          },
        },
        rulesWithTypeInformation,
      ),
    ),
    ruleIds: new Set(Object.keys(rulesWithoutTypeInformation)),
  };
};

/**
 * Whether the file is one of those the value of `disableInOxlint` turns a rule off in.
 * The files ESLint lints with type information are not told apart here
 */
const isFileOfDeclaredKind = (declared: DeclaredValue | undefined, fileName: string) =>
  declared === true ||
  (declared === 'frameworkFiles' && findFrameworkParser(fileName) != null) ||
  (declared === 'componentFiles' && path.matchesGlob(fileName, COMPONENT_FILES));

const REPORT_STYLE_OPTIONS: Readonly<StyleTextOptions> = {stream: process.stdout};

const describeRule = (ruleId: string) => {
  const declared = DECLARED_RULES.get(ruleId);
  return `${styleRuleName(ruleId, REPORT_STYLE_OPTIONS)}${declared == null ? '' : styleText('dim', ` (declared: ${String(declared)})`, REPORT_STYLE_OPTIONS)}`;
};

const describeThrows = (throws: ReadonlyMap<string, string>) =>
  Array.from(throws, ([fileName, error]) => `${fileName}: ${error}`).join(' | ');

const describeNativeRules = (
  table: Readonly<Partial<Record<string, OxlintNativeTypeAwareRules>>>,
) =>
  new Set(
    Object.entries(table).flatMap(([pluginPrefix, nativeRules]) =>
      Object.entries(nativeRules?.rules || {}).map(
        ([ruleName, nativeRule]) =>
          `${prefixRuleName(pluginPrefix, ruleName)} as ${nativeRules?.plugin}/${ruleName}${nativeRule?.isFixable ? ', fixable' : ''}`,
      ),
    ),
  );

const groupByRule = (reports: readonly Report[]) => Map.groupBy(reports, ({ruleId}) => ruleId);

const describeReport = ({fileName, line, column, message}: Report) =>
  `${fileName}:${line}:${column} ${message}`;

// The rules of oxlint itself report other messages and columns than the rules they stand for
const describeReportLine = ({fileName, line}: Report) => `${fileName}:${line}`;

const describeReports = (reports: readonly Report[] = []) =>
  new Set(reports.map((report) => describeReport(report)));

/**
 * Returns the reports only one of the two linters gives
 */
const diffReports = (
  inOxlint: readonly Report[] = [],
  inEslint: readonly Report[] = [],
  describe: (report: Report) => string = describeReport,
) => {
  const describedInOxlint = new Set(inOxlint.map((report) => describe(report)));
  const describedInEslint = new Set(inEslint.map((report) => describe(report)));
  return {
    onlyInOxlint: inOxlint.filter((report) => !describedInEslint.has(describe(report))),
    onlyInEslint: inEslint.filter((report) => !describedInOxlint.has(describe(report))),
  };
};

const getThrowingRules = (reports: readonly Report[]) =>
  reports
    .filter(({message}) => message.startsWith(PROBE_ERROR_MESSAGE_PREFIX))
    .reduce((acc, {ruleId, fileName, message}) => {
      mapGetOrInsertComputed(acc, ruleId, () => new Map<string, string>()).set(
        fileName,
        message.slice(PROBE_ERROR_MESSAGE_PREFIX.length),
      );
      return acc;
    }, new Map<string, Map<string, string>>());

type ThrowsByRule = ReadonlyMap<string, ReadonlyMap<string, string>>;

// ESLint only runs the rules these stand for with type information
const NATIVE_RULE_IDS_LEFT_OUT: ReadonlySet<string> = new Set(
  NATIVE_RULES_LEFT_OUT.map(({nativeRuleId}) => nativeRuleId),
);

/**
 * Returns the files each rule throws on in the first lint, but not in the other one
 */
const getThrowsMissingIn = (throws: ThrowsByRule, otherThrows: ThrowsByRule) =>
  new Map(
    [...throws].flatMap(([ruleId, throwsPerFile]) => {
      const throwsOnlyHere = new Map(
        [...throwsPerFile].filter(([fileName]) => !otherThrows.get(ruleId)?.has(fileName)),
      );
      return throwsOnlyHere.size > 0 ? [[ruleId, throwsOnlyHere] as const] : [];
    }),
  );

const MAX_DIFFERENCES_SHOWN_PER_DECLARED_RULE = 3;

const CAVEAT =
  'Every line above is a candidate, not a verdict: the fixtures only reach some code paths of each rule, and a difference in what is reported may come from how the two tools parse the code. Read the rule source before changing the metadata.';

/**
 * Compares what the rules do in oxlint with what they do in ESLint, both without type information
 */
const compareLinters = (oxlintReports: readonly Report[], eslintReports: readonly Report[]) => {
  const throwingInOxlint = getThrowingRules(oxlintReports);
  const throwingInEslint = getThrowingRules(eslintReports);
  const oxlintReportsByRule = groupByRule(oxlintReports);
  const eslintReportsByRule = groupByRule(eslintReports);

  const rulesReportingDifferently = [
    ...new Set([...oxlintReportsByRule.keys(), ...eslintReportsByRule.keys()]),
  ]
    .filter((ruleId) => !NATIVE_RULE_IDS_LEFT_OUT.has(ruleId))
    .sort()
    .flatMap((ruleId) => {
      // What a rule reports in a file it throws on in either tool is not compared
      const withoutThrows = (reports: readonly Report[] | undefined) =>
        reports?.filter(
          ({fileName}) =>
            !throwingInOxlint.get(ruleId)?.has(fileName) &&
            !throwingInEslint.get(ruleId)?.has(fileName),
        );
      const {onlyInOxlint, onlyInEslint} = diffReports(
        withoutThrows(oxlintReportsByRule.get(ruleId)),
        withoutThrows(eslintReportsByRule.get(ruleId)),
      );
      return onlyInOxlint.length === 0 && onlyInEslint.length === 0
        ? []
        : {ruleId, onlyInOxlint, onlyInEslint};
    });

  return {
    throwingInEslint,
    throwingOnlyInOxlint: getThrowsMissingIn(throwingInOxlint, throwingInEslint),
    oxlintReportsByRule,
    rulesReportingDifferently,
  };
};

const printSection = (title: string, lines: readonly string[]) => {
  console.log(`\n${styleText('bold', title, REPORT_STYLE_OPTIONS)} (${lines.length})`);
  console.log(lines.length > 0 ? lines.map((line) => `  ${line}`).join('\n') : '  none');
};

const main = async () => {
  const argv = cli({
    name: 'detect-oxlint-rules',
    strictFlags: true,
    flags: {
      strict: {
        type: Boolean,
        description:
          'Exit with a non-zero code when a rule of the config generated with every Config enabled throws in oxlint, when a rule reports in the files of the frameworks what ESLint does not, when the rules oxlint runs as its own are out of date, or when a rule declared with `disableInOxlint` does in oxlint what it does in ESLint',
        default: false,
      },
    },
  });

  // The real path, as oxlint reports it
  const directory = await fs.realpath(await fs.mkdtemp(pathe.join(os.tmpdir(), 'oxlint-probe-')));
  await Promise.all(
    Object.entries(ALL_FIXTURE_FILES).map(([fileName, source]) =>
      fs.writeFile(pathe.join(directory, fileName), source),
    ),
  );

  const initialWorkingDirectory = process.cwd();
  try {
    // One after another, so that only one process holds every plugin at a time
    const {reports: configReports, rulesRefused: rulesRefusedInConfig} = await runOxlint(
      directory,
      'config',
    );
    const {reports: oxlintReports, rulesRefused} = await runOxlint(
      directory,
      'everyRule',
      new Map(rulesRefusedInConfig),
    );
    // Some rules look for packages and config files in the working directory, as oxlint is run
    // there
    process.chdir(directory);
    const {
      reports: eslintReports,
      reportsWithTypeInformation: eslintReportsWithTypeInformation,
      ruleIds: eslintRuleIds,
    } = await runEslint(directory, [...rulesRefused.keys()]);

    const comparisonInGeneralFixtures = compareLinters(
      inGeneralFixtures(oxlintReports),
      inGeneralFixtures(eslintReports),
    );

    // Unlike the other differences, a rule throwing on the same file in ESLint is not a matter of
    // oxlint
    const failingInConfig = [
      ...rulesRefusedInConfig,
      ...Array.from(
        getThrowsMissingIn(
          getThrowingRules(inGeneralFixtures(configReports)),
          comparisonInGeneralFixtures.throwingInEslint,
        ),
        ([ruleId, throws]) => [ruleId, describeThrows(throws)] as const,
      ),
    ];
    printSection(
      'Rules failing with the config generated with every Config enabled',
      failingInConfig.map(([ruleId, error]) => `${describeRule(ruleId)} ${error}`),
    );

    // Wherever ESLint places the same report, as oxlint places the reports about a whole component
    // at the start of its script part
    const eslintReportsIgnoringPositions = new Set(
      eslintReports.map(({ruleId, fileName, message}) => `${ruleId} ${fileName} ${message}`),
    );
    // With the generated config, and with every rule, but the ones declared as turned off there.
    // Only the rules ESLint runs too, unlike the type-aware rules of oxlint, are compared
    const falsePositivesInFrameworkFiles = groupByRule(
      inGeneralFixtures([...configReports, ...oxlintReports]).filter(
        ({ruleId, fileName, message}) =>
          eslintRuleIds.has(ruleId) &&
          findFrameworkParser(fileName) != null &&
          !isFileOfDeclaredKind(DECLARED_RULES.get(ruleId), fileName) &&
          !message.startsWith(PROBE_ERROR_MESSAGE_PREFIX) &&
          !eslintReportsIgnoringPositions.has(`${ruleId} ${fileName} ${message}`),
      ),
    );
    printSection(
      'Rules reporting in the files of the frameworks what ESLint does not',
      Array.from(
        falsePositivesInFrameworkFiles,
        ([ruleId, reports]) =>
          `${describeRule(ruleId)}\n${Array.from(describeReports(reports), (report) => `      + ${report}`).join('\n')}`,
      ),
    );

    const {pluginsMetadata, oxlintNativeRules} = await allKeyed({
      pluginsMetadata: readPluginMetadata(),
      oxlintNativeRules: readOxlintNativeRules(),
    });

    const nativeRulesNow = describeNativeRules(
      resolveOxlintNativeTypeAwareRules(
        pluginsMetadata,
        Object.entries(RULES_REQUIRING_TYPE_INFORMATION).flatMap(([prefix, requirement]) =>
          Object.entries(requirement?.rules || {}).map(([ruleName, value]) => ({
            prefix,
            ruleName,
            value,
          })),
        ),
        oxlintNativeRules,
      ),
    );

    // Generated from the rules oxlint listed when the metadata was generated last
    const nativeRulesGenerated = describeNativeRules(RULES_WITH_OXLINT_TYPE_AWARE_VERSION);

    const staleNativeRules = [
      ...Array.from(nativeRulesNow.difference(nativeRulesGenerated), (rule) => `+ ${rule}`),
      ...Array.from(nativeRulesGenerated.difference(nativeRulesNow), (rule) => `- ${rule}`),
      ...findUnclaimedOxlintNativeTypeAwareRules(pluginsMetadata, oxlintNativeRules).map(
        (nativeRuleName) => `? ${nativeRuleName}, in a plugin of oxlint no plugin metadata names`,
      ),
    ];

    printSection(
      'Rules requiring type information that oxlint runs as its own rules, not as generated',
      staleNativeRules,
    );

    printSection(
      'Rules oxlint refuses to register',
      Array.from(rulesRefused, ([ruleId, error]) => `${describeRule(ruleId)} ${error}`),
    );

    printSection(
      'Rules throwing in oxlint, but not in ESLint',
      Array.from(
        comparisonInGeneralFixtures.throwingOnlyInOxlint,
        ([ruleId, throws]) => `${describeRule(ruleId)} ${describeThrows(throws)}`,
      ),
    );

    printSection(
      'Rules reporting something else in oxlint than in ESLint',
      comparisonInGeneralFixtures.rulesReportingDifferently.map(
        ({ruleId, onlyInOxlint, onlyInEslint}) =>
          `${describeRule(ruleId)}\n${[
            ...Array.from(describeReports(onlyInOxlint), (report) => `      + ${report}`),
            ...Array.from(describeReports(onlyInEslint), (report) => `      - ${report}`),
          ].join('\n')}`,
      ),
    );

    const comparisonInAllFixtures = compareLinters(oxlintReports, eslintReports);
    const eslintReportsWithTypeInformationByRule = groupByRule(eslintReportsWithTypeInformation);

    /**
     * Returns what the rule does in oxlint, in the files `disableInOxlint` turns it off in, that it
     * does not do in ESLint
     */
    const findDifferencesOfDeclaredRule = (ruleId: string, declared: DeclaredValue) => {
      const nativeRule = NATIVE_RULES_LEFT_OUT.find((rule) => rule.ruleId === ruleId);
      if (nativeRule || declared === 'typedFiles') {
        const {onlyInOxlint, onlyInEslint} = diffReports(
          comparisonInAllFixtures.oxlintReportsByRule
            .get(nativeRule?.nativeRuleId || ruleId)
            ?.filter(({fileName}) => TYPED_FIXTURE_FILE_NAMES.includes(fileName)),
          eslintReportsWithTypeInformationByRule.get(ruleId),
          nativeRule ? describeReportLine : describeReport,
        );
        return [
          ...Array.from(describeReports(onlyInOxlint), (report) => `+ ${report}`),
          // A rule of a plugin reporting less without type information is not what the trait is
          // about
          ...(nativeRule
            ? Array.from(describeReports(onlyInEslint), (report) => `- ${report}`)
            : []),
        ];
      }

      const {onlyInOxlint = [], onlyInEslint = []} =
        comparisonInAllFixtures.rulesReportingDifferently.find((rule) => rule.ruleId === ruleId) ||
        {};
      const inFilesOfDeclaredKind = (reports: readonly Report[]) =>
        describeReports(reports.filter(({fileName}) => isFileOfDeclaredKind(declared, fileName)));
      const refusal = rulesRefused.get(ruleId);
      return [
        ...(refusal == null ? [] : [`refused: ${refusal}`]),
        ...Array.from(
          comparisonInAllFixtures.throwingOnlyInOxlint.get(ruleId) || [],
          ([fileName, error]) =>
            isFileOfDeclaredKind(declared, fileName) ? `throws on ${fileName}: ${error}` : [],
        ).flat(),
        ...Array.from(inFilesOfDeclaredKind(onlyInOxlint), (report) => `+ ${report}`),
        ...Array.from(inFilesOfDeclaredKind(onlyInEslint), (report) => `- ${report}`),
      ];
    };

    const [declaredRulesStillFailing, declaredRulesNotFailing] = arrayPartition(
      Array.from(DECLARED_RULES, ([ruleId, declared]) => ({
        ruleId,
        differences: findDifferencesOfDeclaredRule(ruleId, declared),
      })),
      ({differences}) => differences.length > 0,
    );
    printSection(
      'Rules declared as disabled in oxlint, with what they do differently there',
      declaredRulesStillFailing.map(
        ({ruleId, differences}) =>
          `${describeRule(ruleId)}\n${[
            ...differences.slice(0, MAX_DIFFERENCES_SHOWN_PER_DECLARED_RULE),
            ...(differences.length > MAX_DIFFERENCES_SHOWN_PER_DECLARED_RULE
              ? [`and ${differences.length - MAX_DIFFERENCES_SHOWN_PER_DECLARED_RULE} more`]
              : []),
          ]
            .map((difference) => `      ${difference}`)
            .join('\n')}`,
      ),
    );
    printSection(
      'Rules declared as disabled in oxlint, but doing the same there as in ESLint',
      declaredRulesNotFailing.map(({ruleId}) => {
        const ruleIdInOxlint =
          NATIVE_RULES_LEFT_OUT.find((rule) => rule.ruleId === ruleId)?.nativeRuleId || ruleId;
        return `${describeRule(ruleId)}${comparisonInAllFixtures.oxlintReportsByRule.has(ruleIdInOxlint) ? '' : styleText('dim', ' reports nothing in the fixtures', REPORT_STYLE_OPTIONS)}`;
      }),
    );

    console.log(`\n${styleText('dim', CAVEAT, REPORT_STYLE_OPTIONS)}`);

    if (argv.flags.strict && failingInConfig.length > 0) {
      logger.error(
        `${failingInConfig.length} ${pluralize(failingInConfig.length, 'rule fails', 'rules fail')} in oxlint with the generated config. Declare each one with \`disableInOxlint\` in its plugin metadata file`,
      );
      process.exitCode = 1;
    }

    if (argv.flags.strict && staleNativeRules.length > 0) {
      logger.error(
        'The rules oxlint runs as its own rules are out of date. Run the `prep` script, and name the plugin of oxlint in the metadata of the plugin a new one belongs to',
      );
      process.exitCode = 1;
    }

    if (argv.flags.strict && declaredRulesNotFailing.length > 0) {
      logger.error(
        `${declaredRulesNotFailing.length} ${pluralize(declaredRulesNotFailing.length, 'rule')} declared with \`disableInOxlint\` ${pluralize(declaredRulesNotFailing.length, 'lints', 'lint')} the fixtures in oxlint as in ESLint. If the rule works in oxlint now, drop the trait. Otherwise, add the code it fails on to the fixtures`,
      );
      process.exitCode = 1;
    }

    if (argv.flags.strict && falsePositivesInFrameworkFiles.size > 0) {
      logger.error(
        `${falsePositivesInFrameworkFiles.size} ${pluralize(falsePositivesInFrameworkFiles.size, 'rule reports', 'rules report')} in the files of the frameworks what ESLint does not. Declare each one with \`disableInOxlint: 'componentFiles'\` in its plugin metadata file, or with \`'frameworkFiles'\` when it also does in the files without a template`,
      );
      process.exitCode = 1;
    }
  } finally {
    process.chdir(initialWorkingDirectory);
    await fs.rm(directory, {force: true, recursive: true});
  }
};

await main();
