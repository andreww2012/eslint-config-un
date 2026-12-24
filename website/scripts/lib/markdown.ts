// cspell:ignore apos
import GithubSlugger from 'github-slugger';

const LOWERCASE_START_REGEX = /^[a-z]/;

/**
 * Makes the first letter uppercase and leaves the rest as is, unlike the utility of the same name
 */
export const capitalize = (text: string) =>
  LOWERCASE_START_REGEX.test(text) ? `${text[0]?.toUpperCase()}${text.slice(1)}` : text;

const HTML_ENTITY_REGEX = /&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi;

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

export const decodeHtmlEntities = (text: string) =>
  text.replaceAll(HTML_ENTITY_REGEX, (_, decimal?: string, hex?: string, name?: string) => {
    if (decimal) {
      return String.fromCodePoint(Number(decimal));
    }

    if (hex) {
      return String.fromCodePoint(Number.parseInt(hex, 16));
    }

    return NAMED_ENTITIES[name?.toLowerCase() || ''] || '';
  });

const HTML_SPECIAL_CHARACTERS_REGEX = /["&<>]/g;

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '"': '&quot;',
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
};

export const escapeHtml = (text: string) =>
  text.replaceAll(HTML_SPECIAL_CHARACTERS_REGEX, (char) => HTML_ESCAPES[char] || char);

const MARKDOWN_ESCAPE_REGEX = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g;

export const unescapeMarkdown = (text: string) => text.replaceAll(MARKDOWN_ESCAPE_REGEX, '$1');

const BACKTICKS_REGEX = /`+/g;

/**
 * A code span that survives backticks inside the code
 */
export const codeSpan = (code: string) => {
  const longestRun = Math.max(0, ...(code.match(BACKTICKS_REGEX) || []).map(({length}) => length));
  const fence = '`'.repeat(longestRun + 1);
  const padding = code.startsWith('`') || code.endsWith('`') ? ' ' : '';
  return `${fence}${padding}${code}${padding}${fence}`;
};

export const codeBlock = (code: string, language = 'ts') => {
  const longestRun = Math.max(2, ...(code.match(BACKTICKS_REGEX) || []).map(({length}) => length));
  const fence = '`'.repeat(longestRun + 1);
  return `${fence}${language}\n${code}\n${fence}`;
};

const TABLE_PIPE_REGEX = /\|/g;
const NEWLINE_REGEX = /\n/g;

export const escapeTableCell = (text: string) =>
  text.replaceAll(TABLE_PIPE_REGEX, String.raw`\|`).replaceAll(NEWLINE_REGEX, ' ');

export const renderTable = (header: readonly string[], rows: readonly (readonly string[])[]) =>
  [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((cells) => `| ${cells.join(' | ')} |`),
  ].join('\n');

// The inputs are short Markdown snippets from the package source
// eslint-disable-next-line sonar/super-linear-regex -- See above
const INLINE_LINK_REGEX = /!?\[([^\]]*)\]\([^)]*\)/g;

// eslint-disable-next-line sonar/super-linear-regex -- See above
const HTML_TAG_REGEX = /<[^>]+>/g;
const EMPHASIS_REGEX = /\*/g;
const CODE_SPAN_REGEX = /`+([^`]*)`+/;

/**
 * Plain text of an inline Markdown snippet, close to what a reader sees
 */
export const markdownToPlainText = (markdown: string) =>
  markdown
    .replaceAll(INLINE_LINK_REGEX, '$1')
    .split(CODE_SPAN_REGEX)
    .map((part, index) =>
      // Odd parts are the contents of code spans, kept as they are
      index % 2 === 1
        ? part
        : decodeHtmlEntities(part.replaceAll(HTML_TAG_REGEX, '').replaceAll(EMPHASIS_REGEX, '')),
    )
    .join('')
    .trim();

const FENCE_REGEX = /^\s*(`{3,}|~{3,})/;

/**
 * Calls `transform` for every line outside fenced code blocks, with all the lines of the Markdown
 */
export const mapLinesOutsideCodeFences = (
  markdown: string,
  transform: (line: string, index: number, lines: readonly string[]) => string,
) => {
  let openFence: string | null = null;
  return markdown
    .split('\n')
    .map((line, index, lines) => {
      const fence = line.match(FENCE_REGEX)?.[1];
      if (fence) {
        if (openFence == null) {
          openFence = fence;
        } else if (fence[0] === openFence[0] && fence.length >= openFence.length) {
          openFence = null;
        }

        return line;
      }

      return openFence == null ? transform(line, index, lines) : line;
    })
    .join('\n');
};

/**
 * A heading whose anchor other parts of the page can link to with `#@anchor:<key>`, resolved by
 * {@link resolveAnchors}
 */
export const anchoredHeading = (level: number, text: string, anchorKey: string) =>
  `${'#'.repeat(level)} ${text} <!--anchor:${anchorKey}-->`;

export const anchorLink = (anchorKey: string) => `#@anchor:${anchorKey}`;

const HEADING_REGEX = /^#{1,6} (.*)$/;

const HEADING_ID_REGEX = /\{#([\w-]+)\}$/;
const ANCHOR_MARKER_REGEX = / <!--anchor:([^>]*)-->/;
const ANCHOR_REFERENCE_REGEX = /#@anchor:([^\s)]+)/g;

/**
 * Computes the anchors of all the headings of a page the way Astro does, replaces the references
 * made with {@link anchorLink} and returns the anchors by their keys
 */
export const resolveAnchors = (markdown: string) => {
  const slugger = new GithubSlugger();
  const anchors = new Map<string, string>();
  const withoutMarkers = mapLinesOutsideCodeFences(markdown, (line) => {
    const heading = line.match(HEADING_REGEX);
    if (!heading) {
      return line;
    }

    const anchorKey = line.match(ANCHOR_MARKER_REGEX)?.[1];
    const text = (heading[1] || '').replace(ANCHOR_MARKER_REGEX, '').trim();
    // A heading with an explicit ID takes no slug
    const slug = text.match(HEADING_ID_REGEX)?.[1] || slugger.slug(markdownToPlainText(text));
    if (anchorKey != null) {
      if (anchors.has(anchorKey)) {
        throw new Error(`Anchor key \`${anchorKey}\` is used twice`);
      }

      anchors.set(anchorKey, slug);
    }

    return line.replace(ANCHOR_MARKER_REGEX, '');
  });

  const resolved = withoutMarkers.replaceAll(ANCHOR_REFERENCE_REGEX, (_, anchorKey: string) => {
    const slug = anchors.get(anchorKey);
    if (slug == null) {
      throw new Error(`Unknown anchor key \`${anchorKey}\``);
    }

    return `#${slug}`;
  });
  return {markdown: resolved, anchors};
};

const CODE_SPAN_SPLIT_REGEX = /(`+[^`]*`+)/;

const mapOutsideCodeSpans = (markdown: string, transform: (text: string) => string) =>
  markdown
    .split(CODE_SPAN_SPLIT_REGEX)
    .map((part, index) => (index % 2 === 1 ? part : transform(part)))
    .join('');

const MDX_SPECIAL_CHARACTERS_REGEX = /[<>{}]/g;

/**
 * Escapes the characters MDX would read as JSX, except inside code spans
 */
export const escapeMdx = (markdown: string) =>
  mapOutsideCodeSpans(markdown, (text) =>
    text.replaceAll(MDX_SPECIAL_CHARACTERS_REGEX, (char) => `\\${char}`),
  );

const TAG_START_REGEX = /\\?</g;

export const escapeHtmlTags = (markdown: string) =>
  mapOutsideCodeSpans(markdown, (text) => text.replaceAll(TAG_START_REGEX, '&lt;'));

const QUOTE_REGEX = /"/g;
const WHITESPACE_REGEX = /\s+/g;

export const toSearchText = (parts: readonly (string | false | null | undefined)[]) =>
  parts
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replaceAll(QUOTE_REGEX, '')
    .replaceAll(WHITESPACE_REGEX, ' ');

/**
 * The front matter of a generated page, which starts with a "do not edit" notice
 */
export const frontmatter = (
  fields: Readonly<Record<string, string | number | boolean | Readonly<Record<string, number>>>>,
) =>
  [
    '---',
    '# Generated by `website/scripts/generate.ts`, do not edit',
    // Any JSON is also YAML
    ...Object.entries(fields).map(([key, value]) => `${key}: ${JSON.stringify(value)}`),
    '---',
  ].join('\n');

/**
 * The number is not a part of the anchor, so that the links to it keep working when the number
 * changes
 */
export const renderCountedHeading = (title: string, count: number) =>
  `## ${title} <span class="heading-count">(${count})</span> {#${new GithubSlugger().slug(title)}}`;
