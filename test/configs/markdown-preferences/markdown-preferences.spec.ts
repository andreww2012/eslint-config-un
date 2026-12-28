/* eslint-disable case-police/string-check -- The tests cover intentionally different capitalization styles */
import {resources} from 'eslint-plugin-markdown-preferences';
import {GLOB_MARKDOWN} from '#src/constants';
import type {GetRuleOptions} from '#src/eslint/eslint-types';

describe('basic tests', () => {
  it('creates `markdown-preferences` eslint config and loads `markdown-preferences` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('markdownPreferences');

    const config = configResult.getConfigByUnPostfix('markdown-preferences');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.md"]');

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(0);
    expect(ignores).not.toIncludeAnyMembers([GLOB_MARKDOWN]);

    expect(configResult.getLoadedPlugin('markdown-preferences')).toBeDefined();
  });

  it('does not create `markdown-preferences` eslint config and does not load `markdown-preferences` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({markdownPreferences: false});

    expect(configResult.getConfigByUnPostfix('markdown-preferences')).toBeUndefined();
    expect(configResult.getLoadedPlugin('markdown-preferences')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `markdown-preferences` eslint config', async () => {
      await expectConfigState({}, 'markdown-preferences', false);
    });

    it('creates `markdown-preferences` eslint config if explicitly enabled', async () => {
      await expectConfigState('markdownPreferences', 'markdown-preferences', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `markdown-preferences` eslint config', async () => {
      await expectConfigState({}, 'markdown-preferences', true, 'default');
    });

    it('creates `markdown-preferences` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        'markdownPreferences',
        'markdown-preferences',
        ['markdownPreferences', true],
        'default',
      );
    });

    it('does not create `markdown-preferences` eslint config if explicitly disabled', async () => {
      await expectConfigState(
        {markdownPreferences: false},
        'markdown-preferences',
        false,
        'default',
      );
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `markdown-preferences` eslint config', async () => {
      await expectConfigState({}, 'markdown-preferences', true, 'misc-enabled');
    });

    it('creates `markdown-preferences` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        'markdownPreferences',
        'markdown-preferences',
        ['markdownPreferences', true],
        'misc-enabled',
      );
    });

    it('does not create `markdown-preferences` eslint config if explicitly disabled', async () => {
      await expectConfigState(
        {markdownPreferences: false},
        'markdown-preferences',
        false,
        'misc-enabled',
      );
    });
  });
});

const FIXTURES = {
  codeBlockAfterPrettierIgnore: 'code-block-after-prettier-ignore.md',
  headingWithNonSentenceCase: 'heading-non-sentence-case.md',
  nonCanonicalCodeBlockLanguage: 'non-canonical-code-block-language.md',
  vitepressCustomContainerWithoutSpaceInHeader:
    'vitepress-custom-container-without-space-in-header.md',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('markdownPreferences');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('markdown-preferences')).toMatchObject({
      'markdown-preferences/canonical-code-block-language': 2,
      'markdown-preferences/emoji-notation': 0,
    });
  });

  it('`markdown-preferences/canonical-code-block-language` rule fires on a markdown file with a non-canonical code block language', async () => {
    const results = await testEslintConfig(
      'markdownPreferences',
      FIXTURES.nonCanonicalCodeBlockLanguage,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.nonCanonicalCodeBlockLanguage,
      'markdown-preferences/canonical-code-block-language',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Use canonical language name "js" instead of "javascript"."',
    );
  });

  it.each(['prettier', 'oxfmt'])(
    '`markdown-preferences/padding-line-between-blocks` rule does not require a blank line after `<!-- prettier-ignore -->` when `%s` is installed',
    async (packageName) => {
      addInstalledPackages({[packageName]: '1.0.0'});

      const results = await testEslintConfig(
        'markdownPreferences',
        FIXTURES.codeBlockAfterPrettierIgnore,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.codeBlockAfterPrettierIgnore,
          'markdown-preferences/padding-line-between-blocks',
          {all: true},
        ).map(({line, message}) => ({line, message})),
      ).toMatchInlineSnapshot(
        '[{"line": 7, "message": "Expected a blank line between code and paragraph."}]',
      );
    },
  );

  it('`markdown-preferences/padding-line-between-blocks` rule requires a blank line after HTML when neither `prettier` nor `oxfmt` is installed', async () => {
    const results = await testEslintConfig(
      'markdownPreferences',
      FIXTURES.codeBlockAfterPrettierIgnore,
      import.meta.dirname,
    );

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.codeBlockAfterPrettierIgnore,
        'markdown-preferences/padding-line-between-blocks',
      )?.message,
    ).toMatchInlineSnapshot('"Expected a blank line between html and code."');
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `markdown-preferences` eslint config', async () => {
      const FILES = ['docs/**/*.md'] as const;

      const configResult = await computeEslintConfig({markdownPreferences: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('markdown-preferences')?.files).toStrictEqual(FILES);
    });

    it('disables `markdown-preferences` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({markdownPreferences: {files: []}});

      expect(configResult.getConfigByUnPostfix('markdown-preferences')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `markdown-preferences` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({markdownPreferences: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('markdown-preferences')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `markdown-preferences` eslint config', async () => {
    const configResult = await computeEslintConfig({
      markdownPreferences: {
        overrides: {'markdown-preferences/canonical-code-block-language': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(
      configResult.getRuleEntrySeverity(
        'markdown-preferences',
        'markdown-preferences/canonical-code-block-language',
      ),
    ).toBe(0);
    expect(configResult.getRuleEntrySeverity('markdown-preferences', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `extendedMarkdownSyntax`', () => {
    it('makes the `parsing` block use `markdown/commonmark` by default (not enabled)', async () => {
      const configResult = await computeEslintConfig('markdownPreferences');

      expect(configResult.getConfigByUnPostfix('parsing/markdown/commonmark')?.language).toBe(
        'markdown/commonmark',
      );
    });

    it('`markdown-preferences/heading-casing` rule fires on a markdown heading that violates sentence case when `extendedMarkdownSyntax` is `false`', async () => {
      const results = await testEslintConfig(
        {markdownPreferences: {extendedMarkdownSyntax: false, enforceCasing: true}},
        FIXTURES.headingWithNonSentenceCase,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.headingWithNonSentenceCase,
        'markdown-preferences/heading-casing',
      );

      expect(results[0]?.fatalErrorCount).toBe(0);
      expect(error?.message).toMatchInlineSnapshot(
        '"Expected "World" to be "world" (Sentence case)."',
      );
    });

    it('`markdown-preferences/custom-container-marker-spacing` rule fires on a custom container with no space between marker and info string when `extendedMarkdownSyntax` is `true`', async () => {
      const results = await testEslintConfig(
        {markdownPreferences: {extendedMarkdownSyntax: true}},
        FIXTURES.vitepressCustomContainerWithoutSpaceInHeader,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.vitepressCustomContainerWithoutSpaceInHeader,
        'markdown-preferences/custom-container-marker-spacing',
      );

      expect(results[0]?.fatalErrorCount).toBe(0);
      expect(error?.message).toMatchInlineSnapshot(
        '"Expected a space between opening custom container marker and info."',
      );
    });

    it('parses markdown files with extended syntax language if `markdown` config is enabled', async () => {
      const results = await testEslintConfig(
        {markdownPreferences: {extendedMarkdownSyntax: true}, markdown: true},
        FIXTURES.vitepressCustomContainerWithoutSpaceInHeader,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.vitepressCustomContainerWithoutSpaceInHeader,
        'markdown-preferences/custom-container-marker-spacing',
      );

      expect(results[0]?.fatalErrorCount).toBe(0);
      expect(error?.message).toMatchInlineSnapshot(
        '"Expected a space between opening custom container marker and info."',
      );
    });
  });

  describe('option: `delimitersStyle`', () => {
    describe('`emphasis` sub-option', () => {
      it('uses `*` emphasis style by default', async () => {
        const configResult = await computeEslintConfig('markdownPreferences');

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/emphasis-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"emphasis": "*", "strong": "**"}]');
      });

      it('uses `*` emphasis style when `emphasis` is `true`', async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {emphasis: true}},
        });

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/emphasis-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"emphasis": "*", "strong": "**"}]');
      });

      it("uses `_` emphasis style when `emphasis` is `'_'`", async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {emphasis: '_'}},
        });

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/emphasis-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"emphasis": "_", "strong": "__"}]');
      });

      it('disables `markdown-preferences/emphasis-delimiters-style` rule when `emphasis` is `false`', async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {emphasis: false}},
        });

        expect(
          configResult.getRuleEntrySeverity(
            'markdown-preferences',
            'markdown-preferences/emphasis-delimiters-style',
          ),
        ).toBe(0);
      });

      it('uses options directly provided to `emphasis` on `markdown-preferences/emphasis-delimiters-style` rule', async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {
            delimitersStyle: {emphasis: {emphasis: '_', strong: '**', strongEmphasis: '***'}},
          },
        });

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/emphasis-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"emphasis": "_", "strong": "**", "strongEmphasis": "***"}]');
      });
    });

    describe('`strikethrough` sub-option', () => {
      it('uses `~~` strikethrough style by default', async () => {
        const configResult = await computeEslintConfig('markdownPreferences');

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/strikethrough-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"delimiter": "~~"}]');
      });

      it('uses `~~` strikethrough style when `strikethrough` is `true`', async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {strikethrough: true}},
        });

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/strikethrough-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"delimiter": "~~"}]');
      });

      it("uses `~` strikethrough style when `strikethrough` is `'~'`", async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {strikethrough: '~'}},
        });

        expect(
          configResult.getRuleEntry(
            'markdown-preferences',
            'markdown-preferences/strikethrough-delimiters-style',
          ),
        ).toMatchInlineSnapshot('[2, {"delimiter": "~"}]');
      });

      it('disables `markdown-preferences/strikethrough-delimiters-style` rule when `strikethrough` is `false`', async () => {
        const configResult = await computeEslintConfig({
          markdownPreferences: {delimitersStyle: {strikethrough: false}},
        });

        expect(
          configResult.getRuleEntrySeverity(
            'markdown-preferences',
            'markdown-preferences/strikethrough-delimiters-style',
          ),
        ).toBe(0);
      });
    });

    it('disables both `markdown-preferences/emphasis-delimiters-style` and `markdown-preferences/strikethrough-delimiters-style` rules when `delimitersStyle` is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {delimitersStyle: false},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/emphasis-delimiters-style',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/strikethrough-delimiters-style',
        ),
      ).toBe(0);
    });

    it('uses default styles in `markdown-preferences/emphasis-delimiters-style` and `markdown-preferences/strikethrough-delimiters-style` rules when `delimitersStyle` is `true`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {delimitersStyle: true},
      });

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/emphasis-delimiters-style',
        ),
      ).toMatchInlineSnapshot('[2, {"emphasis": "*", "strong": "**"}]');
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/strikethrough-delimiters-style',
        ),
      ).toMatchInlineSnapshot('[2, {"delimiter": "~~"}]');
    });
  });

  describe('option: `enforceCasing`', () => {
    it('disables both `markdown-preferences/heading-casing` and `markdown-preferences/table-header-casing` rules by default', async () => {
      const configResult = await computeEslintConfig('markdownPreferences');

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toBe(0);
    });

    it('enforces sentence case in headings and table headers when option is `true`', async () => {
      const EXPECTED_RULE_ENTRY = [
        2,
        {
          ignorePatterns: [
            String.raw`/^v\d+/u`,
            String.raw`/\w+\.[a-z\d]+$/u`,
            String.raw`/\w+(?:API|Api)$/u`,
            String.raw`/\w+(?:SDK|Sdk)$/u`,
            String.raw`/\w+(?:CLI|Cli)$/u`,
          ],
          // Copied directly from the source, as the list depends on the current year
          preserveWords: [...new Set(resources.defaultPreserveWords)],
          style: 'Sentence case',
        },
      ] as const;

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: true},
      });

      expect(
        configResult.getRuleEntry('markdown-preferences', 'markdown-preferences/heading-casing'),
      ).toStrictEqual(EXPECTED_RULE_ENTRY);
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toStrictEqual(EXPECTED_RULE_ENTRY);
    });

    it("enforces title case in headings and table headers when set to `'Title Case'`", async () => {
      const CASING_STYLE = 'Title Case';

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: CASING_STYLE},
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toMatchObject({severity: 2, options: [{style: CASING_STYLE}]});
      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toMatchObject({severity: 2, options: [{style: CASING_STYLE}]});
    });

    it('disables both `markdown-preferences/heading-casing` and `markdown-preferences/table-header-casing` rules when option is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: false},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toBe(0);
    });

    it('enforces casing only in headings when object form `{headings: ...}` is used (tableHeaders omitted = disabled)', async () => {
      const CASING_STYLE = 'Sentence case';

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: {headings: CASING_STYLE}},
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toMatchObject({severity: 2, options: [{style: CASING_STYLE}]});
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toBe(0);
    });

    it('enforces casing only in table headers when object form `{tableHeaders: ...}` is used (headings omitted = disabled)', async () => {
      const CASING_STYLE = 'Title Case';

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: {tableHeaders: CASING_STYLE}},
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toMatchObject({severity: 2, options: [{style: CASING_STYLE}]});
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toBe(0);
    });
  });

  describe('option: `casingEnforcementIgnorePatterns`', () => {
    it('merges array-provided patterns with default ignore patterns for heading-casing and table-header-casing rules', async () => {
      const PATTERNS = ['/myPatternApi/u'] as const;

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: true, casingEnforcementIgnorePatterns: [...PATTERNS]},
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toMatchObject({
        severity: 2,
        options: [{ignorePatterns: expect.arrayContaining([...PATTERNS]) as unknown}],
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toMatchObject({
        severity: 2,
        options: [{ignorePatterns: expect.arrayContaining([...PATTERNS]) as unknown}],
      });
    });

    it('merges object-provided patterns with default ignore patterns, excluding falsy-valued entries', async () => {
      const ADDED_PATTERN = '/myCustomPattern/u' as const;
      const REMOVED_PATTERN = String.raw`/^v\d+/u`;

      const configResult = await computeEslintConfig({
        markdownPreferences: {
          enforceCasing: true,
          casingEnforcementIgnorePatterns: {[ADDED_PATTERN]: true, [REMOVED_PATTERN]: false},
        },
      });

      const headingCasingRuleEntry = configResult.getRuleEntryParsed(
        'markdown-preferences',
        'markdown-preferences/heading-casing',
      );

      expect(headingCasingRuleEntry).toMatchObject({
        severity: 2,
        options: [{ignorePatterns: expect.arrayContaining([ADDED_PATTERN]) as unknown}],
      });
      expect(headingCasingRuleEntry.options).toMatchObject([
        {ignorePatterns: expect.not.arrayContaining([REMOVED_PATTERN]) as unknown},
      ]);

      const tableHeaderCasingRuleEntry = configResult.getRuleEntryParsed(
        'markdown-preferences',
        'markdown-preferences/table-header-casing',
      );

      expect(tableHeaderCasingRuleEntry).toMatchObject({
        severity: 2,
        options: [{ignorePatterns: expect.arrayContaining([ADDED_PATTERN]) as unknown}],
      });
      expect(tableHeaderCasingRuleEntry.options).toMatchObject([
        {ignorePatterns: expect.not.arrayContaining([REMOVED_PATTERN]) as unknown},
      ]);
    });
  });

  describe('option: `orderedLists`', () => {
    it('uses sequential numbering, start 1, and `n.` style by default', async () => {
      const configResult = await computeEslintConfig('markdownPreferences');

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-sequence',
        ),
      ).toMatchInlineSnapshot('[2, {"increment": "always"}]');
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-start',
        ),
      ).toMatchInlineSnapshot('[2, {"start": 1}]');
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toMatchInlineSnapshot('[2, {"prefer": "n."}]');
    });

    it("uses `fixed` numbering when `numbering` is `'fixed'`", async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {numbering: 'fixed'}},
      });

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-sequence',
        ),
      ).toMatchInlineSnapshot('[2, {"increment": "never"}]');
    });

    it('disables `markdown-preferences/ordered-list-marker-sequence` rule when `numbering` is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {numbering: false}},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-sequence',
        ),
      ).toBe(0);
    });

    it('uses start `0` when `start` is `0`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {start: 0}},
      });

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-start',
        ),
      ).toMatchInlineSnapshot('[2, {"start": 0}]');
    });

    it('disables `markdown-preferences/ordered-list-marker-start` rule when `start` is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {start: false}},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-start',
        ),
      ).toBe(0);
    });

    it("uses `n)` style when `style` is `'n)'`", async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {style: 'n)'}},
      });

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toMatchInlineSnapshot('[2, {"prefer": "n)"}]');
    });

    it('disables `markdown-preferences/ordered-list-marker-style` rule when `style` is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {style: false}},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toBe(0);
    });

    it('directly passes options passed to `style` to `markdown-preferences/ordered-list-marker-style` rule', async () => {
      const OPTIONS: Readonly<GetRuleOptions<'markdown-preferences', 'ordered-list-marker-style'>> =
        {overrides: [{level: 2, parentMarker: 'bullet'}], prefer: 'n)'};

      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: {style: OPTIONS}},
      });

      expect(
        configResult.getRuleEntryOptions(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toStrictEqual([OPTIONS]);
    });

    it('disables all ordered-list rules when `orderedLists` is `false`', async () => {
      const configResult = await computeEslintConfig({
        markdownPreferences: {orderedLists: false},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-sequence',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-start',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toBe(0);
    });

    it.each([
      ['`orderedLists` is `true`', true],
      ['every sub-option is `true`', {numbering: true, start: true, style: true}],
    ] as const)('uses default ordered-list rules options when %s', async (_, orderedLists) => {
      const configResult = await computeEslintConfig({markdownPreferences: {orderedLists}});

      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-sequence',
        ),
      ).toStrictEqual([2, {increment: 'always'}]);
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-start',
        ),
      ).toStrictEqual([2, {start: 1}]);
      expect(
        configResult.getRuleEntry(
          'markdown-preferences',
          'markdown-preferences/ordered-list-marker-style',
        ),
      ).toStrictEqual([2, {prefer: 'n.'}]);
    });
  });

  describe('option: `wordsToPreserveCasingOf`', () => {
    it('merges array-provided words with plugin default preserve-words list', async () => {
      const WORDS = ['GitHub', 'ESLint'] as const;

      const configResult = await computeEslintConfig({
        markdownPreferences: {enforceCasing: true, wordsToPreserveCasingOf: [...WORDS]},
      });

      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/heading-casing',
        ),
      ).toMatchObject({
        severity: 2,
        options: [{preserveWords: expect.arrayContaining([...WORDS]) as unknown}],
      });
      expect(
        configResult.getRuleEntryParsed(
          'markdown-preferences',
          'markdown-preferences/table-header-casing',
        ),
      ).toMatchObject({
        severity: 2,
        options: [{preserveWords: expect.arrayContaining([...WORDS]) as unknown}],
      });
    });

    it('merges object-provided words with plugin default preserve-words list, excluding falsy-valued entries', async () => {
      const ADDED_WORD = 'GitHub';
      const REMOVED_WORD = 'JavaScript';

      const configResult = await computeEslintConfig({
        markdownPreferences: {
          enforceCasing: true,
          wordsToPreserveCasingOf: {[ADDED_WORD]: true, [REMOVED_WORD]: false},
        },
      });

      const headingCasingRuleEntry = configResult.getRuleEntryParsed(
        'markdown-preferences',
        'markdown-preferences/heading-casing',
      );

      expect(headingCasingRuleEntry).toMatchObject({
        severity: 2,
        options: [{preserveWords: expect.arrayContaining([ADDED_WORD]) as unknown}],
      });
      expect(headingCasingRuleEntry.options).toMatchObject([
        {preserveWords: expect.not.arrayContaining([REMOVED_WORD]) as unknown},
      ]);

      const tableHeaderCasingRuleEntry = configResult.getRuleEntryParsed(
        'markdown-preferences',
        'markdown-preferences/table-header-casing',
      );

      expect(tableHeaderCasingRuleEntry).toMatchObject({
        severity: 2,
        options: [{preserveWords: expect.arrayContaining([ADDED_WORD]) as unknown}],
      });
      expect(tableHeaderCasingRuleEntry.options).toMatchObject([
        {preserveWords: expect.not.arrayContaining([REMOVED_WORD]) as unknown},
      ]);
    });
  });
});
