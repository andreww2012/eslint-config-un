import path from 'node:path';
import type {ParserOptions} from '@typescript-eslint/parser';
import {exec} from 'tinyexec';
import {parser as typescriptParser} from 'typescript-eslint';
import type {EslintPlugin} from '#src/eslint/eslint-types';
import type {EslintPluginRule} from '#src/eslint/eslint-utils';
import {
  type TypescriptNativeBackendName,
  createTypescriptNativeBackend,
} from '#src/eslint/typescript-native-backend';
import {allUnionMembers} from '#src/utils';
import type {TypescriptNativeBackendLintResult} from './typescript-native-backend-linter';

interface TypeChecker {
  getAnyType: () => object;
  getApparentType: () => {getProperty: () => undefined};
  getStringType: () => string;
  getStringLiteralType: () => string;
  getPromisedTypeOfPromise?: () => string;
}

/**
 * Lacks the same as the type checker of a backend: a public method fails once it is accessed, an
 * internal one is not defined
 */
const createNativeTypeChecker = (): TypeChecker => ({
  getAnyType: () => ({}),
  getApparentType: () => ({getProperty: () => undefined}),
  getStringType: () => 'string',
  get getStringLiteralType(): never {
    throw new Error('TypeChecker#getStringLiteralType is not available on the native API.');
  },
});

const TYPE_AWARE_OPTIONS: ParserOptions = {filePath: '/project/file.ts', projectService: true};

const createBackend = (backend: TypescriptNativeBackendName, canRunExternalCode?: boolean) => {
  const debug = vi.fn<(message: string) => void>();
  const warn = vi.fn<(message: string) => void>();
  return {
    ...createTypescriptNativeBackend({
      backend,
      runExternalCode: canRunExternalCode,
      debug,
      logger: {warn},
    }),
    debug,
    warn,
  };
};

/** Records the options of every call and says which backend each one requested */
const createParser = (getNativeError?: () => Error | undefined) => {
  const calls: ParserOptions[] = [];
  const nativeProgram = {
    getSourceFile: () => undefined,
    getTypeChecker: createNativeTypeChecker,
  };
  const classicProgram = {
    getTypeChecker: (): TypeChecker => ({
      getAnyType: () => ({}),
      getApparentType: () => ({getProperty: () => undefined}),
      getStringType: () => 'string',
      getStringLiteralType: () => '',
    }),
  };
  const parser = {
    meta: {name: 'parser'},
    parseForESLint: (_code: string, options: ParserOptions = {}) => {
      calls.push(options);
      const isNative =
        typeof options.projectService === 'object' &&
        Boolean(options.projectService.EXPERIMENTAL_backend);
      const error = isNative ? getNativeError?.() : undefined;
      if (error) {
        throw error;
      }

      return {services: {program: isNative ? nativeProgram : classicProgram}};
    },
  };
  return {parser, calls, nativeProgram, classicProgram};
};

/** Wraps the rule after a file was parsed by each backend */
const createWrappedRule = (backendName: TypescriptNativeBackendName, rule: EslintPluginRule) => {
  const backend = createBackend(backendName);
  const {parser, classicProgram} = createParser();
  const {services} = backend.wrapParser(parser).parseForESLint('', TYPE_AWARE_OPTIONS);
  const wrappedRule = backend.wrapPlugins({plugin: {rules: {rule}}})['plugin']?.rules?.['rule'];
  return {
    ...backend,
    wrappedRule,
    nativeServices: services,
    classicServices: {program: classicProgram},
  };
};

const createLocation = (line: number) => ({start: {line, column: 0}, end: {line, column: 1}});

type RuleContext = Parameters<EslintPluginRule['create']>[0];
type DisableDirective = NonNullable<
  ReturnType<NonNullable<RuleContext['sourceCode']['getDisableDirectives']>>
>['directives'][number];

class TSError extends Error {
  override name = 'TSError';
}

interface RuleContextMock {
  id: string;
  report: RuleContext['report'];
  sourceCode: {
    parserServices: {program: {getTypeChecker: () => TypeChecker}};
    getDisableDirectives: () => {problems: never[]; directives: DisableDirective[]};
    getLoc: (nodeOrToken: {loc: object}) => object;
  };
}

const RULE_ID = 'plugin/rule';

const BACKENDS = allUnionMembers<TypescriptNativeBackendName>()(['tsgo', 'tsrs']);

const createRuleContext = (
  parserServices: RuleContextMock['sourceCode']['parserServices'],
  directives: DisableDirective[] = [],
) => {
  const contextMock: RuleContextMock = {
    id: RULE_ID,
    report: vi.fn<RuleContext['report']>(),
    sourceCode: {
      parserServices,
      getDisableDirectives: () => ({problems: [], directives}),
      getLoc: (nodeOrToken) => nodeOrToken.loc,
    },
  };
  // eslint-disable-next-line un/no-type-assertion -- Only what the wrapper reads is needed
  return contextMock as unknown as RuleContext;
};

const getTypeChecker = (context: RuleContext) =>
  // eslint-disable-next-line un/no-type-assertion -- Created by `createRuleContext()`
  (context as unknown as RuleContextMock).sourceCode.parserServices.program.getTypeChecker();

const getReportedMessages = (context: RuleContext) =>
  vi
    .mocked(context.report)
    .mock.calls.map(([report]) => ('message' in report ? report.message : ''));

/** Reports on a line of the file, in every way a rule can point at a place */
const reportOnLine = (context: RuleContext, line: number) => {
  const {start} = createLocation(line);
  context.report({message: `start of line ${line}`, loc: start});
  context.report({message: `line ${line}`, loc: createLocation(line)});
  context.report({message: `node on line ${line}`, node: {loc: createLocation(line)}});
};

describe('`typeInfoRules.experimental`', () => {
  it('wraps the parser and the rules only if `backend` is set', async () => {
    const [configResult, configResultWithOtherSetting, ...configResultsWithBackend] =
      await Promise.all(
        [{}, {runExternalCode: true}, ...BACKENDS.map((backend) => ({backend}))].map(
          (experimental) => computeEslintConfig('ts', {un: {typeInfoRules: {experimental}}}),
        ),
      );
    const getParser = (result: typeof configResult) =>
      result?.getConfigByUnPostfix('parsing/ts')?.languageOptions?.['parser'];
    const getRule = (result: typeof configResult) =>
      result?.getLoadedPlugin('ts')?.rules?.['await-thenable'];

    expect(getParser(configResult)).toBe(typescriptParser);
    expect(getParser(configResultWithOtherSetting)).toBe(typescriptParser);
    expect(getRule(configResultWithOtherSetting)?.create).toBe(getRule(configResult)?.create);

    expect(configResultsWithBackend).toHaveLength(BACKENDS.length);

    configResultsWithBackend.forEach((configResultWithBackend) => {
      expect(getParser(configResultWithBackend)).not.toBe(typescriptParser);
      expect(getParser(configResultWithBackend)).toMatchObject({
        meta: {name: 'typescript-eslint/parser'},
      });

      expect(getRule(configResultWithBackend)?.meta).toStrictEqual(getRule(configResult)?.meta);
      expect(getRule(configResultWithBackend)?.create).not.toBe(getRule(configResult)?.create);
    });
  });

  describe.each(BACKENDS)('with the `%s` backend', (backend) => {
    describe('parser', () => {
      it.each([undefined, false, true])(
        'requests the backend without the options it does not support (`runExternalCode: %s`)',
        (runExternalCode) => {
          const {wrapParser} = createBackend(backend, runExternalCode);
          const {parser, calls, nativeProgram} = createParser();

          const result = wrapParser(parser).parseForESLint('', {
            filePath: '/project/file.ts',
            tsconfigRootDir: '/project',
            extraFileExtensions: ['.vue'],
            projectService: {allowDefaultProject: ['*.js'], defaultProject: 'tsconfig.json'},
          });

          expect(result.services.program).toBe(nativeProgram);
          expect(calls).toStrictEqual([
            {
              filePath: '/project/file.ts',
              tsconfigRootDir: '/project',
              projectService: {
                EXPERIMENTAL_backend: {type: backend, runExternalCode: Boolean(runExternalCode)},
              },
            },
          ]);
        },
      );

      it.each<[reason: string, options: ParserOptions]>([
        ['type information is not requested', {filePath: '/project/file.ts'}],
        ['`project` is set', {...TYPE_AWARE_OPTIONS, project: './tsconfig.json'}],
        ['`programs` is set', {...TYPE_AWARE_OPTIONS, programs: []}],
        [
          'the file is not a JavaScript or TypeScript one',
          {...TYPE_AWARE_OPTIONS, filePath: 'a.vue'},
        ],
      ])('keeps the classic backend if %s', (_reason, options) => {
        const {wrapParser} = createBackend(backend);
        const {parser, calls, classicProgram} = createParser();

        expect(wrapParser(parser).parseForESLint('', options).services.program).toBe(
          classicProgram,
        );
        expect(calls).toStrictEqual([options]);
      });

      it('quietly falls back to the classic backend for a file outside of any project', () => {
        const {wrapParser, debug, warn} = createBackend(backend);
        const {parser, calls, classicProgram} = createParser(
          () =>
            new Error(
              '/project/file.ts was not found by the project service. Consider including it in the tsconfig.json.',
            ),
        );

        const result = wrapParser(parser).parseForESLint('', TYPE_AWARE_OPTIONS);

        expect(result.services.program).toBe(classicProgram);
        expect(calls).toHaveLength(2);
        expect(calls[1]).toBe(TYPE_AWARE_OPTIONS);
        expect(warn).not.toHaveBeenCalled();
        expect(debug).toHaveBeenCalledOnce();
      });

      it('warns once when it falls back to the classic backend for another reason', () => {
        const {wrapParser, warn} = createBackend(backend);
        const {parser, classicProgram} = createParser(() => new Error('Unknown failure'));
        const wrappedParser = wrapParser(parser);

        wrappedParser.parseForESLint('', TYPE_AWARE_OPTIONS);

        expect(wrappedParser.parseForESLint('', TYPE_AWARE_OPTIONS).services.program).toBe(
          classicProgram,
        );
        expect(warn).toHaveBeenCalledOnce();
      });

      it.each([
        `The experimental ${backend} backend could not be loaded.`,
        `The experimental ${backend} backend requires classic TypeScript 6.0, but found 5.9.3.`,
        `The experimental ${backend} backend can't run in the same process as the experimental other backend.`,
        `Failed to start the ${backend} project service: spawn ENOENT`,
      ])('no longer tries the backend once it is not available: %s', (errorMessage) => {
        const {wrapParser, warn} = createBackend(backend);
        const {parser, calls} = createParser(() => new Error(errorMessage));
        const wrappedParser = wrapParser(parser);

        wrappedParser.parseForESLint('', TYPE_AWARE_OPTIONS);
        wrappedParser.parseForESLint('', TYPE_AWARE_OPTIONS);

        // The backend and the classic one for the first file, then only the classic one
        expect(calls).toHaveLength(3);
        expect(calls.slice(1)).toStrictEqual([TYPE_AWARE_OPTIONS, TYPE_AWARE_OPTIONS]);
        expect(warn).toHaveBeenCalledOnce();
      });

      it('does not parse a file with a syntax error twice', () => {
        const {wrapParser} = createBackend(backend);
        const syntaxError = new TSError("';' expected.");
        const {parser, calls} = createParser(() => syntaxError);

        expect(() => wrapParser(parser).parseForESLint('', TYPE_AWARE_OPTIONS)).toThrow(
          syntaxError,
        );
        expect(calls).toHaveLength(1);
      });
    });

    const unsupportedApiErrorMessage = `TypeChecker#getMergedSymbol is not available on the ${backend} API.`;

    describe('rules', () => {
      it('skips a rule in the rest of a file once it uses an API missing from the backend', () => {
        const onLiteral = vi.fn<() => void>();
        const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
          create: (context) => ({
            Identifier: () => {
              getTypeChecker(context).getStringLiteralType();
            },
            Literal: onLiteral,
          }),
        });

        [1, 2].forEach(() => {
          const listeners = wrappedRule?.create(createRuleContext(nativeServices));
          listeners?.['Literal']?.();
          listeners?.['Identifier']?.();
          listeners?.['Literal']?.();
        });

        // The listener runs once per file, before the failure
        expect(onLiteral).toHaveBeenCalledTimes(2);
        expect(warn).toHaveBeenCalledExactlyOnceWith(
          expect.stringMatching(new RegExp(`${RULE_ID}.+\`${backend}\` backend`)),
        );
      });

      it('skips a rule that fails on creation', () => {
        const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
          create: (context) => {
            getTypeChecker(context).getStringLiteralType();
            return {};
          },
        });

        expect(wrappedRule?.create(createRuleContext(nativeServices))).toStrictEqual({});
        expect(warn).toHaveBeenCalledOnce();
      });

      it.each<[usage: string, useTypeChecker: (typeChecker: TypeChecker) => void, api: string]>([
        [
          'a public method',
          (typeChecker) => {
            try {
              typeChecker.getStringLiteralType();
            } catch {
              // The rule goes on without the type information
            }
          },
          'getStringLiteralType',
        ],
        [
          'an internal method',
          (typeChecker) => {
            typeChecker.getPromisedTypeOfPromise?.();
          },
          'getPromisedTypeOfPromise',
        ],
      ])(
        'drops the reports a rule makes in a file after it uses %s missing from the backend, even if the rule does not fail',
        (_usage, useTypeChecker, api) => {
          const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
            create: (context) => ({
              Identifier: () => {
                reportOnLine(context, 1);
                getTypeChecker(context).getStringType();
                reportOnLine(context, 2);
                useTypeChecker(getTypeChecker(context));
                reportOnLine(context, 3);
              },
              Literal: () => {
                reportOnLine(context, 4);
              },
            }),
          });

          const contexts = [1, 2].map(() => {
            const context = createRuleContext(nativeServices);
            const listeners = wrappedRule?.create(context);

            listeners?.['Literal']?.();
            listeners?.['Identifier']?.();
            listeners?.['Literal']?.();
            return context;
          });

          contexts.forEach((context) => {
            expect(getReportedMessages(context)).toStrictEqual(
              [4, 1, 2].flatMap((line) => [
                `start of line ${line}`,
                `line ${line}`,
                `node on line ${line}`,
              ]),
            );
          });

          expect(warn).toHaveBeenCalledExactlyOnceWith(
            expect.stringContaining(
              `${RULE_ID} does not fully work with the \`${backend}\` backend, so it is skipped where it fails: TypeChecker#${api} is not available on the `,
            ),
          );
        },
      );

      it.each<[comments: string, directives: DisableDirective[], reportedLines: number[]]>([
        ['no comments', [], []],
        [
          'comments about a line',
          [
            {type: 'disable-next-line', value: RULE_ID, node: {loc: createLocation(1)}},
            {type: 'disable-line', value: `other/rule, ${RULE_ID}`, node: {loc: createLocation(4)}},
            {type: 'disable-next-line', value: 'other/rule', node: {loc: createLocation(5)}},
          ],
          [2, 4],
        ],
        [
          'comments about all the rules',
          [
            {type: 'disable-line', value: '', node: {loc: createLocation(3)}},
            {type: 'disable-next-line', value: ' ', node: {loc: createLocation(5)}},
          ],
          [3, 6],
        ],
        [
          'comments about a range of lines',
          [
            {type: 'enable', value: RULE_ID, node: {loc: createLocation(1)}},
            {type: 'disable', value: RULE_ID, node: {loc: createLocation(2)}},
            {type: 'enable', value: 'other/rule', node: {loc: createLocation(3)}},
            {type: 'enable', value: '', node: {loc: createLocation(4)}},
            {type: 'disable', value: 'other/rule', node: {loc: createLocation(5)}},
          ],
          [2, 3, 4],
        ],
        [
          'a comment about the rest of a file',
          [{type: 'disable', value: '', node: {loc: createLocation(5)}}],
          [5, 6],
        ],
      ])(
        'keeps the reports disabled by the comments, so that the comments are not unused: %s',
        (_comments, directives, reportedLines) => {
          const {wrappedRule, nativeServices} = createWrappedRule(backend, {
            create: (context) => ({
              Identifier: () => {
                getTypeChecker(context).getPromisedTypeOfPromise?.();
                [1, 2, 3, 4, 5, 6].forEach((line) => {
                  context.report({message: String(line), loc: createLocation(line)});
                });
              },
            }),
          });
          const context = createRuleContext(nativeServices, directives);

          wrappedRule?.create(context)['Identifier']?.();

          expect(getReportedMessages(context).map(Number)).toStrictEqual(reportedLines);
        },
      );

      it('supports the reports made with separate arguments instead of an object', () => {
        const NODE = {loc: createLocation(1)};
        const {wrappedRule, nativeServices} = createWrappedRule(backend, {
          create: (context) => {
            const report = context.report.bind(context);
            const reportNodeAndLine2 = (when: string) => {
              Reflect.apply(report, null, [NODE, `node ${when}`]);
              Reflect.apply(report, null, [NODE, createLocation(2), `line 2 ${when}`]);
            };

            return {
              Identifier: () => {
                reportNodeAndLine2('before the failure');
                getTypeChecker(context).getPromisedTypeOfPromise?.();
                reportNodeAndLine2('after the failure');
              },
            };
          },
        });
        const context = createRuleContext(nativeServices, [
          {type: 'disable-line', value: '', node: {loc: createLocation(2)}},
        ]);

        wrappedRule?.create(context)['Identifier']?.();

        expect(vi.mocked(context.report).mock.calls).toStrictEqual([
          [NODE, 'node before the failure'],
          [NODE, createLocation(2), 'line 2 before the failure'],
          [NODE, createLocation(2), 'line 2 after the failure'],
        ]);
      });

      it('skips a rule that fails for any reason after it uses an API missing from the backend', () => {
        const onLiteral = vi.fn<() => void>();
        const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
          create: (context) => ({
            Identifier: () => {
              // eslint-disable-next-line ts/no-non-null-assertion -- Fails like a rule that expects the method
              getTypeChecker(context).getPromisedTypeOfPromise!();
            },
            Literal: onLiteral,
          }),
        });
        const listeners = wrappedRule?.create(createRuleContext(nativeServices));

        listeners?.['Identifier']?.();
        listeners?.['Literal']?.();

        expect(onLiteral).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledExactlyOnceWith(
          expect.stringContaining('TypeChecker#getPromisedTypeOfPromise is not available'),
        );
      });

      it('does not blame a rule for what is used outside of it', () => {
        const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
          create: (context) => ({
            Identifier: () => {
              reportOnLine(context, 1);
            },
          }),
        });
        const context = createRuleContext(nativeServices);
        const listeners = wrappedRule?.create(context);

        expect(getTypeChecker(context).getPromisedTypeOfPromise).toBeUndefined();
        expect(() => getTypeChecker(context).getStringLiteralType()).toThrow('is not available');

        listeners?.['Identifier']?.();

        expect(context.report).toHaveBeenCalledTimes(3);
        expect(warn).not.toHaveBeenCalled();
      });

      it('skips a rule that uses type information and fails for an unknown reason', () => {
        const onLiteral = vi.fn<() => void>();
        const {wrappedRule, nativeServices, warn} = createWrappedRule(backend, {
          create: (context) => ({
            Identifier: () => {
              getTypeChecker(context).getStringType();
              throw new TypeError("Cannot read properties of undefined (reading 'parent')");
            },
            Literal: onLiteral,
          }),
        });
        const listeners = wrappedRule?.create(createRuleContext(nativeServices));

        listeners?.['Identifier']?.();
        listeners?.['Literal']?.();

        expect(onLiteral).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledExactlyOnceWith(
          expect.stringMatching(new RegExp(`${RULE_ID}.+\`${backend}\` backend.+reading 'parent'`)),
        );
      });

      it('rethrows any other error of a rule that does not use type information', () => {
        const {wrappedRule, nativeServices} = createWrappedRule(backend, {
          create: () => ({
            Identifier: () => {
              throw new Error('A bug in the rule');
            },
          }),
        });

        expect(() =>
          wrappedRule?.create(createRuleContext(nativeServices))['Identifier']?.(),
        ).toThrow('A bug in the rule');
      });

      it('leaves a rule as it is in the files the backend does not handle', () => {
        const listeners = {
          Identifier: () => {
            throw new Error(unsupportedApiErrorMessage);
          },
        };
        const {wrappedRule, classicServices} = createWrappedRule(backend, {
          create: () => listeners,
        });

        expect(wrappedRule?.create(createRuleContext(classicServices))).toBe(listeners);
      });

      it('does not load the rules that are loaded on first access', () => {
        const loadRule = vi.fn<() => EslintPluginRule>(() => ({create: () => ({})}));
        const plugin: EslintPlugin = {
          rules: Object.defineProperty({}, 'rule', {enumerable: true, get: loadRule}),
        };

        const wrappedRules = createBackend(backend).wrapPlugins({plugin})['plugin']?.rules;

        expect(loadRule).not.toHaveBeenCalled();
        expect(wrappedRules?.['rule']?.create).toBeTypeOf('function');
        expect(loadRule).toHaveBeenCalledOnce();
      });
    });
  });

  it.each(BACKENDS)(
    'gives type information from the real `%s` backend to the rules',
    async (backend) => {
      const {stdout} = await exec(
        process.execPath,
        [
          '--import',
          'tsx/esm',
          path.join(import.meta.dirname, 'typescript-native-backend-linter.ts'),
          backend,
        ],
        {throwOnError: true},
      );
      // eslint-disable-next-line un/no-type-assertion -- Printed by the script as this type
      const {messages, warnings} = JSON.parse(stdout) as TypescriptNativeBackendLintResult;

      expect(messages).toStrictEqual([
        'string',
        'number[]',
        // Classic TypeScript has no value there either
        'modifiersType of an interface',
        'flowNode of a call',
      ]);
      // Only the backends lack these APIs
      expect(warnings).toStrictEqual([
        expect.stringMatching(
          new RegExp(
            `plugin/unsupported.+TypeChecker#getAugmentedPropertiesOfType is not available on the ${backend} API`,
          ),
        ),
        expect.stringMatching(
          new RegExp(
            `plugin/guessing.+TypeChecker#getPromisedTypeOfPromise is not available on the ${backend} API`,
          ),
        ),
        ...['Type#modifiersType', 'Signature#minArgumentCount', 'Node#flowNode'].map(
          (member): unknown =>
            expect.stringMatching(
              new RegExp(
                `plugin/${member.split('#', 2)[1]}.+${member} is not available on the ${backend} API`,
              ),
            ),
        ),
      ]);
    },
  );
});
