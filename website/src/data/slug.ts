const UPPERCASE_LETTER_REGEXP = /[A-Z]/g;

/**
 * The URL slug of a Config page: `nextJs` becomes `next-js`
 */
export const configKeyToSlug = (key: string) =>
  key.replaceAll(UPPERCASE_LETTER_REGEXP, (letter) => `-${letter.toLowerCase()}`);
