/**
 * The list of Configs the reader is browsing, whose order the previous and next links of an
 * essential Config follow: Essentials or the topic categories
 */
export type ConfigsList = 'essentials' | 'topic';

// Kept out of the catalog, so that the script of the pages doesn't bundle the whole catalog

/**
 * The ID of the Essentials category of the catalog
 */
export const ESSENTIALS_CATEGORY_ID = 'essentials';

/**
 * The `sessionStorage` key of the list the reader last entered a Config page through
 */
export const CONFIGS_LIST_STORAGE_KEY = 'configs-list';

// It runs in the head, so that the matching previous and next links show from the first paint

/**
 * Gives the root element the list kept in `sessionStorage`, as its `data-configs-list` attribute
 */
export const CONFIGS_LIST_SCRIPT = `try {
  const list = sessionStorage.getItem('${CONFIGS_LIST_STORAGE_KEY}');
  if (list) {
    document.documentElement.dataset.configsList = list;
  }
} catch {}`;
