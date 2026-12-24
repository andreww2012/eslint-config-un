import {getFeatureIcons} from '../data/plugin-features';
import {setUpFilterBar} from './filter-bar';
import {setUpFilter} from './filter-input';
import {findMarkButtons} from './mark-filter';
import {createRowsUpdater} from './row-animations';
import {createRulesSort} from './rules-sort';

const input = document.querySelector('input#rules-filter-input');
const container = document.querySelector('div.all-rules');
const filter = container?.querySelector(':scope > div.filter-box');
const sortSelect = filter?.querySelector(':scope .rules-sort select');
const directionButton = filter?.querySelector(':scope .rules-sort button');
const table = container?.querySelector(':scope > table');
const rows = [...(table?.querySelectorAll(':scope tbody tr') || [])];

const getSearchText = (row: HTMLTableRowElement) =>
  Array.from(row.cells[0].childNodes, (node) => {
    if (!(node instanceof Element)) {
      return node.textContent;
    }

    if (node.matches('.rule-heading')) {
      return node.firstElementChild?.textContent;
    }

    return node.matches('.rule-notes, .rule-facts') ? '' : node.textContent;
  })
    .join(' ')
    .toLowerCase();

/**
 * A mark has a column of its own, and the label of the deprecated rules and the icons are in the first
 * one
 */
const hasMark = (row: HTMLTableRowElement, {column, feature}: DOMStringMap) => {
  if (column) {
    return row.cells[Number(column)].childElementCount > 0;
  }

  const selectors = feature
    ? getFeatureIcons(feature).map((icon) => `[data-plugin-feature='${CSS.escape(icon)}']`)
    : ['.rule-deprecated'];
  return row.cells[0].querySelector(`:scope :is(${selectors.join(', ')})`) != null;
};

if (container && filter && input && sortSelect && directionButton && table) {
  const {update, updateWithScroll} = createRowsUpdater(table, rows);
  const {getSortedRows, setShownCount} = createRulesSort({
    select: sortSelect,
    directionButton,
    rows,
    onChange: () => {
      update({sortedRows: getSortedRows(input.value)});
    },
  });

  // It copies the buttons, so it goes first
  setUpFilterBar({
    container,
    filter,
    input,
    scrollToResults: () => {
      updateWithScroll(() => {
        (table.hidden ? filter : table).scrollIntoView({behavior: 'instant'});
      });
    },
  });

  setUpFilter({
    input,
    texts: rows.map(getSearchText),
    showMatches: (matches) => {
      update({matches, sortedRows: getSortedRows(input.value)});
      const count = matches.filter(Boolean).length;
      setShownCount(count);
      return {count, total: rows.length};
    },
    marks: {
      buttons: findMarkButtons(container, filter),
      hasMark: (index, data) => hasMark(rows[index], data),
    },
  });
}
