import {RULES_SORT_LABELS, type RulesSort} from '../data/rules-sorts';
import {createFuzzyFilter} from './fuzzy-filter';
import {readUrlParameter, writeUrlParameter} from './url-parameters';

const SORT_PARAMETER = 'sort';
const DIRECTION_PARAMETER = 'order';

type Direction = 'asc' | 'desc';

const DIRECTION_LABELS: Readonly<Record<RulesSort, Readonly<Record<Direction, string>>>> = {
  name: {asc: 'A to Z', desc: 'Z to A'},
  date: {asc: 'oldest first', desc: 'newest first'},
};

const DEFAULT_SORT = 'name';

const isRulesSort = (value: string): value is RulesSort => Object.hasOwn(RULES_SORT_LABELS, value);

const RELEVANCE = 'relevance';
const RELEVANCE_LABEL = 'Relevance';

const NOT_RELEASED = '9999';

const WHITESPACE_REGEX = /\s+/;
const WORD_SEPARATOR_REGEX = /[^\p{L}\p{N}]+/u;

const collator = new Intl.Collator('en');

type Rows = readonly HTMLTableRowElement[];

const getDate = (row: HTMLTableRowElement) =>
  row.querySelector(':scope .rule-version time')?.dateTime || NOT_RELEASED;

const getName = (row: HTMLTableRowElement) =>
  row.querySelector(':scope .rule-heading > :first-child')?.textContent.trim().toLowerCase() || '';

const sortBy = <Value>(
  rows: Rows,
  values: readonly Value[],
  compare: (a: Value, b: Value) => number,
): Rows =>
  rows
    .map((row, index) => ({row, value: values[index]}))
    .sort((a, b) => compare(a.value, b.value))
    .map(({row}) => row);

const sortRows = (rows: Rows, sort: RulesSort, direction: Direction) => {
  if (sort === 'date') {
    const sign = direction === 'asc' ? 1 : -1;
    return sortBy(rows, rows.map(getDate), (a, b) => sign * collator.compare(a, b));
  }

  return direction === 'asc' ? rows : rows.toReversed();
};

/**
 * From the closest match
 */
const NAME_MATCHES: readonly ((name: string, term: string) => boolean)[] = [
  (name, term) => name === term,
  (name, term) => name.split(WORD_SEPARATOR_REGEX).includes(term),
  (name, term) => name.startsWith(term),
  (name, term) => name.split(WORD_SEPARATOR_REGEX).some((word) => word.startsWith(term)),
  (name, term) => name.includes(term),
];

const createRelevanceSorter = (rows: Rows) => {
  const names = rows.map(getName);
  const filterNames = createFuzzyFilter(names);

  return (query: string) => {
    const terms = query.toLowerCase().split(WHITESPACE_REGEX).filter(Boolean);
    const {matches: similarNames} = filterNames(query);
    const ranks = names.map((name, index) =>
      terms.reduce(
        (rank, term) => {
          const match = NAME_MATCHES.findIndex((isMatch) => isMatch(name, term));
          return rank + (match === -1 ? NAME_MATCHES.length : match);
        },
        similarNames[index] ? 0 : 1,
      ),
    );
    return sortBy(rows, ranks, (a, b) => a - b);
  };
};

export const createRulesSort = ({
  select,
  directionButton,
  rows,
  onChange,
}: {
  select: HTMLSelectElement;
  directionButton: HTMLButtonElement;

  /**
   * Must be in the order of the names of the rules
   */
  rows: Rows;
  onChange: () => void;
}) => {
  const relevanceOption = new Option(RELEVANCE_LABEL, RELEVANCE);
  const sortByRelevance = createRelevanceSorter(rows);

  const urlSort = readUrlParameter(SORT_PARAMETER) || '';
  let isSortKept = isRulesSort(urlSort);
  let lastSort: RulesSort = isRulesSort(urlSort) ? urlSort : DEFAULT_SORT;
  let direction: Direction = readUrlParameter(DIRECTION_PARAMETER) === 'desc' ? 'desc' : 'asc';
  let shownCount = rows.length;

  const updateControls = () => {
    const isRelevance = select.value === RELEVANCE;
    select.disabled = shownCount < 2;
    directionButton.disabled = select.disabled || isRelevance;
    directionButton.dataset.direction = direction;
    const label = `Order: ${DIRECTION_LABELS[lastSort][direction]}`;
    directionButton.title = label;
    directionButton.ariaLabel = label;

    const usualSort = relevanceOption.isConnected ? RELEVANCE : DEFAULT_SORT;
    writeUrlParameter(SORT_PARAMETER, select.value === usualSort ? '' : select.value);
    writeUrlParameter(DIRECTION_PARAMETER, isRelevance || direction === 'asc' ? '' : direction);
  };

  const switchSearch = (isSearching: boolean) => {
    if (isSearching) {
      select.prepend(relevanceOption);
      select.value = isSortKept ? lastSort : RELEVANCE;
    } else {
      relevanceOption.remove();
      select.value = lastSort;
    }
  };

  select.value = lastSort;

  select.addEventListener('change', () => {
    if (isRulesSort(select.value)) {
      lastSort = select.value;
    }

    updateControls();
    onChange();
  });

  directionButton.addEventListener('click', () => {
    direction = direction === 'asc' ? 'desc' : 'asc';
    updateControls();
    onChange();
  });

  return {
    getSortedRows: (query: string) => {
      const isSearching = query.trim().length > 0;
      if (isSearching !== relevanceOption.isConnected) {
        switchSearch(isSearching);
      }

      isSortKept = false;
      return select.value === RELEVANCE
        ? sortByRelevance(query)
        : sortRows(rows, lastSort, direction);
    },

    setShownCount: (count: number) => {
      shownCount = count;
      updateControls();
    },
  };
};
