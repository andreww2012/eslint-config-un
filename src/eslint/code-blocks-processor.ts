import type {Linter} from 'eslint';

// Can't be in a text file
const EMPTY_LINE_MARK = '\0';
const EMPTY_LINE_REGEX = /^\r?$/;

const mapLines = (text: string, transform: (line: string, isInside: boolean) => string) =>
  text
    .split('\n')
    .map((line, i, lines) => transform(line, i > 0 && i < lines.length - 1))
    .join('\n');

const markEmptyLines = (text: string) =>
  mapLines(text, (line, isInside) =>
    isInside && EMPTY_LINE_REGEX.test(line) ? `${EMPTY_LINE_MARK}${line}` : line,
  );

const trimMarkedLines = (text: string) =>
  mapLines(text, (line) => {
    const markIndex = line.indexOf(EMPTY_LINE_MARK);
    return markIndex === -1
      ? line
      : `${line.slice(0, markIndex).trimEnd()}${line.slice(markIndex + EMPTY_LINE_MARK.length)}`;
  });

const mapFixText = (message: Linter.LintMessage, transform: (text: string) => string) =>
  message.fix ? {...message, fix: {...message.fix, text: transform(message.fix.text)}} : message;

/**
 * Wraps a processor linting the code blocks of Markdown files, so that the fixes of their code don't
 * add trailing whitespace to empty lines
 */
// TODO the processors put the indentation of the block, or the `>` of the quote, on every line of a
// fix, including the empty ones
export const keepEmptyLinesInCodeBlockFixes = (processor: Linter.Processor): Linter.Processor => ({
  ...processor,
  postprocess: (messages, fileName) =>
    (
      processor.postprocess?.(
        messages.map((blockMessages) =>
          blockMessages.map((message) => mapFixText(message, markEmptyLines)),
        ),
        fileName,
      ) || []
    ).map((message) => mapFixText(message, trimMarkedLines)),
});
