import {
  type CodeSpanLinker,
  type JsDoc,
  type LinkResolver,
  type MarkdownContext,
  jsDocMarkdown,
  parseDefaultTags,
  renderDefaultValue,
  renderExample,
  renderSeeAlso,
} from './jsdoc';
import {anchoredHeading, codeBlock, codeSpan} from './markdown';
import type {OptionDoc} from './options';

/**
 * Tags that are rendered by the code reading the JSDoc itself, not by the generic renderer
 */
const KNOWN_TAGS: ReadonlySet<string> = new Set(['default', 'example', 'see']);

export const assertKnownTags = (jsDoc: JsDoc, where: string) => {
  jsDoc.tags.forEach(({name}) => {
    if (!KNOWN_TAGS.has(name)) {
      throw new Error(
        `${where}: the \`@${name}\` JSDoc tag is not supported by the docs generator`,
      );
    }
  });
};

const getTags = (jsDoc: JsDoc, name: string) =>
  jsDoc.tags.filter((tag) => tag.name === name).map(({text}) => text);

/**
 * The description, examples and links of a JSDoc comment
 */
export const renderJsDocBody = (jsDoc: JsDoc, context: MarkdownContext) => {
  const examples = getTags(jsDoc, 'example');
  const links = getTags(jsDoc, 'see');
  return [
    jsDocMarkdown(jsDoc.description, context),
    ...examples.map((example) => `**Example:**\n\n${renderExample(example, context)}`),
    links.length > 0 &&
      `**See also:**\n\n${links.map((link) => `- ${renderSeeAlso(link, context)}`).join('\n')}`,
  ]
    .filter((part) => typeof part === 'string' && part.length > 0)
    .join('\n\n');
};

const MAX_MEMBER_TYPE_LENGTH = 50;

const isInlineType = (type: string, maxLength: number) =>
  !type.includes('\n') && type.length <= maxLength;

/**
 * Indents every line but the first one to fit into a list item
 */
const indentListItem = (text: string) =>
  text
    .split('\n')
    .map((line, index) => (index === 0 || line.length === 0 ? line : `  ${line}`))
    .join('\n');

const LEADING_TEXT_REGEX = /^(?!\n)/;

const BLOCK_START_REGEX = /^(?:[*+-] |\d+\. |```|#)/;

const MAX_INLINE_TYPE_LENGTH = 70;

const renderMembers = (
  members: readonly OptionDoc[],
  context: MarkdownContext,
  {where, parentPath}: {where: string; parentPath: string},
): string =>
  members
    .map((member) => {
      const memberPath = `${parentPath}.${member.name}`;
      const defaultValue = renderDefaultValue(
        parseDefaultTags(getTags(member.jsDoc, 'default'), context, `${where}, \`${memberPath}\``),
      );

      const details = [
        member.type !== 'unknown' &&
          isInlineType(member.type, MAX_MEMBER_TYPE_LENGTH) &&
          `type ${codeSpan(member.type)}`,
        defaultValue.length > 0 && `default ${defaultValue.trim()}`,
      ].filter((detail) => typeof detail === 'string');

      const body = [
        renderJsDocBody(member.jsDoc, context),
        member.members.length > 0 &&
          renderMembers(member.members, context, {where, parentPath: memberPath}),
      ]
        .filter((part) => typeof part === 'string' && part.length > 0)
        .join('\n\n');

      const header = `- ${codeSpan(member.name)}${details.length > 0 ? ` (${details.join(', ')})` : ''}`;

      if (body.length === 0) {
        return header;
      }

      // A description starting with a block can't share the line with the name
      return BLOCK_START_REGEX.test(body)
        ? `${header}:\n\n  ${indentListItem(body)}`
        : `${header}: ${indentListItem(body)}`;
    })
    .join('\n');

/**
 * An option with its heading, type, default value, description and documented members
 */
export const renderOption = (
  option: OptionDoc,
  {
    level,
    resolveLink,
    linkCodeSpan,
    where,
    anchorKey,
    type = option.type,
  }: {
    level: number;
    resolveLink: LinkResolver;
    linkCodeSpan: CodeSpanLinker;
    where: string;
    anchorKey?: string;

    /**
     * Shown instead of the declared type
     */
    type?: string;
  },
) => {
  assertKnownTags(option.jsDoc, `${where}, \`${option.name}\``);
  option.members.forEach((member) => {
    assertKnownTags(member.jsDoc, `${where}, \`${option.name}.${member.name}\``);
  });

  const context: MarkdownContext = {headingLevel: level, resolveLink, linkCodeSpan};
  const defaultValue = renderDefaultValue(
    parseDefaultTags(getTags(option.jsDoc, 'default'), context, `${where}, \`${option.name}\``),
  );
  return [
    anchorKey == null
      ? `${'#'.repeat(level)} ${codeSpan(option.name)}`
      : anchoredHeading(level, codeSpan(option.name), anchorKey),
    isInlineType(type, MAX_INLINE_TYPE_LENGTH)
      ? `**Type:** ${codeSpan(type)}`
      : `**Type:**\n\n${codeBlock(type)}`,
    defaultValue.length > 0 && `**Default:**${defaultValue.replace(LEADING_TEXT_REGEX, ' ')}`,
    renderJsDocBody(option.jsDoc, context),
    option.members.length > 0 &&
      `**Object properties:**\n\n${renderMembers(option.members, context, {where, parentPath: option.name})}`,
  ]
    .filter((part) => typeof part === 'string' && part.length > 0)
    .join('\n\n');
};
