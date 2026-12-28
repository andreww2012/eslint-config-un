describe('basic tests', () => {
  it('creates `un` eslint config and loads `un` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('un');

    const config = configResult.getConfigByUnPostfix('un');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('un')).toBeDefined();
  });

  it('does not create `un` eslint config and does not load `un` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({un: false});

    expect(configResult.getConfigByUnPostfix('un')).toBeUndefined();
    expect(configResult.getLoadedPlugin('un')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `un` eslint config', async () => {
      await expectConfigState({}, 'un', false);
    });

    it('creates `un` eslint config if explicitly enabled', async () => {
      await expectConfigState('un', 'un', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `un` eslint config by default', async () => {
      await expectConfigState({}, 'un', true, 'default');
    });

    it('creates `un` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('un', 'un', ['un', true], 'default');
    });

    it('does not create `un` eslint config if explicitly disabled', async () => {
      await expectConfigState({un: false}, 'un', false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `un` eslint config', async () => {
      await expectConfigState({}, 'un', true, 'misc-enabled');
    });

    it('creates `un` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('un', 'un', ['un', true], 'misc-enabled');
    });

    it('does not create `un` eslint config if explicitly disabled', async () => {
      await expectConfigState({un: false}, 'un', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  arrayReversing: 'array-reversing.js',
  arraySorting: 'array-sorting.js',
  arraySplicing: 'array-splicing.js',
  consecutiveSpaces: 'consecutive-spaces.js',
  consecutiveSpacesInsideHtml: 'consecutive-spaces-inside-html.html',
  emptyStringComparison: 'empty-string-comparison.ts',
  forOfLoopOverArray: 'for-of-loop-over-array.js',
  neverConditionalTypes: 'never-conditional-types.ts',
  nullishCoalescing: 'nullish-coalescing.ts',
  nullishComparisons: 'nullish-comparisons.ts',
  typeAssertions: 'type-assertions.ts',
  typeofComparisons: 'typeof-comparisons.js',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('un');
  // Tests skip moving the rules that throw without type information into a separate config,
  // so these rules would crash on the files that don't have it
  const optionsWithTypeInfoSplit = {
    searchFixturesRelativeToPath: import.meta.dirname,
    internalOptions: {},
  };

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('un')).toMatchObject({
      'un/no-multiple-consecutive-spaces': 2,
      'un/no-typeof-like-comparisons': 1,
      'un/prefer-array-for-each': 0,
    });
  });

  it('`un/no-multiple-consecutive-spaces` fires on a file with consecutive spaces in a string', async () => {
    const results = await testEslintConfig(
      'un',
      FIXTURES.consecutiveSpaces,
      optionsWithTypeInfoSplit,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.consecutiveSpaces,
      'un/no-multiple-consecutive-spaces',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Multiple consecutive spaces in a string or template literal are not allowed."',
    );
  });

  it('`un/no-distributive-never-check` only fires on type parameters not wrapped in a tuple', async () => {
    const results = await testEslintConfig(
      {ts: true, un: true},
      FIXTURES.neverConditionalTypes,
      import.meta.dirname,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.neverConditionalTypes,
      'un/no-distributive-never-check',
      {all: true},
    );

    expect(errors).toHaveLength(1);
    expect(errors[0]?.message).toMatchInlineSnapshot(
      '"`Type extends never` can never take the true branch: a conditional type distributes over a naked type parameter, checking its union members one by one, and `never` is a union of no members at all, so the whole conditional resolves to `never` instead. Use `[Type] extends [never]`, which opts out of distribution and actually tests for `never`"',
    );
  });

  it('`un/no-typeof-like-comparisons` only fires on operands not holding a `typeof` result', async () => {
    const results = await testEslintConfig(
      'un',
      FIXTURES.typeofComparisons,
      optionsWithTypeInfoSplit,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.typeofComparisons,
      'un/no-typeof-like-comparisons',
      {all: true},
    );

    expect(errors).toHaveLength(1);
    expect(errors[0]?.message).toMatchInlineSnapshot(
      '"This comparison is likely missing `typeof` operator before the left operand and therefore is forbidden. If this is intentional, you may need to suppress this report."',
    );
  });

  it('`un/prefer-array-for-each` rule fires on a `for...of` loop over an array when enabled', async () => {
    const results = await testEslintConfig(
      {un: {overrides: {'un/prefer-array-for-each': 'error'}}},
      FIXTURES.forOfLoopOverArray,
      optionsWithTypeInfoSplit,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.forOfLoopOverArray,
      'un/prefer-array-for-each',
    );

    expect(error?.message).toMatchInlineSnapshot('"Use `.forEach(...)` instead of this loop."');
  });

  it('`un/no-array-sort` rule fires on sorting a shared array and copying a new one when enabled', async () => {
    const results = await testEslintConfig(
      {un: {overrides: {'un/no-array-sort': 'error'}}},
      FIXTURES.arraySorting,
      optionsWithTypeInfoSplit,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.arraySorting,
      'un/no-array-sort',
      {all: true},
    );

    expect(errors.map(({message}) => message)).toMatchInlineSnapshot(
      '["Use `.toSorted()` instead of `.sort()`, which changes the array in place.", "`.toSorted()` copies an array that nothing else uses. Use `.sort()` to change it in place instead."]',
    );
  });

  it('`un/no-array-reverse` rule fires on reversing a shared array and copying a new one when enabled', async () => {
    const results = await testEslintConfig(
      {un: {overrides: {'un/no-array-reverse': 'error'}}},
      FIXTURES.arrayReversing,
      optionsWithTypeInfoSplit,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.arrayReversing,
      'un/no-array-reverse',
      {all: true},
    );

    expect(errors.map(({message}) => message)).toMatchInlineSnapshot(
      '["Use `.toReversed()` instead of `.reverse()`, which changes the array in place.", "`.toReversed()` copies an array that nothing else uses. Use `.reverse()` to change it in place instead."]',
    );
  });

  it('`un/no-array-splice` rule fires on a copy assigned back to the only reference when enabled', async () => {
    const results = await testEslintConfig(
      {un: {overrides: {'un/no-array-splice': 'error'}}},
      FIXTURES.arraySplicing,
      optionsWithTypeInfoSplit,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.arraySplicing,
      'un/no-array-splice',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"`.toSpliced()` copies an array that nothing else uses. Use `.splice()` to change it in place instead."',
    );
  });

  it('`un/no-type-assertion` rule fires on type assertions when enabled', async () => {
    const results = await testEslintConfig(
      {ts: true, un: {overrides: {'un/no-type-assertion': 'error'}}},
      FIXTURES.typeAssertions,
      import.meta.dirname,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.typeAssertions,
      'un/no-type-assertion',
      {all: true},
    );

    expect(errors).toHaveLength(2);
    expect(errors[0]?.message).toMatchInlineSnapshot(
      '"Type assertions are not allowed, because TypeScript does not check that they are correct. Narrow the type with a runtime check, or use a type annotation or `satisfies T as T` instead."',
    );

    // Only the assertion that widens the type gets suggestions, which takes type information
    expect(errors[0]?.suggestions).toBeUndefined();
    expect(errors[1]?.suggestions?.map(({desc}) => desc)).toMatchInlineSnapshot(
      '["Replace the assertion with a type annotation", "Check the assertion with `satisfies`"]',
    );
  });

  it('`un/prefer-logical-or` rule fires on `??` with a left operand that cannot be falsy', async () => {
    const results = await testEslintConfig(
      {ts: true, un: true},
      FIXTURES.nullishCoalescing,
      import.meta.dirname,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.nullishCoalescing,
      'un/prefer-logical-or',
      {all: true},
    );

    expect(errors).toHaveLength(1);
    expect(errors[0]?.message).toMatchInlineSnapshot(
      '"Use `||` instead of `??`: they work the same here, because the left side cannot be `false`, `0`, `0n`, `NaN` or an empty string."',
    );
  });

  it('enables `un/prefer-logical-or` rule only in files with type information', async () => {
    const configResultWithTypeInfoSplit = await computeEslintConfig('un', {
      un: {typeInfoRules: 'splitOnly'},
      internalOptions: {},
    });

    expect(configResultWithTypeInfoSplit.getRuleSeverities('un')).not.toHaveProperty(
      'un/prefer-logical-or',
    );
    expect(configResultWithTypeInfoSplit.getRuleSeverities('un/@type-information')).toStrictEqual({
      'un/prefer-logical-or': 2,
    });
  });

  it('`un/consistent-nullish-comparison` rule fires on strict comparisons with `null` and `undefined` that `== null` can replace when enabled', async () => {
    const results = await testEslintConfig(
      {ts: true, un: {overrides: {'un/consistent-nullish-comparison': 'error'}}},
      FIXTURES.nullishComparisons,
      import.meta.dirname,
    );

    const errors = findLintMessageFromLintResults(
      results,
      FIXTURES.nullishComparisons,
      'un/consistent-nullish-comparison',
      {all: true},
    );

    expect(errors.map(({message}) => message)).toMatchInlineSnapshot(
      '["Use `!= null` instead of `!== undefined`: they work the same here, because the value cannot be `null`.", "Use `== null` instead of separate comparisons with `null` and `undefined`: it works the same."]',
    );
  });

  it('`un/consistent-empty-string-check` rule fires on a comparison with an empty string when enabled', async () => {
    const results = await testEslintConfig(
      {ts: true, un: {overrides: {'un/consistent-empty-string-check': 'error'}}},
      FIXTURES.emptyStringComparison,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.emptyStringComparison,
      'un/consistent-empty-string-check',
    );

    expect(error?.message).toMatchInlineSnapshot(`"Use \`.length === 0\` instead of \`=== ''\`."`);
  });

  it('`un/no-multiple-consecutive-spaces` rule fires inside a `<script>` tag when `html-scripts` config is enabled', async () => {
    const results = await testEslintConfig(
      {un: true, htmlScripts: true},
      FIXTURES.consecutiveSpacesInsideHtml,
      optionsWithTypeInfoSplit,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.consecutiveSpacesInsideHtml,
      'un/no-multiple-consecutive-spaces',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Multiple consecutive spaces in a string or template literal are not allowed."',
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `un` eslint config', async () => {
      const FILES = ['src/**/*.js'] as const;

      const configResult = await computeEslintConfig({un: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('un')?.files).toStrictEqual(FILES);
    });

    it('disables `un` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({un: {files: []}});

      expect(configResult.getConfigByUnPostfix('un')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `un` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({un: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('un')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `un` eslint config', async () => {
    const configResult = await computeEslintConfig({
      un: {
        overrides: {'un/no-multiple-consecutive-spaces': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('un', 'un/no-multiple-consecutive-spaces')).toBe(0);
    expect(configResult.getRuleEntrySeverity('un', 'no-console')).toBe(0);
  });
});
