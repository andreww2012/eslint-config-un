const FIXTURES = {
  unorderedStyleProperties: 'unordered-style-properties.css.ts',
  unorderedWrappedRecipeProperties: 'unordered-wrapped-recipe-properties.css.ts',
  unorderedWrappedStyleProperties: 'unordered-wrapped-style-properties.css.ts',
} as const;

beforeEach(() => {
  addInstalledPackages({'@vanilla-extract/css': '1.18.0'});
});

describe('basic tests', () => {
  it('creates `vanilla-extract` eslint config and loads `vanilla-extract` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('vanillaExtract');

    const config = configResult.getConfigByUnPostfix('vanilla-extract');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.css.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('vanilla-extract')).toBeDefined();
  });

  it('does not create `vanilla-extract` eslint config and does not load `vanilla-extract` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({vanillaExtract: false});

    expect(configResult.getConfigByUnPostfix('vanilla-extract')).toBeUndefined();
    expect(configResult.getLoadedPlugin('vanilla-extract')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `vanilla-extract` eslint config', async () => {
      await expectConfigState({}, 'vanilla-extract', false);
    });

    it('creates `vanilla-extract` eslint config if explicitly enabled', async () => {
      await expectConfigState('vanillaExtract', 'vanilla-extract', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`@vanilla-extract/css` is installed', () => {
      it('creates `vanilla-extract` eslint config by default', async () => {
        await expectConfigState({}, 'vanilla-extract', true, 'default');
      });

      it('creates `vanilla-extract` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState(
          'vanillaExtract',
          'vanilla-extract',
          ['vanillaExtract', true],
          'default',
        );
      });

      it('does not create `vanilla-extract` eslint config if explicitly disabled', async () => {
        await expectConfigState({vanillaExtract: false}, 'vanilla-extract', false, 'default');
      });
    });

    describe('`@vanilla-extract/css` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `vanilla-extract` eslint config', async () => {
        await expectConfigState({}, 'vanilla-extract', false, 'default');
      });

      it('creates `vanilla-extract` eslint config if explicitly enabled', async () => {
        await expectConfigState('vanillaExtract', 'vanilla-extract', true, 'default');
      });

      it('does not create `vanilla-extract` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {vanillaExtract: false},
          'vanilla-extract',
          ['vanillaExtract', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `vanilla-extract` eslint config when `@vanilla-extract/css` is installed', async () => {
      await expectConfigState({}, 'vanilla-extract', true, 'misc-enabled');
    });

    it('creates `vanilla-extract` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        {vanillaExtract: true},
        'vanilla-extract',
        ['vanillaExtract', true],
        'misc-enabled',
      );
    });

    it('does not create `vanilla-extract` eslint config if explicitly disabled', async () => {
      await expectConfigState({vanillaExtract: false}, 'vanilla-extract', false, 'misc-enabled');
    });
  });
});

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('vanillaExtract');

    expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
      'vanilla-extract/alphabetical-order': 0,
      'vanilla-extract/concentric-order': 2,
    });
  });

  it('`vanilla-extract/concentric-order` rule fires on unordered `style` properties', async () => {
    const results = await testEslintConfig(
      'vanillaExtract',
      FIXTURES.unorderedStyleProperties,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.unorderedStyleProperties,
      'vanilla-extract/concentric-order',
    );

    expect(error?.message).toMatchInlineSnapshot(
      `"Property 'position' should come before 'color' according to concentric CSS ordering."`,
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `vanilla-extract` eslint config', async () => {
      const FILES = ['src/styles/**/*.ts'] as const;

      const configResult = await computeEslintConfig({vanillaExtract: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('vanilla-extract')?.files).toStrictEqual(FILES);
    });

    it('disables `vanilla-extract` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({vanillaExtract: {files: []}});

      expect(configResult.getConfigByUnPostfix('vanilla-extract')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `vanilla-extract` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/theme-contract.css.ts'] as const;

      const configResult = await computeEslintConfig({vanillaExtract: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('vanilla-extract')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `vanilla-extract` eslint config', async () => {
    const configResult = await computeEslintConfig({
      vanillaExtract: {
        overrides: {'vanilla-extract/concentric-order': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
      'vanilla-extract/concentric-order': 0,
      'no-console': 0,
    });
  });
});

describe('options', () => {
  describe('option: `propertyOrder`', () => {
    it('only enables `vanilla-extract/concentric-order` ordering rule by default', async () => {
      const configResult = await computeEslintConfig('vanillaExtract');

      expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
        'vanilla-extract/alphabetical-order': 0,
        'vanilla-extract/concentric-order': 2,
        'vanilla-extract/custom-order': 0,
      });
    });

    it.each([true, 'concentric'] as const)(
      'only enables `vanilla-extract/concentric-order` ordering rule when option is `%s`',
      async (propertyOrder) => {
        const configResult = await computeEslintConfig({vanillaExtract: {propertyOrder}});

        expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
          'vanilla-extract/alphabetical-order': 0,
          'vanilla-extract/concentric-order': 2,
          'vanilla-extract/custom-order': 0,
        });
      },
    );

    it('only enables `vanilla-extract/alphabetical-order` ordering rule when option is `alphabetical`', async () => {
      const configResult = await computeEslintConfig({
        vanillaExtract: {propertyOrder: 'alphabetical'},
      });

      expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
        'vanilla-extract/alphabetical-order': 2,
        'vanilla-extract/concentric-order': 0,
        'vanilla-extract/custom-order': 0,
      });
    });

    it('only enables `vanilla-extract/custom-order` ordering rule and passes the order to it when option is an object', async () => {
      const GROUP_ORDER = ['font', 'margin'] as const;

      const configResult = await computeEslintConfig({
        vanillaExtract: {
          propertyOrder: {groupOrder: [...GROUP_ORDER], sortRemainingProperties: 'concentric'},
        },
      });

      expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
        'vanilla-extract/alphabetical-order': 0,
        'vanilla-extract/concentric-order': 0,
        'vanilla-extract/custom-order': 2,
      });

      expect(
        configResult.getRuleEntryOptions('vanilla-extract', 'vanilla-extract/custom-order'),
      ).toStrictEqual([{groupOrder: GROUP_ORDER, sortRemainingProperties: 'concentric'}]);
    });

    it('disables all ordering rules when option is `false`', async () => {
      const configResult = await computeEslintConfig({vanillaExtract: {propertyOrder: false}});

      expect(configResult.getRuleSeverities('vanilla-extract')).toMatchObject({
        'vanilla-extract/alphabetical-order': 0,
        'vanilla-extract/concentric-order': 0,
        'vanilla-extract/custom-order': 0,
      });
    });

    it('`vanilla-extract/alphabetical-order` rule does not report alphabetically sorted properties when option is `alphabetical`', async () => {
      const results = await testEslintConfig(
        {vanillaExtract: {propertyOrder: 'alphabetical'}},
        FIXTURES.unorderedStyleProperties,
        import.meta.dirname,
      );

      expect(results.flatMap(({messages}) => messages)).toBeEmpty();
    });

    it('`vanilla-extract/custom-order` rule reports the properties out of the set order when option is an object', async () => {
      const results = await testEslintConfig(
        {vanillaExtract: {propertyOrder: {groupOrder: ['position', 'font']}}},
        FIXTURES.unorderedStyleProperties,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.unorderedStyleProperties,
        'vanilla-extract/custom-order',
      );

      expect(error?.message).toMatchInlineSnapshot(
        `"Property 'position' should come before 'color' according to custom CSS group ordering."`,
      );
    });
  });

  describe('option: `settings`', () => {
    it('does not set `vanilla-extract` settings by default', async () => {
      const configResult = await computeEslintConfig('vanillaExtract');

      expect(
        configResult.getConfigByUnPostfix('vanilla-extract')?.settings?.['vanilla-extract'],
      ).toBeUndefined();
    });

    it('assigns `settings` to `vanilla-extract` settings property', async () => {
      const SETTINGS = {style: ['componentStyle'], recipe: ['componentRecipe']} as const;

      const configResult = await computeEslintConfig('vanillaExtract', {
        un: {plugins: {'vanilla-extract': {settings: SETTINGS}}},
      });

      expect(
        configResult.getConfigByUnPostfix('vanilla-extract')?.settings?.['vanilla-extract'],
      ).toStrictEqual(SETTINGS);
    });

    const WRAPPERS = [
      {setting: 'style', name: 'componentStyle', fixture: FIXTURES.unorderedWrappedStyleProperties},
      {
        setting: 'recipe',
        name: 'componentRecipe',
        fixture: FIXTURES.unorderedWrappedRecipeProperties,
      },
    ] as const;

    it.each(WRAPPERS)(
      'does not check the calls of a `$setting` wrapper by default',
      async ({fixture}) => {
        const results = await testEslintConfig('vanillaExtract', fixture, import.meta.dirname);

        expect(
          findLintMessageFromLintResults(results, fixture, 'vanilla-extract/concentric-order'),
        ).toBeUndefined();
      },
    );

    it.each(WRAPPERS)(
      'checks the calls of a `$setting` wrapper listed in `$setting` setting',
      async ({setting, name, fixture}) => {
        const results = await testEslintConfig('vanillaExtract', fixture, {
          searchFixturesRelativeToPath: import.meta.dirname,
          un: {plugins: {'vanilla-extract': {settings: {[setting]: [name]}}}},
        });

        expect(
          findLintMessageFromLintResults(results, fixture, 'vanilla-extract/concentric-order'),
        ).toBeDefined();
      },
    );
  });
});
