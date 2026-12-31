import {setUpFilterBar} from './filter-bar';
import {setUpFilter} from './filter-input';
import {findMarkButtons} from './mark-filter';

const input = document.querySelector('input#catalog-filter-input');

const catalogItems = [...document.querySelectorAll('li[data-catalog-item]')];

// The essential Configs have a second item under Essentials, so the items are counted by their
// names
const total = new Set(catalogItems.map((item) => item.dataset.catalogItem)).size;

const sections = [...document.querySelectorAll('section[data-catalog-section]')];

const showMatches = (matches: readonly boolean[]) => {
  const visibleNames = new Set<string | undefined>();

  catalogItems.forEach((item, index) => {
    item.hidden = !matches[index];
    if (!item.hidden) {
      visibleNames.add(item.dataset.catalogItem);
    }
  });

  sections.forEach((section) => {
    section.hidden = !section.querySelector('[data-catalog-item]:not([hidden])');
  });

  return {count: visibleNames.size, total};
};

const filter = input?.closest('div.filter-box');
const container = filter?.parentElement;

if (input && filter && container) {
  if (filter.querySelector(':scope [data-parameter]')) {
    // It copies the buttons, so it goes first
    setUpFilterBar({
      container,
      filter,
      input,
      scrollToResults: () => {
        (sections.find(({hidden}) => !hidden) || filter).scrollIntoView({behavior: 'instant'});
      },
    });
  }

  setUpFilter({
    input,
    texts: catalogItems.map((item) => item.dataset.search || ''),
    showMatches,
    marks: {
      buttons: findMarkButtons(container, filter),
      hasMark: (index, {parameter = ''}) =>
        catalogItems[index].dataset.filters?.split(' ').includes(parameter) || false,
    },
  });
}
