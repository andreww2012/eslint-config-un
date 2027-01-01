import {detect as detectPackageManager} from 'package-manager-detector/detect';
import type {GetRuleOptions} from '#src/eslint/eslint-types';

vi.mock(import('package-manager-detector/detect'), {spy: true});

describe('basic tests', () => {
  it('creates `import-integrity` eslint config and loads `import-integrity` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('importIntegrity');

    const config = configResult.getConfigByUnPostfix('import-integrity');

    expect(config).toBeDefined();
    expect(config?.files).toBeUndefined();
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('import-integrity')).toBeDefined();
  });

  it('does not create `import-integrity` eslint config and does not load `import-integrity` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({importIntegrity: false});

    expect(configResult.getConfigByUnPostfix('import-integrity')).toBeUndefined();
    expect(configResult.getLoadedPlugin('import-integrity')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `import-integrity` eslint config', async () => {
      await expectConfigState({}, 'import-integrity', false);
    });

    it('creates `import-integrity` eslint config if explicitly enabled', async () => {
      await expectConfigState('importIntegrity', 'import-integrity', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('does not create `import-integrity` eslint config', async () => {
      await expectConfigState({}, 'import-integrity', false, 'default');
    });

    it('creates `import-integrity` eslint config if explicitly enabled', async () => {
      await expectConfigState('importIntegrity', 'import-integrity', true, 'default');
    });

    it('does not create `import-integrity` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState(
        {importIntegrity: false},
        'import-integrity',
        ['importIntegrity', false],
        'default',
      );
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('does not create `import-integrity` eslint config', async () => {
      await expectConfigState({}, 'import-integrity', false, 'misc-enabled');
    });

    it('creates `import-integrity` eslint config if explicitly enabled', async () => {
      await expectConfigState('importIntegrity', 'import-integrity', true, 'misc-enabled');
    });

    it('does not create `import-integrity` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState(
        {importIntegrity: false},
        'import-integrity',
        ['importIntegrity', false],
        'misc-enabled',
      );
    });
  });
});

const FIXTURES = {
  builtInModuleImports: 'built-in-module-imports.js',
  nodeImportWithoutNodeProtocolPrefix: 'node-import-without-node-protocol-prefix.js',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('importIntegrity');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('import-integrity')).toMatchObject({
      'import-integrity/no-cycle': 2,
      'import-integrity/no-unused-package-exports': 0,
    });
  });

  it('`import-integrity/require-node-prefix` rule fires on a file that imports a Node.js built-in without the `node:` prefix', async () => {
    const results = await testEslintConfig(
      'importIntegrity',
      FIXTURES.nodeImportWithoutNodeProtocolPrefix,
      {
        searchFixturesRelativeToPath: import.meta.dirname,
        un: {plugins: {'import-integrity': {settings: {packageRootDir: import.meta.dirname}}}},
      },
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.nodeImportWithoutNodeProtocolPrefix,
      'import-integrity/require-node-prefix',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Import of Node.js built-in modules must use the `node:` prefix"',
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `import-integrity` eslint config', async () => {
      const FILES = ['src/**/*.{js,ts}'] as const;

      const configResult = await computeEslintConfig({importIntegrity: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('import-integrity')?.files).toStrictEqual(FILES);
    });

    it('disables `import-integrity` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({importIntegrity: {files: []}});

      expect(configResult.getConfigByUnPostfix('import-integrity')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `import-integrity` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({importIntegrity: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('import-integrity')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `import-integrity` eslint config', async () => {
    const configResult = await computeEslintConfig({
      importIntegrity: {
        overrides: {'import-integrity/no-cycle': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleEntrySeverity('import-integrity', 'import-integrity/no-cycle')).toBe(
      0,
    );
    expect(configResult.getRuleEntrySeverity('import-integrity', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `settings`', () => {
    it('sets `packageRootDir` to the current working directory by default', async () => {
      const configResult = await computeEslintConfig('importIntegrity');

      const settings =
        configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'];

      expect(settings).toMatchObject({packageRootDir: process.cwd()});
    });

    it('does not set `mode` when the resolved environment is `default`', async () => {
      const configResult = await computeEslintConfig('importIntegrity', {
        un: {environment: 'default'},
      });

      expect(
        configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'],
      ).not.toHaveProperty('mode');
    });

    it.each([
      {environment: 'editor', mode: 'editor'},
      {environment: 'ci', mode: 'one-shot'},
    ] as const)(
      'sets `mode` to `$mode` when the resolved environment is `$environment`',
      async ({environment, mode}) => {
        const configResult = await computeEslintConfig('importIntegrity', {un: {environment}});

        expect(
          configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'],
        ).toMatchObject({mode});
      },
    );

    it('lets user-provided `settings` override the `mode` derived from the environment', async () => {
      const configResult = await computeEslintConfig('importIntegrity', {
        un: {plugins: {'import-integrity': {settings: {mode: 'fix'}}}, environment: 'editor'},
      });

      expect(
        configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'],
      ).toMatchObject({mode: 'fix'});
    });

    it('merges user-provided `settings` into `import-integrity` settings (e.g. overrides `packageRootDir`)', async () => {
      const SETTINGS = {packageRootDir: 'custom-root', mode: 'fix'} as const;

      const configResult = await computeEslintConfig('importIntegrity', {
        un: {plugins: {'import-integrity': {settings: SETTINGS}}},
      });

      expect(
        configResult.getConfigByUnPostfix('import-integrity')?.settings?.['import-integrity'],
      ).toStrictEqual(SETTINGS);
    });
  });

  describe('option: `allowedBuiltinModuleProviders`', () => {
    it('does not add `allow` to `import-integrity/no-builtin-modules` rule options by default', async () => {
      const configResult = await computeEslintConfig('importIntegrity');

      expect(
        configResult.getRuleEntry('import-integrity', 'import-integrity/no-builtin-modules'),
      ).toMatchInlineSnapshot('[2, {}]');
    });

    it.each([
      ['string', 'node', ['node']],
      ['array', ['cloudflare', 'node'], ['cloudflare', 'node']],
      ['object', {cloudflare: true, node: true, virtual: false}, ['cloudflare', 'node']],
    ] as const)(
      'adds `allow` to `import-integrity/no-builtin-modules` rule when provided as %s',
      async (_type, allowedBuiltinModuleProviders, allow) => {
        const configResult = await computeEslintConfig({
          importIntegrity: {allowedBuiltinModuleProviders},
        });

        expect(
          configResult.getRuleEntryOptions(
            'import-integrity',
            'import-integrity/no-builtin-modules',
          ),
        ).toStrictEqual([{allow}]);
      },
    );

    it('does not add `allow` to `import-integrity/no-builtin-modules` rule when provided as an empty array', async () => {
      const configResult = await computeEslintConfig({
        importIntegrity: {allowedBuiltinModuleProviders: []},
      });

      expect(
        configResult.getRuleEntryOptions('import-integrity', 'import-integrity/no-builtin-modules'),
      ).toStrictEqual([{}]);
    });

    it.each([
      ['astro', 'astro'],
      ['@types/bun', 'bun'],
      ['bun-types', 'bun'],
      ['@sveltejs/kit', 'sveltekit'],
      ['unocss', 'uno'],
      ['vite', 'virtual'],
      ['vitepress', 'virtual'],
    ] as const)(
      'allows the modules of the detected tool in `import-integrity/no-builtin-modules` rule when `%s` is installed',
      async (packageName, provider) => {
        addInstalledPackages({[packageName]: '1.0.0'});

        const configResult = await computeEslintConfig('importIntegrity');

        expect(
          configResult.getRuleEntryOptions(
            'import-integrity',
            'import-integrity/no-builtin-modules',
          ),
        ).toStrictEqual([{allow: [provider]}]);
      },
    );

    it('allows the modules of Bun in `import-integrity/no-builtin-modules` rule when `bun` is the package manager', async () => {
      vi.mocked(detectPackageManager).mockResolvedValueOnce({name: 'bun', agent: 'bun'});

      const configResult = await computeEslintConfig('importIntegrity');

      expect(
        configResult.getRuleEntryOptions('import-integrity', 'import-integrity/no-builtin-modules'),
      ).toStrictEqual([{allow: ['bun']}]);
    });

    it('merges the detected providers with the user-provided ones without duplicates', async () => {
      addInstalledPackages({'@types/bun': '1.2.0', astro: '5.0.0'});

      const configResult = await computeEslintConfig({
        importIntegrity: {allowedBuiltinModuleProviders: ['bun', 'node']},
      });

      expect(
        configResult.getRuleEntryOptions('import-integrity', 'import-integrity/no-builtin-modules'),
      ).toStrictEqual([{allow: ['astro', 'bun', 'node']}]);
    });

    it('does not allow the detected providers set to `false`', async () => {
      addInstalledPackages({'@types/bun': '1.2.0', astro: '5.0.0'});

      const configResult = await computeEslintConfig({
        importIntegrity: {allowedBuiltinModuleProviders: {bun: false, node: true}},
      });

      expect(
        configResult.getRuleEntryOptions('import-integrity', 'import-integrity/no-builtin-modules'),
      ).toStrictEqual([{allow: ['astro', 'node']}]);
    });

    it.each([
      ['every built-in module', 'option is not set', undefined, [1, 2, 3, 4, 5]],
      ['the modules of other providers', 'some providers are allowed', ['bun', 'node'], [2, 4, 5]],
    ] as const)(
      '`import-integrity/no-builtin-modules` rule fires on %s when %s',
      async (_modules, _condition, allowedBuiltinModuleProviders, lines) => {
        const results = await testEslintConfig(
          {
            importIntegrity: {
              ...(allowedBuiltinModuleProviders && {allowedBuiltinModuleProviders}),
            },
          },
          FIXTURES.builtInModuleImports,
          {
            searchFixturesRelativeToPath: import.meta.dirname,
            un: {plugins: {'import-integrity': {settings: {packageRootDir: import.meta.dirname}}}},
          },
        );

        expect(
          findLintMessageFromLintResults(
            results,
            FIXTURES.builtInModuleImports,
            'import-integrity/no-builtin-modules',
            {all: true},
          ).map(({line}) => line),
        ).toStrictEqual(lines);
      },
    );
  });

  describe('option: `restrictImports`', () => {
    it('disables `import-integrity/no-restricted-imports` rule by default', async () => {
      const configResult = await computeEslintConfig('importIntegrity');

      expect(
        configResult.getRuleEntrySeverity(
          'import-integrity',
          'import-integrity/no-restricted-imports',
        ),
      ).toBe(0);
    });

    it('enables `import-integrity/no-restricted-imports` rule when `restrictImports` is provided', async () => {
      const OPTIONS: Readonly<GetRuleOptions<'import-integrity', 'no-restricted-imports'>> = {
        rules: [{type: 'third-party', moduleSpecifier: 'fs', denied: ['*']}],
      };

      const configResult = await computeEslintConfig({
        importIntegrity: {restrictImports: OPTIONS},
      });

      expect(
        configResult.getRuleEntryOptions(
          'import-integrity',
          'import-integrity/no-restricted-imports',
        ),
      ).toStrictEqual([OPTIONS]);
    });
  });
});
