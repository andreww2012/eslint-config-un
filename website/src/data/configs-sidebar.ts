import {CATALOG_CATEGORIES, ESSENTIALS, ESSENTIAL_CONFIG_KEYS, TOPIC_CATEGORIES} from './catalog';
import CONFIG_ENABLED_STATES from './config-enabled-states.json' with {type: 'json'};
import {CONFIG_NAMES} from './config-names';
import {type EnabledState, isEnabledState} from './enabled-states';
import {configKeyToSlug} from './slug';

export const CONFIGS_TOPIC_LINK = '/configs';

/**
 * The ID of the item of the sidebar legend that describes a marker or the star
 */
export const sidebarLegendItemId = (item: EnabledState | 'essential') => `sidebar-legend-${item}`;

const ENABLED_STATES_BY_KEY: Readonly<Partial<Record<string, string>>> = CONFIG_ENABLED_STATES;

const getEnabledState = (key: string) => {
  const state = ENABLED_STATES_BY_KEY[key];
  if (state == null || !isEnabledState(state)) {
    throw new Error(`\`${key}\` has no enabled state: run the generator of the site again`);
  }

  return state;
};

/**
 * The link of a Config: its name, followed by its key and preceded by the marker of its enabled
 * state.
 * An essential Config listed under its topic category ends with a star, and the links under
 * Essentials are marked so that the styles can put the star next to that heading
 */
const renderConfigItem = (key: string, categoryId: string) => {
  const state = getEnabledState(key);
  const isInEssentials = categoryId === ESSENTIALS.id;
  const isStarred = !isInEssentials && ESSENTIAL_CONFIG_KEYS.has(key);
  return {
    label: CONFIG_NAMES[key] || key,
    slug: `configs/${configKeyToSlug(key)}`,
    badge: {text: key, class: 'config-key'},
    attrs: {
      'data-enabled-state': state,
      ...(isInEssentials && {'data-in-essentials': ''}),
      ...(isStarred && {'data-essential': ''}),
      // cspell:disable-next-line
      'aria-describedby': [
        sidebarLegendItemId(state),
        ...(isStarred ? [sidebarLegendItemId('essential')] : []),
      ].join(' '),
    },
  };
};

const renderCount = (count: number) => ({text: `(${count})`, class: 'heading-count'});

/**
 * The items of the Configs topic of the sidebar.
 * The essential Configs are listed twice: under Essentials, and with a star under their topic
 * category
 */
export const CONFIGS_SIDEBAR_ITEMS = [
  {
    label: 'All configs',
    slug: 'configs',
    badge: renderCount(TOPIC_CATEGORIES.flatMap(({configs}) => configs).length),
  },
  ...CATALOG_CATEGORIES.map(({id, title, configs}) => ({
    label: title,
    badge: renderCount(configs.length),
    collapsed: true,
    items: configs.map((key) => renderConfigItem(key, id)),
  })),
];
