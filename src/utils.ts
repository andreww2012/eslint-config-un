import crypto from 'node:crypto';
import path from 'node:path';
import url from 'node:url';
import {type StyleTextOptions, styleText as styleTextOriginal} from 'node:util';
import {isInEditor as isInEditorOriginal} from 'is-in-editor';
import {
  arrayHasMinElements,
  arrayWithoutFalsy,
  jsonParseSafe,
  mapGetOrInsert,
  objectEntriesUnsafe,
  objectFromKeys,
} from 'utilery';
import {readFileSafe} from 'utilery/server';
import {coerce, satisfies} from 'verkit';
import type {Falsy, Nullable} from './types';

export {
  allKeyed,
  allUnionMembers,
  type AllUnionMembers,
  arrayDifference,
  arrayFindDuplicates,
  arrayify,
  arrayIncludes,
  arrayIsSubset,
  arrayLast,
  arrayMap,
  arrayPartition,
  arrayUnion,
  arrayUnique,
  arrayWithoutFalsy,
  attempt,
  callAll,
  capitalize,
  cartesianProduct,
  castToSafe,
  castToWritableUnsafe,
  cloneDeep,
  getByPath,
  getErrorMessage,
  identity,
  interopDefault,
  invariant,
  isArray,
  isEmptyValue,
  isGlobPattern,
  isKeyIn,
  isPlainObject,
  isSafeRelativePath,
  jsonParseSafe,
  keyedBy,
  mapEntries,
  mapGetOrInsert,
  mapGetOrInsertComputed,
  mapKeys,
  mapMapValues,
  mapValues,
  type MaybeFn,
  type MaybeReadonlyArray,
  maybeCall,
  memoize,
  Mutex,
  noop,
  objectEntriesUnsafe,
  objectFromEntriesUnsafe,
  objectFromKeys,
  objectHasOwn,
  objectKeysUnsafe,
  omit,
  once,
  parseNodeModulesPath,
  parseNpmPackageSpecifier,
  pick,
  regexEscape,
  setByPath,
  setHas,
  substringAfter,
  substringAfterLast,
  substringBefore,
  toForwardSlashes,
  toKebabCase,
  traverseForEach,
} from 'utilery';

export {exec, isNodeError, pathExists, readFileSafe, writeJsonFile} from 'utilery/server';

export const isInEditor = () => isInEditorOriginal({mode: 'strict'});

export {isCI as isInCi} from 'ci-info';

export {inspect} from 'node:util';

/**
 * Like the function from `node:util`, but checks stderr instead of stdout by default to decide
 * whether to use colors: the logger's warnings and errors and the debug output are printed there.
 * Pass another stream if the text is printed elsewhere
 */
export const styleText = (...[format, text, options]: Parameters<typeof styleTextOriginal>) =>
  styleTextOriginal(format, text, {...options, stream: options?.stream || process.stderr});

const generateStyleFn =
  (format: Parameters<typeof styleText>[0]) => (text: string, options?: StyleTextOptions) =>
    styleText(format, text, options);

export const styleConfigName = generateStyleFn('magenta');
export const stylePackageName = generateStyleFn('yellow');
export const stylePluginPrefix = generateStyleFn('blue');
export const styleRuleName = generateStyleFn('green');

export const isObject = (value: unknown): value is object =>
  typeof value === 'object' && value != null && !Array.isArray(value);

export {
  type ArrayOrBooleanRecord,
  mergeArrayOrBooleanRecords,
  resolveArrayOrBooleanRecord,
} from './utils/array-or-boolean-record';
export {assignDefaults} from './utils/assign-defaults';

export const isNonEmptyArray = <Item>(value?: readonly Item[] | null): value is [Item, ...Item[]] =>
  arrayHasMinElements(value || [], 1);

/**
 * The form of an English word or phrase that goes after `count`: `singular` for 1, `plural` (by
 * default, `singular` with `s` added) otherwise
 */
export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  count === 1 ? singular : plural;

export function findArrayInversions<Item>(
  array: readonly Item[],
  compareFn: (a: Item, b: Item) => number,
): readonly (readonly [Item, Item])[];
export function findArrayInversions<Item>(
  array: readonly Item[],
  compareFn: (a: Item, b: Item) => number,
  shouldGroup: true,
): ReadonlyMap<Item, readonly Item[]>;
export function findArrayInversions<Item>(
  array: readonly Item[],
  compareFn: (a: Item, b: Item) => number,
  shouldGroup?: boolean,
): readonly (readonly [Item, Item])[] | ReadonlyMap<Item, readonly Item[]> {
  const inversions: (readonly [Item, Item])[] = [];
  const addedPairsCompoundIndexes = new Set<`${number}-${number}`>();

  array
    .map((value, index) => ({value, index}))
    .sort((a, b) => {
      const aIndex = a.index;
      const bIndex = b.index;

      /* v8 ignore start The comparator argument order is implementation-defined */
      const aForComparator = (aIndex < bIndex ? a : b).value;
      const bForComparator = (aIndex < bIndex ? b : a).value;
      /* v8 ignore stop */
      const comparatorResult = compareFn(aForComparator, bForComparator);

      if (comparatorResult === 1) {
        /* v8 ignore next The comparator argument order is implementation-defined */
        const pairIndex =
          aIndex < bIndex ? (`${aIndex}-${bIndex}` as const) : (`${bIndex}-${aIndex}` as const);
        /* v8 ignore else Reachability depends on the engine's sort algorithm: V8's TimSort does compare the same pair twice, while a plain insertion sort never does */
        if (!addedPairsCompoundIndexes.has(pairIndex)) {
          addedPairsCompoundIndexes.add(pairIndex);
          inversions.push([aForComparator, bForComparator]);
        }
      }

      /* v8 ignore next The comparator argument order is implementation-defined */
      return aIndex < bIndex ? comparatorResult : -comparatorResult;
    });

  if (shouldGroup) {
    const resultMap = new Map<Item, Item[]>();
    inversions.forEach(([key, value]) => {
      mapGetOrInsert(resultMap, key, []).push(value);
    });
    return resultMap;
  }

  return inversions;
}

export const sha256 = (input: string | Buffer) => {
  const hashInstance = crypto.createHash('sha256');
  if (typeof input === 'string') {
    hashInstance.update(input, 'utf8');
  } else {
    hashInstance.update(input);
  }

  return hashInstance.digest('hex');
};

export const joinPaths = (
  // TODO remove once `oxlint` ports https://github.com/typescript-eslint/typescript-eslint/pull/13351
  // oxlint-disable-next-line typescript/no-redundant-type-constituents -- False positive: `string` only covers one member of `Falsy`
  ...paths: readonly (string | Falsy)[]
) => path.posix.join(...arrayWithoutFalsy(paths));

/**
 * Whether the version is at least the minimum one
 */
export const isVersionAtLeast = (version: number | string, minimumVersion: string) => {
  const versionCoerced = coerce(String(version));
  return versionCoerced != null && satisfies(versionCoerced, `>=${minimumVersion}`);
};

export const readAndParseJson = async <Result>(
  filePath: string | URL | undefined,
): Promise<Result | null> =>
  filePath
    ? jsonParseSafe<Result | null>(
        await readFileSafe(typeof filePath === 'string' ? filePath : url.fileURLToPath(filePath)),
      )
    : null;

export function getKeysOfTruthyValues<
  ObjectOrArray extends readonly string[] | Partial<Record<string, boolean | string>>,
>(objectOrArray: Nullable<ObjectOrArray>): (keyof ObjectOrArray & string)[];
export function getKeysOfTruthyValues<
  ObjectOrArray extends readonly string[] | Partial<Record<string, boolean | string>>,
>(
  objectOrArray: Nullable<ObjectOrArray>,
  mode: 'nonEmptyArray',
): [keyof ObjectOrArray & string, ...(keyof ObjectOrArray & string)[]] | undefined;
export function getKeysOfTruthyValues<
  ObjectOrArray extends readonly string[] | Partial<Record<string, boolean | string>>,
>(
  objectOrArray: Nullable<ObjectOrArray>,
  mode: 'object',
): Exclude<ObjectOrArray, readonly string[]>;
export function getKeysOfTruthyValues<
  ObjectOrArray extends readonly string[] | Partial<Record<string, boolean | string>>,
>(objectOrArray: Nullable<ObjectOrArray>, mode?: 'array' | 'nonEmptyArray' | 'object') {
  if (Array.isArray(objectOrArray)) {
    return mode === 'nonEmptyArray' && objectOrArray.length === 0
      ? undefined
      : // eslint-disable-next-line un/no-typeof-like-comparisons -- Not the `typeof` comparison
        mode === 'object'
        ? objectFromKeys(objectOrArray, () => true)
        : objectOrArray;
  }

  const truthyEntries = objectEntriesUnsafe(
    // eslint-disable-next-line ts/no-non-null-assertion, ts/no-unnecessary-condition -- For correct types
    objectOrArray! || {},
  ).filter(([, value]) => value);
  if (mode === 'nonEmptyArray' && truthyEntries.length === 0) {
    return undefined;
  }

  // eslint-disable-next-line un/no-typeof-like-comparisons -- Not the `typeof` comparison
  return mode === 'object' ? Object.fromEntries(truthyEntries) : truthyEntries.map(([key]) => key);
}
