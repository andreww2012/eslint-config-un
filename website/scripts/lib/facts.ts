import {escapeHtml} from './markdown';

const CODE_SPAN_REGEX = /`([^`]+)`/g;

const codeSpansToHtml = (text: string) =>
  text.replaceAll(CODE_SPAN_REGEX, (_, code: string) => `<code>${escapeHtml(code)}</code>`);

export interface Fact {
  label: string;

  /**
   * Inline Markdown, or a Markdown list
   */
  value: string;
}

/**
 * The blank lines around a value make it Markdown instead of raw HTML
 */
export const renderFacts = (facts: readonly Fact[], subject: string) =>
  [
    // A visually hidden caption would break the widths of the columns
    `<table class="at-a-glance" aria-label="${escapeHtml(subject)} at a glance">`,
    '<tbody>',
    ...facts.flatMap(({label, value}) => [
      '<tr>',
      `<th scope="row">${codeSpansToHtml(label)}</th>`,
      '<td>',
      '',
      value,
      '',
      '</td>',
      '</tr>',
    ]),
    '</tbody>',
    '</table>',
  ].join('\n');
