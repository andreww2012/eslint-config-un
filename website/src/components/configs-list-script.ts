// Remembers through which list the reader last entered a Config page, which decides the previous
// and next links that the page shows. The links of the Configs in the sidebar, the links in the
// cards of the catalog page and the previous and next links of a Config page each belong to
// Essentials or to the topic categories; other links keep the last choice
import {
  CONFIGS_LIST_STORAGE_KEY,
  type ConfigsList,
  ESSENTIALS_CATEGORY_ID,
} from '../data/configs-list';

const getLinkList = (link: HTMLElement): ConfigsList | null => {
  // A Config link of the sidebar
  if (link.dataset.enabledState != null) {
    return link.dataset.inEssentials == null ? 'topic' : 'essentials';
  }

  const pairList = link.closest<HTMLElement>('[data-pagination-list]')?.dataset.paginationList;
  if (pairList === 'essentials' || pairList === 'topic') {
    return pairList;
  }

  const catalogCategory = link
    .closest('[data-catalog-item]')
    ?.closest<HTMLElement>('[data-catalog-section]')?.dataset.category;
  if (catalogCategory == null) {
    return null;
  }

  return catalogCategory === ESSENTIALS_CATEGORY_ID ? 'essentials' : 'topic';
};

document.addEventListener('click', (event) => {
  const link =
    event.target instanceof Element ? event.target.closest<HTMLElement>('a[href]') : null;
  const list = link && getLinkList(link);
  // The current page keeps its links until the next one loads
  if (list != null) {
    try {
      window.sessionStorage.setItem(CONFIGS_LIST_STORAGE_KEY, list);
    } catch {
      // Without the storage, the next page shows the previous and next links of the topic
    }
  }
});
