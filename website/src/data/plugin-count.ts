import PLUGIN_CATEGORIES from './plugins-by-category.json' with {type: 'json'};

const STEP = 10;

/**
 * The number of plugins as "more than that many": 149 and 150 give "140+", and 151 gives "150+"
 */
const roundPluginCount = (count: number) => `${Math.floor((count - 1) / STEP) * STEP}+`;

export const ROUNDED_PLUGIN_COUNT = roundPluginCount(
  PLUGIN_CATEGORIES.reduce((count, {plugins}) => count + plugins.length, 0),
);

const PLACEHOLDER = '%PLUGIN_COUNT%';

/**
 * Done when a page is rendered, since Astro keeps the front matter in its cache until the file
 * changes
 */
export const fillPluginCount = (text: string) =>
  text.replaceAll(PLACEHOLDER, () => ROUNDED_PLUGIN_COUNT);
