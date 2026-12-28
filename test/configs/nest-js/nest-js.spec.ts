/* eslint-disable case-police/string-check -- Preserve the public option name throughout these tests */

beforeEach(() => {
  addInstalledPackages({'@nestjs/core': '10.0.0'});
});

describe('basic tests', () => {
  it('creates `nest-js` eslint config and loads `nestjs` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('nestJs');

    const config = configResult.getConfigByUnPostfix('nest-js');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])ts"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('nestjs')).toBeDefined();
  });

  it('does not create `nest-js` eslint config and does not load `nestjs` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({nestJs: false});

    expect(configResult.getConfigByUnPostfix('nest-js')).toBeUndefined();
    expect(configResult.getLoadedPlugin('nestjs')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `nest-js` eslint config', async () => {
      await expectConfigState({}, 'nest-js', false);
    });

    it('creates `nest-js` eslint config if explicitly enabled', async () => {
      await expectConfigState('nestJs', 'nest-js', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `nest-js` eslint config when `@nestjs/core` is installed', async () => {
      await expectConfigState({}, 'nest-js', true, 'default');
    });

    it('creates `nest-js` eslint config if explicitly enabled and prints a warning', async () => {
      await expectConfigState('nestJs', 'nest-js', ['nestJs', true], 'default');
    });

    it('does not create `nest-js` eslint config if explicitly disabled', async () => {
      await expectConfigState({nestJs: false}, 'nest-js', false, 'default');
    });

    describe('`@nestjs/core` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `nest-js` eslint config', async () => {
        await expectConfigState({}, 'nest-js', false, 'default');
      });

      it('creates `nest-js` eslint config if explicitly enabled', async () => {
        await expectConfigState('nestJs', 'nest-js', true, 'default');
      });

      it('does not create `nest-js` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({nestJs: false}, 'nest-js', ['nestJs', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `nest-js` eslint config when `@nestjs/core` is installed', async () => {
      await expectConfigState({}, 'nest-js', true, 'misc-enabled');
    });

    it('creates `nest-js` eslint config if explicitly enabled and prints a warning', async () => {
      await expectConfigState({nestJs: true}, 'nest-js', ['nestJs', true], 'misc-enabled');
    });

    it('does not create `nest-js` eslint config if explicitly disabled', async () => {
      await expectConfigState({nestJs: false}, 'nest-js', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  duplicateDecorators: 'duplicate-decorators.ts',
  handlerNotUsingThis: 'handler-not-using-this.ts',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('nestJs');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('nest-js')).toMatchObject({
      'nestjs/injectable-should-be-provided': 2,
      'nestjs/use-dependency-injection': 0,
    });
  });

  it('triggers `nestjs/no-duplicate-decorators` on a class with duplicate decorators', async () => {
    const result = await testEslintConfig(
      {nestJs: true, ts: {configTypeAware: false}},
      FIXTURES.duplicateDecorators,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      result,
      FIXTURES.duplicateDecorators,
      'nestjs/no-duplicate-decorators',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"You have listed the same decorator more than once. Was this intentional?"',
    );
  });

  it.each([
    {nestJs: false, message: "Expected 'this' to be used by class method 'check'."},
    {nestJs: true, message: undefined},
  ])(
    '`ts/class-methods-use-this` rule and a request handler: `nestJs: $nestJs`',
    async ({nestJs, message}) => {
      const results = await testEslintConfig(
        {nestJs, ts: {configTypeAware: false}},
        FIXTURES.handlerNotUsingThis,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.handlerNotUsingThis,
          'ts/class-methods-use-this',
        )?.message,
      ).toBe(message);
    },
  );

  it('enables `nestjs/forward-ref-injection-should-use-wrapper-type` rule only in files with type information', async () => {
    const configResultWithTypeInfoSplit = await computeEslintConfig('nestJs', {
      internalOptions: {},
    });

    expect(configResultWithTypeInfoSplit.getRuleSeverities('nest-js')).not.toHaveProperty(
      'nestjs/forward-ref-injection-should-use-wrapper-type',
    );
    expect(
      configResultWithTypeInfoSplit.getRuleSeverities('nest-js/@type-information'),
    ).toMatchObject({'nestjs/forward-ref-injection-should-use-wrapper-type': 2});
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `nest-js` eslint config', async () => {
      const FILES = ['src/**/*.ts'] as const;

      const configResult = await computeEslintConfig({nestJs: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('nest-js')?.files).toStrictEqual(FILES);
    });

    it('disables `nest-js` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({nestJs: {files: []}});

      expect(configResult.getConfigByUnPostfix('nest-js')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `nest-js` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({nestJs: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('nest-js')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `nest-js` eslint config', async () => {
    const configResult = await computeEslintConfig({
      nestJs: {
        overrides: {'nestjs/injectable-should-be-provided': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(
      configResult.getRuleEntrySeverity('nest-js', 'nestjs/injectable-should-be-provided'),
    ).toBe(0);
    expect(configResult.getRuleEntrySeverity('nest-js', 'no-console')).toBe(0);
  });
});
