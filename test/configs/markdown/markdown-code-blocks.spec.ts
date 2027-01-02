const FIXTURES = {
  codeBlocksWithComponentAndOverloads: 'code-blocks-with-component-and-overloads.md',
  mdxCodeBlocksWithComponentAndOverloads: 'code-blocks-with-component-and-overloads.mdx',
  codeBlockWithConsoleCall: 'code-block-with-console-call.md',
  codeBlocksWithDisableDirectives: 'code-blocks-with-disable-directives.md',
  nestedMarkdownCodeBlock: 'nested-markdown-code-block.md',
  yamlCodeBlock: 'yaml-code-block.md',
} as const;

describe('markdown: sub config `codeBlocks`', () => {
  describe('basic tests', () => {
    it('creates `markdown/{setup/code-blocks-processor,code-blocks}` eslint configs by default', async () => {
      const configResult = await computeEslintConfig('markdown');

      const processorConfig = configResult.getConfigByUnPostfix('markdown/code-blocks-processor');

      expect(processorConfig?.processor).toBeDefined();
      expect(processorConfig?.files).toMatchInlineSnapshot('["**/*.md"]');

      const config = configResult.getConfigByUnPostfix('markdown/code-blocks');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot(
        '["**/*.md/**/*.?([cm])[jt]s?(x)", "**/*.md/**/*.md"]',
      );
      expect(config?.ignores).toBeUndefined();
    });

    it('creates `markdown/code-blocks` eslint config for the code blocks of the languages parsed by enabled Configs or `parsing` root option', async () => {
      const configResult = await computeEslintConfig(
        {markdown: true, yaml: true},
        {un: {parsing: {graphql: true}}},
      );

      expect(
        configResult.getConfigByUnPostfix('markdown/code-blocks')?.files,
      ).toMatchInlineSnapshot(
        '["**/*.md/**/*.?([cm])[jt]s?(x)", "**/*.md/**/*.{y?(a)ml,md,graphql,gql}"]',
      );
    });

    it('creates `markdown/code-blocks` eslint config for JSON code blocks if they are parsed by `jsonc` Config', async () => {
      const configResult = await computeEslintConfig({markdown: true, jsonc: true});

      expect(
        configResult.getConfigByUnPostfix('markdown/code-blocks')?.files,
      ).toMatchInlineSnapshot(
        '["**/*.md/**/*.?([cm])[jt]s?(x)", "**/*.md/**/*.{json,jsonc,json5,md}"]',
      );
    });

    it('does not parse code blocks of the languages without a parser set up', async () => {
      const results = await testEslintConfig(
        {markdown: true, js: true},
        FIXTURES.yamlCodeBlock,
        import.meta.dirname,
      );

      expect(results.flatMap(({messages}) => messages.filter(({fatal}) => fatal))).toStrictEqual(
        [],
      );
    });

    it('does not create `markdown/{setup/code-blocks-processor,code-blocks}` eslint configs when set to `false`', async () => {
      const configResult = await computeEslintConfig({markdown: {configCodeBlocks: false}});

      expect(configResult.getConfigByUnPostfix('markdown/code-blocks-processor')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('markdown/code-blocks')).toBeUndefined();
    });

    it('creates `markdown/{setup/code-blocks-processor,code-blocks}` eslint configs when set to `true`', async () => {
      const configResult = await computeEslintConfig({markdown: {configCodeBlocks: true}});

      expect(configResult.getConfigByUnPostfix('markdown/code-blocks-processor')).toBeDefined();
      expect(configResult.getConfigByUnPostfix('markdown/code-blocks')).toBeDefined();
    });

    it('creates `markdown/code-blocks` eslint config when set to an object', async () => {
      const configResult = await computeEslintConfig({markdown: {configCodeBlocks: {}}});

      expect(configResult.getConfigByUnPostfix('markdown/code-blocks')).toBeDefined();
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('markdown');

      expect(configResult.getRuleSeverities('markdown/code-blocks')).toMatchObject({
        'no-console': 0,
        'prefer-const': 0,
      });
    });

    it('`no-console` rule fires inside a fenced code block when re-enabled via `overrides`', async () => {
      const results = await testEslintConfig(
        {markdown: {configCodeBlocks: {overrides: {'no-console': 2}}}},
        FIXTURES.codeBlockWithConsoleCall,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.codeBlockWithConsoleCall,
        'no-console',
      );

      expect(error?.message).toMatchInlineSnapshot('"Unexpected console statement."');
    });

    it.each(['markdown', 'mdx'])(
      'does not report `html/lowercase`, `html/require-closing-tags`, `ts/adjacent-overload-signatures` and `ts/unified-signatures` in code blocks when `%s` config is enabled',
      async (configName) => {
        const results = await testEslintConfig(
          {html: true, [configName]: {configCodeBlocks: true}, ts: true},
          configName === 'mdx'
            ? FIXTURES.mdxCodeBlocksWithComponentAndOverloads
            : FIXTURES.codeBlocksWithComponentAndOverloads,
          import.meta.dirname,
        );

        const ruleIds = results[0]?.messages.map(({ruleId}) => ruleId);

        expect(ruleIds).not.toIncludeAnyMembers([
          null,
          'html/lowercase',
          'html/require-closing-tags',
          'ts/adjacent-overload-signatures',
          'ts/unified-signatures',
        ]);
      },
    );

    it('lints a nested Markdown code block without the rules misjudging a fragment of a document, like `markdown/heading-increment`', async () => {
      const results = await testEslintConfig(
        'markdown',
        FIXTURES.nestedMarkdownCodeBlock,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.nestedMarkdownCodeBlock,
          'markdown/heading-increment',
        ),
      ).toBeUndefined();

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.nestedMarkdownCodeBlock,
        'markdown/no-empty-links',
      );

      expect(error?.line).toBe(8);
      expect(error?.message).toMatchInlineSnapshot('"Unexpected empty link found."');
    });
  });

  // `no-console` is enabled by a raw extra config here, which wins over the `markdown/code-blocks`
  // config disabling it, so what is asserted is purely whether the code block was extracted
  describe('code blocks extraction', () => {
    const EXTRA_CONFIGS = [{name: 'test', rules: {'no-console': 2}}] as const;

    it('extracts fenced code blocks by default', async () => {
      const results = await testEslintConfig('markdown', FIXTURES.codeBlockWithConsoleCall, {
        searchFixturesRelativeToPath: import.meta.dirname,
        un: {extraConfigs: [...EXTRA_CONFIGS]},
      });

      expect(
        findLintMessageFromLintResults(results, FIXTURES.codeBlockWithConsoleCall, 'no-console'),
      ).toBeDefined();
    });

    it('does not extract fenced code blocks when set to `false`', async () => {
      const results = await testEslintConfig(
        {markdown: {configCodeBlocks: false}},
        FIXTURES.codeBlockWithConsoleCall,
        {
          searchFixturesRelativeToPath: import.meta.dirname,
          un: {extraConfigs: [...EXTRA_CONFIGS]},
        },
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.codeBlockWithConsoleCall, 'no-console'),
      ).toBeUndefined();
    });
  });

  describe('unused `eslint-disable` directives', () => {
    it('turns off `linterOptions.reportUnusedDisableDirectives` in `markdown/code-blocks-processor` eslint config', async () => {
      const configResult = await computeEslintConfig('markdown');

      expect(
        configResult.getConfigByUnPostfix('markdown/code-blocks-processor')?.linterOptions,
      ).toStrictEqual({reportUnusedDisableDirectives: 'off'});
    });

    it('reports a directive comment before a code block only if the directive is unused in the block', async () => {
      const results = await testEslintConfig(
        {markdown: {configCodeBlocks: {overrides: {eqeqeq: 2}}}},
        FIXTURES.codeBlocksWithDisableDirectives,
        {
          searchFixturesRelativeToPath: import.meta.dirname,
          un: {linterOptionsReportUnusedDisableDirectives: 'error'},
        },
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.codeBlocksWithDisableDirectives, 'eqeqeq'),
      ).toBeUndefined();
      expect(
        results.flatMap(({messages}) =>
          messages.filter(({ruleId}) => ruleId == null).map(({line, message}) => ({line, message})),
        ),
      ).toMatchInlineSnapshot(
        `[{"line": 11, "message": "Unused eslint-disable directive (no problems were reported from 'no-console')."}]`,
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `markdown/code-blocks-processor` eslint config', async () => {
        const FILES = ['docs/**/*.md'] as const;

        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks-processor')?.files,
        ).toStrictEqual(FILES);
      });

      it('does not apply user-provided `files` to `markdown/code-blocks` eslint config', async () => {
        const FILES = ['docs/**/*.md'] as const;

        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks')?.files,
        ).not.toIncludeAnyMembers(FILES);
      });

      it('disables both eslint configs when set to empty array', async () => {
        const configResult = await computeEslintConfig({markdown: {configCodeBlocks: {files: []}}});

        expect(configResult.getConfigByUnPostfix('markdown/code-blocks-processor')).toBeUndefined();
        expect(configResult.getConfigByUnPostfix('markdown/code-blocks')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `markdown/code-blocks-processor` eslint config and merges them with defaults', async () => {
        const IGNORES = ['CHANGELOG.md'] as const;

        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix(
          'markdown/code-blocks-processor',
        )?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });

    it('respects `overrides` and `overridesAny` in `markdown/code-blocks` eslint config', async () => {
      const configResult = await computeEslintConfig({
        markdown: {
          configCodeBlocks: {
            overrides: {'no-console': 2},
            overridesAny: {'prefer-const': 2},
          },
        },
      });

      expect(configResult.getRuleSeverities('markdown/code-blocks')).toMatchObject({
        'no-console': 2,
        'prefer-const': 2,
      });
    });
  });

  describe('options', () => {
    describe('option: `ignoredLanguages`', () => {
      it('does not create `markdown/code-blocks/ignore` eslint config by default', async () => {
        const configResult = await computeEslintConfig('markdown');

        expect(configResult.getConfigByUnPostfix('markdown/code-blocks/ignore')).toBeUndefined();
      });

      it('creates `markdown/code-blocks/ignore` global ignores eslint config when array is provided', async () => {
        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {ignoredLanguages: ['python', 'ruby']}},
        });

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks/ignore'),
        ).toMatchInlineSnapshot(
          '{"ignores": ["**/*.md/**/*.python", "**/*.md/**/*.ruby"], "name": "eslint-config-un/markdown/code-blocks/ignore"}',
        );
      });

      it('does not lint fenced code blocks in an ignored language', async () => {
        const results = await testEslintConfig(
          {markdown: {configCodeBlocks: {ignoredLanguages: ['js'], overrides: {'no-console': 2}}}},
          FIXTURES.codeBlockWithConsoleCall,
          import.meta.dirname,
        );

        expect(
          findLintMessageFromLintResults(results, FIXTURES.codeBlockWithConsoleCall, 'no-console'),
        ).toBeUndefined();
      });

      it('lints fenced code blocks in a language that is not ignored', async () => {
        const results = await testEslintConfig(
          {markdown: {configCodeBlocks: {ignoredLanguages: ['ts'], overrides: {'no-console': 2}}}},
          FIXTURES.codeBlockWithConsoleCall,
          import.meta.dirname,
        );

        expect(
          findLintMessageFromLintResults(results, FIXTURES.codeBlockWithConsoleCall, 'no-console'),
        ).toBeDefined();
      });
    });

    describe('option: `impliedStrictMode`', () => {
      it('sets `impliedStrict` to `true` in `markdown/code-blocks` `parserOptions` by default', async () => {
        const configResult = await computeEslintConfig('markdown');

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks')?.languageOptions?.[
            'parserOptions'
          ],
        ).toStrictEqual({ecmaFeatures: {impliedStrict: true}});
      });

      it('sets `impliedStrict` to `true` in `markdown/code-blocks` `parserOptions` when set to `true`', async () => {
        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {impliedStrictMode: true}},
        });

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks')?.languageOptions?.[
            'parserOptions'
          ],
        ).toStrictEqual({ecmaFeatures: {impliedStrict: true}});
      });

      it('sets `impliedStrict` to `false` in `markdown/code-blocks` `parserOptions` when set to `false`', async () => {
        const configResult = await computeEslintConfig({
          markdown: {configCodeBlocks: {impliedStrictMode: false}},
        });

        expect(
          configResult.getConfigByUnPostfix('markdown/code-blocks')?.languageOptions?.[
            'parserOptions'
          ],
        ).toStrictEqual({ecmaFeatures: {impliedStrict: false}});
      });
    });
  });

  describe('disabled rules in embedded code blocks', () => {
    it('disables default rules in `markdown/code-blocks` eslint config', async () => {
      const configResult = await computeEslintConfig('markdown');

      expect(configResult.getRuleEntrySeverity('markdown/code-blocks', 'no-console')).toBe(0);
      expect(configResult.getRuleEntrySeverity('markdown/code-blocks', 'prefer-const')).toBe(0);
    });

    it('does not disable a rule in `markdown/code-blocks` when excluded via `markdownCodeBlocksRules.doNotDisable`', async () => {
      const configResult = await computeEslintConfig('markdown', {
        un: {markdownCodeBlocksRules: {doNotDisable: {'no-console': true}}},
      });

      expect(configResult.getRuleEntry('markdown/code-blocks', 'no-console')).toBeUndefined();
    });

    it('additionally disables a rule in `markdown/code-blocks` when set via `markdownCodeBlocksRules.additionalDisabledRules`', async () => {
      const configResult = await computeEslintConfig('markdown', {
        un: {markdownCodeBlocksRules: {additionalDisabledRules: {'array-callback-return': true}}},
      });

      expect(
        configResult.getRuleEntrySeverity('markdown/code-blocks', 'array-callback-return'),
      ).toBe(0);
    });
  });
});
