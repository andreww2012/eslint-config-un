import {GLOB_ASTRO} from '#src/constants';

const FIXTURES = {
  astroCodeBlockWithConflictingSetDirectivesMd:
    'astro-code-block-with-conflicting-set-directives.md',
  componentWithClientScript: 'component-with-client-script.astro',
  divWithSetHtml: 'div-with-set-html.astro',
  frontmatterWithEarlyReturn: 'frontmatter-with-early-return.astro',
  frontmatterWithTopLevelAwait: 'published-package/frontmatter-with-top-level-await.astro',
} as const;

beforeEach(() => {
  addInstalledPackages({astro: '5.0.0'});
});

describe('basic tests', () => {
  it('creates `astro` and `parsing/astro` eslint configs and loads `astro` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('astro');

    expect(configResult.getConfigByUnPostfix('parsing/astro')).toBeDefined();
    expect(configResult.getConfigByUnPostfix('astro')).toBeDefined();

    expect(configResult.getLoadedPlugin('astro')).toBeDefined();
  });

  it('does not create `astro` and `parsing/astro` eslint configs and does not load `astro` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({astro: false});

    expect(configResult.getConfigByUnPostfix('parsing/astro')).toBeUndefined();
    expect(configResult.getConfigByUnPostfix('astro')).toBeUndefined();
    expect(configResult.getLoadedPlugin('astro')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `astro` and `parsing/astro` eslint configs', async () => {
      await expectConfigState({}, ['astro', 'parsing/astro'], false);
    });

    it('creates `astro` and `parsing/astro` eslint configs if explicitly enabled', async () => {
      await expectConfigState('astro', ['astro', 'parsing/astro'], true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `astro` and `parsing/astro` eslint configs by default (astro is installed)', async () => {
      await expectConfigState({}, ['astro', 'parsing/astro'], true, 'default');
    });

    it('creates `astro` and `parsing/astro` eslint configs and prints a warning if explicitly enabled', async () => {
      await expectConfigState('astro', ['astro', 'parsing/astro'], ['astro', true], 'default');
    });

    describe('`astro` package is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `astro` and `parsing/astro` eslint configs', async () => {
        await expectConfigState({}, ['astro', 'parsing/astro'], false, 'default');
      });

      it('creates `astro` and `parsing/astro` eslint configs if explicitly enabled', async () => {
        await expectConfigState('astro', ['astro', 'parsing/astro'], true, 'default');
      });

      it('does not create `astro` and `parsing/astro` eslint configs and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {astro: false},
          ['astro', 'parsing/astro'],
          ['astro', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('does not create `astro` and `parsing/astro` eslint configs when `astro` package is not installed', async () => {
      setInstalledPackages({});

      await expectConfigState({}, ['astro', 'parsing/astro'], false, 'misc-enabled');
    });

    it('creates `astro` and `parsing/astro` eslint configs (astro is installed)', async () => {
      await expectConfigState({}, ['astro', 'parsing/astro'], true, 'misc-enabled');
    });

    it('creates `astro` and `parsing/astro` eslint configs and prints a warning if explicitly enabled', async () => {
      await expectConfigState('astro', ['astro', 'parsing/astro'], ['astro', true], 'misc-enabled');
    });

    it('does not create `astro` and `parsing/astro` eslint configs if explicitly disabled', async () => {
      await expectConfigState({astro: false}, ['astro', 'parsing/astro'], false, 'misc-enabled');
    });
  });
});

describe('rules', async () => {
  const configResult = await computeEslintConfig('astro');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('astro')).toMatchObject({
      'astro/missing-client-only-directive-value': 2,
      'astro/no-unused-css-selector': 1,
      'astro/no-set-text-directive': 0,
    });
  });

  it('does not report top-level `await` in the frontmatter with `node/no-top-level-await` rule', async () => {
    const results = await testEslintConfig(
      {astro: true, node: true},
      FIXTURES.frontmatterWithTopLevelAwait,
      import.meta.dirname,
    );

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.frontmatterWithTopLevelAwait,
        'node/no-top-level-await',
      ),
    ).toBeUndefined();
  });

  it.each([
    {ts: {configTypeAware: true}, name: 'is type-aware'},
    {ts: {configTypeAware: false}, name: 'is not type-aware'},
    {ts: false, name: 'is disabled'},
  ])(
    'does not report an early `return` in the frontmatter with `consistent-return` and `ts/consistent-return` rules when `ts` config $name',
    async ({ts}) => {
      const [lintResult] = await testEslintConfig(
        {astro: true, js: true, ts},
        FIXTURES.frontmatterWithEarlyReturn,
        import.meta.dirname,
      );

      expect(lintResult?.messages.map(({ruleId}) => ruleId)).not.toIncludeAnyMembers([
        // `null` is for parsing errors
        null,
        'consistent-return',
        'ts/consistent-return',
      ]);
    },
  );

  it('lints client-side scripts as browser code without type information when `ts` config is enabled', async () => {
    const results = await testEslintConfig(
      {astro: true, ts: true, js: true, node: true, unicorn: true},
      FIXTURES.componentWithClientScript,
      import.meta.dirname,
    );

    const ruleIds = results[0]?.messages.map(({ruleId}) => ruleId);

    expect(ruleIds).toContain('no-var');
    expect(ruleIds).not.toIncludeAnyMembers([
      null,
      'node/no-unsupported-features/node-builtins',
      'unicorn/no-optional-chaining-on-undeclared-variable',
    ]);
  });

  it('does not let the parser warn about the project service when `ts` config is enabled', async () => {
    using consoleWarnSpy = vi.spyOn(console, 'warn').mockReturnValue();

    const results = await testEslintConfig(
      {astro: true, ts: true},
      FIXTURES.divWithSetHtml,
      import.meta.dirname,
    );

    expect(results[0]?.fatalErrorCount).toBe(0);
    expect(consoleWarnSpy.mock.calls.flat().join('\n')).not.toContain('projectService');
  });

  it('`astro/no-set-html-directive` rule fires on a file using `set:html`', async () => {
    const results = await testEslintConfig('astro', FIXTURES.divWithSetHtml, import.meta.dirname);

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.divWithSetHtml,
      'astro/no-set-html-directive',
    );

    expect(error?.message).toMatchInlineSnapshot('"`set:html` can lead to XSS attack."');
  });

  it('`astro/no-conflict-set-directives` rule fires on an Astro code block with conflicting set directives inside a .md file', async () => {
    const results = await testEslintConfig(
      {astro: true, markdown: true},
      FIXTURES.astroCodeBlockWithConflictingSetDirectivesMd,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.astroCodeBlockWithConflictingSetDirectivesMd,
      'astro/no-conflict-set-directives',
    );

    expect(error?.message).toMatchInlineSnapshot(`"'set:html' conflicts with 'set:text'."`);
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses implicit default `files` in `astro` eslint config', async () => {
      const configResult = await computeEslintConfig('astro');

      expect(configResult.getConfigByUnPostfix('astro')?.files).toMatchInlineSnapshot(
        '["**/*.astro"]',
      );
    });

    it('uses user-provided `files` in `astro` eslint config', async () => {
      const FILES = ['src/**/*.astro'] as const;

      const configResult = await computeEslintConfig({astro: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('astro')?.files).toStrictEqual(FILES);
    });

    it('disables `astro`, but keeps the astro files parsed when set to empty array', async () => {
      const configResult = await computeEslintConfig({astro: {files: []}});

      expect(configResult.getConfigByUnPostfix('astro')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('parsing/astro')).toBeDefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses implicit default `ignores` in `astro` eslint config', async () => {
      const configResult = await computeEslintConfig('astro');

      expect(configResult.getConfigByUnPostfix('astro')?.ignores).toMatchInlineSnapshot(
        '["**/*.css", "**/*.scss", "**/*.json", "**/*.jsonc", "**/*.json5", "**/*.y?(a)ml", "**/*.toml", "**/*.soml", "**/*.{mmd,mermaid}", "**/*.sql", "**/*.md", "**/*.htm?(l)", "**/*.mdx", "**/*.{graphql,gql}"]',
      );
    });

    it('uses user-provided `ignores` in `astro` eslint config', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({astro: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('astro')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `astro` eslint config', async () => {
    const configResult = await computeEslintConfig({
      astro: {
        overrides: {'astro/no-set-html-directive': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('astro', 'astro/no-set-html-directive')).toBe(0);
    expect(configResult.getRuleEntrySeverity('astro', 'no-console')).toBe(0);
  });
});

describe('`astro` and `ts` configs relationship', () => {
  it('`files` flow to `ts/{non-type-aware,type-aware}/setup` eslint configs if not explicitly specified', async () => {
    const configResult = await computeEslintConfig({astro: true, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).toIncludeAllMembers([
      GLOB_ASTRO,
    ]);
    expect(configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files).toIncludeAllMembers([
      GLOB_ASTRO,
    ]);
  });

  it('`files` flow to `ts/{non-type-aware,type-aware}/setup` eslint configs if explicitly specified', async () => {
    const FILES = ['src/**/*.astro'] as const;

    const configResult = await computeEslintConfig({astro: {files: FILES}, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).toIncludeAllMembers(FILES);
    expect(configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files).toIncludeAllMembers(
      FILES,
    );
  });

  it('empty `files` do not flow to `ts/{non-type-aware,type-aware}/setup` eslint configs', async () => {
    const configResult = await computeEslintConfig({astro: {files: []}, ts: true});

    expect(configResult.getConfigByUnPostfix('parsing/ts')?.files).not.toIncludeAnyMembers([
      GLOB_ASTRO,
    ]);
    expect(
      configResult.getConfigByUnPostfix('parsing/ts/type-aware')?.files,
    ).not.toIncludeAnyMembers([GLOB_ASTRO]);
  });
});
