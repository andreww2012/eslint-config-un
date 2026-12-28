// cspell:ignore deepscan
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import type * as Eslint from 'eslint';
import type {OxlintConfig} from 'oxlint';
import ourPackageJson from '../../../package.json' with {type: 'json'};
import type {EslintPlugin} from '../../eslint/eslint-types';
import {mapPluginRules, prefixRuleName} from '../../eslint/eslint-utils';
import {allUnionMembers, isObject, isPlainObject, readFileSafe, sha256} from '../../utils';
import {getCacheDirectory} from '../cache';
import {cachePerFile, isReportDisabledByComment} from './directives';

type OxlintOwnPluginName = NonNullable<OxlintConfig['plugins']>[number];

/**
 * The names of oxlint's own plugins
 */
const OWN_PLUGIN_NAMES = allUnionMembers<OxlintOwnPluginName, {readonly: true}>()([
  'eslint',
  'import',
  'jest',
  'jsdoc',
  'jsx-a11y',
  'nextjs',
  'node',
  'oxc',
  'promise',
  'react',
  'react-perf',
  'typescript',
  'unicorn',
  'vitest',
  'vue',
]);

/**
 * The other names oxlint knows its own plugins by
 */
// Nothing oxlint exports lists them: these are the names `LintPlugins::try_from` accepts in its
// source
const OWN_PLUGIN_NAME_ALIASES: readonly string[] = [
  '@typescript-eslint',
  'deepscan',
  'import-x',
  'jsx-a11y-x',
  'jsx_a11y',
  'jsx_a11y-x',
  'react-hooks',
  'react_hooks',
  'react_perf',
  'typescript-eslint',
  'typescript_eslint',
];

/**
 * The names oxlint lets a JS plugin have, while it reads the rules under them as the rules of its
 * own `nextjs` plugin
 */
const NAMES_OF_RULES_READ_AS_OWN: readonly string[] = ['@next', '@next/next'];

/**
 * The names a JS plugin can't work under in oxlint
 */
// oxlint refuses to register a JS plugin under a name of its own plugin, even if that plugin is not
// used
export const RESERVED_PLUGIN_NAMES: ReadonlySet<string> = new Set([
  ...OWN_PLUGIN_NAMES,
  ...OWN_PLUGIN_NAME_ALIASES,
  ...NAMES_OF_RULES_READ_AS_OWN,
]);

const RESERVED_PLUGIN_NAME_SUFFIX = '-js';

/**
 * The name oxlint knows ESLint's own rules by
 */
const ESLINT_PLUGIN_NAME = 'eslint';

/**
 * Returns the name the plugin registered under the given prefix has in oxlint: the prefix itself,
 * or, if oxlint reserves it, the prefix with `-js` appended.
 * ESLint's own rules, which have no prefix, get `eslint-js`
 */
export const getOxlintPluginName = (pluginPrefix: string) => {
  const name = pluginPrefix || ESLINT_PLUGIN_NAME;
  return RESERVED_PLUGIN_NAMES.has(name) ? `${name}${RESERVED_PLUGIN_NAME_SUFFIX}` : name;
};

const PLUGINS_REGISTRY_KEY = `${ourPackageJson.name}:oxlint-plugins`;

// The `rules` getter runs when oxlint registers the plugin, so a language server reloading the
// config gets the rules it registered last
const renderPluginModule = (
  pluginName: string,
) => `const plugins = globalThis[Symbol.for(${JSON.stringify(PLUGINS_REGISTRY_KEY)})];
const name = ${JSON.stringify(pluginName)};
if (!plugins?.has(name)) {
  throw new Error(${JSON.stringify(`The ${pluginName} plugin can only be loaded by the oxlint config that has generated it`)});
}
export default {
  get rules() {
    return plugins.get(name).rules;
  },
};
`;

const SAFE_FILE_NAME_REGEX = /^[\w-]+$/;
const UNSAFE_FILE_NAME_CHARACTERS_REGEX = /[^\w-]+/g;

const getPluginModuleFileName = (pluginName: string) =>
  `${
    SAFE_FILE_NAME_REGEX.test(pluginName)
      ? pluginName
      : `${pluginName.replaceAll(UNSAFE_FILE_NAME_CHARACTERS_REGEX, '_')}-${sha256(pluginName).slice(0, 8)}`
  }.mjs`;

/**
 * Registers the plugins and writes a module to a real FS for each of them (because oxlint is only
 * able to load them by their path).
 * Returns the
 * [`jsPlugins` entries](https://oxc.rs/docs/guide/usage/linter/config-file-reference#jsplugins)
 */
export const registerOxlintPlugins = async (
  plugins: ReadonlyMap<string, EslintPlugin>,
): Promise<{name: string; specifier: string}[]> => {
  // The registry is kept on the global object, as oxlint loads the plugin modules in the process
  // that has evaluated the config file
  const pluginRegistrySymbol = Symbol.for(PLUGINS_REGISTRY_KEY);
  const existingPluginRegistry: unknown = Reflect.get(globalThis, pluginRegistrySymbol);
  // eslint-disable-next-line ts/no-unsafe-assignment -- Not possible to work this around
  const pluginRegistry: Map<string, EslintPlugin> =
    (existingPluginRegistry instanceof Map && existingPluginRegistry) || new Map();
  Reflect.set(globalThis, pluginRegistrySymbol, pluginRegistry);

  plugins.forEach((plugin, pluginName) => {
    pluginRegistry.set(pluginName, plugin);
  });

  const oxlintPluginsPath = path.join(
    getCacheDirectory() || path.join(os.tmpdir(), ourPackageJson.name),
    'oxlint-plugins',
  );
  await fs.mkdir(oxlintPluginsPath, {recursive: true});

  return await Promise.all(
    Array.from(plugins.keys(), async (pluginName) => {
      const modulePath = path.join(oxlintPluginsPath, getPluginModuleFileName(pluginName));
      const moduleCode = renderPluginModule(pluginName);
      if ((await readFileSafe(modulePath)) !== moduleCode) {
        // Another oxlint process may be reading the file at the same time
        const temporaryPath = `${modulePath}.${process.pid}.tmp`;
        await fs.writeFile(temporaryPath, moduleCode);
        await fs.rename(temporaryPath, modulePath).catch(async (error: unknown) => {
          await fs.rm(temporaryPath, {force: true});
          // Windows refuses to replace a file another process has open, which another process
          // writing the same code may also have done
          if ((await readFileSafe(modulePath)) !== moduleCode) {
            throw error;
          }
        });
      }

      return {
        name: pluginName,
        specifier: pathToFileURL(modulePath).href,
      };
    }),
  );
};

/**
 * The global the oxlint config turns off in the files ESLint parses with `typescript-eslint`
 */
// A global that is off declares no variable, and no identifier can have this name
export const PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL = 'parsed by typescript-eslint';

/**
 * The global the oxlint config turns off in the files ESLint parses with the parser of a component
 * language, like Vue
 */
export const PARSED_BY_COMPONENT_PARSER_GLOBAL = 'parsed by a component parser';

// Some rules still report the way ESLint took reports before the descriptors, with the node and
// the message as arguments of their own, which oxlint takes too
type ReportArguments = [descriptor: Eslint.Rule.ReportDescriptor, ...legacyArguments: unknown[]];

interface RuleCreation {
  readsMissingParserService: boolean;
  reports: ReportArguments[];
}

// The rule being created in a file that a component parser parses in ESLint
let ruleBeingCreated: RuleCreation | null = null;

/**
 * The key of the object the oxlint config gives as the options of a rule that gets them in-process,
 * holding the index of the options
 */
export const IN_PROCESS_OPTIONS_KEY = 'inProcessOptions';

/**
 * The options a rule gets in-process instead of from the oxlint config, as ESLint gives them
 */
export interface InProcessRuleOptions {
  /**
   * The options of each rule entry, by the index the oxlint config gives
   */
  options: readonly (readonly unknown[])[];

  /**
   * The options of a rule entry with only a severity
   */
  optionsOfSeverityOnly: readonly unknown[];
}

/**
 * Returns the options the rule gets in-process for the options the oxlint config gives
 */
export const resolveInProcessOptions = (
  {options, optionsOfSeverityOnly}: InProcessRuleOptions,
  configOptions: readonly unknown[],
) => {
  const index: unknown = isPlainObject(configOptions[0])
    ? configOptions[0][IN_PROCESS_OPTIONS_KEY]
    : undefined;
  return (typeof index === 'number' && options[index]) || optionsOfSeverityOnly;
};

/**
 * A plugin to register in oxlint, with the rules it registers
 */
export interface PluginForOxlint {
  plugin: EslintPlugin;
  ruleNames: readonly string[];

  /**
   * The prefix the plugin has in ESLint, if oxlint knows it by another name.
   * The rules also follow the `eslint-disable*` comments using the names they have in ESLint
   */
  eslintPluginPrefix: string | null;

  /**
   * The options the rules get in-process, by rule name
   */
  inProcessOptions?: ReadonlyMap<string, InProcessRuleOptions>;
}

interface LineAndColumn {
  line: number;
  column: number;
}

/**
 * Returns the report with the columns of its location moved into their lines, if they are outside
 */
const withValidLocation = (
  descriptor: Eslint.Rule.ReportDescriptor,
  {lines}: Eslint.SourceCode,
) => {
  const location = 'loc' in descriptor ? descriptor.loc : null;
  if (!location) {
    return descriptor;
  }

  const moveIntoLine = <Position extends LineAndColumn>(position: Position) => ({
    ...position,
    column: Math.min(
      Math.max(position.column, 0),
      lines[position.line - 1]?.length ?? position.column,
    ),
  });
  // A rule may give the start of a location alone, unlike what the types of ESLint say
  const moveIntoLines = <Location extends {start: LineAndColumn; end?: LineAndColumn | null}>(
    sourceLocation: Location,
  ) => ({
    ...sourceLocation,
    start: moveIntoLine(sourceLocation.start),
    ...(sourceLocation.end && {end: moveIntoLine(sourceLocation.end)}),
  });
  return {
    ...descriptor,
    loc: 'start' in location ? moveIntoLines(location) : moveIntoLine(location),
  };
};

type RuleFix = NonNullable<Eslint.Rule.ReportDescriptor['fix']>;

// A fix reading the TypeScript nodes, which oxlint does not have, throws. oxlint computes the fixes
// when the rule reports, so that would lose every report of the file
const withSafeFix =
  (fix: RuleFix): RuleFix =>
  (fixer) => {
    try {
      const fixes = fix(fixer);
      // A generator only throws once it is read
      return fixes && Symbol.iterator in fixes ? [...fixes] : fixes;
    } catch {
      return null;
    }
  };

// What the parser of `typescript-eslint` gives without type information. The node maps stay empty,
// as oxlint has no TypeScript nodes to map. Frozen, as every rule of every file gets this object
const TYPESCRIPT_ESLINT_PARSER_SERVICES = Object.freeze({
  program: null,
  esTreeNodeToTSNodeMap: new WeakMap(),
  tsNodeToESTreeNodeMap: new WeakMap(),
  // oxlint doesn't tell the compiler options. These are on, as otherwise the fixes of
  // `ts/consistent-type-imports` would break the imports that decorator metadata needs at runtime
  emitDecoratorMetadata: true,
  experimentalDecorators: true,
  isolatedDeclarations: false,
});

/**
 * Returns the parser services, noting when the rule being created requests one that is missing
 */
const trackMissingParserServices = <ParserServices extends object>(
  parserServices: ParserServices,
) =>
  new Proxy(parserServices, {
    get: (target, key, receiver) => {
      if (ruleBeingCreated && typeof key === 'string' && !Reflect.has(target, key)) {
        ruleBeingCreated.readsMissingParserService = true;
      }

      return Reflect.get(target, key, receiver);
    },
    has: (target, key) => {
      const hasKey = Reflect.has(target, key);
      if (ruleBeingCreated && typeof key === 'string' && !hasKey) {
        ruleBeingCreated.readsMissingParserService = true;
      }

      return hasKey;
    },
  });

interface FileParsers {
  isParsedByTypescriptEslint: boolean;
  isParsedByComponentParser: boolean;
}

/**
 * Returns a copy of the source code object with the parser services ESLint would give, as far as
 * oxlint can, the same for every rule linting the file
 */
// A copy of the own properties, so that spreading it gives what spreading the original does. A new
// one for each file, as the rules may cache what they compute by the source code object
const getSourceCodeOfFile = cachePerFile(
  (sourceCode, {isParsedByTypescriptEslint, isParsedByComponentParser}: FileParsers) => {
    const parserServices: unknown = isParsedByTypescriptEslint
      ? TYPESCRIPT_ESLINT_PARSER_SERVICES
      : sourceCode.parserServices;
    return Object.create(Reflect.getPrototypeOf(sourceCode), {
      ...Object.getOwnPropertyDescriptors(sourceCode),
      parserServices: {
        enumerable: true,
        value:
          isParsedByComponentParser && isObject(parserServices)
            ? trackMissingParserServices(parserServices)
            : parserServices,
      },
    }) as Eslint.SourceCode; // eslint-disable-line un/no-type-assertion -- Only `parserServices` is replaced
  },
);

interface RuleChanges {
  eslintRuleName: string;
  isKnownByAnotherNameInOxlint: boolean;
  settings: Record<string, unknown> | null;
  inProcessOptions: InProcessRuleOptions | undefined;
}

/**
 * Returns the report with fixes that are left out if they throw
 */
const withSafeFixes = (descriptor: Eslint.Rule.ReportDescriptor): Eslint.Rule.ReportDescriptor => ({
  ...descriptor,
  ...(descriptor.fix && {fix: withSafeFix(descriptor.fix)}),
  ...(descriptor.suggest && {
    suggest: descriptor.suggest.map((suggestion) => ({
      ...suggestion,
      fix: withSafeFix(suggestion.fix),
    })),
  }),
});

const withContextChanges = (
  rule: Eslint.Rule.RuleModule,
  {eslintRuleName, isKnownByAnotherNameInOxlint, settings, inProcessOptions}: RuleChanges,
): Eslint.Rule.RuleModule => ({
  // `createOnce` is left out, as oxlint would call it instead of `create`, with a context that is
  // not changed
  ...(rule.meta && {
    meta: inProcessOptions
      ? // The options in the oxlint config only point to the options the rule gets in-process
        {...rule.meta, schema: false, defaultOptions: []}
      : rule.meta,
  }),
  create: (context: Eslint.Rule.RuleContext) => {
    const globals = context.languageOptions.globals || {};

    const reportToOxlint = (...reportArguments: ReportArguments) => {
      const [descriptor, ...legacyArguments] = reportArguments;
      if (legacyArguments.length > 0) {
        const report: (...legacyReportArguments: ReportArguments) => void =
          context.report.bind(context);
        report(...reportArguments);
      } else if (
        // oxlint follows the `eslint-disable*` comments itself, but only the ones using the name
        // it knows the rule by
        !isReportDisabledByComment(
          context.sourceCode,
          eslintRuleName,
          descriptor,
          isKnownByAnotherNameInOxlint,
        )
      ) {
        // ESLint takes a column outside its line. Some rules report before the start of a line,
        // so that an `eslint-disable` comment in it does not hide them, and some past its end.
        // oxlint moves such a report to the line above or below, or throws if there is none
        context.report(withSafeFixes(withValidLocation(descriptor, context.sourceCode)));
      }
    };

    const fileParsers: FileParsers = {
      isParsedByTypescriptEslint: Object.hasOwn(globals, PARSED_BY_TYPESCRIPT_ESLINT_GLOBAL),
      isParsedByComponentParser: Object.hasOwn(globals, PARSED_BY_COMPONENT_PARSER_GLOBAL),
    };
    const creation: RuleCreation | null = fileParsers.isParsedByComponentParser
      ? {readsMissingParserService: false, reports: []}
      : null;
    const changedContext = Object.create(context, {
      // The properties are configurable, as a rule may wrap the context in a proxy returning
      // something else for them
      ...(settings && {settings: {configurable: true, enumerable: true, value: settings}}),
      ...(inProcessOptions && {
        options: {
          configurable: true,
          enumerable: true,
          value: resolveInProcessOptions(inProcessOptions, context.options),
        },
      }),
      report: {
        configurable: true,
        enumerable: true,
        value: (...reportArguments: ReportArguments) => {
          if (creation && ruleBeingCreated === creation) {
            creation.reports.push(reportArguments);
          } else {
            reportToOxlint(...reportArguments);
          }
        },
      },
      sourceCode: {
        configurable: true,
        enumerable: true,
        value: getSourceCodeOfFile(context.sourceCode, fileParsers),
      },
    }) as typeof context; // eslint-disable-line un/no-type-assertion -- Only the properties above are replaced
    if (!creation) {
      return rule.create(changedContext);
    }

    const ruleCreatedBefore = ruleBeingCreated;
    ruleBeingCreated = creation;
    try {
      const visitor = rule.create(changedContext);
      // A rule requesting a parser service oxlint does not give, and reporting before it has seen
      // any code, reports the missing parser, like the rules of `eslint-plugin-vue` do
      const hasReportedMissingParser =
        creation.readsMissingParserService && creation.reports.length > 0;
      if (!hasReportedMissingParser) {
        creation.reports.forEach((reportArguments) => {
          reportToOxlint(...reportArguments);
        });
      }

      return hasReportedMissingParser ? {} : visitor;
    } finally {
      ruleBeingCreated = ruleCreatedBefore;
    }
  },
});

/**
 * Returns a copy of the plugin with only the given rules, with what they see from oxlint changed
 * as given, and the given settings instead of the ones oxlint passes, which have been through JSON.
 * In the files ESLint parses with `typescript-eslint`, the rules also get the parser services it
 * gives without type information.
 * In the files ESLint parses with the parser of a component language, a rule reporting the missing
 * parser is left out of the file
 */
export const preparePluginForOxlint = (
  oxlintPluginName: string,
  {plugin, ruleNames, eslintPluginPrefix, inProcessOptions}: PluginForOxlint,
  settings: Record<string, unknown> | null,
): EslintPlugin => {
  const rules = plugin.rules || {};
  const usedRules = Object.defineProperties(
    {},
    Object.fromEntries(
      ruleNames.flatMap((ruleName) => {
        const descriptor = Object.getOwnPropertyDescriptor(rules, ruleName);
        return descriptor ? [[ruleName, descriptor]] : [];
      }),
    ),
  );
  return {
    ...plugin,
    rules: mapPluginRules(usedRules, ruleNames, (rule, ruleName) =>
      withContextChanges(rule, {
        eslintRuleName: prefixRuleName(eslintPluginPrefix ?? oxlintPluginName, ruleName),
        isKnownByAnotherNameInOxlint: eslintPluginPrefix != null,
        settings,
        inProcessOptions: inProcessOptions?.get(ruleName),
      }),
    ),
  };
};
