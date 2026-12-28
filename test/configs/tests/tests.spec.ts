import {objectFromKeys} from '#src/utils';

describe('basic tests', () => {
  it('creates `tests` eslint config if set to `true`', async () => {
    const configResult = await computeEslintConfig('tests');

    const config = configResult.getConfigByUnPostfix('tests');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot(
      '["**/*[._-]spec.?([cm])[jt]s?(x)", "**/*.test.?([cm])[jt]s?(x)", "**/__test?(s)__/**/*.?([cm])[jt]s?(x)", "**/*.{bench,benchmark}.?([cm])[jt]s?(x)", "**/*.cy.?([cm])[jt]s?(x)", "**/*.{stories,story}.?([cm])[jt]s?(x)"]',
    );
    expect(config?.ignores?.length).toBeGreaterThan(0);
  });

  it('does not create `tests` eslint config if set to `false`', async () => {
    const configResult = await computeEslintConfig({tests: false});

    expect(configResult.getConfigByUnPostfix('tests')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `tests` eslint config', async () => {
      await expectConfigState({}, 'tests', false);
    });

    it('creates `tests` eslint config if explicitly enabled', async () => {
      await expectConfigState('tests', 'tests', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `tests` eslint config', async () => {
      await expectConfigState({}, 'tests', true, 'default');
    });

    it('creates `tests` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('tests', 'tests', ['tests', true], 'default');
    });

    it('does not create `tests` eslint config if explicitly disabled', async () => {
      await expectConfigState({tests: false}, 'tests', false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `tests` eslint config', async () => {
      await expectConfigState({}, 'tests', true, 'misc-enabled');
    });

    it('creates `tests` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('tests', 'tests', ['tests', true], 'misc-enabled');
    });

    it('does not create `tests` eslint config if explicitly disabled', async () => {
      await expectConfigState({tests: false}, 'tests', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  chaiAssertionJs: 'chai-assertion.spec.js',
  chaiAssertionTs: 'chai-assertion.spec.ts',
  emptyFunctionInTestFile: 'empty-function.spec.js',
  emptyFunction: 'empty-function.js',
} as const;

/** Every rule the config turns off in test files */
const DISABLED_RULES = [
  'no-empty-function',
  'e18e/no-delete-property',
  'e18e/prefer-static-collator',
  'e18e/prefer-static-regex',
  'sonar/no-hardcoded-ip',
  'sonar/no-hardcoded-passwords',
  'sonar/no-hardcoded-secrets',
  'sonar/no-clear-text-protocols',
  'ts/no-extraneous-class',
  'ts/no-empty-function',
  'unicorn/template-indent',
  'disable-autofix/unicorn/template-indent',
] as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('tests');
  // Tests skip moving the rules that throw without type information into a separate config, so
  // those that the default configs enable would crash on the files that don't have it
  const optionsWithTypeInfoSplit = {
    searchFixturesRelativeToPath: import.meta.dirname,
    internalOptions: {},
  };

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('tests')).toMatchObject({
      'sonar/no-hardcoded-ip': 0,
      'sonar/no-hardcoded-passwords': 0,
    });
  });

  it('disables every rule that is noisy in test files', () => {
    expect(configResult.getRuleSeverities('tests')).toMatchObject(
      objectFromKeys(DISABLED_RULES, () => 0),
    );
  });

  it('keeps the disabled rules enabled outside of test files', async () => {
    const configResult = await computeEslintConfig({}, {reset: true});

    expect(configResult.getRuleEntrySeverity('js', 'no-empty-function')).toBe(2);
  });

  it('`no-empty-function` rule does not fire in a test file', async () => {
    const results = await testEslintConfig({}, FIXTURES.emptyFunctionInTestFile, {
      ...optionsWithTypeInfoSplit,
      un: {defaultConfigsStatus: undefined},
    });

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.emptyFunctionInTestFile,
        'no-empty-function',
      ),
    ).toBeUndefined();
  });

  it('`no-empty-function` rule fires in the same code placed in a non-test file', async () => {
    const results = await testEslintConfig({}, FIXTURES.emptyFunction, {
      ...optionsWithTypeInfoSplit,
      un: {defaultConfigsStatus: undefined},
    });

    expect(
      findLintMessageFromLintResults(results, FIXTURES.emptyFunction, 'no-empty-function')?.message,
    ).toMatchInlineSnapshot(`"Unexpected empty function 'noop'."`);
  });

  it('`extraConfigs` can re-enable a rule disabled in test files', async () => {
    const results = await testEslintConfig({}, FIXTURES.emptyFunctionInTestFile, {
      ...optionsWithTypeInfoSplit,
      un: {
        defaultConfigsStatus: undefined,
        extraConfigs: [{name: 'user', rules: {'no-empty-function': 2}}],
      },
    });

    expect(
      findLintMessageFromLintResults(
        results,
        FIXTURES.emptyFunctionInTestFile,
        'no-empty-function',
      ),
    ).toBeDefined();
  });
});

const lintChaiAssertion = (fixture: string) =>
  testEslintConfig(
    {js: true, tests: true, ts: {configTypeAware: false}},
    fixture,
    import.meta.dirname,
  );

describe('`no-unused-expressions` rules', () => {
  const RULES = [
    [FIXTURES.chaiAssertionJs, 'no-unused-expressions'],
    [FIXTURES.chaiAssertionTs, 'ts/no-unused-expressions'],
  ] as const;

  it.each(RULES)('report a Chai assertion by default: `%s`', async (fixture, rule) => {
    const results = await lintChaiAssertion(fixture);

    expect(findLintMessageFromLintResults(results, fixture, rule)?.message).toBe(
      'Expected an assignment or function call and instead saw an expression.',
    );
  });

  it.each(
    ['chai', 'cypress'].flatMap((packageName) =>
      RULES.map(([fixture, rule]) => ({fixture, packageName, rule})),
    ),
  )(
    'do not report a Chai assertion if `$packageName` is installed: `$fixture`',
    async ({fixture, packageName, rule}) => {
      addInstalledPackages({[packageName]: '6.0.0'});

      const results = await lintChaiAssertion(fixture);

      expect(findLintMessageFromLintResults(results, fixture, rule)).toBeUndefined();
    },
  );
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `tests` eslint config', async () => {
      const FILES = ['spec/**/*.ts'] as const;

      const configResult = await computeEslintConfig({tests: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('tests')?.files).toStrictEqual(FILES);
    });

    it('disables `tests` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({tests: {files: []}});

      expect(configResult.getConfigByUnPostfix('tests')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `tests` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({tests: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('tests')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overridesAny` in `tests` eslint config', async () => {
    const configResult = await computeEslintConfig({
      tests: {overridesAny: {'no-empty-function': 2, 'no-console': 0}},
    });

    expect(configResult.getRuleSeverities('tests')).toMatchObject({
      'no-empty-function': 2,
      'no-console': 0,
    });
  });
});
