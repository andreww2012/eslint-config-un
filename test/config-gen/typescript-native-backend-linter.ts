// Lints a file with the real backend named by the first argument and prints the result as JSON.
// Only one backend can be loaded in a process, so every backend needs a process of its own

import path from 'node:path';
import {Linter, type Rule} from 'eslint';
import type * as ESTree from 'estree';
import type * as ts from 'typescript';
import {parser as typescriptParser} from 'typescript-eslint';
import {createTypescriptNativeBackend} from '../../src/eslint/typescript-native-backend';
import {getTypeInformation} from '../../src/plugin-un/rule-utils';

export interface TypescriptNativeBackendLintResult {
  messages: string[];
  warnings: string[];
}

// Has a `tsconfig.json` that includes the file
const TYPED_FILE_DIRECTORY = path.join(import.meta.dirname, '../plugin-un/rules/fixtures');

const backend = process.argv[2];
if (backend !== 'tsgo' && backend !== 'tsrs') {
  throw new Error(`Unknown backend: ${backend}`);
}

const warnings: string[] = [];
const {wrapParser, wrapPlugins} = createTypescriptNativeBackend({
  backend,
  debug: () => undefined,
  logger: {
    warn: (message) => {
      warnings.push(message);
    },
  },
});

const typedRule: Rule.RuleModule = {
  create: (context) => {
    const typeInformation = getTypeInformation(context.sourceCode);
    return {
      'ExpressionStatement > Identifier': (node: ESTree.Identifier) => {
        const type = typeInformation?.getType(node);
        context.report({
          node,
          message: (type && typeInformation?.checker.typeToString(type)) || 'no type',
        });
      },
    };
  },
};

const ruleUsingUnsupportedApi: Rule.RuleModule = {
  create: (context) => {
    getTypeInformation(context.sourceCode)?.checker.getNumberLiteralType(0);
    return {
      Identifier: (node) => {
        context.report({node, message: 'never reported'});
      },
    };
  },
};

// Like the rules that go on without type information when the type checker lacks what they need
const ruleGuessingWithoutUnsupportedApi: Rule.RuleModule = {
  create: (context) => ({
    Identifier: (node) => {
      const checker: object | undefined = getTypeInformation(context.sourceCode)?.checker;
      // An internal method of the classic type checker
      const getPromisedTypeOfPromise: unknown =
        checker && Reflect.get(checker, 'getPromisedTypeOfPromise');
      context.report({
        node,
        message: typeof getPromisedTypeOfPromise === 'function' ? 'checked' : 'a guess',
      });
    },
  }),
};

/** Reads a member of an object of the compiler and reports, like a rule that relies on the member */
const createMemberRule = (
  member: string,
  valueName: string,
  getObject: (node: ts.Node, checker: ts.TypeChecker) => object | undefined,
  message = 'never reported',
): Rule.RuleModule => ({
  create: (context) => ({
    [`Property[key.name="${valueName}"] > .value`]: (node: ESTree.Node) => {
      const {esTreeNodeToTSNodeMap, program} =
        // eslint-disable-next-line un/no-type-assertion -- The file has type information
        context.sourceCode.parserServices as {
          esTreeNodeToTSNodeMap: {get: (node: ESTree.Node) => ts.Node};
          program: ts.Program;
        };
      const object = getObject(esTreeNodeToTSNodeMap.get(node), program.getTypeChecker());
      if (!object) {
        throw new Error(`Nothing to read \`${member}\` from`);
      }

      Reflect.get(object, member);
      context.report({node, message});
    },
  }),
});

const getType = (node: ts.Node, checker: ts.TypeChecker) => checker.getTypeAtLocation(node);

const lint = (code: string, rules: Record<string, Rule.RuleModule>) =>
  new Linter()
    .verify(
      code,
      {
        files: ['**/*.ts'],
        plugins: wrapPlugins({plugin: {rules}}),
        languageOptions: {
          parser: wrapParser(typescriptParser),
          parserOptions: {
            projectService: {allowDefaultProject: ['*.js']},
            tsconfigRootDir: TYPED_FILE_DIRECTORY,
            extraFileExtensions: ['.vue'],
          },
        },
        rules: Object.fromEntries(Object.keys(rules).map((ruleName) => [`plugin/${ruleName}`, 2])),
      },
      path.join(TYPED_FILE_DIRECTORY, 'file.ts'),
    )
    .map(({message}) => message);

const messages = [
  ...lint('declare const text: string; declare const numbers: number[]; text; numbers;', {
    typed: typedRule,
    unsupported: ruleUsingUnsupportedApi,
    guessing: ruleGuessingWithoutUnsupportedApi,
  }),
  ...lint(
    `export const values = {
      dictionary: {} as Dictionary,
      mapped: {} as Readonly<Dictionary>,
      identifier: getDictionary,
      call: getDictionary(),
    };
    interface Dictionary { [key: string]: string }
    function getDictionary(): Dictionary { return {}; }`,
    {
      declaredIndexInfos: createMemberRule('declaredIndexInfos', 'dictionary', getType),
      modifiersType: createMemberRule('modifiersType', 'mapped', getType),
      minArgumentCount: createMemberRule(
        'minArgumentCount',
        'identifier',
        (node, checker) => getType(node, checker).getCallSignatures()[0],
      ),
      flowNode: createMemberRule('flowNode', 'identifier', (node) => node),
      impliedNodeFormat: createMemberRule('impliedNodeFormat', 'identifier', (node) =>
        node.getSourceFile(),
      ),
      modifiersTypeOfInterface: createMemberRule(
        'modifiersType',
        'dictionary',
        getType,
        'modifiersType of an interface',
      ),
      declaredIndexInfosOfMappedType: createMemberRule(
        'declaredIndexInfos',
        'mapped',
        getType,
        'declaredIndexInfos of a mapped type',
      ),
      flowNodeOfCall: createMemberRule('flowNode', 'call', (node) => node, 'flowNode of a call'),
    },
  ),
];

process.stdout.write(
  JSON.stringify({messages, warnings} satisfies TypescriptNativeBackendLintResult),
);
