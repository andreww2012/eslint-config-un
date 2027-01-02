import {createRequire} from 'node:module';
import path from 'node:path';
import {createTypeScriptImportResolver} from 'eslint-import-resolver-typescript';
import {detect as detectPackageManager} from 'package-manager-detector/detect';
import {TESTS_CONFIG_DEFAULT_FILES} from '#src/configs/shared';
import {
  GLOB_CONFIG_FILES,
  GLOB_MARKDOWN_ALL_CODE_BLOCKS,
  GLOB_MD_X_CODE_BLOCKS,
} from '#src/constants';
import type {ReturnTypeAwaited} from '#src/types';

vi.mock(import('package-manager-detector/detect'), {spy: true});

// The mock keeps the real resolver, but lets us see the options it was built with
vi.mock(import('eslint-import-resolver-typescript'), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    createTypeScriptImportResolver: vi.fn<typeof createTypeScriptImportResolver>(
      original.createTypeScriptImportResolver,
    ),
  };
});

describe('basic tests', () => {
  it('creates `import` eslint config and loads `import` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('import');

    const config = configResult.getConfigByUnPostfix('import');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(1);
    expect(ignores).not.toIncludeAnyMembers([GLOB_MD_X_CODE_BLOCKS, GLOB_MARKDOWN_ALL_CODE_BLOCKS]);

    expect(configResult.getLoadedPlugin('import')).toBeDefined();
  });

  it('does not create `import` eslint config and does not load `import` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({import: false});

    expect(configResult.getConfigByUnPostfix('import')).toBeUndefined();
    expect(configResult.getLoadedPlugin('import')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `import` eslint config', async () => {
      await expectConfigState({}, 'import', false);
    });

    it('creates `import` eslint config if explicitly enabled', async () => {
      await expectConfigState('import', 'import', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `import` eslint config by default', async () => {
      await expectConfigState({}, 'import', true, 'default');
    });

    it('creates `import` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('import', 'import', ['import', true], 'default');
    });

    it('does not create `import` eslint config if explicitly disabled', async () => {
      await expectConfigState({import: false}, 'import', false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `import` eslint config', async () => {
      await expectConfigState({}, 'import', true, 'misc-enabled');
    });

    it('creates `import` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('import', 'import', ['import', true], 'misc-enabled');
    });

    it('does not create `import` eslint config if explicitly disabled', async () => {
      await expectConfigState({import: false}, 'import', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  jsconfigAlias: 'jsconfig/src/alias-import.js',
  jsconfigWithMissingBase: 'jsconfig-with-missing-base/generated-module-import.js',
  defaultExport: 'default-export.js',
  relativeImportWithExtension: 'relative-import-with-extension.js',
  tsImportValid: 'ts-import-valid.ts',
  virtualModuleImports: 'virtual-module-imports.js',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('import');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('import')).toMatchObject({
      'import/no-default-export': 2,
      'import/no-deprecated': 1,
      'import/no-amd': 0,
    });
  });

  it('`import/no-default-export` rule fires on a file with a default export', async () => {
    const results = await testEslintConfig('import', FIXTURES.defaultExport, import.meta.dirname);

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.defaultExport,
      'import/no-default-export',
    );

    expect(error?.message).toMatchInlineSnapshot('"Prefer named exports."');
  });

  describe('typescript resolver', () => {
    it('does not report `import/no-unresolved` for a valid `.ts` import when typescript is enabled', async () => {
      const results = await testEslintConfig(
        {import: true, ts: true},
        FIXTURES.tsImportValid,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.tsImportValid,
        'import/no-unresolved',
      );

      expect(error).toBeUndefined();
    });

    it('includes `eslint-import-resolver-typescript` in `resolver-next` settings when typescript is enabled', async () => {
      const configResult = await computeEslintConfig({import: true, ts: true});

      const resolvers =
        configResult.getConfigByUnPostfix('import')?.settings?.['import-x/resolver-next'];

      expect(resolvers).toIncludeAllMembers([
        expect.objectContaining({name: 'eslint-import-resolver-typescript'}),
      ]);
      expect(resolvers).toHaveLength(2); // Should still include node resolver
    });

    it('makes the plugin parse TS files with `@typescript-eslint/parser` resolved from this package when typescript is enabled', async () => {
      const configResult = await computeEslintConfig({import: true, ts: true});

      expect(
        Object.keys(
          configResult.getConfigByUnPostfix('import')?.settings?.['import-x/parsers'] || {},
        ),
      ).toStrictEqual([createRequire(import.meta.url).resolve('@typescript-eslint/parser')]);
    });

    it('does not include typescript resolver in `resolver-next` settings when typescript is disabled', async () => {
      const configResult = await computeEslintConfig('import');

      const resolvers =
        configResult.getConfigByUnPostfix('import')?.settings?.['import-x/resolver-next'];

      expect(resolvers).not.toIncludeAnyMembers([
        expect.objectContaining({name: 'eslint-import-resolver-typescript'}),
      ]);
      expect(resolvers).toHaveLength(1); // Should still include node resolver
    });
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `import` eslint config', async () => {
      const FILES = ['src/**/*.ts'] as const;

      const configResult = await computeEslintConfig({import: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('import')?.files).toStrictEqual(FILES);
    });

    it('disables `import` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({import: {files: []}});

      expect(configResult.getConfigByUnPostfix('import')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `import` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({import: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('import')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `import` eslint config', async () => {
    const configResult = await computeEslintConfig({
      import: {
        overrides: {'import/no-default-export': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('import', 'import/no-default-export')).toBe(0);
    expect(configResult.getRuleEntrySeverity('import', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `extraneousDependenciesCheck`', () => {
    it('enables `import/no-extraneous-dependencies` rule and allows dev dependencies by default', async () => {
      const configResult = await computeEslintConfig('import');

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": true}]');
    });

    it('flags dev dependencies outside of the test and config files by default when `mode` is `lib`', async () => {
      const configResult = await computeEslintConfig('import', {un: {mode: 'lib'}});

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot(
        '[2, {"devDependencies": ["**/*[._-]spec.?([cm])[jt]s?(x)", "**/*.test.?([cm])[jt]s?(x)", "**/__test?(s)__/**/*.?([cm])[jt]s?(x)", "**/*.{bench,benchmark}.?([cm])[jt]s?(x)", "**/*.cy.?([cm])[jt]s?(x)", "**/*.{stories,story}.?([cm])[jt]s?(x)", "**/*.config.?([cm])[jt]s?(x)", "**/.*rc.?([cm])[jt]s?(x)"]}]',
      );
    });

    const IGNORE_PATTERNS = ['**/test/**', '**/spec/**'] as const;

    it('respects the `files` of `tests` config in the default ignore patterns when `mode` is `lib`', async () => {
      const configResult = await computeEslintConfig(
        {import: true, tests: {files: IGNORE_PATTERNS}},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: [...IGNORE_PATTERNS, ...GLOB_CONFIG_FILES]}]);
    });

    it('respects the `files` of `tests` config set to a string in the default ignore patterns when `mode` is `lib`', async () => {
      const FILE = 'tests/**';

      const configResult = await computeEslintConfig(
        {import: true, tests: FILE},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: [FILE, ...GLOB_CONFIG_FILES]}]);
    });

    it('uses the default value when option is `true`', async () => {
      const configResult = await computeEslintConfig(
        {import: {extraneousDependenciesCheck: true}},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: [...TESTS_CONFIG_DEFAULT_FILES, ...GLOB_CONFIG_FILES]}]);
    });

    it('disables `import/no-extraneous-dependencies` rule when option is `false`', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: false},
      });

      expect(configResult.getRuleEntrySeverity('import', 'import/no-extraneous-dependencies')).toBe(
        0,
      );
    });

    it('allows dev dependencies when `checkDevDependencies` is not set', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {}},
      });

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": true}]');
    });

    it('allows dev dependencies when `checkDevDependencies` is `false`', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {checkDevDependencies: false}},
      });

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": true}]');
    });

    it('flags dev dependencies everywhere when `checkDevDependencies` is `true`', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {checkDevDependencies: true}},
      });

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": false}]');
    });

    it('exempts `ignorePatterns` from the dev dependencies check', async () => {
      const configResult = await computeEslintConfig({
        import: {
          extraneousDependenciesCheck: {
            checkDevDependencies: {ignorePatterns: [...IGNORE_PATTERNS]},
          },
        },
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: IGNORE_PATTERNS}]);
    });

    it.each([undefined, 'lib'] as const)(
      'merges `ignorePatterns` with the default ones when provided as object and `mode` is `%s`',
      async (mode) => {
        const [removedPattern, ...restDefaultPatterns] = TESTS_CONFIG_DEFAULT_FILES;

        const configResult = await computeEslintConfig(
          {
            import: {
              extraneousDependenciesCheck: {
                checkDevDependencies: {
                  ignorePatterns: {[String(removedPattern)]: false, [IGNORE_PATTERNS[0]]: true},
                },
              },
            },
          },
          {un: {mode}},
        );

        expect(
          configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
        ).toStrictEqual([
          {devDependencies: [...restDefaultPatterns, ...GLOB_CONFIG_FILES, IGNORE_PATTERNS[0]]},
        ]);
      },
    );

    it('does not merge `ignorePatterns` with the default ones when `mode` is `lib`', async () => {
      const configResult = await computeEslintConfig(
        {
          import: {
            extraneousDependenciesCheck: {
              checkDevDependencies: {ignorePatterns: [...IGNORE_PATTERNS]},
            },
          },
        },
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: IGNORE_PATTERNS}]);
    });

    it('allows dev dependencies when `checkDevDependencies` is `false` and `mode` is `lib`', async () => {
      const configResult = await computeEslintConfig(
        {import: {extraneousDependenciesCheck: {checkDevDependencies: false}}},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": true}]');
    });

    const WHITELIST = ['my-bundled-lib', 'another-lib'] as const;

    it('never reports the whitelisted packages', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {whitelist: [...WHITELIST]}},
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: true, whitelist: WHITELIST}]);
    });

    const PACKAGE_DIRECTORIES = ['.', 'packages/my-package'] as const;

    it('looks up the dependencies in the given directory when `packageDir` is a string', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {packageDir: PACKAGE_DIRECTORIES[0]}},
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: true, packageDir: [PACKAGE_DIRECTORIES[0]]}]);
    });

    it('looks up the dependencies in all the given directories when `packageDir` is an array', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {packageDir: [...PACKAGE_DIRECTORIES]}},
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: true, packageDir: PACKAGE_DIRECTORIES}]);
    });

    it('does not set `packageDir` rule option when the option is an empty array', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: {packageDir: []}},
      });

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('[2, {"devDependencies": true}]');
    });

    it('merges the object form with the default value', async () => {
      const configResult = await computeEslintConfig(
        {import: {extraneousDependenciesCheck: {whitelist: [...WHITELIST]}}},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([
        {
          devDependencies: [...TESTS_CONFIG_DEFAULT_FILES, ...GLOB_CONFIG_FILES],
          whitelist: WHITELIST,
        },
      ]);
    });

    it('passes the rule options as-is when an array is provided', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: [{includeTypes: true, whitelist: [...WHITELIST]}]},
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{includeTypes: true, whitelist: WHITELIST}]);
    });

    it('does not pass any rule options when an empty array is provided', async () => {
      const configResult = await computeEslintConfig({
        import: {extraneousDependenciesCheck: []},
      });

      expect(
        configResult.getRuleEntry('import', 'import/no-extraneous-dependencies'),
      ).toMatchInlineSnapshot('2');
    });

    it('passes the default ignore patterns to the function form', async () => {
      const configResult = await computeEslintConfig({
        import: {
          extraneousDependenciesCheck: (defaultIgnorePatterns) => [
            {devDependencies: defaultIgnorePatterns},
          ],
        },
      });

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([{devDependencies: [...TESTS_CONFIG_DEFAULT_FILES, ...GLOB_CONFIG_FILES]}]);
    });

    it('merges the value returned by the function form with the default value', async () => {
      const configResult = await computeEslintConfig(
        {import: {extraneousDependenciesCheck: () => ({whitelist: [...WHITELIST]})}},
        {un: {mode: 'lib'}},
      );

      expect(
        configResult.getRuleEntryOptions('import', 'import/no-extraneous-dependencies'),
      ).toStrictEqual([
        {
          devDependencies: [...TESTS_CONFIG_DEFAULT_FILES, ...GLOB_CONFIG_FILES],
          whitelist: WHITELIST,
        },
      ]);
    });
  });

  describe('option: `isTypescriptEnabled`', () => {
    const RULES_DISABLED_WITH_TYPESCRIPT = [
      'import/default',
      'import/named',
      'import/namespace',
      'import/no-deprecated',
    ] as const;

    const getSeverities = (configResult: ReturnTypeAwaited<typeof computeEslintConfig>) =>
      RULES_DISABLED_WITH_TYPESCRIPT.map((ruleName) =>
        configResult.getRuleEntrySeverity('import', ruleName),
      );

    it('enables `import/{default,named,namespace,no-deprecated}` rules by default', async () => {
      expect(getSeverities(await computeEslintConfig('import'))).toStrictEqual([2, 2, 2, 1]);
    });

    it('disables `import/{default,named,namespace,no-deprecated}` rules when set to `true`', async () => {
      expect(
        getSeverities(await computeEslintConfig({import: {isTypescriptEnabled: true}})),
      ).toStrictEqual([0, 0, 0, 0]);
    });

    it('disables `import/{default,named,namespace,no-deprecated}` rules when set to implicitly `true` (`ts` config is enabled)', async () => {
      expect(getSeverities(await computeEslintConfig({import: true, ts: true}))).toStrictEqual([
        0, 0, 0, 0,
      ]);
    });
  });

  describe('option: `importPatternsToIgnoreWhenTryingToResolve`', () => {
    it('does not add `ignore` to `import/no-unresolved` rule options by default', async () => {
      const configResult = await computeEslintConfig('import');

      expect(configResult.getRuleEntry('import', 'import/no-unresolved')).toMatchInlineSnapshot(
        '[2, {}]',
      );
    });

    it('adds `ignore` to `import/no-unresolved` rule when provided as string', async () => {
      const PATTERN = 'virtual:*';

      const configResult = await computeEslintConfig({
        import: {importPatternsToIgnoreWhenTryingToResolve: PATTERN},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
        {ignore: [PATTERN]},
      ]);
    });

    it('adds `ignore` to `import/no-unresolved` rule when provided as array', async () => {
      const PATTERNS = ['virtual:*', 'bun:*'] as const;

      const configResult = await computeEslintConfig({
        import: {importPatternsToIgnoreWhenTryingToResolve: [...PATTERNS]},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
        {ignore: PATTERNS},
      ]);
    });

    it('adds `ignore` to `import/no-unresolved` rule when provided as object', async () => {
      const configResult = await computeEslintConfig({
        import: {importPatternsToIgnoreWhenTryingToResolve: {'virtual:*': true, 'bun:*': false}},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
        {ignore: ['virtual:*']},
      ]);
    });

    describe('virtual modules', () => {
      it.each([
        ['astro', ['^astro:']],
        ['@types/bun', ['^bun(:|$)']],
        ['bun-types', ['^bun(:|$)']],
        ['@sveltejs/kit', [String.raw`^\$(app|env)/`, String.raw`^\$service-worker$`]],
      ] as const)(
        'adds the virtual modules to `ignore` of `import/no-unresolved` rule when `%s` is installed',
        async (packageName, patterns) => {
          addInstalledPackages({[packageName]: '1.0.0'});

          const configResult = await computeEslintConfig('import');

          expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
            {ignore: patterns},
          ]);
        },
      );

      it('adds the virtual modules of Bun to `ignore` of `import/no-unresolved` rule when `bun` is the package manager', async () => {
        vi.mocked(detectPackageManager).mockResolvedValueOnce({name: 'bun', agent: 'bun'});

        const configResult = await computeEslintConfig('import');

        expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
          {ignore: ['^bun(:|$)']},
        ]);
      });

      it('puts the virtual modules before the user-provided patterns', async () => {
        addInstalledPackages({astro: '5.0.0'});

        const configResult = await computeEslintConfig({
          import: {importPatternsToIgnoreWhenTryingToResolve: 'virtual:*'},
        });

        expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
          {ignore: ['^astro:', 'virtual:*']},
        ]);
      });

      it('does not ignore the virtual modules whose pattern is set to `false`', async () => {
        addInstalledPackages({astro: '5.0.0', '@types/bun': '1.2.0'});

        const configResult = await computeEslintConfig({
          import: {importPatternsToIgnoreWhenTryingToResolve: {'^astro:': false}},
        });

        expect(configResult.getRuleEntryOptions('import', 'import/no-unresolved')).toStrictEqual([
          {ignore: ['^bun(:|$)']},
        ]);
      });

      it('`import/no-unresolved` rule fires on the virtual modules of Astro, Bun and SvelteKit when none of them is detected', async () => {
        const results = await testEslintConfig(
          'import',
          FIXTURES.virtualModuleImports,
          import.meta.dirname,
        );

        expect(
          findLintMessageFromLintResults(
            results,
            FIXTURES.virtualModuleImports,
            'import/no-unresolved',
            {all: true},
          ),
        ).toHaveLength(3);
      });

      it('`import/no-unresolved` rule does not fire on the virtual modules of Astro, Bun and SvelteKit when they are detected', async () => {
        addInstalledPackages({'@sveltejs/kit': '2.27.0', '@types/bun': '1.2.0', astro: '5.0.0'});

        const results = await testEslintConfig(
          'import',
          FIXTURES.virtualModuleImports,
          import.meta.dirname,
        );

        expect(
          findLintMessageFromLintResults(
            results,
            FIXTURES.virtualModuleImports,
            'import/no-unresolved',
          ),
        ).toBeUndefined();
      });
    });
  });

  describe('option: `requireModuleExtensions`', () => {
    it('disables `import/extensions` rule by default', async () => {
      const configResult = await computeEslintConfig('import');

      expect(configResult.getRuleEntrySeverity('import', 'import/extensions')).toBe(0);
    });

    it('enables `import/extensions` rule for all JS/TS extensions when set to `true`', async () => {
      const configResult = await computeEslintConfig({
        import: {requireModuleExtensions: true},
      });

      expect(configResult.getRuleEntry('import', 'import/extensions')).toMatchInlineSnapshot(
        '[2, "ignorePackages", {"checkTypeImports": true, "pattern": {"cjs": "always", "cts": "always", "js": "always", "jsx": "always", "mjs": "always", "mts": "always", "ts": "always", "tsx": "always"}}]',
      );
    });

    it('enables `import/extensions` with `*` key controlling default when `requireModuleExtensions` is object with `*`', async () => {
      const OPTIONS = {'*': 'always', ts: 'never'} as const;

      const configResult = await computeEslintConfig({
        import: {requireModuleExtensions: OPTIONS},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/extensions')).toStrictEqual([
        'always',
        {checkTypeImports: true, pattern: OPTIONS},
      ]);
    });

    it('enables `import/extensions` with `ignorePackages` default when `requireModuleExtensions` is object without `*`', async () => {
      const configResult = await computeEslintConfig({
        import: {requireModuleExtensions: {ts: 'never'}},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/extensions')).toStrictEqual([
        'ignorePackages',
        {checkTypeImports: true, pattern: {ts: 'never'}},
      ]);
    });

    it('`import/extensions` rule fires on an extension set to `never` when `requireModuleExtensions` is object', async () => {
      const results = await testEslintConfig(
        {import: {requireModuleExtensions: {js: 'never'}}},
        FIXTURES.relativeImportWithExtension,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.relativeImportWithExtension,
        'import/extensions',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"Unexpected use of file extension "js" for "./default-export.js""',
      );
    });
  });

  describe('option: `noDuplicatesOptions`', () => {
    it('uses default `import/no-duplicates` rule options by default', async () => {
      const configResult = await computeEslintConfig('import');

      expect(configResult.getRuleEntry('import', 'import/no-duplicates')).toMatchInlineSnapshot(
        '[2, {"prefer-inline": true}]',
      );
    });

    it('merges provided options into `import/no-duplicates` rule', async () => {
      const OPTIONS = {considerQueryString: true} as const;

      const configResult = await computeEslintConfig({
        import: {noDuplicatesOptions: OPTIONS},
      });

      expect(configResult.getRuleEntryOptions('import', 'import/no-duplicates')).toStrictEqual([
        {...OPTIONS, 'prefer-inline': true},
      ]);
    });
  });

  describe('option: `tsResolverOptions`', () => {
    it('builds the typescript resolver without options when option is not set', async () => {
      await computeEslintConfig({import: true, ts: true});

      expect(vi.mocked(createTypeScriptImportResolver)).toHaveBeenLastCalledWith(undefined);
    });

    it('passes user-provided options to the typescript resolver', async () => {
      const TS_RESOLVER_OPTIONS = {alwaysTryTypes: false} as const;

      await computeEslintConfig({
        import: {tsResolverOptions: TS_RESOLVER_OPTIONS},
        ts: true,
      });

      expect(vi.mocked(createTypeScriptImportResolver)).toHaveBeenLastCalledWith(
        TS_RESOLVER_OPTIONS,
      );
    });

    it('points the typescript resolver at `tsconfig.json` in `dirname` if it is set', async () => {
      await computeEslintConfig(
        {import: {tsResolverOptions: {alwaysTryTypes: false}}, ts: true},
        {un: {dirname: '/project'}},
      );

      expect(vi.mocked(createTypeScriptImportResolver)).toHaveBeenLastCalledWith({
        tsconfig: {configFile: path.resolve('/project/tsconfig.json')},
        alwaysTryTypes: false,
      });
    });

    it.each([{project: 'packages/*'}, {tsconfig: {configFile: 'tsconfig.app.json'}}] as const)(
      'does not use `dirname` when option is `%j`',
      async (tsResolverOptions) => {
        await computeEslintConfig(
          {import: {tsResolverOptions}, ts: true},
          {un: {dirname: '/project'}},
        );

        expect(vi.mocked(createTypeScriptImportResolver)).toHaveBeenLastCalledWith(
          tsResolverOptions,
        );
      },
    );

    it.each([
      [undefined, ['@/missing.js', '@/value.js']],
      [path.join(import.meta.dirname, 'fixtures/jsconfig'), ['@/missing.js']],
    ])(
      'resolves the path aliases of `jsconfig.json` from the project directory (%s) when the `ts` config is disabled',
      async (dirname, unresolvedPaths) => {
        const results = await testEslintConfig('import', FIXTURES.jsconfigAlias, {
          searchFixturesRelativeToPath: import.meta.dirname,
          un: {dirname},
        });

        expect(
          findLintMessageFromLintResults(results, FIXTURES.jsconfigAlias, 'import/no-unresolved', {
            all: true,
          }).map(({message}) => message),
        ).toStrictEqual(
          unresolvedPaths.map((importPath) => `Unable to resolve path to module '${importPath}'.`),
        );
      },
    );

    it('resolves the path aliases of the files in `project` when the `ts` config is disabled', async () => {
      const results = await testEslintConfig(
        {
          import: {
            tsResolverOptions: {
              project: path.join(import.meta.dirname, 'fixtures/jsconfig/jsconfig.json'),
            },
          },
        },
        FIXTURES.jsconfigAlias,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.jsconfigAlias, 'import/no-unresolved', {
          all: true,
        }).map(({message}) => message),
      ).toStrictEqual(["Unable to resolve path to module '@/missing.js'."]);
    });

    it('uses `jsconfig.json` from the project directory if there is no `tsconfig.json` when the `ts` config is enabled', async () => {
      const results = await testEslintConfig(
        {import: true, ts: {configTypeAware: false}},
        FIXTURES.jsconfigAlias,
        {
          searchFixturesRelativeToPath: import.meta.dirname,
          un: {dirname: path.join(import.meta.dirname, 'fixtures/jsconfig')},
        },
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.jsconfigAlias, 'import/no-unresolved', {
          all: true,
        }).map(({message}) => message),
      ).toStrictEqual(["Unable to resolve path to module '@/missing.js'."]);
    });

    it('only reports the unresolved import when `extends` of `jsconfig.json` points to a missing file', async () => {
      const [lintResult] = await testEslintConfig('import', FIXTURES.jsconfigWithMissingBase, {
        searchFixturesRelativeToPath: import.meta.dirname,
        un: {dirname: path.join(import.meta.dirname, 'fixtures/jsconfig-with-missing-base')},
      });

      expect(lintResult?.messages.map(({ruleId}) => ruleId)).toStrictEqual([
        'import/no-unresolved',
      ]);
    });

    it('does not build the typescript resolver when the `ts` config is disabled', async () => {
      await computeEslintConfig({import: true, ts: false});

      expect(vi.mocked(createTypeScriptImportResolver)).not.toHaveBeenCalled();
    });
  });

  describe('option: `settings`', () => {
    it('does not add user settings to `import` config by default', async () => {
      const configResult = await computeEslintConfig('import');
      const config = configResult.getConfigByUnPostfix('import');

      expect(config?.settings?.['import-x/extensions']).toBeUndefined();
    });

    it('adds user-provided settings to `import` config with `import-x/` prefix', async () => {
      const EXTENSIONS = ['.ts', '.tsx', '.js'] as const;

      const configResult = await computeEslintConfig('import', {
        un: {plugins: {import: {settings: {extensions: EXTENSIONS}}}},
      });

      expect(
        configResult.getConfigByUnPostfix('import')?.settings?.['import-x/extensions'],
      ).toStrictEqual(EXTENSIONS);
    });
  });
});
