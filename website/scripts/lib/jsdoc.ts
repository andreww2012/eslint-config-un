import ts from 'typescript';
import {
  codeBlock,
  codeSpan,
  decodeHtmlEntities,
  mapLinesOutsideCodeFences,
  unescapeMarkdown,
} from './markdown';

interface JsDocTag {
  name: string;
  text: string;
}

export interface JsDoc {
  /**
   * Raw Markdown lines of the description
   */
  description: readonly string[];
  tags: readonly JsDocTag[];
}

const JS_DOC_START_REGEX = /^\/\*\* ?/;
const JS_DOC_END = '*/';
const JS_DOC_LINE_PREFIX_REGEX = /^\s*\* ?/;
const TAG_LINE_REGEX = /^@([a-z]+)\b\s?(.*)$/i;
const FENCE_LINE_REGEX = /^\s*```/;
const ESCAPED_SLASH_REGEX = /\\\//g;

const EMPTY_JS_DOC: JsDoc = {description: [], tags: []};

const trimEmptyLines = (lines: readonly string[]) => {
  const start = lines.findIndex((line) => line.trim().length > 0);
  if (start === -1) {
    return [];
  }

  const end = lines.findLastIndex((line) => line.trim().length > 0);
  return lines.slice(start, end + 1);
};

/**
 * The last doc comment of a declaration, as written in the source
 */
export const readJsDoc = (node: ts.Node): JsDoc => {
  const jsDoc = ts
    .getJSDocCommentsAndTags(node)
    .filter((comment) => ts.isJSDoc(comment))
    .at(-1);
  if (!jsDoc) {
    return EMPTY_JS_DOC;
  }

  const text = jsDoc.getText().replace(JS_DOC_START_REGEX, '').trimEnd();
  const lines = (text.endsWith(JS_DOC_END) ? text.slice(0, -JS_DOC_END.length) : text)
    .split('\n')
    .map((line, index) =>
      (index === 0 ? line : line.replace(JS_DOC_LINE_PREFIX_REGEX, ''))
        .trimEnd()
        // `*\/` is how a JSDoc comment says `*/`
        .replaceAll(ESCAPED_SLASH_REGEX, '/'),
    );

  const description: string[] = [];
  const tags: {name: string; lines: string[]}[] = [];
  let isInsideFence = false;
  lines.forEach((line) => {
    const tag = isInsideFence ? null : line.match(TAG_LINE_REGEX);
    if (FENCE_LINE_REGEX.test(line)) {
      isInsideFence = !isInsideFence;
    }

    if (tag) {
      tags.push({name: tag[1] || '', lines: [tag[2] || '']});
      return;
    }

    (tags.at(-1)?.lines || description).push(line);
  });

  return {
    description: trimEmptyLines(description),
    tags: tags.map(({name, lines: tagLines}) => ({
      name,
      text: trimEmptyLines(tagLines).join('\n'),
    })),
  };
};

/**
 * Turns a `{@link target}` into Markdown: `null` means the target is not documented anywhere
 */
export type LinkResolver = (target: string) => string | null;

/**
 * Turns the code of a code span into the target of a link: `null` means the code span stays as it
 * is.
 * `following` is the text after the code span, up to the end of the next line
 */
export type CodeSpanLinker = (code: string, following: string) => string | null;

export interface MarkdownContext {
  /**
   * The level of the heading the text is placed under
   */
  headingLevel: number;
  resolveLink: LinkResolver;
  linkCodeSpan: CodeSpanLinker;
}

/**
 * Lists longer than this are collapsed
 */
const MAX_EXPANDED_LIST_ITEMS = 12;

const ALLOWED_HTML_TAGS: ReadonlySet<string> = new Set([
  'br',
  'kbd',
  'sub',
  'sup',
  'details',
  'summary',
]);

/**
 * Lists longer than {@link MAX_EXPANDED_LIST_ITEMS} items are collapsed in a `<details>` element
 */
const collapseLongLists = (lines: readonly string[]) => {
  const outputLines: string[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index] || '';
    if (line.startsWith('- ')) {
      const listLength = lines
        .slice(index)
        .findIndex((listLine) => !listLine.startsWith('- ') && !listLine.startsWith('  '));
      const end = listLength === -1 ? lines.length : index + listLength;
      const listLines = lines.slice(index, end);
      const itemsCount = listLines.filter((item) => item.startsWith('- ')).length;

      if (itemsCount > MAX_EXPANDED_LIST_ITEMS) {
        outputLines.push(
          '',
          '<details>',
          `<summary>Show all ${itemsCount} items</summary>`,
          '',
          ...listLines,
          '',
          '</details>',
          '',
        );
      } else {
        outputLines.push(...listLines);
      }

      index = end;
    } else {
      outputLines.push(line);
      index += 1;
    }
  }

  return outputLines;
};

// The inputs are short Markdown snippets from the package source
// eslint-disable-next-line sonar/super-linear-regex -- See above
const INLINE_LINK_SPLIT_REGEX = /(!?\[[^\]]*\]\([^)]*\))/;
const CODE_SPAN_REGEX = /`+[^`]*`+/g;
const SINGLE_CODE_SPAN_REGEX = /^`([^`]+)`$/;

const HTML_CODE_REGEX = /<code>(.*?)<\/code>/g;
const LINK_TAG_REGEX = /\{@link(?:code|plain)? ([^\s|}]+)(?:[ |]([^}]*))?\}/g;
const CODE_SPAN_SPLIT_REGEX = /(`+[^`]*`+)/;

// Not followed by `:`, which would make it an autolink like `<https://example.com>`
const HTML_TAG_START_REGEX = /<\/?([a-z][\d\-a-z]*)(?![\w\-:])/gi;
const HEADING_LINE_REGEX = /^(#{1,6})(?=\s)/;

/**
 * Wraps the code spans of a line that are not inside a link in the links `linkCodeSpan` gives.
 * For a code span at the end of the line, the text following it is the next line
 */
const linkCodeSpans = (line: string, nextLine: string, linkCodeSpan: CodeSpanLinker) => {
  const segments = line.split(INLINE_LINK_SPLIT_REGEX);
  return segments
    .map((segment, segmentIndex) =>
      // Odd segments are links
      segmentIndex % 2 === 1
        ? segment
        : segment.replaceAll(CODE_SPAN_REGEX, (span, offset: number) => {
            const code = span.match(SINGLE_CODE_SPAN_REGEX)?.[1];
            const rest = segment.slice(offset + span.length);
            const following = segmentIndex === segments.length - 1 ? `${rest}\n${nextLine}` : rest;
            const link = code == null ? null : linkCodeSpan(code, following);

            return link == null ? span : `[${span}](${link})`;
          }),
    )
    .join('');
};

/**
 * Converts JSDoc Markdown into the Markdown of a page
 */
export const jsDocMarkdown = (
  lines: readonly string[],
  {headingLevel, resolveLink, linkCodeSpan}: MarkdownContext,
) => {
  const markdown = collapseLongLists(lines).join('\n');
  const headingLevels: number[] = [];
  mapLinesOutsideCodeFences(markdown, (line) => {
    const hashes = line.match(HEADING_LINE_REGEX)?.[1];
    if (hashes) {
      headingLevels.push(hashes.length);
    }

    return line;
  });
  // The headings of the JSDoc go below the heading the text is placed under
  const headingShift = headingLevel + 1 - Math.min(...headingLevels);

  return mapLinesOutsideCodeFences(markdown, (line, lineIndex, allLines) =>
    linkCodeSpans(
      line
        // Used in JSDoc where a code span would end the comment, like `**&#47;*.vue`
        .replaceAll(HTML_CODE_REGEX, (_, code: string) =>
          codeSpan(decodeHtmlEntities(unescapeMarkdown(code))),
        )
        .split(CODE_SPAN_SPLIT_REGEX)
        .map((part, index) =>
          // Odd parts are code spans. A tag like `<script>` written as prose would be read as HTML
          index % 2 === 1
            ? part
            : part.replaceAll(HTML_TAG_START_REGEX, (match, tagName: string) =>
                ALLOWED_HTML_TAGS.has(tagName.toLowerCase()) ? match : `&lt;${match.slice(1)}`,
              ),
        )
        .join('')
        .replaceAll(LINK_TAG_REGEX, (_, target: string, text?: string) => {
          const link = resolveLink(target);
          const label = text?.trim();
          return link == null
            ? codeSpan(label || target)
            : `[${label || codeSpan(target)}](${link})`;
        }),
      allLines[lineIndex + 1] || '',
      linkCodeSpan,
    ).replace(HEADING_LINE_REGEX, (hashes) =>
      '#'.repeat(Math.min(6, hashes.length + headingShift)),
    ),
  ).trim();
};

/**
 * One `@default` tag: `<value>`, `<value> // if <condition>`, `// <description>` or a code block
 */
export type DefaultTag =
  | {kind: 'value'; value: string; condition: string | null}
  | {kind: 'description'; markdown: string}
  | {kind: 'block'; markdown: string};

const hasCodeFence = (text: string) => text.split('\n').some((line) => FENCE_LINE_REGEX.test(line));

// A `//` at the start or after a space, so that the `//` of a URL is not taken for a comment
const DEFAULT_COMMENT_REGEX = /(?:^|\s)\/\/\s*/;
const CONDITION_PREFIX_REGEX = /^if\s+/;

const LITERAL_REGEX =
  /^(?:'[^']*'|"[^"]*"|`[^`]*`|-?\d[\d._]*|true|false|null|undefined|\[.*\]|\{.*\})$/s;

const parseDefaultTag = (text: string, context: MarkdownContext, where: string): DefaultTag => {
  const trimmed = text.trim();
  if (hasCodeFence(trimmed)) {
    return {kind: 'block', markdown: jsDocMarkdown(trimmed.split('\n'), context)};
  }

  const commentMatch = trimmed.match(DEFAULT_COMMENT_REGEX);
  const valueText = (commentMatch ? trimmed.slice(0, commentMatch.index) : trimmed)
    .replaceAll('\n', ' ')
    .trim();
  const comment =
    commentMatch == null
      ? null
      : jsDocMarkdown(
          [trimmed.slice((commentMatch.index || 0) + commentMatch[0].length).replaceAll('\n', ' ')],
          context,
        );
  if (valueText.length === 0) {
    if (!comment) {
      throw new Error(`${where}: the \`@default\` tag is empty`);
    }

    return {kind: 'description', markdown: comment};
  }

  if (!LITERAL_REGEX.test(valueText)) {
    throw new Error(
      `${where}: \`@default ${trimmed}\` is not a value, write a description as \`@default // ...\``,
    );
  }

  if (comment != null && !CONDITION_PREFIX_REGEX.test(comment)) {
    throw new Error(
      `${where}: the comment of \`@default ${trimmed}\` must be a condition starting with \`if\``,
    );
  }

  return {
    kind: 'value',
    value: valueText,
    condition: comment?.replace(CONDITION_PREFIX_REGEX, '') ?? null,
  };
};

/**
 * Reads the `@default` tags of a declaration: a single tag, or a fallback value followed by a
 * conditional one
 */
export const parseDefaultTags = (
  texts: readonly string[],
  context: MarkdownContext,
  where: string,
): readonly DefaultTag[] => {
  const tags = texts.map((text) => parseDefaultTag(text, context, where));
  const [first, second, ...rest] = tags;
  const isValidPair =
    first?.kind === 'value' &&
    first.condition == null &&
    second?.kind === 'value' &&
    second.condition != null;
  if (rest.length > 0 || (second && !isValidPair)) {
    throw new Error(
      `${where}: several \`@default\` tags must be a fallback value followed by a conditional one`,
    );
  }

  return tags;
};

const BOOLEAN_OPPOSITES: Readonly<Record<string, string>> = {true: 'false', false: 'true'};

/**
 * The `@default` tags as Markdown: values become code, descriptions stay prose
 */
export const renderDefaultValue = (tags: readonly DefaultTag[]): string => {
  const [first, second] = tags;
  if (first == null) {
    return '';
  }

  if (first.kind === 'block') {
    return `\n\n${first.markdown}`;
  }

  if (first.kind === 'description') {
    return first.markdown;
  }

  const conditional = second?.kind === 'value' ? second : first;
  if (conditional.condition == null) {
    return codeSpan(first.value);
  }

  const otherwise = conditional === first ? BOOLEAN_OPPOSITES[first.value] : first.value;
  return `${codeSpan(conditional.value)} if ${conditional.condition}${otherwise == null ? '' : `, ${codeSpan(otherwise)} otherwise`}`;
};

/**
 * `@example` tags as Markdown: a bare snippet becomes a code block
 */
export const renderExample = (text: string, context: MarkdownContext) =>
  hasCodeFence(text) ? jsDocMarkdown(text.split('\n'), context) : codeBlock(text);

const URL_REGEX = /^https?:\/\/\S+$/;

export const renderSeeAlso = (text: string, context: MarkdownContext) =>
  URL_REGEX.test(text.trim())
    ? `<${text.trim()}>`
    : jsDocMarkdown(text.split('\n'), context).replaceAll('\n', ' ');
