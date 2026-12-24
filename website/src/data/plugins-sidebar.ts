import PLUGIN_CATEGORIES from './plugins-by-category.json' with {type: 'json'};

export {default as PLUGIN_CATEGORIES} from './plugins-by-category.json' with {type: 'json'};

export const PLUGINS_TOPIC_LINK = '/plugins';

export const pluginLegendItemId = (feature: string) => `sidebar-legend-${feature}`;

/**
 * Only for the previous and next links, since the menu itself is a component of its own
 */
export const PLUGINS_SIDEBAR_ITEMS = [
  {label: 'All plugins', slug: 'plugins'},
  ...PLUGIN_CATEGORIES.map(({title, plugins}) => ({
    label: title,
    items: plugins.map(({name, slug}) => ({label: name, slug: `plugins/${slug}`})),
  })),
];
