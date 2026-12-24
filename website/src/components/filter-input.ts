// cspell:ignore describedby
import {createFuzzyFilter} from './fuzzy-filter';
import {type MarkButtons, createMarkFilter} from './mark-filter';
import {readUrlParameter, writeUrlParameter} from './url-parameters';

const QUERY_PARAMETER = 'q';

interface FilterOptions {
  input: HTMLInputElement;

  texts: readonly string[];

  showMatches: (matches: readonly boolean[]) => {count: number; total: number};

  marks?: {
    buttons: readonly MarkButtons[];

    hasMark: (index: number, data: DOMStringMap) => boolean;
  };
}

export const setUpFilter = ({input, texts, showMatches, marks}: FilterOptions) => {
  const status = document.querySelector(`#${input.getAttribute('aria-describedby')}`);
  const filterTexts = createFuzzyFilter(texts);
  const {noun = ''} = input.dataset;
  const markFilters = marks
    ? marks.buttons.map((buttons) =>
        createMarkFilter({
          buttons,
          noun,
          hasMark: (index) => marks.hasMark(index, buttons[0].dataset),
        }),
      )
    : [];

  const applyFilter = () => {
    const isQueryEmpty = input.value.trim().length === 0;
    const {matches, isExact} = filterTexts(input.value);
    const {count, total} = showMatches(
      matches.map(
        (isTextMatch, index) => isTextMatch && markFilters.every(({isMatch}) => isMatch(index)),
      ),
    );
    if (!status) {
      return;
    }

    status.toggleAttribute('data-no-matches', count === 0);
    const counts = `${count} of ${total} ${noun}`;
    status.textContent =
      isQueryEmpty && markFilters.every(({isApplied}) => !isApplied())
        ? ''
        : isExact || count === 0
          ? `${counts} match the filter.`
          : `No exact matches, ${counts} are similar.`;
  };

  input.value = readUrlParameter(QUERY_PARAMETER) || '';
  applyFilter();
  markFilters.forEach(({onChange}) => {
    onChange(applyFilter);
  });
  const updateQuery = () => {
    applyFilter();
    writeUrlParameter(QUERY_PARAMETER, input.value.trim() ? input.value : '');
  };

  input.addEventListener('input', updateQuery);

  input.parentElement?.querySelector(':scope > button')?.addEventListener('click', () => {
    input.value = '';
    updateQuery();
    input.focus();
  });
};
