// eslint-disable-next-line no-restricted-imports -- This runs in browsers, where the utilities of the package don't work
import {levenshteinDistance} from 'utilery';

const WORD_SEPARATOR_REGEX = /[^\p{L}\p{N}]+/u;
const WHITESPACE_REGEX = /\s+/;

/**
 * A term shorter than this is only looked for as it is, since almost any short word is close to it
 */
const MIN_FUZZY_TERM_LENGTH = 3;

const getMaxTypos = (term: string) => (term.length < 5 ? 1 : 2);

interface SearchableItem {
  text: string;
  words: readonly string[];

  /**
   * Unlike the words, they keep the punctuation, as in `eslint-plugin-vue`
   */
  names: readonly string[];
}

const swapNeighbors = (term: string) =>
  Array.from(
    {length: term.length - 1},
    (_, index) => `${term.slice(0, index)}${term[index + 1]}${term[index]}${term.slice(index + 2)}`,
  );

const countTypos = (term: string, swappedTerms: readonly string[], words: readonly string[]) =>
  words.some((word) => swappedTerms.some((swapped) => word.startsWith(swapped)))
    ? 1
    : Math.min(
        ...words.flatMap((word) =>
          // The matching part of the word may be longer or shorter than the term by a letter
          [term.length - 1, term.length, term.length + 1].map((length) =>
            levenshteinDistance(term, word.slice(0, length)),
          ),
        ),
      );

/**
 * For example, `tmp` is an abbreviation of `template`.
 * The first letter must start a word
 */
const isAbbreviationOf = (term: string, name: string) =>
  name.split(WORD_SEPARATOR_REGEX).some((_, index, words) => {
    const rest = words.slice(index).join('');
    let position = 0;
    return (
      rest[0] === term[0] &&
      // eslint-disable-next-line ts/no-misused-spread -- The names hold no characters made of several ones
      [...term].every((letter) => {
        position = rest.indexOf(letter, position) + 1;
        return position > 0;
      })
    );
  });

const matchTerm = (term: string, items: readonly SearchableItem[]) => {
  const exact = items.map(({text}) => text.includes(term));
  if (exact.includes(true) || term.length < MIN_FUZZY_TERM_LENGTH) {
    return {matches: exact, isExact: true};
  }

  const swappedTerms = swapNeighbors(term);
  const typos = items.map(({words}) => countTypos(term, swappedTerms, words));
  const fewestTypos = Math.min(...typos);
  return {
    matches:
      fewestTypos <= getMaxTypos(term)
        ? typos.map((count) => count === fewestTypos)
        : items.map(({names}) => names.some((name) => isAbbreviationOf(term, name))),
    isExact: false,
  };
};

export const createFuzzyFilter = (texts: readonly string[]) => {
  const items = texts.map((text): SearchableItem => ({
    text,
    words: text.split(WORD_SEPARATOR_REGEX).filter(Boolean),
    names: text.split(WHITESPACE_REGEX).filter(Boolean),
  }));

  return (query: string) => {
    const results = query
      .toLowerCase()
      .split(WHITESPACE_REGEX)
      .filter(Boolean)
      .map((term) => matchTerm(term, items));
    return {
      matches: items.map((_, index) => results.every(({matches}) => matches[index])),
      isExact: results.every(({isExact}) => isExact),
    };
  };
};
