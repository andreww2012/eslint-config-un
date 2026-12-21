// cspell:ignore apos
import GithubSlugger from 'github-slugger';

const LOWERCASE_START_REGEXP = /^[a-z]/;
const BACKTICKS_REGEXP = /`+/g;
const HTML_ENTITY_REGEXP = /&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi;
const MARKDOWN_ESCAPE_REGEXP = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g;
const HEADING_REGEXP = /^#{1,6} (.*)$/;
const FENCE_REGEXP = /^\s*(`{3,}|~{3,})/;
const HEADING_ID_REGEXP = /\{#([\w-]+)\}$/;
const ANCHOR_MARKER_REGEXP = / <!--anchor:([^>]*)-->/;
const ANCHOR_REFERENCE_REGEXP = /#@anchor:([^\s)]+)/g;
// The inputs are short Markdown snippets from the package source
// eslint-disable-next-line sonar/super-linear-regex -- See above
const INLINE_LINK_REGEXP = /!?\[([^\]]*)\]\([^)]*\)/g;
// eslint-disable-next-line sonar/super-linear-regex -- See above
const HTML_TAG_REGEXP = /<[^>]+>/g;
const EMPHASIS_REGEXP = /\*/g;
const CODE_SPAN_REGEXP = /`+([^`]*)`+/;
const TABLE_PIPE_REGEXP = /\|/g;
const NEWLINE_REGEXP = /\n/g;
const HTML_SPECIAL_CHARACTERS_REGEXP = /["&<>]/g;

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '"': '&quot;',
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
};

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

/**
 * Makes the first letter uppercase and leaves the rest as is, unlike the utility of the same name
 */
export const capitalize = (text: string) =>
  LOWERCASE_START_REGEXP.test(text) ? `${text[0]?.toUpperCase()}${text.slice(1)}` : text;

export const decodeHtmlEntities = (text: string) =>
  text.replaceAll(HTML_ENTITY_REGEXP, (_, decimal?: string, hex?: string, name?: string) => {
    if (decimal) {
      return String.fromCodePoint(Number(decimal));
    }

    if (hex) {
      return String.fromCodePoint(Number.parseInt(hex, 16));
    }

    return NAMED_ENTITIES[name?.toLowerCase() || ''] || '';
  });

export const escapeHtml = (text: string) =>
  text.replaceAll(HTML_SPECIAL_CHARACTERS_REGEXP, (char) => HTML_ESCAPES[char] || char);

export const unescapeMarkdown = (text: string) => text.replaceAll(MARKDOWN_ESCAPE_REGEXP, '$1');

/**
 * A code span that survives backticks inside the code
 */
export const codeSpan = (code: string) => {
  const longestRun = Math.max(0, ...(code.match(BACKTICKS_REGEXP) || []).map(({length}) => length));
  const fence = '`'.repeat(longestRun + 1);
  const padding = code.startsWith('`') || code.endsWith('`') ? ' ' : '';
  return `${fence}${padding}${code}${padding}${fence}`;
};

export const codeBlock = (code: string, language = 'ts') => {
  const longestRun = Math.max(2, ...(code.match(BACKTICKS_REGEXP) || []).map(({length}) => length));
  const fence = '`'.repeat(longestRun + 1);
  return `${fence}${language}\n${code}\n${fence}`;
};

export const escapeTableCell = (text: string) =>
  text.replaceAll(TABLE_PIPE_REGEXP, String.raw`\|`).replaceAll(NEWLINE_REGEXP, ' ');

export const renderTable = (header: readonly string[], rows: readonly (readonly string[])[]) =>
  [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((cells) => `| ${cells.join(' | ')} |`),
  ].join('\n');

/**
 * Plain text of an inline Markdown snippet, close to what a reader sees
 */
export const markdownToPlainText = (markdown: string) =>
  markdown
    .replaceAll(INLINE_LINK_REGEXP, '$1')
    .split(CODE_SPAN_REGEXP)
    .map((part, index) =>
      // Odd parts are the contents of code spans, kept as they are
      index % 2 === 1
        ? part
        : decodeHtmlEntities(part.replaceAll(HTML_TAG_REGEXP, '').replaceAll(EMPHASIS_REGEXP, '')),
    )
    .join('')
    .trim();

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
      const fence = line.match(FENCE_REGEXP)?.[1];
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

/**
 * Computes the anchors of all the headings of a page the way Astro does, replaces the references
 * made with {@link anchorLink} and returns the anchors by their keys
 */
export const resolveAnchors = (markdown: string) => {
  const slugger = new GithubSlugger();
  const anchors = new Map<string, string>();
  const withoutMarkers = mapLinesOutsideCodeFences(markdown, (line) => {
    const heading = line.match(HEADING_REGEXP);
    if (!heading) {
      return line;
    }

    const anchorKey = line.match(ANCHOR_MARKER_REGEXP)?.[1];
    const text = (heading[1] || '').replace(ANCHOR_MARKER_REGEXP, '').trim();
    // A heading with an explicit ID takes no slug
    const slug = text.match(HEADING_ID_REGEXP)?.[1] || slugger.slug(markdownToPlainText(text));
    if (anchorKey != null) {
      if (anchors.has(anchorKey)) {
        throw new Error(`Anchor key \`${anchorKey}\` is used twice`);
      }

      anchors.set(anchorKey, slug);
    }

    return line.replace(ANCHOR_MARKER_REGEXP, '');
  });

  const resolved = withoutMarkers.replaceAll(ANCHOR_REFERENCE_REGEXP, (_, anchorKey: string) => {
    const slug = anchors.get(anchorKey);
    if (slug == null) {
      throw new Error(`Unknown anchor key \`${anchorKey}\``);
    }

    return `#${slug}`;
  });
  return {markdown: resolved, anchors};
};

/**
 * The front matter of a generated page, which starts with a "do not edit" notice
 */
export const frontmatter = (fields: Readonly<Record<string, string | boolean>>) =>
  [
    '---',
    '# Generated by `website/scripts/generate.ts`, do not edit',
    ...Object.entries(fields).map(
      ([key, value]) => `${key}: ${typeof value === 'string' ? JSON.stringify(value) : value}`,
    ),
    '---',
  ].join('\n');
