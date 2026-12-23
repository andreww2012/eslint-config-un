import path from 'node:path';

beforeEach(() => {
  addInstalledPackages({tailwindcss: '3.4.17'});
});

const TW3_SETTINGS = {
  tailwindConfig: path.resolve(import.meta.dirname, 'fixtures', 'tailwind.config.js'),
} as const;

const TW4_SETTINGS = {
  entryPoint: path.resolve(import.meta.dirname, 'fixtures', 'tailwind-entry.css'),
} as const;

describe('basic tests', () => {
  it('creates `better-tailwindcss` eslint config and loads `better-tailwindcss` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('betterTailwind');

    const config = configResult.getConfigByUnPostfix('better-tailwindcss');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('better-tailwindcss')).toBeDefined();
  });

  it('does not create `better-tailwindcss` eslint config and does not load `better-tailwindcss` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({betterTailwind: false});

    expect(configResult.getConfigByUnPostfix('better-tailwindcss')).toBeUndefined();
    expect(configResult.getLoadedPlugin('better-tailwindcss')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `better-tailwindcss` eslint config', async () => {
      await expectConfigState({}, 'better-tailwindcss', false);
    });

    it('creates `better-tailwindcss` eslint config if explicitly enabled', async () => {
      await expectConfigState('betterTailwind', 'better-tailwindcss', true, {
        un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}},
      });
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `better-tailwindcss` eslint config by default (tailwindcss is installed) and warns about missing settings', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      const configResult = await computeEslintConfig({}, {reset: true});

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')).toBeDefined();
      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        "[betterTailwind] You haven't specified `plugins['better-tailwindcss'].settings.tailwindConfig`",
      );
    });

    it('creates `better-tailwindcss` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        'betterTailwind',
        'better-tailwindcss',
        ['betterTailwind', true],
        'default',
      );
    });

    it('does not create `better-tailwindcss` eslint config if explicitly disabled', async () => {
      await expectConfigState({betterTailwind: false}, 'better-tailwindcss', false, 'default');
    });

    describe('`tailwindcss` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `better-tailwindcss` eslint config', async () => {
        await expectConfigState({}, 'better-tailwindcss', false, 'default');
      });

      it('creates `better-tailwindcss` eslint config if explicitly enabled', async () => {
        await expectConfigState('betterTailwind', 'better-tailwindcss', true, 'default');
      });

      it('does not create `better-tailwindcss` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {betterTailwind: false},
          'better-tailwindcss',
          ['betterTailwind', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `better-tailwindcss` eslint config and warns about missing settings', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      const configResult = await computeEslintConfig(
        {},
        {reset: true, un: {defaultConfigsStatus: 'misc-enabled'}},
      );

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')).toBeDefined();
      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        "[betterTailwind] You haven't specified `plugins['better-tailwindcss'].settings.tailwindConfig`",
      );
    });

    it('creates `better-tailwindcss` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        'betterTailwind',
        'better-tailwindcss',
        ['betterTailwind', true],
        'misc-enabled',
      );
    });

    it('does not create `better-tailwindcss` eslint config if explicitly disabled', async () => {
      await expectConfigState({betterTailwind: false}, 'better-tailwindcss', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  tailwindInJsxDuplicateClasses: 'tailwind-in-jsx-duplicate-classes.jsx',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('betterTailwind', {
    un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}},
  });

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('better-tailwindcss')).toMatchObject({
      'better-tailwindcss/no-conflicting-classes': 2,
      'better-tailwindcss/enforce-consistent-class-order': 1,
      'better-tailwindcss/no-unknown-classes': 0,
    });
  });

  it('`better-tailwindcss/no-duplicate-classes` rule reports duplicate classes in JSX', async () => {
    const result = await testEslintConfig(
      {
        betterTailwind: {
          files: ['**'],
        },
      },
      FIXTURES.tailwindInJsxDuplicateClasses,
      {
        searchFixturesRelativeToPath: import.meta.dirname,
        un: {
          plugins: {
            'better-tailwindcss': {
              settings: {
                tailwindConfig: path.resolve(import.meta.dirname, 'fixtures', 'tailwind.config.js'),
              },
            },
          },
        },
      },
    );

    const error = findLintMessageFromLintResults(
      result,
      FIXTURES.tailwindInJsxDuplicateClasses,
      'better-tailwindcss/no-duplicate-classes',
    );

    expect(error?.message).toMatchInlineSnapshot('"Duplicate classname: "flex"."');
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `better-tailwindcss` eslint config', async () => {
      const FILES = ['**/*.jsx'] as const;

      const configResult = await computeEslintConfig(
        {
          betterTailwind: {files: FILES},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')?.files).toStrictEqual(FILES);
    });

    it('disables `better-tailwindcss` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {files: []},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')).toBeUndefined();
    });

    it('does not append `css` config files to the user-provided `files`', async () => {
      const FILES = ['**/*.jsx'] as const;
      const CSS_FILES = ['src/**/*.css'] as const;

      spyOnProcessOutput();

      const configResult = await computeEslintConfig(
        {
          css: {files: CSS_FILES},
          betterTailwind: {files: FILES},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')?.files).toStrictEqual(FILES);
    });

    it('passes no patterns to the function form of `files` and uses the returned ones', async () => {
      const FILES = ['**/*.jsx'] as const;
      const filesFn = vi.fn<() => string[]>(() => [...FILES]);

      spyOnProcessOutput();

      const configResult = await computeEslintConfig(
        {
          css: true,
          betterTailwind: {files: filesFn},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(configResult.getConfigByUnPostfix('better-tailwindcss')?.files).toStrictEqual(FILES);
      expect(filesFn).toHaveBeenCalledWith({filesDefault: []});
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `better-tailwindcss` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig(
        {
          betterTailwind: {ignores: IGNORES},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      const ignores = configResult.getConfigByUnPostfix('better-tailwindcss')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `better-tailwindcss` eslint config', async () => {
    const configResult = await computeEslintConfig(
      {
        betterTailwind: {
          overrides: {'better-tailwindcss/no-conflicting-classes': 0},
          overridesAny: {'no-console': 0},
        },
      },
      {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
    );

    expect(
      configResult.getRuleEntrySeverity(
        'better-tailwindcss',
        'better-tailwindcss/no-conflicting-classes',
      ),
    ).toBe(0);
    expect(configResult.getRuleEntrySeverity('better-tailwindcss', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `settings`', () => {
    it('does not set plugin settings when betterTailwind is enabled without options', async () => {
      const configResult = await computeEslintConfig('betterTailwind');

      expect(
        configResult.getConfigByUnPostfix('better-tailwindcss')?.settings?.['better-tailwindcss'],
      ).toBeUndefined();
    });

    it('assigns settings to `better-tailwindcss` settings property', async () => {
      const configResult = await computeEslintConfig('betterTailwind', {
        un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}},
      });

      expect(
        configResult.getConfigByUnPostfix('better-tailwindcss')?.settings?.['better-tailwindcss'],
      ).toStrictEqual(TW3_SETTINGS);
    });

    it('warns when enabled without `settings` (Tailwind 3 needs `tailwindConfig`)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      await computeEslintConfig('betterTailwind');

      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        "[betterTailwind] You haven't specified `plugins['better-tailwindcss'].settings.tailwindConfig`",
      );
    });

    it('warns when enabled without `settings` (Tailwind 4 needs `entryPoint`)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      await computeEslintConfig({betterTailwind: {tailwindVersion: 4}});

      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        "[betterTailwind] You haven't specified `plugins['better-tailwindcss'].settings.entryPoint`",
      );
    });

    it('does not warn when `settings.tailwindConfig` is provided (Tailwind 3)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      await computeEslintConfig('betterTailwind', {
        un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}},
      });

      expect(stderrSpy.mock.calls).toBeEmpty();
    });

    it('does not warn when `settings.entryPoint` is provided (Tailwind 4)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      await computeEslintConfig(
        {betterTailwind: {tailwindVersion: 4}},
        {un: {plugins: {'better-tailwindcss': {settings: TW4_SETTINGS}}}},
      );

      expect(stderrSpy.mock.calls).toBeEmpty();
    });
  });

  describe('option: `classOrder`', () => {
    it('enables `better-tailwindcss/enforce-consistent-class-order` rule with "official" order by default', async () => {
      const configResult = await computeEslintConfig('betterTailwind');

      expect(
        configResult.getRuleEntry(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-class-order',
        ),
      ).toMatchInlineSnapshot('[1, {"order": "official"}]');
    });

    it('enables `better-tailwindcss/enforce-consistent-class-order` rule with "official" order when set to `true`', async () => {
      const configResult = await computeEslintConfig({betterTailwind: {classOrder: true}});

      expect(
        configResult.getRuleEntry(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-class-order',
        ),
      ).toMatchInlineSnapshot('[1, {"order": "official"}]');
    });

    it('enables `better-tailwindcss/enforce-consistent-class-order` rule with custom order when set to string', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {classOrder: 'asc'},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntry(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-class-order',
        ),
      ).toMatchInlineSnapshot('[1, {"order": "asc"}]');
    });

    it('disables `better-tailwindcss/enforce-consistent-class-order` rule when set to `false`', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {classOrder: false},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-class-order',
        ),
      ).toBe(0);
    });
  });

  describe('option: `restrictedClasses`', () => {
    it('disables `better-tailwindcss/no-restricted-classes` rule by default', async () => {
      const configResult = await computeEslintConfig('betterTailwind');

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/no-restricted-classes',
        ),
      ).toBe(0);
    });

    it('enables `better-tailwindcss/no-restricted-classes` rule with list when set', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {
            restrictedClasses: ['flex', 'block'],
          },
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntry('better-tailwindcss', 'better-tailwindcss/no-restricted-classes'),
      ).toMatchInlineSnapshot('[2, {"restrict": ["flex", "block"]}]');
    });

    it('sets the messages in `better-tailwindcss/no-restricted-classes` rule when provided as object', async () => {
      const MESSAGE = 'Use `grid` instead';

      const configResult = await computeEslintConfig(
        {betterTailwind: {restrictedClasses: {flex: MESSAGE, block: true, hidden: false}}},
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntryOptions(
          'better-tailwindcss',
          'better-tailwindcss/no-restricted-classes',
        ),
      ).toStrictEqual([{restrict: [{pattern: 'flex', message: MESSAGE}, 'block']}]);
    });

    it('disables `better-tailwindcss/no-restricted-classes` rule when an object has no enabled classes', async () => {
      const configResult = await computeEslintConfig(
        {betterTailwind: {restrictedClasses: {flex: false}}},
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/no-restricted-classes',
        ),
      ).toBe(0);
    });
  });

  describe('option: `breakUpClassesIntoMultipleLines`', () => {
    it('disables `better-tailwindcss/enforce-consistent-line-wrapping` rule by default', async () => {
      const configResult = await computeEslintConfig('betterTailwind');

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-line-wrapping',
        ),
      ).toBe(0);
    });

    it('enables `better-tailwindcss/enforce-consistent-line-wrapping` rule when set', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {
            breakUpClassesIntoMultipleLines: {printWidth: 80},
          },
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntry(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-line-wrapping',
        ),
      ).toMatchInlineSnapshot('[1, {"printWidth": 80}]');
    });
  });

  describe('option: `tailwindVersion`', () => {
    it('uses the detected Tailwind version (`tailwindcss@3` is installed) when option is not set', async () => {
      const configResult = await computeEslintConfig('betterTailwind', {
        un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}},
      });

      expect(configResult.getRuleSeverities('better-tailwindcss')).toMatchObject({
        'better-tailwindcss/enforce-shorthand-classes': 2,
        'better-tailwindcss/enforce-canonical-classes': 0,
      });
    });

    it('applies Tailwind v4-specific rules when set to 4', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {tailwindVersion: 4},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW4_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-canonical-classes',
        ),
      ).toBe(2);
      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-shorthand-classes',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-important-position',
        ),
      ).toBe(0);
    });

    it('does not apply Tailwind v4-specific rules when set to 3', async () => {
      const configResult = await computeEslintConfig(
        {
          betterTailwind: {tailwindVersion: 3},
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-canonical-classes',
        ),
      ).toBe(0);
      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-shorthand-classes',
        ),
      ).toBe(2);
      expect(
        configResult.getRuleEntrySeverity(
          'better-tailwindcss',
          'better-tailwindcss/enforce-consistent-important-position',
        ),
      ).toBe(2);
    });

    it('warns when set to 4 but `settings.entryPoint` is not specified', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write');

      await computeEslintConfig(
        {
          betterTailwind: {
            tailwindVersion: 4,
          },
        },
        {
          un: {
            plugins: {
              'better-tailwindcss': {settings: {tailwindConfig: '/path/to/tailwind.config.js'}},
            },
          },
        },
      );

      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        "[betterTailwind] You haven't specified `plugins['better-tailwindcss'].settings.entryPoint`",
      );
    });

    it('warns when set to an unsupported version (below 3)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write');

      await computeEslintConfig(
        {
          betterTailwind: {
            tailwindVersion:
              // eslint-disable-next-line un/no-type-assertion -- An unsupported version
              2 as 4,
          },
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        'not supported by `eslint-plugin-better-tailwindcss`',
      );
    });

    it('warns when set to an unsupported version (above 4)', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write');

      await computeEslintConfig(
        {
          betterTailwind: {
            tailwindVersion:
              // eslint-disable-next-line un/no-type-assertion -- An unsupported version
              5 as 4,
          },
        },
        {un: {plugins: {'better-tailwindcss': {settings: TW3_SETTINGS}}}},
      );

      expect(String(stderrSpy.mock.calls[0]?.[0])).toContain(
        'not supported by `eslint-plugin-better-tailwindcss`',
      );
    });
  });
});
