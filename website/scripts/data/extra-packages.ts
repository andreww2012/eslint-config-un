/**
 * The npm packages the docs mention that the package neither depends on nor detects, and that no
 * plugin comes from.
 * Add a name only after checking that `https://registry.npmjs.org/<name>` knows it and that the
 * docs mean that package, not something of the same name
 */
export const EXTRA_PACKAGE_NAMES: readonly string[] = [
  '@antfu/utils',
  // cspell:disable-next-line
  '@mobily/ts-belt',
  'dayjs',
  'es-toolkit',
  'eslint-config-prettier',
  'eslint-flat-config-utils',
  'eslint-plugin-jsx-a11y',
  'eslint-plugin-yaml',
  'fp-ts',
  'jiti',
  // cspell:disable-next-line
  'luxon',
  // cspell:disable-next-line
  'radashi',
  'rambda',
  'ramda',
  'string-ts',
  'ts-essentials',
  // cspell:disable-next-line
  'ts-toolbelt',
  'type-fest',
  'underscore',
  'yaml-eslint-parser',
];
