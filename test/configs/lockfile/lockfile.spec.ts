import type {NonEmptyTuple} from '#src/types';
import {substringAfter} from '#src/utils';
import {expectSameReportsWithJsonConfig} from '../../helpers/json-config';

const ENABLED_PARSERS: readonly string[] = ['json', 'jsonc', 'plain', 'yaml'].sort();

const PARSER_CONFIG_PREFIX = 'lockfile/parser/';

describe('basic tests', () => {
  it('creates `lockfile` and `lockfile/parser/<package manager>` eslint configs and loads `lockfile` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('lockfile');

    const config = configResult.getConfigByUnPostfix('lockfile');

    expect(config).toBeDefined();

    const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
      name.startsWith(PARSER_CONFIG_PREFIX),
    );

    expect(
      allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
    ).toStrictEqual(ENABLED_PARSERS);
    expect(config?.files).toMatchInlineSnapshot(
      '["**/package-lock.json", "**/npm-shrinkwrap.json", "**/yarn.lock", "**/pnpm-lock.yaml", "**/bun.lock", "**/bun.lockb", "**/vlt-lock.json"]',
    );

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(0);
    expect(ignores).not.toIncludeAnyMembers(['**/*.yaml']);

    expect(configResult.getLoadedPlugin('lockfile')).toBeDefined();
  });

  it('does not create `lockfile` and `lockfile/parser/<package manager>` eslint configs and does not load `lockfile` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({lockfile: false});

    expect(configResult.getConfigByUnPostfix('lockfile')).toBeUndefined();
    expect(configResult.getLoadedPlugin('lockfile')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `lockfile` eslint config', async () => {
      await expectConfigState({}, 'lockfile', false);
    });

    it('creates `lockfile` eslint config if explicitly enabled', async () => {
      await expectConfigState('lockfile', 'lockfile', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('does not create `lockfile` eslint config', async () => {
      await expectConfigState({}, 'lockfile', false, 'default');
    });

    it('creates `lockfile` eslint config if explicitly enabled', async () => {
      await expectConfigState('lockfile', 'lockfile', true, 'default');
    });

    it('does not create `lockfile` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState({lockfile: false}, 'lockfile', ['lockfile', false], 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `lockfile` eslint config', async () => {
      await expectConfigState({}, 'lockfile', true, 'misc-enabled');
    });

    it('creates `lockfile` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState({lockfile: true}, 'lockfile', ['lockfile', true], 'misc-enabled');
    });

    it('does not create `lockfile` eslint config if explicitly disabled', async () => {
      await expectConfigState({lockfile: false}, 'lockfile', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  packageLockJson: 'npm/package-lock.json',
  packageLockNonRegistrySpecifier: 'npm-non-registry/package-lock.json',
  yarnLock: 'yarn/yarn.lock',
  yarnClassicLock: 'yarn-classic/yarn.lock',
  yarnBerryLock: 'yarn-berry/yarn.lock',
  pnpmLockYaml: 'pnpm/pnpm-lock.yaml',
  bunLock: 'bun/bun.lock',
  bunLockb: 'bun-binary/bun.lockb',
  vltLockJson: 'vlt/vlt-lock.json',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('lockfile');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('lockfile')).toMatchObject({
      'lockfile/integrity': 2,
      'lockfile/registry': 0,
    });
  });

  it('`lockfile/non-registry-specifiers` rule fires on a lockfile with a github: specifier', async () => {
    const results = await testEslintConfig(
      'lockfile',
      FIXTURES.packageLockNonRegistrySpecifier,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.packageLockNonRegistrySpecifier,
      'lockfile/non-registry-specifiers',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Package "some-pkg" in lockfile "package-lock.json" uses GitHub shorthand: github:some-org/some-pkg#abcdef1234567890"',
    );
  });

  it('reports the same with `lockfile/non-registry-specifiers` if `json` config is enabled', async () => {
    await expectSameReportsWithJsonConfig(
      'lockfile',
      'lockfile/non-registry-specifiers',
      FIXTURES.packageLockNonRegistrySpecifier,
      import.meta.dirname,
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `lockfile` eslint config', async () => {
      const FILES = ['package-lock.json'] as const;

      const configResult = await computeEslintConfig({lockfile: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('lockfile')?.files).toStrictEqual(FILES);
    });

    it('disables `lockfile` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: []}});

      expect(configResult.getConfigByUnPostfix('lockfile')).toBeUndefined();
    });

    it('only enables `json` parser config when `files` only match `package-lock.json`', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {files: ['**/package-lock.json']},
      });

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['json']);
    });

    it('only enables `json` parser config when `files` only match `npm-shrinkwrap.json`', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {files: ['**/npm-shrinkwrap.json']},
      });

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['json']);
    });

    it('only enables `plain` parser config when `files` only match `yarn.lock`', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: ['**/yarn.lock']}});

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['plain']);
    });

    it('only enables `yaml` parser config when `files` only match `pnpm-lock.yaml`', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: ['**/pnpm-lock.yaml']}});

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['yaml']);
    });

    it('only enables `jsonc` parser config when `files` only match bun.lock', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: ['**/bun.lock']}});

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['jsonc']);
    });

    it('only enables `json` parser config when `files` only match `vlt-lock.json`', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: ['**/vlt-lock.json']}});

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['json']);
    });

    it('only enables `plain` parser config when `files` only match bun.lockb', async () => {
      const configResult = await computeEslintConfig({lockfile: {files: ['**/bun.lockb']}});

      const allParserConfigs = configResult.getConfigsByUnPostfix((name) =>
        name.startsWith(PARSER_CONFIG_PREFIX),
      );

      expect(
        allParserConfigs.map(({name}) => substringAfter(name, PARSER_CONFIG_PREFIX)).sort(),
      ).toStrictEqual(['plain']);
    });

    it('prints a warning if some glob pattern does not match a known lockfile', async () => {
      using stderrSpy = vi.spyOn(process.stderr, 'write');

      const FILES = ['pkg-lock.json', 'yarn.lock', 'bun.json'] as const satisfies NonEmptyTuple;

      await computeEslintConfig({lockfile: {files: FILES}});

      expect(String(stderrSpy.mock.calls[0]?.[0])).toStartWith(
        `[warn] [eslint-config-un] The following file globs in the \`lockfile\` config could not be associated with a known package manager and may not be parsed correctly: ${FILES[0]}, ${FILES[2]}`,
      );
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `lockfile` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({lockfile: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('lockfile')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });

    it.each(['jsonc', 'plain', 'yaml'] as const)(
      'adds `ignores` of the `%s` language from the `parsing` option to `lockfile` eslint config',
      async (language) => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResult = await computeEslintConfig('lockfile', {
          un: {parsing: {[language]: {ignores: [...IGNORES]}}},
        });

        expect(configResult.getConfigByUnPostfix('lockfile')?.ignores).toIncludeAllMembers(IGNORES);
      },
    );
  });

  it('respects `overrides` and `overridesAny` in `lockfile` eslint config', async () => {
    const configResult = await computeEslintConfig({
      lockfile: {overrides: {'lockfile/binary-conflicts': 0}, overridesAny: {'no-console': 0}},
    });

    expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/binary-conflicts')).toBe(0);
    expect(configResult.getRuleEntrySeverity('lockfile', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `enforceAllowedRegistries`', () => {
    it('disables `lockfile/registry` rule by default', async () => {
      const configResult = await computeEslintConfig('lockfile');

      expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/registry')).toBe(0);
    });

    it('disables `lockfile/registry` rule when set to `false`', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {enforceAllowedRegistries: false},
      });

      expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/registry')).toBe(0);
    });

    it('enables `lockfile/registry` rule when set to `true`', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {enforceAllowedRegistries: true},
      });

      expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/registry')).toBe(2);
    });

    it('enables `lockfile/registry` rule with options when set to object', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {enforceAllowedRegistries: {'https://registry.npmjs.org': true}},
      });

      expect(configResult.getRuleEntry('lockfile', 'lockfile/registry')).toMatchInlineSnapshot(
        '[2, {"https://registry.npmjs.org": true}]',
      );
    });
  });

  describe('option: `enforceLockfileVersion`', () => {
    it('disables `lockfile/version` rule by default', async () => {
      const configResult = await computeEslintConfig('lockfile');

      expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/version')).toBe(0);
    });

    it('enables `lockfile/version` rule when set to object', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {enforceLockfileVersion: {npm: 3}},
      });

      expect(configResult.getRuleEntry('lockfile', 'lockfile/version')).toMatchInlineSnapshot(
        '[2, {"npm": 3}]',
      );
    });
  });

  describe('option: `enforcePackageManager`', () => {
    it('disables `lockfile/flavor` rule by default', async () => {
      const configResult = await computeEslintConfig('lockfile');

      expect(configResult.getRuleEntrySeverity('lockfile', 'lockfile/flavor')).toBe(0);
    });

    it('enables `lockfile/flavor` rule when set to string', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {enforcePackageManager: 'pnpm'},
      });

      expect(configResult.getRuleEntry('lockfile', 'lockfile/flavor')).toMatchInlineSnapshot(
        '[2, "pnpm"]',
      );
    });
  });

  describe('option: `noNonRegistryDependencySpecifiers`', () => {
    it('enables `lockfile/non-registry-specifiers` rule by default', async () => {
      const configResult = await computeEslintConfig('lockfile');

      expect(
        configResult.getRuleEntrySeverity('lockfile', 'lockfile/non-registry-specifiers'),
      ).toBe(2);
    });

    it('disables `lockfile/non-registry-specifiers` rule when set to `false`', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {noNonRegistryDependencySpecifiers: false},
      });

      expect(
        configResult.getRuleEntrySeverity('lockfile', 'lockfile/non-registry-specifiers'),
      ).toBe(0);
    });

    it('enables `lockfile/non-registry-specifiers` rule with options when set to object', async () => {
      const IGNORE_ENTRY = {
        specifier: 'github:my-org/some-private-pkg',
        explanation: 'internal',
      } as const;

      const configResult = await computeEslintConfig({
        lockfile: {noNonRegistryDependencySpecifiers: {ignore: [IGNORE_ENTRY]}},
      });

      expect(
        configResult.getRuleEntry('lockfile', 'lockfile/non-registry-specifiers'),
      ).toMatchInlineSnapshot(
        '[2, {"ignore": [{"explanation": "internal", "specifier": "github:my-org/some-private-pkg"}]}]',
      );
    });
  });

  describe('option: `packageSpecifiersToAllowLockfilesFor`', () => {
    it('enables `lockfile/shrinkwrap` with empty allowed list by default', async () => {
      const configResult = await computeEslintConfig('lockfile');

      expect(configResult.getRuleEntry('lockfile', 'lockfile/shrinkwrap')).toMatchInlineSnapshot(
        '[2, []]',
      );
    });

    it('enables `lockfile/shrinkwrap` with specified packages when set', async () => {
      const configResult = await computeEslintConfig({
        lockfile: {
          packageSpecifiersToAllowLockfilesFor: {'some-package': true, 'other-pkg': false},
        },
      });

      expect(configResult.getRuleEntry('lockfile', 'lockfile/shrinkwrap')).toMatchInlineSnapshot(
        '[2, ["some-package"]]',
      );
    });
  });
});

describe('linting lockfiles', () => {
  it('does not crash when linting `package-lock.json`', async () => {
    const results = await testEslintConfig(
      'lockfile',
      FIXTURES.packageLockJson,
      import.meta.dirname,
    );

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  it('does not crash when linting `yarn.lock`', async () => {
    const results = await testEslintConfig('lockfile', FIXTURES.yarnLock, import.meta.dirname);

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  it('reports `lockfile/non-registry-specifiers` violations in `yarn.lock` of Yarn 1', async () => {
    const results = await testEslintConfig(
      'lockfile',
      FIXTURES.yarnClassicLock,
      import.meta.dirname,
    );

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.yarnClassicLock,
        'lockfile/non-registry-specifiers',
      )?.message,
    ).toMatchInlineSnapshot(
      '"Package "some-pkg@github" in lockfile "yarn.lock" uses GitHub codeload URL: https://codeload.github.com/some-org/some-pkg/tar.gz/abcdef1234567890abcdef1234567890abcdef12"',
    );
  });

  it.each([FIXTURES.yarnClassicLock, FIXTURES.yarnBerryLock])(
    'does not report the comments of `%s` with `stylistic/spaced-comment`',
    async (fixture) => {
      const results = await testEslintConfig(
        {lockfile: true, stylistic: true},
        fixture,
        import.meta.dirname,
      );

      expect(results[0]?.fatalErrorCount).toBe(0);
      expect(
        findLintMessageFromLintResults(results, fixture, 'stylistic/spaced-comment'),
      ).toBeUndefined();
    },
  );

  it('does not crash when linting `pnpm-lock.yaml`', async () => {
    const results = await testEslintConfig('lockfile', FIXTURES.pnpmLockYaml, import.meta.dirname);

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  it('does not crash when linting `bun.lock`', async () => {
    const results = await testEslintConfig('lockfile', FIXTURES.bunLock, import.meta.dirname);

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  it('does not crash when linting binary `bun.lockb`', async () => {
    const results = await testEslintConfig('lockfile', FIXTURES.bunLockb, import.meta.dirname);

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  it('does not crash when linting `vlt-lock.json`', async () => {
    const results = await testEslintConfig('lockfile', FIXTURES.vltLockJson, import.meta.dirname);

    expect(results).toHaveLength(1);
    expect(results[0]?.fatalErrorCount).toBe(0);
  });

  describe('`lockfile/flavor` rule fires on disallowed lockfiles in the project', () => {
    it('does not report a violation when pnpm is configured as the package manager and workspace has `pnpm-lock.yaml`', async () => {
      const results = await testEslintConfig(
        {lockfile: {enforcePackageManager: 'pnpm'}},
        FIXTURES.pnpmLockYaml,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.pnpmLockYaml, 'lockfile/flavor'),
      ).toBeUndefined();
    });

    it('reports a violation when npm is enforced but workspace contains `pnpm-lock.yaml`', async () => {
      const results = await testEslintConfig(
        {lockfile: {enforcePackageManager: 'npm'}},
        FIXTURES.pnpmLockYaml,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(results, FIXTURES.pnpmLockYaml, 'lockfile/flavor')?.message,
      ).toMatchInlineSnapshot(
        '"Lockfile `pnpm-lock.yaml` is not allowed. Allowed lockfiles: `package-lock.json`"',
      );
    });

    it.each([FIXTURES.yarnClassicLock, FIXTURES.yarnBerryLock, FIXTURES.bunLockb])(
      'reports a violation at the start of `%s`',
      async (fixture) => {
        const results = await testEslintConfig(
          {lockfile: {enforcePackageManager: 'npm'}},
          fixture,
          import.meta.dirname,
        );

        expect(findLintMessageFromLintResults(results, fixture, 'lockfile/flavor')).toMatchObject({
          line: 1,
          column: 1,
        });
      },
    );
  });
});
