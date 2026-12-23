import path from 'node:path';
import url from 'node:url';
import {
  assignDefaults,
  findArrayInversions,
  getKeysOfTruthyValues,
  isNonEmptyArray,
  isVersionAtLeast,
  mergeArrayOrBooleanRecords,
  pluralize,
  readAndParseJson,
  resolveArrayOrBooleanRecord,
  styleRuleName,
  styleText,
} from '../src/utils';
import {pinTerminalStreams} from './helpers/terminal-streams';

const fixturePath = (fixtureName: string) =>
  path.join(import.meta.dirname, 'fixtures', fixtureName);

const MISSING_FILE_PATH = fixturePath('this-file-does-not-exist.json');

const compareStrings = (a: string, b: string) => a.localeCompare(b);

// The pairs are harvested from whatever comparisons `Array#sort` happens to make, and those may
// differ between V8 versions, so only engine-independent invariants are asserted
describe('findArrayInversions', () => {
  it('returns no pairs for an empty array', () => {
    expect(findArrayInversions([], compareStrings)).toStrictEqual([]);
  });

  it('returns no pairs for a single-element array', () => {
    expect(findArrayInversions(['a'], compareStrings)).toStrictEqual([]);
  });

  it('returns no pairs for an already sorted array', () => {
    expect(findArrayInversions(['a', 'b', 'c'], compareStrings)).toStrictEqual([]);
  });

  it('returns the pair of two elements in the wrong order', () => {
    expect(findArrayInversions(['b', 'a'], compareStrings)).toStrictEqual([['b', 'a']]);
  });

  it('only reports pairs the out-of-order element participates in', () => {
    const inversions = findArrayInversions(['c', 'a', 'b'], compareStrings);

    expect(inversions.length).toBeGreaterThan(0);

    inversions.forEach(([left, right]) => {
      expect(left).toBe('c');
      expect(['a', 'b']).toContain(right);
    });
  });

  it('reports every element of a reversed array as out of order', () => {
    const reversed = ['d', 'c', 'b', 'a'];
    const inversions = findArrayInversions(reversed, compareStrings);

    inversions.forEach(([left, right]) => {
      expect(compareStrings(left, right)).toBe(1);
    });

    expect(new Set(inversions.flat())).toStrictEqual(new Set(reversed));
  });

  it('only returns pairs whose elements are really out of order', () => {
    const inversions = findArrayInversions(
      ['f', 'b', 'g', 'a', 'e', 'c', 'h', 'd'],
      compareStrings,
    );

    expect(inversions.length).toBeGreaterThan(0);

    inversions.forEach(([left, right]) => {
      expect(compareStrings(left, right)).toBe(1);
    });
  });

  // This order makes V8's TimSort compare the inverted pair (g, a) twice, so the dedupe guard is
  // actually reached rather than merely present
  it('does not report the same pair twice', () => {
    const inversions = findArrayInversions(
      ['b', 'g', 'a', 'd', 'f', 'c', 'e', 'h'],
      compareStrings,
    );

    expect(inversions).toHaveLength(new Set(inversions.map((pair) => pair.join('|'))).size);
  });

  it('groups the pairs by their left element when `group` is set', () => {
    const rightElements = findArrayInversions(['c', 'a', 'b'], compareStrings).map(
      ([, right]) => right,
    );

    expect(findArrayInversions(['c', 'a', 'b'], compareStrings, true)).toStrictEqual(
      new Map([['c', rightElements]]),
    );
  });

  it('returns an empty map for a sorted array when `group` is set', () => {
    expect(findArrayInversions(['a', 'b'], compareStrings, true)).toStrictEqual(new Map());
  });
});

describe('isNonEmptyArray', () => {
  it('returns `true` for an array with at least one element', () => {
    expect(isNonEmptyArray(['a'])).toBe(true);
  });

  it('returns `false` for an empty array', () => {
    expect(isNonEmptyArray([])).toBe(false);
  });

  it('returns `false` for `undefined`', () => {
    const value: readonly string[] | undefined = undefined;

    expect(isNonEmptyArray(value)).toBe(false);
  });

  it('returns `false` for `null`', () => {
    expect(isNonEmptyArray(null)).toBe(false);
  });
});

describe('pluralize', () => {
  it('returns the singular form for 1', () => {
    expect(pluralize(1, 'rule')).toBe('rule');
  });

  it('returns the plural form for 0 and for more than 1', () => {
    expect(pluralize(0, 'rule')).toBe('rules');
    expect(pluralize(2, 'rule')).toBe('rules');
  });

  it('returns the given plural form', () => {
    expect(pluralize(1, 'rule was', 'rules were')).toBe('rule was');
    expect(pluralize(3, 'rule was', 'rules were')).toBe('rules were');
  });
});

describe('isVersionAtLeast', () => {
  it('compares a minor version of 10 or more as a number, not as a decimal fraction', () => {
    expect(isVersionAtLeast('5.10', '5.9')).toBe(true);
    expect(isVersionAtLeast('5.9', '5.10')).toBe(false);
  });

  it('reads a number as a major and a minor version', () => {
    expect(isVersionAtLeast(3.46, '3.46')).toBe(true);
    expect(isVersionAtLeast(3.5, '3.46')).toBe(false);
  });

  it('accepts versions without the minor or patch numbers', () => {
    expect(isVersionAtLeast(5, '5')).toBe(true);
    expect(isVersionAtLeast('5', '5.1')).toBe(false);
    expect(isVersionAtLeast('5.1.2', '5.1')).toBe(true);
  });

  it('ignores the prerelease part of the version', () => {
    expect(isVersionAtLeast('5.9.0-beta', '5.9')).toBe(true);
  });

  it('returns `false` for a version that is not one', () => {
    expect(isVersionAtLeast('latest', '1')).toBe(false);
  });
});

const FIXTURES = {
  plainObjectJson: 'plain-object.json',
} as const;

describe('readAndParseJson', () => {
  it('parses the contents of the file at the given path', async () => {
    await expect(readAndParseJson(fixturePath(FIXTURES.plainObjectJson))).resolves.toBeObject();
  });

  it('accepts a `URL`', async () => {
    await expect(
      readAndParseJson(url.pathToFileURL(fixturePath(FIXTURES.plainObjectJson))),
    ).resolves.toBeObject();
  });

  it('returns `null` when no path is provided', async () => {
    await expect(readAndParseJson(undefined)).resolves.toBeNull();
  });

  it('returns `null` when the file does not exist', async () => {
    await expect(readAndParseJson(MISSING_FILE_PATH)).resolves.toBeNull();
  });

  // Parsing falls back to the input it was given, so the raw contents come back
  it('returns the raw contents when they are not valid JSON', async () => {
    await expect(
      readAndParseJson(path.join(import.meta.dirname, 'setup.ts')),
    ).resolves.toBeString();
  });
});

describe('getKeysOfTruthyValues', () => {
  describe('array input', () => {
    it('returns the array as-is', () => {
      const array = ['a', 'b'];

      expect(getKeysOfTruthyValues(array)).toBe(array);
    });

    it('returns the array as-is in `nonEmptyArray` mode when it is not empty', () => {
      expect(getKeysOfTruthyValues(['a'], 'nonEmptyArray')).toStrictEqual(['a']);
    });

    it('returns `undefined` for an empty array in `nonEmptyArray` mode', () => {
      expect(getKeysOfTruthyValues([], 'nonEmptyArray')).toBeUndefined();
    });

    it('converts the array to a record in `object` mode', () => {
      expect(getKeysOfTruthyValues(['a', 'b'], 'object')).toStrictEqual({a: true, b: true});
    });
  });

  describe('object input', () => {
    it('returns the keys of truthy values only', () => {
      expect(getKeysOfTruthyValues({a: true, b: false, c: 'yes'})).toStrictEqual(['a', 'c']);
    });

    it('returns the truthy keys in `nonEmptyArray` mode when there is at least one', () => {
      expect(getKeysOfTruthyValues({a: true, b: false}, 'nonEmptyArray')).toStrictEqual(['a']);
    });

    it('returns `undefined` when no value is truthy in `nonEmptyArray` mode', () => {
      expect(getKeysOfTruthyValues({a: false}, 'nonEmptyArray')).toBeUndefined();
    });

    it('returns a record of the truthy keys in `object` mode', () => {
      expect(getKeysOfTruthyValues({a: true, b: false, c: 'yes'}, 'object')).toStrictEqual({
        a: true,
        c: 'yes',
      });
    });
  });

  describe('nullish input', () => {
    it('returns no keys for `undefined`', () => {
      expect(getKeysOfTruthyValues(undefined)).toStrictEqual([]);
    });

    it('returns no keys for `null`', () => {
      expect(getKeysOfTruthyValues(null)).toStrictEqual([]);
    });

    it('returns `undefined` for `undefined` in `nonEmptyArray` mode', () => {
      expect(getKeysOfTruthyValues(undefined, 'nonEmptyArray')).toBeUndefined();
    });
  });
});

describe('mergeArrayOrBooleanRecords', () => {
  it('merges strings, arrays and objects in order without duplicates', () => {
    expect(mergeArrayOrBooleanRecords<string>('a', ['b', 'a'], {c: true, b: true})).toStrictEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('removes the entries of the earlier sources set to `false` in an object', () => {
    expect(mergeArrayOrBooleanRecords<string>('a', ['b', 'c'], {a: false, c: false})).toStrictEqual(
      ['b'],
    );
  });

  it('skips falsy sources', () => {
    expect(mergeArrayOrBooleanRecords(undefined, null, false, '', ['a'])).toStrictEqual(['a']);
  });
});

describe('resolveArrayOrBooleanRecord', () => {
  const DEFAULT_KEYS: readonly string[] = ['a', 'b'];

  it('returns the default keys when the value is not provided', () => {
    expect(resolveArrayOrBooleanRecord(undefined, DEFAULT_KEYS)).toStrictEqual(DEFAULT_KEYS);
  });

  it('replaces the default keys with an array', () => {
    expect(resolveArrayOrBooleanRecord(['c'], DEFAULT_KEYS)).toStrictEqual(['c']);
    expect(resolveArrayOrBooleanRecord([], DEFAULT_KEYS)).toStrictEqual([]);
  });

  it('merges an object with the default keys', () => {
    expect(resolveArrayOrBooleanRecord({a: false, c: true}, DEFAULT_KEYS)).toStrictEqual([
      'b',
      'c',
    ]);
    expect(resolveArrayOrBooleanRecord({}, DEFAULT_KEYS)).toStrictEqual(DEFAULT_KEYS);
  });
});

describe('assignDefaults', () => {
  it('returns a fresh defaults object when source is undefined', () => {
    const defaults = {a: 1, b: 'x'};
    const result = assignDefaults(undefined, defaults);

    expect(result).toStrictEqual({a: 1, b: 'x'});
    expect(result).not.toBe(defaults);
  });

  it('returns a fresh defaults object when source is null', () => {
    expect(assignDefaults(null, {a: 1})).toStrictEqual({a: 1});
  });

  it('treats boolean source as "no overrides"', () => {
    expect(assignDefaults(true, {a: 1, b: 2})).toStrictEqual({a: 1, b: 2});
    expect(assignDefaults(false, {a: 1, b: 2})).toStrictEqual({a: 1, b: 2});
  });

  it('treats array source as "no overrides"', () => {
    expect(assignDefaults([1, 2, 3], {a: 1})).toStrictEqual({a: 1});
  });

  it('skips nullish values in source', () => {
    const result = assignDefaults(
      {a: undefined, b: null, c: 5},
      // @ts-expect-error Skip types testing
      {a: 1, b: 2, c: 3},
    );

    expect(result).toStrictEqual({a: 1, b: 2, c: 5});
  });

  it('keeps falsy non-nullish values in source', () => {
    const result = assignDefaults(
      {a: 0, b: false, c: '', d: Number.NaN},
      {a: 10, b: true, c: 'fallback', d: 42},
    );

    expect(result).toStrictEqual({a: 0, b: false, c: '', d: Number.NaN});
  });

  it('shallow-replaces nested objects instead of deep-merging', () => {
    const result = assignDefaults(
      {meta: {name: 'override'}},
      {
        meta: {name: 'default', version: '1.0'},
        // @ts-expect-error Skip types testing
        other: true,
      },
    );

    expect(result).toStrictEqual({meta: {name: 'override'}, other: true});
    expect(result.meta).not.toHaveProperty('version');
  });

  it('replaces arrays in defaults rather than concatenating', () => {
    const result = assignDefaults(
      {tags: ['a']},
      {
        tags: ['x', 'y'],
        // @ts-expect-error Skip types testing
        keep: 1,
      },
    );

    expect(result).toStrictEqual({tags: ['a'], keep: 1});
  });

  it('clones arrays so later mutation of the source does not leak into the result', () => {
    const sourceArray = ['a'];
    const result = assignDefaults({tags: sourceArray}, {tags: ['x']});
    sourceArray.push('b');

    expect(result.tags).toStrictEqual(['a']);
  });

  it('preserves keys present only in source', () => {
    const result = assignDefaults(
      {extra: 'yes'},
      // @ts-expect-error Skip types testing
      {base: 1},
    );

    expect(result).toStrictEqual({base: 1, extra: 'yes'});
  });

  it('preserves keys present only in defaults', () => {
    const result = assignDefaults(
      {a: 9},
      {
        a: 1,
        // @ts-expect-error Skip types testing
        b: 2,
      },
    );

    expect(result).toStrictEqual({a: 9, b: 2});
  });

  it('ignores `__proto__` and `constructor` keys to avoid prototype pollution', () => {
    const malicious = JSON.parse(
      '{"__proto__": {"polluted": true}, "constructor": {"x": 1}}',
    ) as unknown;
    const result = assignDefaults(malicious, {safe: 1});
    const emptyObject: Record<string, unknown> = {};

    expect(result).toStrictEqual({safe: 1});
    expect(emptyObject['polluted']).toBeUndefined();
  });

  it('does not mutate the defaults object', () => {
    const defaults = {a: 1, b: {nested: true}};
    assignDefaults(
      {a: 9, b: {other: false}},
      // @ts-expect-error Skip types testing
      defaults,
    );

    expect(defaults).toStrictEqual({a: 1, b: {nested: true}});
  });
});

describe('styleText', () => {
  const ESCAPE_CHARACTER = '\u{1B}';
  const CASES = [
    ['stderr by default', 'stderr', undefined],
    ['the given stream', 'stdout', {stream: process.stdout}],
  ] as const;

  it.each(CASES)(
    'checks %s and uses colors if it is a terminal, even if the other stream is not',
    (_, streamName, options) => {
      pinTerminalStreams({stdout: streamName === 'stdout', stderr: streamName === 'stderr'});

      expect(styleText('green', 'text', options)).toBe(
        `${ESCAPE_CHARACTER}[32mtext${ESCAPE_CHARACTER}[39m`,
      );
      expect(styleRuleName('text', options)).toBe(
        `${ESCAPE_CHARACTER}[32mtext${ESCAPE_CHARACTER}[39m`,
      );
    },
  );

  it.each(CASES)(
    'checks %s and does not use colors if it is not a terminal, even if the other stream is',
    (_, streamName, options) => {
      pinTerminalStreams({stdout: streamName !== 'stdout', stderr: streamName !== 'stderr'});

      expect(styleText('green', 'text', options)).toBe('text');
      expect(styleRuleName('text', options)).toBe('text');
    },
  );
});
