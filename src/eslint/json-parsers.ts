import type {TextSourceCode} from '@eslint/core';
import {TextSourceCodeBase} from '@eslint/plugin-kit';
import {
  type DocumentNode,
  type LocationRange,
  type Node,
  type Token,
  iterator,
  parse,
} from '@humanwhocodes/momoa';
import {toCompatRule} from 'eslint-json-compat-utils';
import type {OmitStrict} from '../types';
import {isObject, mapValues} from '../utils';
import type {EslintPlugin} from './eslint-types';
import type {EslintPluginRule} from './eslint-utils';

/**
 * Makes the rules written for the AST of `jsonc-eslint-parser` also work on the files parsed by
 * `@eslint/json`
 */
export const addEslintJsonSupport = <Plugin extends EslintPlugin>(plugin: Plugin) => ({
  ...plugin,
  // CommonJS plugins may also export themselves as `default`, and the module loader would take that
  // export, which has the original rules, instead of this plugin
  default: undefined,
  rules: mapValues(
    /* v8 ignore next Every plugin passed here has rules */ plugin.rules || {},
    (rule) => toCompatRule(rule),
  ),
});

// Doesn't look at the parser services, as reading the ones that are missing has a meaning in oxlint
const isParsedByJsoncParser = (sourceCode: object): sourceCode is TextSourceCode => {
  const ast: unknown = 'ast' in sourceCode ? sourceCode.ast : null;
  const body: readonly unknown[] =
    isObject(ast) && 'body' in ast && Array.isArray(ast.body) ? ast.body : [];
  const [node] = body;
  return isObject(node) && 'type' in node && node.type === 'JSONExpressionStatement';
};

interface TokenSearchOptions {
  includeComments?: boolean;
}

const LINE_ENDING_REGEX = /\r\n|[\n\r]/u;

const isComment = ({type}: Token) => type === 'LineComment' || type === 'BlockComment';

/**
 * The part of the source code object of `@eslint/json` that rules use
 */
class EslintJsonSourceCode extends TextSourceCodeBase<{
  LangOptions: Record<string, unknown>;
  RootNode: DocumentNode;
  SyntaxElementWithLoc: object;
  ConfigNode: Token;
}> {
  readonly comments: readonly Token[];
  readonly steps: readonly {selector: string; node: Node; parent: Node | undefined}[];

  readonly #sourceCodeOriginal: TextSourceCode;
  readonly #tokens: readonly Token[];
  readonly #parents = new Map<unknown, Node>();

  constructor(sourceCodeOriginal: TextSourceCode) {
    const {text} = sourceCodeOriginal;
    // JSON5 includes the syntax of JSON and JSONC
    const ast = parse(text, {mode: 'json5', ranges: true, tokens: true});
    super({ast, text, lineEndingPattern: LINE_ENDING_REGEX});

    this.#sourceCodeOriginal = sourceCodeOriginal;
    this.#tokens = ast.tokens || [];
    this.comments = this.#tokens.filter((token) => isComment(token));
    this.steps = Array.from(iterator(ast), ({node, parent, phase}) => {
      if (parent) {
        this.#parents.set(node, parent);
      }

      return {selector: phase === 'enter' ? node.type : `${node.type}:exit`, node, parent};
    });
  }

  getDisableDirectives() {
    const {directives = [], problems = []} =
      this.#sourceCodeOriginal.getDisableDirectives?.() || {};
    return {
      problems,
      directives: directives.map((directive) => {
        const {start} = this.#sourceCodeOriginal.getLoc(directive.node);
        return {
          ...directive,
          // Rules compare it with the comments
          node: this.comments.find(
            ({loc}) => loc.start.line === start.line && loc.start.column - 1 === start.column,
          ),
        };
      }),
    };
  }

  override getParent(node: object) {
    return this.#parents.get(node);
  }

  getTokenBefore(nodeOrToken: Node | Token, {includeComments}: TokenSearchOptions = {}) {
    const [start] = this.getRange(nodeOrToken);
    return (
      this.#tokens.findLast(
        (token) => this.getRange(token)[1] <= start && (includeComments || !isComment(token)),
      ) || null
    );
  }

  getTokenAfter(nodeOrToken: Node | Token, {includeComments}: TokenSearchOptions = {}) {
    const [, end] = this.getRange(nodeOrToken);
    return (
      this.#tokens.find(
        (token) => this.getRange(token)[0] >= end && (includeComments || !isComment(token)),
      ) || null
    );
  }
}

const eslintJsonSourceCodes = new WeakMap<TextSourceCode, EslintJsonSourceCode | null>();

/**
 * Returns `null` if the file was not parsed by `jsonc-eslint-parser`, or has syntax which only that
 * parser supports
 */
const getEslintJsonSourceCode = (sourceCode: object) => {
  if (!isParsedByJsoncParser(sourceCode)) {
    return null;
  }

  const sourceCodeCached = eslintJsonSourceCodes.get(sourceCode);
  if (sourceCodeCached !== undefined) {
    return sourceCodeCached;
  }

  const eslintJsonSourceCode = (() => {
    try {
      return new EslintJsonSourceCode(sourceCode);
    } catch {
      return null;
    }
  })();

  eslintJsonSourceCodes.set(sourceCode, eslintJsonSourceCode);
  return eslintJsonSourceCode;
};

// `@eslint/json` counts columns from 1, and `jsonc-eslint-parser` from 0
const toJsoncPosition = ({line, column}: OmitStrict<LocationRange['start'], 'offset'>) => ({
  line,
  column: column - 1,
});

const supportJsoncInRule = (rule: EslintPluginRule): EslintPluginRule => ({
  ...rule,
  create: (context) => {
    const sourceCode = getEslintJsonSourceCode(context.sourceCode);
    if (!sourceCode) {
      return rule.create(context);
    }

    const changedContext = Object.create(context, {
      // The properties are configurable, as a rule may wrap the context in a proxy returning
      // something else for them
      sourceCode: {configurable: true, enumerable: true, value: sourceCode},
      report: {
        configurable: true,
        enumerable: true,
        value: (report: Parameters<typeof context.report>[0]) => {
          const location =
            'loc' in report
              ? report.loc
              : sourceCode.getLoc(
                  // eslint-disable-next-line un/no-type-assertion -- ESLint doesn't know the type of the nodes
                  report.node as Node,
                );
          context.report({
            ...report,
            loc:
              'start' in location
                ? {start: toJsoncPosition(location.start), end: toJsoncPosition(location.end)}
                : toJsoncPosition(location),
          });
        },
      },
    }) as typeof context; // eslint-disable-line un/no-type-assertion -- Only the properties above are replaced
    const listeners = rule.create(changedContext);
    return {
      Program: () => {
        sourceCode.steps.forEach(({selector, node, parent}) => {
          listeners[selector]?.(node, parent);
        });
      },
    };
  },
});

/**
 * Makes the rules written for the AST of `@eslint/json` also work on the files parsed by
 * `jsonc-eslint-parser`
 */
export const addJsoncSupport = <Plugin extends EslintPlugin>(plugin: Plugin) => ({
  ...plugin,
  rules: mapValues(
    /* v8 ignore next Every plugin passed here has rules */ plugin.rules || {},
    (rule) =>
      rule.meta?.languages?.some((language) => language.startsWith('json/'))
        ? supportJsoncInRule(rule)
        : rule,
  ),
});
