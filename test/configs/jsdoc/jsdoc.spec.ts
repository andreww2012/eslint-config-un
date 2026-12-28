import {DEFAULT_MULTILINE_COMMENTS_STARTING_WITH_TO_IGNORE} from '#src/configs/jsdoc';
import {objectFromKeys, objectKeysUnsafe} from '#src/utils';

describe('basic tests', () => {
  it('creates `jsdoc` eslint config and loads `jsdoc` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('jsdoc');

    const config = configResult.getConfigByUnPostfix('jsdoc');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('jsdoc')).toBeDefined();
  });

  it('does not create `jsdoc` eslint config and does not load `jsdoc` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({jsdoc: false});

    expect(configResult.getConfigByUnPostfix('jsdoc')).toBeUndefined();
    expect(configResult.getLoadedPlugin('jsdoc')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `jsdoc` eslint config', async () => {
      await expectConfigState({}, 'jsdoc', false);
    });

    it('creates `jsdoc` eslint config if explicitly enabled', async () => {
      await expectConfigState('jsdoc', 'jsdoc', true);
    });

    it('does not create `jsdoc` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState({jsdoc: false}, 'jsdoc', ['jsdoc', false]);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `jsdoc` eslint config', async () => {
      await expectConfigState({}, 'jsdoc', true, 'default');
    });

    it('creates `jsdoc` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('jsdoc', 'jsdoc', ['jsdoc', true], 'default');
    });

    it('does not create `jsdoc` eslint config if explicitly disabled', async () => {
      await expectConfigState({jsdoc: false}, 'jsdoc', false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `jsdoc` eslint config', async () => {
      await expectConfigState({}, 'jsdoc', true, 'misc-enabled');
    });

    it('creates `jsdoc` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('jsdoc', 'jsdoc', ['jsdoc', true], 'misc-enabled');
    });

    it('does not create `jsdoc` eslint config if explicitly disabled', async () => {
      await expectConfigState({jsdoc: false}, 'jsdoc', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  primitivesWithDocumentedProperties: 'primitives-with-documented-properties.js',
  wrongParamNames: 'wrong-param-names.js',
  wrongParamNamesInsideHtml: 'wrong-param-names-inside-html.html',
  toolPragmas: 'tool-pragmas.js',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('jsdoc');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('jsdoc')).toMatchObject({
      'jsdoc/check-access': 2,
      'jsdoc/require-next-type': 1,
      'jsdoc/convert-to-jsdoc-comments': 0,
    });
  });

  it('`jsdoc/check-param-names` rule fires on mismatched param names', async () => {
    const results = await testEslintConfig('jsdoc', FIXTURES.wrongParamNames, import.meta.dirname);

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.wrongParamNames,
      'jsdoc/check-param-names',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Expected @param names to be "a, b". Got "wrongName, anotherWrong"."',
    );
  });

  it('`jsdoc/check-param-names` rule fires inside a `<script>` tag when `html-scripts` config is enabled', async () => {
    const results = await testEslintConfig(
      {jsdoc: true, htmlScripts: true},
      FIXTURES.wrongParamNamesInsideHtml,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.wrongParamNamesInsideHtml,
      'jsdoc/check-param-names',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Expected @param names to be "a, b". Got "wrongName, anotherWrong"."',
    );
  });

  it('`jsdoc/check-param-names` and `jsdoc/check-property-names` rules fire on primitives with documented properties', async () => {
    const results = await testEslintConfig(
      'jsdoc',
      FIXTURES.primitivesWithDocumentedProperties,
      import.meta.dirname,
    );

    const [paramError, propertyError] = (
      ['jsdoc/check-param-names', 'jsdoc/check-property-names'] as const
    ).map((ruleName) =>
      findLintMessageFromLintResults(
        results,
        FIXTURES.primitivesWithDocumentedProperties,
        ruleName,
      ),
    );

    expect(paramError?.message).toMatchInlineSnapshot(
      '"@param "user" with documented properties must not have type "string"."',
    );
    expect(propertyError?.message).toMatchInlineSnapshot(
      '"@property "owner" with documented properties must not have type "string"."',
    );
  });

  it('enables `jsdoc/no-unnecessary-type-assertion` rule only in files with type information', async () => {
    const configResultWithTypeInfoSplit = await computeEslintConfig('jsdoc', {
      internalOptions: {},
    });

    expect(configResultWithTypeInfoSplit.getRuleSeverities('jsdoc')).not.toHaveProperty(
      'jsdoc/no-unnecessary-type-assertion',
    );
    expect(
      configResultWithTypeInfoSplit.getRuleSeverities('jsdoc/@type-information'),
    ).toStrictEqual({'jsdoc/no-unnecessary-type-assertion': 2});
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `jsdoc` eslint config', async () => {
      const FILES = ['src/**/*.js'] as const;

      const configResult = await computeEslintConfig({jsdoc: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('jsdoc')?.files).toStrictEqual(FILES);
    });

    it('disables `jsdoc` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({jsdoc: {files: []}});

      expect(configResult.getConfigByUnPostfix('jsdoc')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `jsdoc` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({jsdoc: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('jsdoc')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `jsdoc` eslint config', async () => {
    const configResult = await computeEslintConfig({
      jsdoc: {overrides: {'jsdoc/check-access': 0}, overridesAny: {'no-console': 0}},
    });

    expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/check-access')).toBe(0);
    expect(configResult.getRuleEntrySeverity('jsdoc', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `settings`', () => {
    it('does not set jsdoc settings by default', async () => {
      const configResult = await computeEslintConfig('jsdoc');
      const config = configResult.getConfigByUnPostfix('jsdoc');

      expect(config?.settings?.['jsdoc']).toBeUndefined();
    });

    it('sets jsdoc settings when provided', async () => {
      const SETTINGS = {ignorePrivate: true, mode: 'jsdoc'} as const;

      const configResult = await computeEslintConfig('jsdoc', {
        un: {plugins: {jsdoc: {settings: SETTINGS}}},
      });

      expect(configResult.getConfigByUnPostfix('jsdoc')?.settings?.['jsdoc']).toStrictEqual(
        SETTINGS,
      );
    });
  });

  describe('option: `customTags`', () => {
    it('only allows the tags of JSX compilers in `jsdoc/check-tag-names` rule by default', async () => {
      const configResult = await computeEslintConfig('jsdoc');

      expect(configResult.getRuleEntryOptions('jsdoc', 'jsdoc/check-tag-names')).toStrictEqual([
        {jsxTags: true},
      ]);
    });

    it('sets `definedTags` in `jsdoc/check-tag-names` rule options when `customTags` is provided', async () => {
      const CUSTOM_TAGS = ['slot', 'component'] as const;

      const configResult = await computeEslintConfig({
        jsdoc: {customTags: [...CUSTOM_TAGS]},
      });

      expect(configResult.getRuleEntryOptions('jsdoc', 'jsdoc/check-tag-names')).toStrictEqual([
        {jsxTags: true, definedTags: CUSTOM_TAGS},
      ]);
    });

    it('does not report the pragmas of JSX compilers and Vitest, which also reads the ones of Jest', async () => {
      addInstalledPackages({vitest: '5.0.0'});

      const results = await testEslintConfig('jsdoc', FIXTURES.toolPragmas, import.meta.dirname);

      expect(
        findLintMessageFromLintResults(results, FIXTURES.toolPragmas, 'jsdoc/check-tag-names'),
      ).toBeUndefined();
    });

    it('only reports the pragma of Vitest when Jest is installed', async () => {
      addInstalledPackages({jest: '30.0.0'});

      const results = await testEslintConfig('jsdoc', FIXTURES.toolPragmas, import.meta.dirname);

      expect(
        findLintMessageFromLintResults(results, FIXTURES.toolPragmas, 'jsdoc/check-tag-names', {
          all: true,
        }).map(({message}) => message),
      ).toMatchInlineSnapshot('["Invalid JSDoc tag name "vitest-environment"."]');
    });

    it('allows excluding the pragmas of the installed test runners when `customTags` is a record', async () => {
      addInstalledPackages({vitest: '5.0.0'});

      const configResult = await computeEslintConfig({
        jsdoc: {customTags: {'module-tag': false, slot: true}},
      });

      expect(
        configResult.getRuleEntryOptions('jsdoc', 'jsdoc/check-tag-names'),
      ).toMatchInlineSnapshot(
        '[{"definedTags": ["vitest-environment", "vitest-environment-options", "jest-environment", "jest-environment-options", "slot"], "jsxTags": true}]',
      );
    });

    it('reports the pragmas of the test runners that are not installed', async () => {
      const results = await testEslintConfig('jsdoc', FIXTURES.toolPragmas, import.meta.dirname);

      expect(
        findLintMessageFromLintResults(results, FIXTURES.toolPragmas, 'jsdoc/check-tag-names', {
          all: true,
        }).map(({message}) => message),
      ).toMatchInlineSnapshot(
        '["Invalid JSDoc tag name "vitest-environment".", "Invalid JSDoc tag name "jest-environment"."]',
      );
    });

    it('sets `definedTags` from truthy keys when `customTags` is a record', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {customTags: {slot: true, component: false}},
      });

      expect(configResult.getRuleEntryOptions('jsdoc', 'jsdoc/check-tag-names')).toStrictEqual([
        {jsxTags: true, definedTags: ['slot']},
      ]);
    });
  });

  describe('option: `extraMultilineCommentsStartingWithToIgnore`', () => {
    it('uses default ignore list for `jsdoc/no-bad-blocks` rule by default', async () => {
      const configResult = await computeEslintConfig('jsdoc');
      const rule = configResult.getRuleEntry('jsdoc', 'jsdoc/no-bad-blocks');

      expect(rule).toMatchInlineSnapshot(
        '[2, {"ignore": ["ts-check", "ts-expect-error", "ts-ignore", "ts-nocheck", "__PURE__", "__NO_SIDE_EFFECTS__", "vite-ignore", "once", "refresh"]}]',
      );
    });

    it('merges user-provided values with default ignore list for `jsdoc/no-bad-blocks` rule', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {extraMultilineCommentsStartingWithToIgnore: ['eslint-disable', 'webpack-magic']},
      });
      const rule = configResult.getRuleEntry('jsdoc', 'jsdoc/no-bad-blocks');

      expect(rule).toMatchInlineSnapshot(
        '[2, {"ignore": ["ts-check", "ts-expect-error", "ts-ignore", "ts-nocheck", "__PURE__", "__NO_SIDE_EFFECTS__", "vite-ignore", "once", "refresh", "eslint-disable", "webpack-magic"]}]',
      );
    });

    it('merges a record with the default ignore list for `jsdoc/no-bad-blocks` rule', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {extraMultilineCommentsStartingWithToIgnore: {'eslint-disable': true}},
      });
      const rule = configResult.getRuleEntry('jsdoc', 'jsdoc/no-bad-blocks');

      expect(rule).toMatchInlineSnapshot(
        '[2, {"ignore": ["ts-check", "ts-expect-error", "ts-ignore", "ts-nocheck", "__PURE__", "__NO_SIDE_EFFECTS__", "vite-ignore", "once", "refresh", "eslint-disable"]}]',
      );
    });

    it('disables a default entry via the record form for `jsdoc/no-bad-blocks` rule', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {extraMultilineCommentsStartingWithToIgnore: {'ts-nocheck': false}},
      });
      const rule = configResult.getRuleEntry('jsdoc', 'jsdoc/no-bad-blocks');

      expect(rule).toMatchInlineSnapshot(
        '[2, {"ignore": ["ts-check", "ts-expect-error", "ts-ignore", "__PURE__", "__NO_SIDE_EFFECTS__", "vite-ignore", "once", "refresh"]}]',
      );
    });

    it('passes no options to `jsdoc/no-bad-blocks` rule when every default entry is disabled', async () => {
      const configResult = await computeEslintConfig({
        jsdoc: {
          extraMultilineCommentsStartingWithToIgnore: objectFromKeys(
            objectKeysUnsafe(DEFAULT_MULTILINE_COMMENTS_STARTING_WITH_TO_IGNORE),
            () => false,
          ),
        },
      });

      expect(configResult.getRuleEntryOptions('jsdoc', 'jsdoc/no-bad-blocks')).toStrictEqual([]);
    });
  });

  describe('option: `formatTypeValues`', () => {
    it('enables `jsdoc/type-formatting` rule by default', async () => {
      const configResult = await computeEslintConfig('jsdoc');

      expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/type-formatting')).toBe(2);
    });

    it('enables `jsdoc/type-formatting` rule when set to `true`', async () => {
      const configResult = await computeEslintConfig({jsdoc: {formatTypeValues: true}});

      expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/type-formatting')).toBe(2);
    });

    it('disables `jsdoc/type-formatting` rule when set to `false`', async () => {
      const configResult = await computeEslintConfig({jsdoc: {formatTypeValues: false}});

      expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/type-formatting')).toBe(0);
    });
  });

  describe('option: `normalizeSeeLinks`', () => {
    it('disables `jsdoc/normalize-see-links` rule by default', async () => {
      const configResult = await computeEslintConfig('jsdoc');

      expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/normalize-see-links')).toBe(0);
    });

    it('disables `jsdoc/normalize-see-links` rule when set to `false`', async () => {
      const configResult = await computeEslintConfig({jsdoc: {normalizeSeeLinks: false}});

      expect(configResult.getRuleEntrySeverity('jsdoc', 'jsdoc/normalize-see-links')).toBe(0);
    });

    it('enables `jsdoc/normalize-see-links` rule with its default options when set to `true`', async () => {
      const configResult = await computeEslintConfig({jsdoc: {normalizeSeeLinks: true}});

      expect(configResult.getRuleEntry('jsdoc', 'jsdoc/normalize-see-links')).toMatchInlineSnapshot(
        '[2, {"canonicalForm": "pipe"}]',
      );
    });

    it('sets `canonicalForm` from a string shortcut in `jsdoc/normalize-see-links` rule', async () => {
      const configResult = await computeEslintConfig({jsdoc: {normalizeSeeLinks: 'prefix'}});

      expect(configResult.getRuleEntry('jsdoc', 'jsdoc/normalize-see-links')).toMatchInlineSnapshot(
        '[2, {"canonicalForm": "prefix"}]',
      );
    });

    it('passes an object as `jsdoc/normalize-see-links` rule options as-is', async () => {
      const OPTIONS = {canonicalForm: 'pipe', enableFixer: false, wrapBareUrls: true} as const;

      const configResult = await computeEslintConfig({jsdoc: {normalizeSeeLinks: OPTIONS}});

      expect(configResult.getRuleEntryOptions('jsdoc', 'jsdoc/normalize-see-links')).toStrictEqual([
        OPTIONS,
      ]);
    });
  });
});
