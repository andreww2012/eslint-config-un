import {GLOB_HTM_HTML, GLOB_YML_YAML} from '../../../src/constants';

const FIXTURES = {
  normalImportBlankLineNormalImport: 'normal-import-blank-line-normal-import.js',
  sideEffectImportBlankLineNormalImport: 'side-effect-import-blank-line-normal-import.js',
  normalImportBlankLineSideEffectImport: 'normal-import-blank-line-side-effect-import.js',
  licenseAndBundlerAnnotationComments: 'license-and-bundler-annotation-comments.js',
  commentWithoutSpace: 'comment-without-space.js',
  statementsDirectlyAfterBlocks: 'statements-directly-after-blocks.js',
  classCallAndCaseClausesWithoutBlankLines: 'class-call-and-case-clauses-without-blank-lines.js',
} as const;

describe('basic tests', () => {
  it('creates `stylistic` and `stylistic/spaced-comment` eslint configs and loads `stylistic` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('stylistic');

    const config = configResult.getConfigByUnPostfix('stylistic');

    expect(config).toBeDefined();
    expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeDefined();
    expect(config?.files).toBeUndefined();
    expect(config?.ignores?.length).toBeGreaterThan(0);
    expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.files).toBeUndefined();

    const EXPECTED_IGNORES = [GLOB_YML_YAML, GLOB_HTM_HTML] as const;

    const ignores = configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.ignores;

    expect(ignores).toIncludeAllMembers(EXPECTED_IGNORES);
    expect(ignores?.length).toBeGreaterThan(EXPECTED_IGNORES.length);

    expect(configResult.getLoadedPlugin('stylistic')).toBeDefined();
  });

  it('does not create `stylistic` and `stylistic/spaced-comment` eslint configs and does not load `stylistic` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({stylistic: false});

    expect(configResult.getConfigByUnPostfix('stylistic')).toBeUndefined();
    expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
    expect(configResult.getLoadedPlugin('stylistic')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `stylistic` eslint configs', async () => {
      await expectConfigState({}, ['stylistic', 'stylistic'], false);
    });

    it('creates `stylistic` eslint configs if explicitly enabled', async () => {
      await expectConfigState('stylistic', ['stylistic', 'stylistic'], true);
    });

    it('does not create `stylistic` eslint configs and prints a warning if explicitly disabled', async () => {
      await expectConfigState({stylistic: false}, ['stylistic', 'stylistic'], ['stylistic', false]);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `stylistic` eslint configs', async () => {
      await expectConfigState({}, ['stylistic', 'stylistic'], true, 'default');
    });

    it('creates `stylistic` eslint configs and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        'stylistic',
        ['stylistic', 'stylistic'],
        ['stylistic', true],
        'default',
      );
    });

    it('does not create `stylistic` eslint configs if explicitly disabled', async () => {
      await expectConfigState({stylistic: false}, ['stylistic', 'stylistic'], false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `stylistic` eslint configs', async () => {
      await expectConfigState({}, ['stylistic', 'stylistic'], true, 'misc-enabled');
    });

    it('creates `stylistic` eslint configs and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        {stylistic: true},
        ['stylistic', 'stylistic'],
        ['stylistic', true],
        'misc-enabled',
      );
    });

    it('does not create `stylistic` eslint configs if explicitly disabled', async () => {
      await expectConfigState(
        {stylistic: false},
        ['stylistic', 'stylistic'],
        false,
        'misc-enabled',
      );
    });
  });
});

describe('rules', async () => {
  const configResult = await computeEslintConfig('stylistic');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('stylistic')).toMatchObject({
      'stylistic/padding-line-between-statements': 2,
      'stylistic/indent': 0,
    });
  });

  it('sets `stylistic/padding-line-between-statements` rule options by default', () => {
    expect(
      configResult.getRuleEntry('stylistic', 'stylistic/padding-line-between-statements'),
    ).toMatchInlineSnapshot(
      '[2, {"blankLine": "never", "next": "import", "prev": "import"}, {"blankLine": "any", "next": {"selector": "ImportDeclaration[specifiers.length=0]"}, "prev": "import"}, {"blankLine": "any", "next": "import", "prev": {"selector": "ImportDeclaration[specifiers.length=0]"}}]',
    );
  });

  it('enables `stylistic/spaced-comment` in `stylistic/spaced-comment` eslint config', () => {
    expect(
      configResult.getRuleEntrySeverity('stylistic/spaced-comment', 'stylistic/spaced-comment'),
    ).toBe(2);
  });

  describe('`stylistic/spaced-comment` rule behavior', () => {
    it('reports a comment without a space after its start', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.commentWithoutSpace,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.commentWithoutSpace,
        'stylistic/spaced-comment',
      );

      expect(error?.message).toMatchInlineSnapshot(
        `"Expected space or tab after '/*' in comment."`,
      );
    });

    it('does not report license comments and bundler annotations', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.licenseAndBundlerAnnotationComments,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.licenseAndBundlerAnnotationComments,
          'stylistic/spaced-comment',
        ),
      ).toBeUndefined();
    });
  });

  describe('`stylistic/padding-line-between-statements` rule behavior', () => {
    it('reports an error for a blank line between two normal imports', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.normalImportBlankLineNormalImport,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.normalImportBlankLineNormalImport,
        'stylistic/padding-line-between-statements',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"Unexpected blank line before this statement."',
      );
    });

    it('does not report an error for a blank line between a side-effect import and a normal import', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.sideEffectImportBlankLineNormalImport,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.sideEffectImportBlankLineNormalImport,
        'stylistic/padding-line-between-statements',
      );

      expect(error).toBeUndefined();
    });

    it('does not report an error for a blank line between a normal import and a side-effect import', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.normalImportBlankLineSideEffectImport,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.normalImportBlankLineSideEffectImport,
        'stylistic/padding-line-between-statements',
      );

      expect(error).toBeUndefined();
    });
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `stylistic` and `stylistic/spaced-comment` eslint configs', async () => {
      const FILES = ['src/**/*.js'] as const;

      const configResult = await computeEslintConfig({stylistic: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('stylistic')?.files).toStrictEqual(FILES);
      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.files).toStrictEqual(
        FILES,
      );
    });

    it('disables `stylistic` and `stylistic/spaced-comment` eslint configs when set to empty array', async () => {
      const configResult = await computeEslintConfig({stylistic: {files: []}});

      expect(configResult.getConfigByUnPostfix('stylistic')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
    });

    it('disables `stylistic` and `stylistic/spaced-comment` eslint configs when the function form returns an empty array', async () => {
      const configResult = await computeEslintConfig({stylistic: {files: () => []}});

      expect(configResult.getConfigByUnPostfix('stylistic')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `stylistic` and `stylistic/spaced-comment` eslint configs and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({stylistic: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('stylistic')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);

      const ignoresSpacedComment = configResult.getConfigByUnPostfix(
        'stylistic/spaced-comment',
      )?.ignores;

      expect(ignoresSpacedComment).toIncludeAllMembers(IGNORES);
      expect(ignoresSpacedComment?.length).toBeGreaterThan(IGNORES.length);
    });

    it('keeps ignoring YAML and HTML files in `stylistic/spaced-comment` eslint config when the function form replaces the implicit ignores', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({stylistic: {ignores: () => [...IGNORES]}});

      expect(configResult.getConfigByUnPostfix('stylistic')?.ignores).toStrictEqual(IGNORES);
      expect(
        configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.ignores,
      ).toIncludeAllMembers([...IGNORES, GLOB_YML_YAML, GLOB_HTM_HTML]);
    });
  });

  it('respects `overrides` and `overridesAny` in `stylistic` eslint config', async () => {
    const configResult = await computeEslintConfig({
      stylistic: {
        overrides: {'stylistic/quotes': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('stylistic', 'stylistic/quotes')).toBe(0);
    expect(configResult.getRuleEntrySeverity('stylistic', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `customizeOptions`', () => {
    it('`stylistic/quotes` rule entry uses our custom options with `ignoreStringLiterals: true` by default (no `customizeOptions`)', async () => {
      const configResult = await computeEslintConfig('stylistic');

      expect(configResult.getRuleEntry('stylistic', 'stylistic/quotes')).toMatchInlineSnapshot(
        '[2, "single", {"allowTemplateLiterals": "avoidEscape", "avoidEscape": true, "ignoreStringLiterals": true}]',
      );
    });

    it('`stylistic/quotes` rule entry uses plugin-provided options when `customizeOptions` is set', async () => {
      const configResult = await computeEslintConfig({stylistic: {customizeOptions: {}}});

      expect(configResult.getRuleEntry('stylistic', 'stylistic/quotes')).toMatchInlineSnapshot(
        '[2, "single", {"allowTemplateLiterals": "always", "avoidEscape": false}]',
      );
    });
  });

  describe('option: `enforceBlankLineAfterBlocks`', () => {
    const RULE_NAME = 'stylistic/padding-line-between-statements';

    const getReportedLines = async (
      fixture: (typeof FIXTURES)[keyof typeof FIXTURES],
      isOptionEnabled?: boolean,
    ) => {
      const results = await testEslintConfig(
        {stylistic: {enforceBlankLineAfterBlocks: isOptionEnabled}},
        fixture,
        import.meta.dirname,
      );
      return results.flatMap(({messages}) =>
        messages.filter(({ruleId}) => ruleId === RULE_NAME).map(({line}) => line),
      );
    };

    it('does not require a blank line after blocks by default', async () => {
      await expect(getReportedLines(FIXTURES.statementsDirectlyAfterBlocks)).resolves.toStrictEqual(
        [],
      );
    });

    it('does not require a blank line after blocks when option is `false`', async () => {
      await expect(
        getReportedLines(FIXTURES.statementsDirectlyAfterBlocks, false),
      ).resolves.toStrictEqual([]);
    });

    it('requires a blank line after blocks when option is `true`', async () => {
      await expect(
        getReportedLines(FIXTURES.statementsDirectlyAfterBlocks, true),
      ).resolves.toMatchInlineSnapshot('[5, 8, 11, 17, 25, 27, 30]');
    });

    it('does not require a blank line after classes and calls, and between `case` clauses when option is `true`', async () => {
      await expect(
        getReportedLines(FIXTURES.classCallAndCaseClausesWithoutBlankLines, true),
      ).resolves.toStrictEqual([]);
    });

    it('keeps the options for imports in `stylistic/padding-line-between-statements` when option is `true`', async () => {
      const configResult = await computeEslintConfig({
        stylistic: {enforceBlankLineAfterBlocks: true},
      });

      expect(configResult.getRuleEntry('stylistic', RULE_NAME)).toMatchInlineSnapshot(
        '[2, {"blankLine": "never", "next": "import", "prev": "import"}, {"blankLine": "any", "next": {"selector": "ImportDeclaration[specifiers.length=0]"}, "prev": "import"}, {"blankLine": "any", "next": "import", "prev": {"selector": "ImportDeclaration[specifiers.length=0]"}}, {"blankLine": "always", "next": "*", "prev": "block-like"}, {"blankLine": "any", "next": ["case", "default"], "prev": ["case", "default"]}]',
      );
    });
  });
});
