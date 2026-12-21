import {type MaybeReadonlyArray, arrayUnique, cartesianProduct} from '../../utils';
import type {ParsingLanguages} from '../parsing';

/**
 * The languages of the components that oxlint gives the rules the script parts of, which are the
 * extensions of their files too
 */
export const COMPONENT_LANGUAGES: readonly ParsingLanguages[] = ['vue', 'svelte', 'astro'];

/**
 * The files of the components that oxlint gives the rules the script parts of
 */
export const COMPONENT_FILES = `**/*.{${COMPONENT_LANGUAGES.join(',')}}`;

const INNERMOST_EXTGLOB_WITH_BRACES_COUNTERPART_REGEX = /([?@])\(([^()]*)\)/g;
const EXTGLOB_START_REGEX = /[!*+?@]\(/;

/**
 * Turns the extglobs that list alternatives into braces, which oxlint supports: `?(x)` becomes
 * `{,x}` and `@(a|b)` becomes `{a,b}`.
 * Returns `null` for the extglobs that have no brace counterpart, like `+(x)`
 */
export const convertExtglobs = (pattern: string): string | null => {
  // The innermost extglobs are converted first, so that the braces they become can be nested
  const converted = pattern.replaceAll(
    INNERMOST_EXTGLOB_WITH_BRACES_COUNTERPART_REGEX,
    (_match, kind: string, alternatives: string) =>
      `{${kind === '?' ? ',' : ''}${alternatives.replaceAll('|', ',')}}`,
  );
  if (converted !== pattern) {
    return convertExtglobs(converted);
  }

  return EXTGLOB_START_REGEX.test(converted) ? null : converted;
};

const INNERMOST_BRACES_REGEX = /\{([^{}]*)\}/;

/**
 * Returns every alternative of the braces in the pattern, `a.{js,ts}` giving `a.js` and `a.ts`
 */
export const expandBraces = (pattern: string): string[] => {
  const braces = INNERMOST_BRACES_REGEX.exec(pattern);
  if (!braces) {
    return [pattern];
  }

  const before = pattern.slice(0, braces.index);
  const after = pattern.slice(braces.index + braces[0].length);
  return arrayUnique(
    (braces[1] || '')
      .split(',')
      .flatMap((alternative) => expandBraces(`${before}${alternative}${after}`)),
  );
};

const SIMPLE_CHARACTER_CLASS_REGEX = /\[([\da-z]+)\]/gi;

/**
 * Returns every alternative of the braces and of the character classes listing plain characters,
 * `a.{[cm]js,ts}` giving `a.cjs`, `a.mjs` and `a.ts`
 */
const expandAlternatives = (pattern: string) =>
  expandBraces(
    pattern.replaceAll(
      SIMPLE_CHARACTER_CLASS_REGEX,
      (_match, characters: string) => `{${characters.split('').join(',')}}`,
    ),
  );

/**
 * The extensions of the files oxlint lints: JavaScript and TypeScript, and the components
 */
const LINTED_EXTENSIONS: ReadonlySet<string> = new Set([
  'js',
  'mjs',
  'cjs',
  'jsx',
  'ts',
  'mts',
  'cts',
  'tsx',
  ...COMPONENT_LANGUAGES,
]);

const WILDCARD_REGEX = /[*?[]/;
const LITERAL_EXTENSION_REGEX = /\.([^*.?[\]{}]+)$/;
const EXTENSION_REGEX = /\.[^.]+$/;

/**
 * Whether a pattern without alternatives may match a file whose extension is one oxlint lints
 */
const mayMatchLintedFile = (pattern: string) => {
  const directories = pattern.split('/');
  const name = directories.pop() || '';
  // A path inside a file is a file only a processor produces
  if (
    directories.some(
      (directory) => WILDCARD_REGEX.test(directory) && EXTENSION_REGEX.test(directory),
    )
  ) {
    return false;
  }

  const literalExtension = LITERAL_EXTENSION_REGEX.exec(name)?.[1];
  return literalExtension == null
    ? WILDCARD_REGEX.test(name)
    : LINTED_EXTENSIONS.has(literalExtension);
};

const INNERMOST_EXTGLOB_REGEX = /[!*+?@]\([^()]*\)/g;

// The extensions of the files ESLint lints even when no `files` pattern names them
const EXTENSIONS_LINTED_BY_DEFAULT: ReadonlySet<string> = new Set(['js', 'mjs', 'cjs']);

// The `files` patterns that do not make ESLint lint the files they match
const ESLINT_UNIVERSAL_PATTERN_REGEX = /^\*$|^!|\/\*{1,2}$/;

/**
 * Replaces every extglob with `*`, which matches everything it matches
 */
const widenExtglobs = (pattern: string): string => {
  const widened = pattern.replaceAll(INNERMOST_EXTGLOB_REGEX, '*');
  return widened === pattern ? pattern : widenExtglobs(widened);
};

/**
 * Returns the patterns of the files oxlint lints on its own, while ESLint does not, as no `files`
 * pattern of the flat config entries names a file with their extension
 */
export const getPatternsOfFilesEslintSkips = (files: readonly MaybeReadonlyArray<string>[]) => {
  const extensions = new Set(
    files
      .flat()
      .filter((pattern) => !ESLINT_UNIVERSAL_PATTERN_REGEX.test(pattern))
      .flatMap((pattern) => expandAlternatives(convertExtglobs(pattern) || widenExtglobs(pattern)))
      .filter((alternative) => mayMatchLintedFile(alternative))
      .map((alternative) => LITERAL_EXTENSION_REGEX.exec(alternative)?.[1]),
  );
  // A pattern without a literal extension may match the files with any of them
  return extensions.has(undefined)
    ? []
    : [...LINTED_EXTENSIONS]
        .filter(
          (extension) => !EXTENSIONS_LINTED_BY_DEFAULT.has(extension) && !extensions.has(extension),
        )
        .map((extension) => `**/*.${extension}`);
};

const NEGATED_PATTERN_PREFIX = '!';

const TRAILING_SLASH_REGEX = /\/$/;

/**
 * Makes a pattern without a slash match at the root only, as in ESLint, where oxlint would match it
 * at any depth
 */
const anchorPattern = (pattern: string, anchor: string) =>
  pattern.replace(TRAILING_SLASH_REGEX, '').includes('/') ? pattern : `${anchor}${pattern}`;

// The only components whose scripts in the template a processor makes files of
const COMPONENTS_WITH_CLIENT_SCRIPTS_EXTENSION: ParsingLanguages = 'astro';
const CLIENT_SCRIPTS_EXTENSION = 'ts';

/**
 * Returns the pattern of the components whose client scripts a pattern without alternatives may
 * match, or `null` if it matches none
 */
const getPatternOfClientScriptsOwners = (pattern: string) => {
  const segments = pattern.split('/');
  const name = segments.pop() || '';

  const ownerIndex = segments.findIndex(
    (segment) =>
      LITERAL_EXTENSION_REGEX.exec(segment)?.[1] === COMPONENTS_WITH_CLIENT_SCRIPTS_EXTENSION,
  );

  const literalExtension = LITERAL_EXTENSION_REGEX.exec(name)?.[1];

  const mayNameClientScript =
    literalExtension == null
      ? WILDCARD_REGEX.test(name)
      : literalExtension === CLIENT_SCRIPTS_EXTENSION;

  return ownerIndex !== -1 && mayNameClientScript
    ? segments.slice(0, ownerIndex + 1).join('/')
    : null;
};

/**
 * Returns the patterns of the Astro files whose client scripts the patterns match.
 * ESLint lints these scripts as TypeScript files inside the component, like `page.astro/1_0.ts`,
 * while oxlint lints them as a part of the component
 */
export const getPatternsOfClientScriptsOwners = (patterns: readonly string[]) =>
  arrayUnique(
    patterns
      .filter((pattern) => !pattern.startsWith(NEGATED_PATTERN_PREFIX))
      .flatMap((pattern) => expandAlternatives(convertExtglobs(pattern) || widenExtglobs(pattern)))
      .flatMap((alternative) => {
        const owners = getPatternOfClientScriptsOwners(alternative);
        return owners != null && mayMatchLintedFile(owners) ? anchorPattern(owners, './') : [];
      }),
  );

const splitBasename = (pattern: string) => {
  const slashIndex = pattern.lastIndexOf('/');
  return {
    directory: slashIndex === -1 ? null : pattern.slice(0, slashIndex),
    basename: pattern.slice(slashIndex + 1),
  };
};

const intersectBasenames = (left: string, right: string) => {
  if (left === right || right === '*') {
    return left;
  }

  if (left === '*') {
    return right;
  }

  const leftExtension = LITERAL_EXTENSION_REGEX.exec(left);
  const rightExtension = LITERAL_EXTENSION_REGEX.exec(right);
  if (!leftExtension || !rightExtension) {
    return null;
  }

  if (leftExtension[1] !== rightExtension[1]) {
    return '';
  }

  const leftStem = left.slice(0, leftExtension.index);
  const rightStem = right.slice(0, rightExtension.index);
  if (leftStem === '*') {
    return right;
  }

  return rightStem === '*' || leftStem === rightStem ? left : null;
};

/**
 * Intersects two patterns without alternatives: an empty string means that nothing matches both,
 * and `null` that no single pattern can express the result
 */
const intersectPatterns = (left: string, right: string) => {
  if (left === right) {
    return left;
  }

  // Only a pattern matching by the name alone, at any depth, combines with any other
  const [narrow, wide] = splitBasename(right).directory === '**' ? [left, right] : [right, left];
  const wideParts = splitBasename(wide);
  if (wideParts.directory !== '**') {
    return null;
  }

  const narrowParts = splitBasename(narrow);
  if (narrowParts.basename === '**') {
    return `${narrow}/${wideParts.basename}`;
  }

  const basename = intersectBasenames(narrowParts.basename, wideParts.basename);
  if (!basename) {
    return basename;
  }

  return narrowParts.directory == null ? basename : `${narrowParts.directory}/${basename}`;
};

/**
 * Whether a pattern, extglobs included, may match a file oxlint lints
 */
const mayPatternMatchLintedFile = (pattern: string) =>
  expandAlternatives(convertExtglobs(pattern) || widenExtglobs(pattern)).some((alternative) =>
    mayMatchLintedFile(alternative),
  );

/**
 * Intersects every alternative of a pattern with every alternative of another one, leaving out the
 * intersections that match nothing.
 * Returns `null` when no single pattern can express one of the intersections
 */
const intersectAlternatives = (lefts: readonly string[], rights: readonly string[]) => {
  const intersections = cartesianProduct(lefts, rights).map(([left, right]) =>
    intersectPatterns(left, right),
  );
  return intersections.includes(null)
    ? null
    : intersections.flatMap((intersection) => intersection || []);
};

/**
 * Converts the `files` patterns of a flat config entry into the ones oxlint matches the same files
 * with.
 * The patterns that can't match a file oxlint lints are left out.
 * `unsupported` lists the patterns that have no oxlint counterpart
 */
export const convertFilesPatterns = (files: readonly MaybeReadonlyArray<string>[]) => {
  const unsupported: MaybeReadonlyArray<string>[] = [];
  const patterns = files.flatMap((filesItem) => {
    const partsRaw = typeof filesItem === 'string' ? [filesItem] : filesItem;
    const parts = partsRaw.map((part) => convertExtglobs(part));
    if (parts.includes(null)) {
      if (partsRaw.every((part) => mayPatternMatchLintedFile(part))) {
        unsupported.push(filesItem);
      }

      return [];
    }

    const [first = [], ...rest] = parts.map((part) => expandAlternatives(part || ''));
    const alternatives = rest.reduce<string[] | null>(
      (acc, partAlternatives) => acc && intersectAlternatives(acc, partAlternatives),
      first,
    );
    if (alternatives == null) {
      unsupported.push(filesItem);
      return [];
    }

    const lintedAlternatives = alternatives.filter((alternative) =>
      mayMatchLintedFile(alternative),
    );
    if (lintedAlternatives.length === 0) {
      return [];
    }

    // The patterns oxlint would match the same files with are kept as they are, to be readable
    return typeof filesItem === 'string'
      ? anchorPattern(parts[0] || '', './')
      : lintedAlternatives.map((alternative) => anchorPattern(alternative, './'));
  });
  return {patterns: arrayUnique(patterns), unsupported};
};

/**
 * Converts the `ignores` patterns of a flat config entry into oxlint's `excludeFiles` patterns.
 * The patterns that can't match a file oxlint lints are left out, and so are the ones ending with a
 * slash, which only match directories there.
 * `unsupported` lists the patterns that have no oxlint counterpart, like the negated ones.
 * A negated pattern only brings back the files ignored by the patterns before it, so it's left out
 * too if all of those are
 */
export const convertEslintConfigEntryIgnoresPatterns = (ignores: readonly string[]) => {
  const unsupported: string[] = [];
  let hasPatternToUndo = false;
  const patterns = ignores.flatMap((pattern) => {
    const isNegated = pattern.startsWith(NEGATED_PATTERN_PREFIX);
    if (
      pattern.endsWith('/') ||
      !mayPatternMatchLintedFile(isNegated ? pattern.slice(1) : pattern) ||
      (isNegated && !hasPatternToUndo)
    ) {
      return [];
    }

    hasPatternToUndo = true;
    const converted = isNegated ? null : convertExtglobs(pattern);
    if (converted == null) {
      unsupported.push(pattern);
      return [];
    }

    return anchorPattern(converted, './');
  });
  return {patterns: arrayUnique(patterns), unsupported};
};

/**
 * Converts the patterns of the global ignores into oxlint's `ignorePatterns`, which follow the
 * `.gitignore` syntax.
 * `unsupported` lists the patterns that have no oxlint counterpart
 */
export const convertGlobalIgnoresPatterns = (ignores: readonly string[]) => {
  const unsupported: string[] = [];
  const patterns = ignores.flatMap((pattern) => {
    const isNegated = pattern.startsWith(NEGATED_PATTERN_PREFIX);
    const converted = convertExtglobs(isNegated ? pattern.slice(1) : pattern);
    if (converted == null) {
      unsupported.push(pattern);
      return [];
    }

    return `${isNegated ? NEGATED_PATTERN_PREFIX : ''}${anchorPattern(converted, '/')}`;
  });
  return {patterns: arrayUnique(patterns), unsupported};
};
