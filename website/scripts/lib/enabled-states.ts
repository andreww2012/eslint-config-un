import type {ConfigEnabledBy} from '../../../src/config-un/define-config';
import {ENABLED_STATE_LABELS, type EnabledState, toPlainLabel} from '../../src/data/enabled-states';

/**
 * The state that the marker of a Config shows
 */
export const getEnabledState = (enabledBy: ConfigEnabledBy = true): EnabledState => {
  if (typeof enabledBy === 'boolean') {
    return enabledBy ? 'on' : 'off';
  }

  if ('default' in enabledBy) {
    return enabledBy.default ? 'on' : 'off';
  }

  return 'group' in enabledBy ? 'misc' : 'auto';
};

/**
 * The marker of a state, as HTML
 */
export const renderEnabledMarker = (state: EnabledState) => {
  const label = toPlainLabel(ENABLED_STATE_LABELS[state]);
  return `<span class="enabled-marker" data-enabled-state="${state}" role="img" aria-label="${label}" title="${label}"></span>`;
};
