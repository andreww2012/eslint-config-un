import fs from 'node:fs/promises';
import os from 'node:os';
import {inspect} from 'node:util';
import * as tsParser from '@typescript-eslint/parser';
import {Linter} from 'eslint';
import pathe from 'pathe';
import {
  getErrorMessage,
  isEmptyValue,
  mapEntries,
  mapGetOrInsertComputed,
  mapValues,
} from 'utilery';
import type {EslintPlugin} from '../../../src/eslint/eslint-types';
import {FIXTURE_FILES} from './fixture';

const RELATIVE_IMPORT_REGEX = /import\s([^"';]*?)from\s*["'](\.[^"']+)["']/g;

export const detectViaMeta = (plugin: EslintPlugin) =>
  new Set(
    Object.entries(plugin.rules || {})
      .filter(([, rule]) => {
        const docs = rule.meta?.docs;
        return docs != null && 'requiresTypeChecking' in docs && docs.requiresTypeChecking === true;
      })
      .map(([ruleName]) => ruleName),
  );

const OUTPUT_STREAMS: readonly NodeJS.WriteStream[] = [process.stdout, process.stderr];

/**
 * The members of the `typescript-eslint` parser services that only exist when type information
 * does, so not the node maps, which every parsed file has.
 * Reading any of them is what "the rule consumes type information" means
 */
const TYPE_INFO_SERVICE_KEYS: ReadonlySet<string> = new Set([
  'emitDecoratorMetadata',
  'getSymbolAtLocation',
  'getTypeAtLocation',
  'hasFullTypeInformation',
  'program',
]);

// A rule may build a visitor key out of its options, and an empty selector group like `:matches()`
// makes ESLint abort the whole run instead of just that rule
const EMPTY_SELECTOR_GROUP_REGEX = /\(\s*\)/;

const SOURCE_FILE_REGEX = /\.tsx?$/;

const isVisitorListener = (
  value: unknown,
): value is (...listenerArguments: readonly unknown[]) => unknown => typeof value === 'function';

const describeError = (error: unknown) => getErrorMessage(error, '') || inspect(error);

/**
 * Runs `run` with everything written to stdout and stderr dropped, calling `onOutput` instead
 */
const withSilencedOutput = <Result>(run: () => Result, onOutput: () => void) => {
  const originalWrites = OUTPUT_STREAMS.map((stream) => stream.write.bind(stream));
  OUTPUT_STREAMS.forEach((stream) => {
    stream.write = () => {
      onOutput();
      return true;
    };
  });

  try {
    return run();
  } finally {
    OUTPUT_STREAMS.forEach((stream, index) => {
      const originalWrite = originalWrites[index];
      if (originalWrite) {
        stream.write = originalWrite;
      }
    });
  }
};

const doesRunOnJavascript = (rule: NonNullable<EslintPlugin['rules']>[string]) => {
  const meta: {languages?: unknown} | undefined = rule.meta;
  const languages = meta?.languages;
  return (
    !Array.isArray(languages) ||
    languages.some((language) => language === '*' || String(language).startsWith('js'))
  );
};

/**
 * Lints the fixture with every rule enabled at once, recording which rules read the type
 * information members of the parser services, which ones throw when there are none, and which ones
 * register listeners, report or write to the console
 */
export const probeRules = async (
  plugins: Record<string, EslintPlugin>,
  {withTypeInfo}: {withTypeInfo: boolean},
) => {
  const threw = new Map<string, string>();
  let currentRuleName: string | null = null;

  const withCurrentRule = <Result>(ruleName: string, run: () => Result, fallback: Result) => {
    const previous = currentRuleName;
    currentRuleName = ruleName;
    try {
      return run();
    } catch (error) {
      mapGetOrInsertComputed(threw, ruleName, () => describeError(error).slice(0, 200));
      return fallback;
    } finally {
      currentRuleName = previous;
    }
  };

  const registeredListeners = new Set<string>();

  const wrapVisitor = (ruleName: string, visitor: Record<string, unknown> | null | undefined) =>
    mapEntries(visitor || {}, (key, listener) =>
      isVisitorListener(listener) && !EMPTY_SELECTOR_GROUP_REGEX.test(key)
        ? [
            key,
            (...listenerArguments: readonly unknown[]) =>
              withCurrentRule(ruleName, () => listener(...listenerArguments), undefined),
          ]
        : undefined,
    );

  const wrapRule = (fullRuleName: string, rule: NonNullable<EslintPlugin['rules']>[string]) => {
    const {create} =
      // eslint-disable-next-line un/no-type-assertion -- The probe only calls `create` and reads what it returns
      rule as unknown as {
        create: (context: unknown) => Record<string, unknown> | null | undefined;
      };
    return {
      ...rule,
      // Options are never passed, so a schema requiring them would fail config
      // validation before the rule ever runs
      meta: {...rule.meta, languages: undefined, schema: false as const},
      create: (context: unknown) =>
        withCurrentRule(
          fullRuleName,
          () => {
            const visitor = wrapVisitor(fullRuleName, create(context));
            if (!isEmptyValue(visitor)) {
              registeredListeners.add(fullRuleName);
            }

            return visitor;
          },
          {},
        ),
    };
  };

  const wrappedPlugins = mapValues(plugins, (plugin, prefix) => ({
    rules: mapEntries(plugin.rules || {}, (ruleName, rule) =>
      doesRunOnJavascript(rule) ? [ruleName, wrapRule(`${prefix}/${ruleName}`, rule)] : undefined,
    ),
  }));

  const fixtureDirectory = await fs.mkdtemp(pathe.join(os.tmpdir(), 'type-info-probe-'));
  await Promise.all(
    Object.entries(FIXTURE_FILES).map(([name, source]) =>
      fs.writeFile(pathe.join(fixtureDirectory, name), source),
    ),
  );

  const accessed = new Map<string, Set<string>>();

  const recordAccess = (key: string) => {
    if (currentRuleName != null) {
      mapGetOrInsertComputed(accessed, currentRuleName, () => new Set()).add(key);
    }
  };

  const spyOnServices = <Services extends object>(services: Services) =>
    new Proxy(services, {
      get(target, property, receiver): unknown {
        if (typeof property === 'string' && TYPE_INFO_SERVICE_KEYS.has(property)) {
          recordAccess(property);
        }

        return Reflect.get(target, property, receiver);
      },
      has(target, property) {
        if (typeof property === 'string' && TYPE_INFO_SERVICE_KEYS.has(property)) {
          recordAccess(property);
        }

        return Reflect.has(target, property);
      },
    });

  const rulesToEnable: Linter.RulesRecord = Object.fromEntries(
    Object.entries(wrappedPlugins).flatMap(([prefix, {rules}]) =>
      Object.keys(rules).map((ruleName) => [`${prefix}/${ruleName}`, 1] as const),
    ),
  );

  const reported = new Set<string>();
  const wroteOutput = new Set<string>();
  const failures: string[] = [];

  const spyingParser = {
    meta: tsParser.meta,
    parseForESLint: (code: string, options?: Parameters<typeof tsParser.parseForESLint>[1]) => {
      const result = tsParser.parseForESLint(code, options);
      return {...result, services: spyOnServices(result.services)};
    },
  };

  // Flat config matches `files` against the base path, and the fixture lives outside the project
  const linter = new Linter({cwd: fixtureDirectory});

  Object.entries(FIXTURE_FILES)
    .filter(([name]) => SOURCE_FILE_REGEX.test(name))
    .forEach(([name, source]) => {
      try {
        // Enabling every rule of every plugin at once makes a good number of them announce a
        // missing dependency, a deprecation or an absent setting.
        // None of it is about the rule being probed
        const messages = withSilencedOutput(
          () =>
            linter.verify(
              source,
              {
                files: ['**/*.ts', '**/*.tsx'],
                linterOptions: {noInlineConfig: true, reportUnusedDisableDirectives: 'off'},
                languageOptions: {
                  parser: spyingParser,
                  parserOptions: {
                    ecmaFeatures: {jsx: true},
                    ...(withTypeInfo && {
                      project: pathe.join(fixtureDirectory, 'tsconfig.json'),
                      tsconfigRootDir: fixtureDirectory,
                    }),
                  },
                  sourceType: 'module',
                },
                plugins: wrappedPlugins,
                rules: rulesToEnable,
              },
              {filename: pathe.join(fixtureDirectory, name)},
            ),
          () => {
            if (currentRuleName != null) {
              wroteOutput.add(currentRuleName);
            }
          },
        );

        messages.forEach(({ruleId, fatal, message}) => {
          if (ruleId != null) {
            reported.add(ruleId);
          } else if (fatal) {
            failures.push(`${name}: ${message}`);
          }
        });
      } catch (error) {
        failures.push(`${name}: ${describeError(error)}`);
      }
    });

  await fs.rm(fixtureDirectory, {force: true, recursive: true});

  return {accessed, threw, registeredListeners, reported, wroteOutput, failures};
};

const RULE_DIRECTORY_CANDIDATES: readonly string[] = [
  'rules',
  'lib/rules',
  'dist/rules',
  'src/rules',
  'dist/lib/rules',
  'lib/src/rules',
  'build/rules',
];

const JS_FILE_REGEX = /\.[cm]?js$/;

export const findRuleDirectory = async (packageRoot: string) => {
  for (const candidate of RULE_DIRECTORY_CANDIDATES) {
    const directory = pathe.join(packageRoot, candidate);
    const entries = await fs.readdir(directory).catch(() => []);
    if (entries.filter((name) => JS_FILE_REGEX.test(name)).length > 2) {
      return directory;
    }
  }

  return null;
};

const DEFAULT_EXPORT_NAME = 'default';
const NAMESPACE_IMPORT_NAME = '*';

// A name resolving to a barrel says nothing about which of its exports is checker-backed
const OPAQUE_MODULE_NAMES: ReadonlySet<string> = new Set(['index.js', 'utils.js']);

const collectJsFiles = async (directory: string, into: string[]) => {
  const entries = await fs.readdir(directory, {withFileTypes: true}).catch(() => []);
  await Promise.all(
    entries.map(async (entry) => {
      const entryPath = pathe.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
          await collectJsFiles(entryPath, into);
        }
      } else if (JS_FILE_REGEX.test(entry.name)) {
        into.push(entryPath);
      }
    }),
  );
};

const IMPORT_ALIAS_REGEX = /\bas\b/;

const RELATIVE_REQUIRE_REGEX = /require\(\s*["'](\.[^"']+)["']\s*\)/g;
const RE_EXPORT_REGEX = /export\s*\{([^}]*)\}\s*from\s*["'](\.[^"']+)["']/g;
const STAR_EXPORT_REGEX = /export\s*\*\s*from\s*["'](\.[^"']+)["']/g;
const LOCAL_DECLARATION_EXPORT_REGEX =
  /export\s+(?:async\s+)?(?:class|const|function\*?|let|var)\s+(\w+)/g;
const LOCAL_LIST_EXPORT_REGEX = /export\s*\{([^}]*)\}[^\S\n]*;/g;

const namesFromClause = (clause = '') =>
  clause
    .split(',')
    .map((part) => part.trim().split(IMPORT_ALIAS_REGEX))
    .flatMap(([imported, alias]) =>
      imported?.trim() ? {imported: imported.trim(), local: (alias || imported).trim()} : [],
    );

/**
 * Splits `foo, {bar, baz as qux}` into the default binding and the braced names
 */
const splitImportClause = (clause: string) => {
  const bracesStart = clause.indexOf('{');
  const bracesEnd = clause.lastIndexOf('}');
  return bracesStart === -1 || bracesEnd < bracesStart
    ? {defaultBinding: clause.trim(), braced: ''}
    : {
        defaultBinding: clause.slice(0, bracesStart).replace(',', '').trim(),
        braced: clause.slice(bracesStart + 1, bracesEnd),
      };
};

const TS_CHECKER_TOKENS_REGEX =
  /createBuiltinTypeCheckers|createTypeCheckers|getTypeAtLocation|getTypeChecker|hasFullTypeInformation|(?:Services|parserServices|services)[^\n.]{0,24}\.program\b/;

// A plugin may define its own `getParserServices` returning something else entirely, so the name
// only counts next to a `typescript-eslint` import
const TS_ESLINT_PACKAGE_REGEX = /@typescript-eslint\/(?:typescript-estree|utils)/;

const doesUseTypeInfo = (code: string) =>
  TS_CHECKER_TOKENS_REGEX.test(code) ||
  (code.includes('getParserServices') && TS_ESLINT_PACKAGE_REGEX.test(code));

/**
 * Marks a rule when its own source reaches the TypeScript checker, or when a name it imports
 * resolves - through barrels and renamed re-exports - to a file that does.
 *
 * The granularity is the defining file, so a helper module mixing checker-backed and AST-only
 * exports over-reports: every rule it names still needs the plugin source read
 */
export const traceRulesUsingTypeInfo = async (packageRoot: string, ruleDirectory: string) => {
  const filePaths: string[] = [];
  await collectJsFiles(packageRoot, filePaths);

  const sources = new Map(
    await Promise.all(
      filePaths.map(
        async (file) => [file, await fs.readFile(file, 'utf8').catch(() => '')] as const,
      ),
    ),
  );
  const sourceOf = (file: string) => sources.get(file) || '';

  const resolveSpecifier = (fromFile: string, specifier: string) => {
    const base = pathe.resolve(pathe.dirname(fromFile), specifier);
    return (
      [base, `${base}.js`, `${base}.cjs`, `${base}.mjs`, `${base}/index.js`].find((candidate) =>
        sources.has(candidate),
      ) || null
    );
  };

  const reExportsOf = new Map<string, ReadonlyMap<string, {file: string; name: string}>>();
  const starExportsOf = new Map<string, readonly string[]>();
  const localExportsOf = new Map<string, ReadonlySet<string>>();

  filePaths.forEach((filePath) => {
    const code = sourceOf(filePath);

    reExportsOf.set(
      filePath,
      new Map(
        [...code.matchAll(RE_EXPORT_REGEX)].flatMap((match) => {
          const target = resolveSpecifier(filePath, match[2] || '');
          return target == null
            ? []
            : namesFromClause(match[1]).map(
                ({imported, local}) => [local, {file: target, name: imported}] as const,
              );
        }),
      ),
    );

    starExportsOf.set(
      filePath,
      [...code.matchAll(STAR_EXPORT_REGEX)].flatMap(
        (match) => resolveSpecifier(filePath, match[1] || '') || [],
      ),
    );

    localExportsOf.set(
      filePath,
      new Set([
        ...[...code.matchAll(LOCAL_DECLARATION_EXPORT_REGEX)].flatMap((match) => match[1] || []),
        ...[...code.matchAll(LOCAL_LIST_EXPORT_REGEX)].flatMap((match) =>
          namesFromClause(match[1]).map(({local}) => local),
        ),
        ...(code.includes('export default') ? [DEFAULT_EXPORT_NAME] : []),
      ]),
    );
  });

  const importsOf = (filePath: string) => {
    const code = sourceOf(filePath);

    const imports = [...code.matchAll(RELATIVE_IMPORT_REGEX)].flatMap((match) => {
      const target = resolveSpecifier(filePath, match[2] || '');
      if (target == null) {
        return [];
      }

      const {defaultBinding, braced} = splitImportClause(match[1] || '');
      return {
        target,
        names: [
          ...namesFromClause(braced),
          ...(defaultBinding && !defaultBinding.startsWith(NAMESPACE_IMPORT_NAME)
            ? [{imported: DEFAULT_EXPORT_NAME, local: defaultBinding}]
            : []),
        ],
      };
    });

    const requires = [...code.matchAll(RELATIVE_REQUIRE_REGEX)].flatMap((match) => {
      const target = resolveSpecifier(filePath, match[1] || '');
      return target == null
        ? []
        : {target, names: [{imported: NAMESPACE_IMPORT_NAME, local: NAMESPACE_IMPORT_NAME}]};
    });

    return [...imports, ...requires];
  };

  const resolveExport = (filePath: string, name: string, seen = new Set<string>()): string => {
    const exportKey = `${filePath}\0${name}`;
    if (seen.has(exportKey)) {
      return filePath;
    }

    seen.add(exportKey);

    const reExported = reExportsOf.get(filePath)?.get(name);
    if (reExported) {
      return resolveExport(reExported.file, reExported.name, seen);
    }

    if (localExportsOf.get(filePath)?.has(name)) {
      return filePath;
    }

    for (const starExport of starExportsOf.get(filePath) || []) {
      if (localExportsOf.get(starExport)?.has(name) || reExportsOf.get(starExport)?.has(name)) {
        return resolveExport(starExport, name, seen);
      }
    }

    return filePath;
  };

  const awareness = new Map<string, boolean>();
  const isAware = (filePath: string, name: string, stack = new Set<string>()): boolean => {
    const exportKey = `${filePath}\0${name}`;
    const known = awareness.get(exportKey);
    if (known != null) {
      return known;
    }

    if (stack.has(exportKey)) {
      return false;
    }

    stack.add(exportKey);

    const definingFile = name === NAMESPACE_IMPORT_NAME ? filePath : resolveExport(filePath, name);
    const isDefiningFileAware =
      doesUseTypeInfo(sourceOf(definingFile)) ||
      importsOf(definingFile).some(({target, names}) =>
        names.some(({imported}) => isAware(target, imported, stack)),
      );

    stack.delete(exportKey);
    awareness.set(exportKey, isDefiningFileAware);
    return isDefiningFileAware;
  };

  return new Map(
    filePaths
      .filter((file) => pathe.dirname(file) === ruleDirectory && file.endsWith('.js'))
      .flatMap((filePath) => {
        const reasons = [
          ...(doesUseTypeInfo(sourceOf(filePath)) ? ['reads the parser services directly'] : []),
          ...importsOf(filePath).flatMap(({target, names}) =>
            names.flatMap(({imported, local}) => {
              if (imported === NAMESPACE_IMPORT_NAME || !isAware(target, imported)) {
                return [];
              }

              const definingFile = pathe.basename(resolveExport(target, imported));
              return OPAQUE_MODULE_NAMES.has(definingFile) ? [] : `${local} <- ${definingFile}`;
            }),
          ),
        ];

        return reasons.length > 0
          ? [[pathe.basename(filePath, '.js'), reasons.slice(0, 3).join(', ')] as const]
          : [];
      }),
  );
};
