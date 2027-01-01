// cspell:ignore Invisibles Syncify
import path from 'node:path';
import type * as Eslint from 'eslint';
import type * as ESTree from 'estree';
import type {JSONSchema4} from 'json-schema';
import type {FromSchema as InferJsonSchemaType} from 'json-schema-to-ts';
import type {FormatConfig as OxfmtOptions} from 'oxfmt';
import type {Options as PrettierOptions} from 'prettier';
import {type Difference, generateDifferences, showInvisibles} from 'prettier-linter-helpers';
import {type Syncify, createSyncFn} from 'synckit';
import {
  type DisableDirective,
  getLinesDisabledByComments,
  getLinesDisabledByDirectives,
} from '../eslint/disable-comments';
import type {EslintPlugin} from '../eslint/eslint-types';
import type {DprintOptions, FormatInWorker, FormatRequest} from './worker';

// Built next to this module, keeping its extension
const workerPath = path.join(import.meta.dirname, `worker${path.extname(import.meta.filename)}`);

let formatInWorker: Syncify<FormatInWorker> | undefined;

// Spawning the worker thread is deferred until a file is actually formatted
const getFormatInWorker = () => {
  formatInWorker ||= createSyncFn<FormatInWorker>(workerPath);
  return formatInWorker;
};

const HTML_DIRECTIVE_COMMENTS_REGEX =
  /<!--\s*eslint-(?<type>disable(?:-next)?-line|disable|enable)(?<value>\s[\s\S]*?)?-->/g;
const DIRECTIVE_DESCRIPTION_REGEX = /\s-{2,}\s[\s\S]*$/;

/**
 * Finds the lines where the reports of the rule are disabled by HTML comments.
 * In Vue and Svelte files, the processors of their plugins handle these comments after the rules have
 * run
 */
const getLinesDisabledByHtmlComments = ({id, sourceCode}: Eslint.Rule.RuleContext) =>
  getLinesDisabledByDirectives(
    id,
    Array.from(
      sourceCode.text.matchAll(HTML_DIRECTIVE_COMMENTS_REGEX),
      ({0: comment, index, groups}) => ({
        // eslint-disable-next-line un/no-type-assertion -- The regex only matches these types
        type: groups?.['type'] as DisableDirective['type'],
        value: (groups?.['value'] || '').replace(DIRECTIVE_DESCRIPTION_REGEX, ''),
        firstLine: sourceCode.getLocFromIndex(index).line,
        lastLine: sourceCode.getLocFromIndex(index + comment.length).line,
      }),
    ),
  );

const reportDifferences = (
  context: Eslint.Rule.RuleContext,
  code: string,
  formattedCode: string,
) => {
  const isLineDisabledByComments = getLinesDisabledByComments(context);
  const isLineDisabledByHtmlComments = getLinesDisabledByHtmlComments(context);

  const differences = generateDifferences(code, formattedCode).map((difference) => {
    const textToDelete = 'deleteText' in difference ? difference.deleteText : '';
    const range: [number, number] = [difference.offset, difference.offset + textToDelete.length];
    const loc = {
      start: context.sourceCode.getLocFromIndex(range[0]),
      end: context.sourceCode.getLocFromIndex(range[1]),
    };
    return {
      operation: difference.operation,
      range,
      loc,
      textToDelete,
      textToInsert: 'insertText' in difference ? difference.insertText : '',
      isDisabled:
        isLineDisabledByComments(loc.start.line) || isLineDisabledByHtmlComments(loc.start.line),
    };
  });
  const enabledDifferences = differences.filter(({isDisabled}) => !isDisabled);

  differences.forEach((difference) => {
    const {operation, loc, textToDelete, textToInsert, isDisabled} = difference;

    // Some differences only make sense together, like a brace moved to another line, while ESLint
    // skips each fix that overlaps with a fix of another rule. So one fix covers all of them. Only
    // the first problem has it, because its text may be as long as the file
    const differencesToFix = isDisabled
      ? // ESLint drops the problem along with the fix, unless the comment turns out to have no effect
        [difference]
      : difference === enabledDifferences[0]
        ? enabledDifferences
        : [];

    context.report({
      messageId: operation,
      data: {deleteText: showInvisibles(textToDelete), insertText: showInvisibles(textToInsert)},
      loc,
      fix: (fixer) =>
        differencesToFix.map((differenceToFix) =>
          fixer.replaceTextRange(differenceToFix.range, differenceToFix.textToInsert),
        ),
    });
  });
};

const FILE_START_POSITION: Readonly<ESTree.Position> = {line: 1, column: 0};

// Prettier appends the position to the message, which ESLint shows on its own
const MESSAGE_POSITION_SUFFIX_REGEX = / \(\d+:\d+\)$/;

const reportError = (context: Eslint.Rule.RuleContext, error: unknown) => {
  if (error instanceof SyntaxError) {
    // Prettier's syntax errors carry the location and the code frame it also puts in the message
    const {
      codeFrame,
      loc,
    }: SyntaxError & {codeFrame?: string; loc?: {start: {line: number; column: number}}} = error;
    const message = codeFrame ? error.message.replace(`\n${codeFrame}`, '') : error.message;
    context.report({
      message: `Parsing error: ${loc ? message.replace(MESSAGE_POSITION_SUFFIX_REGEX, '') : message}`,
      // Prettier counts columns from 1, unlike ESLint
      loc: loc ? {line: loc.start.line, column: loc.start.column - 1} : FILE_START_POSITION,
    });
    return;
  }

  context.report({
    message: `Failed to format the code: ${error instanceof Error ? error.message : JSON.stringify(error)}`,
    loc: FILE_START_POSITION,
  });
};

const PRETTIER_RULE_OPTIONS_SCHEMA = {
  type: 'object',
  properties: {
    readConfig: {
      type: 'boolean',
      description:
        'Whether to read the Prettier config (and `.editorconfig`) that applies to the file. The rule options take precedence over it. Default: `true`',
    },
  },
  additionalProperties: false,
} as const satisfies JSONSchema4;

type FormatRule<RuleOptions extends unknown[]> = Eslint.JSRuleDefinition<{
  RuleOptions: RuleOptions;
}>;

const ANY_OBJECT_SCHEMA: Readonly<JSONSchema4> = {
  type: 'object',
  additionalProperties: true,
};

const DPRINT_OPTIONS_SCHEMA: Readonly<JSONSchema4> = {
  type: 'object',
  properties: {
    language: {type: 'string'},
    languageOptions: {type: 'object'},
    plugins: {type: 'array'},
  },
  additionalProperties: true,
};

const MESSAGES: Readonly<Record<Difference['operation'], string>> = {
  insert: 'Insert `{{ insertText }}`',
  delete: 'Delete `{{ deleteText }}`',
  replace: 'Replace `{{ deleteText }}` with `{{ insertText }}`',
};

const createFormatRule = <RuleOptions extends unknown[]>(
  description: string,
  schema: readonly JSONSchema4[],
  createRequest: (context: Parameters<FormatRule<RuleOptions>['create']>[0]) => FormatRequest,
): FormatRule<RuleOptions> => ({
  meta: {
    type: 'layout',
    docs: {description},
    fixable: 'whitespace',
    schema,
    messages: MESSAGES,
  },
  create: (context) => ({
    // Not necessarily `Program`: the plugin formats files of any language
    [context.sourceCode.ast.type]: () => {
      const request = createRequest(context);
      try {
        const formattedCode = getFormatInWorker()(request);
        if (formattedCode != null) {
          reportDifferences(context, request.code, formattedCode);
        }
      } catch (error) {
        reportError(context, error);
      }
    },
  }),
});

export const formatRules = {
  // Required, as dprint can't format without a plugin
  dprint: createFormatRule<[DprintOptions]>(
    'Use dprint to format code',
    [DPRINT_OPTIONS_SCHEMA],
    (context) => ({
      formatter: 'dprint',
      code: context.sourceCode.text,
      filePath: context.filename,
      options: context.options[0],
    }),
  ),
  oxfmt: createFormatRule<[OxfmtOptions?]>(
    'Use oxfmt to format code',
    [ANY_OBJECT_SCHEMA],
    (context) => ({
      formatter: 'oxfmt',
      code: context.sourceCode.text,
      filePath: context.filename,
      options: context.options[0] || {},
    }),
  ),
  prettier: createFormatRule<
    [PrettierOptions?, InferJsonSchemaType<typeof PRETTIER_RULE_OPTIONS_SCHEMA>?]
  >('Use Prettier to format code', [ANY_OBJECT_SCHEMA, PRETTIER_RULE_OPTIONS_SCHEMA], (context) => {
    const [prettierOptions = {}, ruleOptions] = context.options;
    return {
      formatter: 'prettier',
      code: context.sourceCode.text,
      filePath: context.filename,
      options: prettierOptions,
      shouldReadConfig: ruleOptions?.readConfig !== false,
    };
  }),
};

const eslintPluginFormat: EslintPlugin = {
  meta: {
    name: 'eslint-plugin-un-format',
  },
  rules: formatRules,
};

// eslint-disable-next-line import/no-default-export -- ESLint plugins use a default export
export default eslintPluginFormat;
