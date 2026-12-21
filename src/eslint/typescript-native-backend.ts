import {createRequire} from 'node:module';
import type {
  ParserOptions as TsEslintParserOptions,
  parseForESLint,
} from '@typescript-eslint/parser';
import type * as ts from 'typescript';
import {mapValues, objectEntriesUnsafe, omit, styleRuleName} from '../utils';
import type {EslintFlatConfigEntry} from './eslint-types';
import {type EslintPluginRule, mapPluginRules} from './eslint-utils';

export type TypescriptNativeBackendName = 'tsgo' | 'tsrs';

const SCOPE_MANAGER_LIBS_MODULE_REGEX =
  /[/\\]@typescript-eslint[/\\]scope-manager[/\\]dist[/\\]lib[/\\]index\.js$/;

const require = createRequire(import.meta.url);
const YEARLY_LIB_PREFIX_REGEX = /^es\d{4}/;

/**
 * Makes the scope analysis accept a library it doesn't know, if the library only differs from
 * a known one by its yearly prefix, like `es2026.array` and `esnext.array`
 */
const aliasUnknownLib = (libName: string) => {
  // TODO remove once https://github.com/typescript-eslint/typescript-eslint/issues/13360 is fixed
  const knownLibName = libName.replace(YEARLY_LIB_PREFIX_REGEX, 'esnext');
  // The map of known libraries is not exported, and the scope analysis may be installed more
  // than once
  Object.entries(require.cache).forEach(([modulePath, module]) => {
    const moduleExports: unknown = module?.exports;
    const libs =
      SCOPE_MANAGER_LIBS_MODULE_REGEX.test(modulePath) &&
      typeof moduleExports === 'object' &&
      moduleExports &&
      'lib' in moduleExports &&
      moduleExports.lib;
    const knownLib: unknown = libs instanceof Map ? libs.get(knownLibName) : null;
    if (knownLib && libs instanceof Map) {
      libs.set(libName, knownLib);
    }
  });
};

type RuleContext = Parameters<EslintPluginRule['create']>[0];
type RuleReport = Parameters<RuleContext['report']>[0];

const getReportLine = ({sourceCode}: RuleContext, report: RuleReport) => {
  if ('loc' in report) {
    return 'start' in report.loc ? report.loc.start.line : report.loc.line;
  }

  return sourceCode.getLoc(report.node).start.line;
};

/**
 * Finds the lines where the reports of the rule are disabled by the comments
 */
const getLinesDisabledByComments = ({id, sourceCode}: RuleContext) => {
  const directives = (sourceCode.getDisableDirectives?.().directives || [])
    .filter(
      ({value}) =>
        // Without a list of rules, a comment is about all of them
        value.trim().length === 0 || value.split(',').some((ruleId) => ruleId.trim() === id),
    )
    .map(({type, node}) => ({type, ...sourceCode.getLoc(node)}));

  const lineRanges = directives.flatMap(
    ({type, start, end}, index): [firstLine: number, lastLine: number][] => {
      if (type === 'enable') {
        return [];
      }

      if (type === 'disable') {
        const nextEnablingDirective = directives
          .slice(index + 1)
          .find((directive) => directive.type === 'enable');
        return [[start.line, nextEnablingDirective?.start.line ?? Number.POSITIVE_INFINITY]];
      }

      const line = type === 'disable-line' ? start.line : end.line + 1;
      return [[line, line]];
    },
  );

  return (line: number) =>
    lineRanges.some(([firstLine, lastLine]) => line >= firstLine && line <= lastLine);
};

const getProgram = (sourceCode: object) => {
  const parserServices: unknown = 'parserServices' in sourceCode ? sourceCode.parserServices : null;
  const program: unknown =
    typeof parserServices === 'object' && parserServices && 'program' in parserServices
      ? parserServices.program
      : null;
  return typeof program === 'object' ? program : null;
};

/** What is known about a rule linting a single file */
interface RuleRun {
  usesTypeInformation: boolean;
  /** Why the rule cannot be trusted in the rest of the file */
  failureReason: string | null;
}

// Programs may be shared between configs, so what watches them is shared too
let activeRuleRun: RuleRun | null = null;

const failActiveRule = (reason: string) => {
  if (activeRuleRun) {
    activeRuleRun.failureReason ??= reason;
  }
};

/**
 * Notices the rule that uses type information
 */
const watchParserServices = <ParserServices extends object>(parserServices: ParserServices) =>
  new Proxy(parserServices, {
    get: (target, member) => {
      if (activeRuleRun) {
        activeRuleRun.usesTypeInformation = true;
      }

      return Reflect.get(target, member, target) as unknown;
    },
  });

/**
 * Notices the rule that uses a part of the type checker missing from the backend. The rule
 * itself may catch the error and go on without the type information
 */
const watchTypeChecker = <TypeChecker extends object>(
  typeChecker: TypeChecker,
  backend: TypescriptNativeBackendName,
) =>
  new Proxy(typeChecker, {
    get: (target, member) => {
      let memberValue: unknown;
      try {
        memberValue = Reflect.get(target, member, target);
      } catch (error) {
        if (error instanceof Error) {
          failActiveRule(error.message);
        }

        throw error;
      }

      // Unlike the public methods, the internal ones are not even defined
      if (memberValue === undefined && typeof member === 'string') {
        failActiveRule(`TypeChecker#${member} is not available on the ${backend} API.`);
      }

      return memberValue;
    },
  });

/**
 * Notices the rule that reads a member missing from the objects of the backend. Such a member is
 * just `undefined`, so the rule may go on without it
 */
const watchMissingMembers = <Sample extends object>(
  kind: string,
  // All the objects of the same kind have the same prototype
  sample: Sample | undefined,
  // The functions tell which of the objects have a value of the member in the classic backend
  members: Record<string, (object: Sample) => boolean>,
  backend: TypescriptNativeBackendName,
) => {
  const prototype: unknown = sample && Object.getPrototypeOf(sample);
  if (typeof prototype === 'object' && prototype && prototype !== Object.prototype) {
    objectEntriesUnsafe(members)
      .filter(([member]) => !(member in prototype))
      .forEach(([member, hasClassicValue]) => {
        Object.defineProperty(prototype, member, {
          get(this: Sample) {
            if (hasClassicValue(this)) {
              failActiveRule(`${kind}#${member} is not available on the ${backend} API.`);
            }

            return undefined;
          },
        });
      });
  }
};

// Copied to not load the compiler just for them
/* oxlint-disable typescript/no-unsafe-enum-assignment -- Nothing is assigned to an enum, the values are only checked */
const IDENTIFIER_SYNTAX_KIND = 80 satisfies ts.SyntaxKind.Identifier;
const CLASS_OR_INTERFACE_OBJECT_FLAGS = 3 satisfies ts.ObjectFlags.ClassOrInterface;
const MAPPED_OBJECT_FLAG = 32 satisfies ts.ObjectFlags.Mapped;
/* oxlint-enable typescript/no-unsafe-enum-assignment */

const watchProgram = (
  program: ts.Program,
  filePath: string,
  backend: TypescriptNativeBackendName,
) => {
  const typeChecker = program.getTypeChecker();
  const sourceFile = program.getSourceFile(filePath);

  watchMissingMembers('SourceFile', sourceFile, {impliedNodeFormat: () => true}, backend);

  watchMissingMembers<{kind: number}>(
    'Node',
    sourceFile?.endOfFileToken,
    {flowNode: ({kind}) => kind === IDENTIFIER_SYNTAX_KIND},
    backend,
  );

  // Only some of the types have flags of their own
  watchMissingMembers<ts.Type & {objectFlags?: number}>(
    'Type',
    typeChecker.getAnyType(),
    {
      declaredIndexInfos: ({objectFlags = 0}) =>
        (objectFlags & CLASS_OR_INTERFACE_OBJECT_FLAGS) !== 0,
      modifiersType: ({objectFlags = 0}) => (objectFlags & MAPPED_OBJECT_FLAG) !== 0,
    },
    backend,
  );

  const stringMethod = typeChecker
    .getApparentType(typeChecker.getStringType())
    .getProperty('toString');

  watchMissingMembers(
    'Signature',
    stringMethod && typeChecker.getTypeOfSymbol(stringMethod).getCallSignatures()[0],
    {minArgumentCount: () => true},
    backend,
  );

  const watchedTypeChecker = watchTypeChecker(typeChecker, backend);
  program.getTypeChecker = () => watchedTypeChecker;
};

// Programs may be shared between configs, so they are tracked in one place
const nativePrograms = new WeakSet<object>();

const INVALID_LIB_ERROR_REGEX = /^Invalid value for lib provided: (.+)$/;
// The last one is about the two backends requested in the same process
const BACKEND_UNAVAILABLE_ERROR_REGEX =
  /^(?:The experimental \w+ backend (?:could not be loaded|requires|can't run)|Failed to start the \w+ project service)/;
const FILE_NOT_IN_PROJECT_ERROR_MESSAGE = ' was not found by the project service';

// Files of other languages, like Vue, need `extraFileExtensions`, which the backend doesn't
// support.
// TODO allow the files that have a content mapper once this is fixed, as for now the backend parses
// the output of the mapper, not the file itself:
// https://github.com/typescript-eslint/typescript-eslint/issues/13375
const FILE_EXTENSIONS_SUPPORTED_BY_NATIVE_BACKENDS_REGEX = /\.[cm]?[jt]sx?$/i;

const isTypeAwareParser = (
  parser: object,
): parser is {
  parseForESLint: typeof parseForESLint;
} => 'parseForESLint' in parser && typeof parser.parseForESLint === 'function';

/**
 * Lets the files with type information be parsed and type checked by a native implementation of
 * the TypeScript compiler, where it is possible, through an experimental backend of
 * `typescript-eslint`
 */
export const createTypescriptNativeBackend = ({
  backend,
  runExternalCode = false,
  debug,
  logger,
}: {
  backend: TypescriptNativeBackendName;
  runExternalCode?: boolean;
  debug: (message: string) => void;
  logger: {warn: (message: string) => void};
}) => {
  const aliasedLibNames = new Set<string>();
  let isBackendAvailable = true;
  let hasWarnedAboutFallback = false;

  const toNativeParserOptions = (
    parserOptions: TsEslintParserOptions,
  ): TsEslintParserOptions | null => {
    const {filePath, programs, project, projectService} = parserOptions;
    return projectService &&
      !project &&
      !programs &&
      filePath &&
      FILE_EXTENSIONS_SUPPORTED_BY_NATIVE_BACKENDS_REGEX.test(filePath)
      ? {
          ...omit(parserOptions, ['extraFileExtensions']),
          // The other options only matter for the files outside of any project, which the classic
          // backend takes over
          projectService: {
            EXPERIMENTAL_backend: {
              type: backend,
              runExternalCode,
            },
          },
        }
      : null;
  };

  const wrapParser = <Parser extends object>(parser: Parser): Parser => {
    if (!isTypeAwareParser(parser)) {
      return parser;
    }

    const parseNatively = (
      code: string,
      parserOptions: TsEslintParserOptions,
      nativeOptions: TsEslintParserOptions,
    ): ReturnType<typeof parseForESLint> => {
      try {
        const parseResult = parser.parseForESLint(code, nativeOptions);
        const {program} = parseResult.services;
        if (!program) {
          return parseResult;
        }

        if (!nativePrograms.has(program)) {
          watchProgram(program, nativeOptions.filePath || '', backend);
          nativePrograms.add(program);
        }

        return {...parseResult, services: watchParserServices(parseResult.services)};
      } catch (error) {
        // Syntax errors are the same with any backend
        if (!(error instanceof Error) || error.name === 'TSError') {
          throw error;
        }

        const unknownLibName = INVALID_LIB_ERROR_REGEX.exec(error.message)?.[1];
        if (unknownLibName && !aliasedLibNames.has(unknownLibName)) {
          aliasedLibNames.add(unknownLibName);
          aliasUnknownLib(unknownLibName);
          return parseNatively(code, parserOptions, nativeOptions);
        }

        const isUnavailable = BACKEND_UNAVAILABLE_ERROR_REGEX.test(error.message);

        if (isUnavailable) {
          isBackendAvailable = false;
        }

        const message = isUnavailable
          ? `The \`${backend}\` backend is not used: ${error.message}`
          : `The \`${backend}\` backend failed for ${parserOptions.filePath}, so the classic one is used: ${error.message}`;
        // A file outside of any project is expected, for example with `allowDefaultProject`
        if (hasWarnedAboutFallback || error.message.includes(FILE_NOT_IN_PROJECT_ERROR_MESSAGE)) {
          debug(message);
        } else {
          hasWarnedAboutFallback = true;
          logger.warn(message);
        }

        return parser.parseForESLint(code, parserOptions);
      }
    };

    return {
      ...parser,
      parseForESLint: (code: string, options: TsEslintParserOptions = {}) => {
        const nativeOptions = isBackendAvailable ? toNativeParserOptions(options) : null;
        return nativeOptions
          ? parseNatively(code, options, nativeOptions)
          : parser.parseForESLint(code, options);
      },
    };
  };

  const reportedRules = new Set<string>();

  /**
   * Makes the rule give no more reports for a file, instead of crashing or guessing, once it fails
   * or uses a part of the compiler API that the backend doesn't have
   */
  const tolerateUnsupportedApi = <Rule extends EslintPluginRule>(rule: Rule): Rule => ({
    ...rule,
    create: (ruleContext) => {
      const program = getProgram(ruleContext.sourceCode);
      if (!program || !nativePrograms.has(program)) {
        return rule.create(ruleContext);
      }

      const ruleRun: RuleRun = {usesTypeInformation: false, failureReason: null};
      let isSkipped = false;

      let isLineDisabledByComments: ((line: number) => boolean) | undefined;
      const guard =
        <Arguments extends unknown[]>(fn: (...arguments_: Arguments) => void) =>
        (...arguments_: Arguments) => {
          if (isSkipped) {
            return;
          }

          const outerRuleRun = activeRuleRun;
          activeRuleRun = ruleRun;
          try {
            fn(...arguments_);
          } catch (error) {
            // The objects of the backend differ from the classic ones in more ways than known here
            if (!(error instanceof Error) || !ruleRun.usesTypeInformation) {
              throw error;
            }

            // The state of the rule may be broken by now
            isSkipped = true;
            ruleRun.failureReason ??= error.message;
          } finally {
            activeRuleRun = outerRuleRun;
          }

          if (ruleRun.failureReason == null || reportedRules.has(ruleContext.id)) {
            return;
          }

          reportedRules.add(ruleContext.id);
          logger.warn(
            `Rule ${styleRuleName(ruleContext.id)} does not fully work with the \`${backend}\` backend, so it is skipped where it fails: ${ruleRun.failureReason}`,
          );
        };

      const watchedContext = Object.create(ruleContext, {
        report: {
          enumerable: true,
          value: (report: RuleReport): void => {
            // A report under a disabling comment is not shown anyway, but without it the comment
            // would be reported as unused
            if (
              ruleRun.failureReason == null ||
              (isLineDisabledByComments ||= getLinesDisabledByComments(ruleContext))(
                getReportLine(ruleContext, report),
              )
            ) {
              ruleContext.report(report);
            }
          },
        },
      }) as RuleContext; // eslint-disable-line un/no-type-assertion -- Only `report` is replaced

      let listeners: ReturnType<typeof rule.create> = {};
      guard(() => {
        listeners = rule.create(watchedContext);
      })();
      return mapValues(listeners, (listener) => listener && guard(listener));
    },
  });

  const wrapPlugins = (plugins: NonNullable<EslintFlatConfigEntry['plugins']>) =>
    mapValues(plugins, (plugin) =>
      plugin.rules
        ? {
            ...plugin,
            rules: mapPluginRules(plugin.rules, Object.keys(plugin.rules), tolerateUnsupportedApi),
          }
        : plugin,
    );

  return {wrapParser, wrapPlugins};
};
