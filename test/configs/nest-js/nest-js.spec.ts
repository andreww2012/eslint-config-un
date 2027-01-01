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
  controllerWithoutSwaggerDecorators: 'controller-without-swagger-decorators.ts',
  duplicateDecorators: 'duplicate-decorators.ts',
} as const;

const SWAGGER_RULES_REPORTED_IN_CONTROLLER = [
  'nestjs/api-method-should-specify-api-operation',
  'nestjs/api-method-should-specify-api-response',
  'nestjs/controllers-should-supply-api-tags',
] as const;

const getRulesReportedInController = async () => {
  const [lintResult] = await testEslintConfig(
    {nestJs: true, ts: {configTypeAware: false}},
    FIXTURES.controllerWithoutSwaggerDecorators,
    import.meta.dirname,
  );

  return lintResult?.messages.map(({ruleId}) => ruleId);
};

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

  it('does not report missing Swagger decorators if `@nestjs/swagger` is not installed', async () => {
    await expect(getRulesReportedInController()).resolves.not.toIncludeAnyMembers([
      // `null` is for parsing errors
      null,
      ...SWAGGER_RULES_REPORTED_IN_CONTROLLER,
    ]);
  });

  it('reports missing Swagger decorators if `@nestjs/swagger` is installed', async () => {
    addInstalledPackages({'@nestjs/swagger': '11.0.0'});

    await expect(getRulesReportedInController()).resolves.toIncludeAllMembers([
      ...SWAGGER_RULES_REPORTED_IN_CONTROLLER,
    ]);
  });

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
