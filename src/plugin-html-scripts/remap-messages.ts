import type * as Eslint from 'eslint';
import {type ExtractedScript, INDENTATION_OR_EMPTY_REGEX} from './extract';

interface RemapContext {
  /** The original text, which the script was extracted from */
  html: string;
  htmlLineStarts: readonly number[];
  script: ExtractedScript;
}

const TRAILING_LINE_BREAK_REGEX = /(?:\r\n|\r|\n)$/;
const INDENTATION_REGEX = /^[\t ]+$/;

/**
 * Maps the exclusive end from the last targeted character, and takes in the lost indentation of
 * the line the fix joins to the previous one
 */
const remapRangeEnd = (
  end: number,
  {html, script: {code}}: RemapContext,
  doesJoinLines: boolean,
) => {
  const afterLastCharacter = code.originalIndex(end - 1) + 1;
  if (!doesJoinLines || end >= code.toString().length) {
    return afterLastCharacter;
  }

  const nextCharacter = code.originalIndex(end);
  // The lost indentation is taken in, so it doesn't stay in the middle of the line
  return INDENTATION_OR_EMPTY_REGEX.test(html.slice(afterLastCharacter, nextCharacter))
    ? nextCharacter
    : afterLastCharacter;
};

const INNER_LINE_BREAK_REGEX = /(?:\r\n|\r|\n)(?=[^\n\r])/g;

// Lines a fix adds, except empty ones, need the indentation removed from the script
const indentLines = (text: string, indent: string, isFollowedByLineContent: boolean) => {
  const indented = text.replaceAll(
    INNER_LINE_BREAK_REGEX,
    (lineBreak: string) => lineBreak + indent,
  );
  return isFollowedByLineContent ? indented + indent : indented;
};

// Only CR and LF, like when scripts are dedented: U+2028 and U+2029 can be in strings
const LINE_BREAK_CHARACTER_REGEX = /[\n\r]/;

type Fix = Eslint.Rule.Fix;

const isInsideScriptLine = (html: string, index: number, scriptEnd: number) =>
  index > 0 &&
  index < scriptEnd &&
  !LINE_BREAK_CHARACTER_REGEX.test(html[index - 1] || '') &&
  !LINE_BREAK_CHARACTER_REGEX.test(html[index] || '');

const SCRIPT_CLOSING_TAG_START = '</script';

/**
 * Whether the browser would end the script in the middle of the fixed code
 */
const doesFixEndScript = ({range: [start, end], text}: Fix, virtualText: string) => {
  // The fix may only add or remove a part of the tag
  const partLength = SCRIPT_CLOSING_TAG_START.length - 1;
  const fixedCode =
    virtualText.slice(Math.max(start - partLength, 0), start) +
    text +
    virtualText.slice(end, end + partLength);
  return fixedCode.toLowerCase().includes(SCRIPT_CLOSING_TAG_START);
};

const remapFix = (fix: Fix, context: RemapContext): Fix | undefined => {
  const {html, script} = context;
  const {code, indent} = script;
  const [start, end] = fix.range;
  const originalStart = code.originalIndex(start);

  // Indenting the base line of a script starting on its tag line would never stop applying
  if (start === end && originalStart === script.baseLineStart && INDENTATION_REGEX.test(fix.text)) {
    return undefined;
  }

  const virtualText = code.toString();
  // Whether the text after the range continues the line of the replacement, or starts a line
  const doesJoinLines = fix.text
    ? !TRAILING_LINE_BREAK_REGEX.test(fix.text)
    : start > 0 && !LINE_BREAK_CHARACTER_REGEX.test(virtualText[start - 1] || '');
  const originalEnd = end > start ? remapRangeEnd(end, context, doesJoinLines) : originalStart;
  const scriptEnd = code.originalIndex(virtualText.length);

  return {
    range: [originalStart, originalEnd],
    text: indent
      ? indentLines(
          fix.text,
          indent,
          TRAILING_LINE_BREAK_REGEX.test(fix.text) &&
            isInsideScriptLine(html, originalEnd, scriptEnd),
        )
      : fix.text,
  };
};

const remapMessage = (
  message: Eslint.Linter.LintMessage,
  context: RemapContext,
): Eslint.Linter.LintMessage | undefined => {
  // Messages without a line or a column apply to the whole file
  if (!message.line || !message.column) {
    return message;
  }

  const {code} = context.script;
  const {fix, suggestions, endLine, endColumn, ...messageRest} = message;

  // The problem is reported for the code that avoids the closing tag, so it can't be solved
  const virtualText = code.toString();
  const fixes = [fix, ...(suggestions || []).map((suggestion) => suggestion.fix)];
  if (fixes.some((fixOrNothing) => fixOrNothing && doesFixEndScript(fixOrNothing, virtualText))) {
    return undefined;
  }

  const remappedFix = fix && remapFix(fix, context);
  const endLocation =
    endLine && endColumn
      ? code.originalLocation({line: endLine, column: endColumn}, context.htmlLineStarts)
      : undefined;

  return {
    ...messageRest,
    ...code.originalLocation(message, context.htmlLineStarts),
    ...(endLocation && {endLine: endLocation.line, endColumn: endLocation.column}),
    ...(remappedFix && {fix: remappedFix}),
    ...(suggestions && {
      suggestions: suggestions.flatMap((suggestion) => {
        const remappedSuggestionFix = remapFix(suggestion.fix, context);
        return remappedSuggestionFix ? {...suggestion, fix: remappedSuggestionFix} : [];
      }),
    }),
  };
};

export const remapMessages = (
  messages: readonly Eslint.Linter.LintMessage[],
  context: RemapContext,
) => messages.flatMap((message) => remapMessage(message, context) || []);
