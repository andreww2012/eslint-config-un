const UPPERCASE_LETTER_REGEX = /[A-Z]/g;

/**
 * The URL slug of a Config page: `nextJs` becomes `next-js`
 */
export const configKeyToSlug = (key: string) =>
  key.replaceAll(UPPERCASE_LETTER_REGEX, (letter) => `-${letter.toLowerCase()}`);

/**
 * ESLint's own rules have no prefix
 */
export const pluginPrefixToSlug = (prefix: string) => prefix || 'eslint';
