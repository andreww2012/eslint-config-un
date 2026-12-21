/**
 * Whether a Config is on when the `configs` option doesn't mention it: always, when its package or
 * file is detected, only when the `misc` group of Configs is turned on, or never
 */
export type EnabledState = 'on' | 'auto' | 'misc' | 'off';

/**
 * What the marker of each state means, in the order the legend shows them.
 * Code is written in backticks
 */
export const ENABLED_STATE_LABELS: Readonly<Record<EnabledState, string>> = {
  on: 'On by default',
  auto: 'On when detected',
  misc: 'On with `misc-enabled`',
  off: 'Off by default',
};

/**
 * A label as plain text, for the places that can't show code, like an attribute
 */
export const toPlainLabel = (label: string) => label.replaceAll('`', '');

export const isEnabledState = (value: string): value is EnabledState =>
  Object.hasOwn(ENABLED_STATE_LABELS, value);

export const ENABLED_STATES: readonly EnabledState[] =
  Object.keys(ENABLED_STATE_LABELS).filter(isEnabledState);
