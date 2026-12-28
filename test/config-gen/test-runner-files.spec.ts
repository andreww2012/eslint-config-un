import {allKeyed} from '#src/utils';

const RULES = {
  ava: 'ava/hooks-order',
  cypress: 'cypress/no-pause',
  jest: 'jest/expect-expect',
  mocha: 'mocha/no-exclusive-tests',
  playwright: 'playwright/no-standalone-expect',
  qunit: 'qunit/assert-args',
  testingLibrary: 'testing-library/prefer-screen-queries',
  vitest: 'vitest/expect-expect',
} as const;

type TestConfig = keyof typeof RULES;

const getConfigsLintingFile = async (enabledConfigs: readonly TestConfig[], filePath: string) => {
  const {getRuleSeveritiesForFile} = await computeEslintConfig(
    Object.fromEntries(enabledConfigs.map((configName) => [configName, true])),
  );
  const severities = await getRuleSeveritiesForFile(filePath);

  return enabledConfigs.filter((configName) => severities[RULES[configName]]);
};

describe('files of several test runners', () => {
  it.each([
    ['e2e/home.spec.js', ['playwright']],
    ['apps/web/playwright/home.test.js', ['playwright']],
    ['src/e2e/home.spec.js', ['playwright']],
    ['e2e/__tests__/home.js', ['playwright']],
    ['src/utils/sum.spec.js', ['vitest', 'testingLibrary']],
    ['lib/__tests__/sum.js', ['vitest', 'testingLibrary']],
    // A package about Playwright
    ['packages/playwright/src/utils.test.js', ['vitest', 'playwright', 'testingLibrary']],
    // Can be anything
    ['tests/home.spec.js', ['vitest', 'playwright', 'testingLibrary']],
    ['apps/web-e2e/src/home.spec.js', ['vitest', 'playwright', 'testingLibrary']],
    ['src/home.e2e.spec.js', ['vitest', 'playwright', 'testingLibrary']],
  ] as const)(
    'lints `%s` with %j when Vitest and Playwright are used',
    async (filePath, expected) => {
      await expect(
        getConfigsLintingFile(['vitest', 'playwright', 'testingLibrary'], filePath),
      ).resolves.toStrictEqual(expected);
    },
  );

  it.each([
    ['cypress/e2e/home.cy.js', ['cypress']],
    ['cypress/integration/home.spec.js', ['cypress']],
    ['src/button.cy.js', ['cypress']],
    ['src/button.test.js', ['jest']],
  ] as const)('lints `%s` with %j when Jest and Cypress are used', async (filePath, expected) => {
    await expect(getConfigsLintingFile(['jest', 'cypress'], filePath)).resolves.toStrictEqual(
      expected,
    );
  });

  it.each(['ava', 'mocha', 'qunit'] as const)(
    'separates the files of the `%s` config from the ones of Playwright',
    async (configName) => {
      await expect(
        getConfigsLintingFile([configName, 'playwright'], 'e2e/home.spec.js'),
      ).resolves.toStrictEqual(['playwright']);
      await expect(
        getConfigsLintingFile([configName, 'playwright'], 'src/sum.spec.js'),
      ).resolves.toStrictEqual([configName]);
    },
  );

  it.each([
    ['cypress/integration/home.spec.js', ['cypress']],
    ['playwright/home.spec.js', ['playwright']],
    ['e2e/home.spec.js', ['cypress', 'playwright']],
    ['src/home.spec.js', ['cypress', 'playwright']],
  ] as const)(
    'lints `%s` with %j when Cypress and Playwright are used',
    async (filePath, expected) => {
      await expect(
        getConfigsLintingFile(['cypress', 'playwright'], filePath),
      ).resolves.toStrictEqual(expected);
    },
  );

  it('does not check for focused tests in the files of another test runner', async () => {
    const {getRuleSeveritiesForFile} = await computeEslintConfig({cypress: true, vitest: true});

    const {severities, severitiesInCypress} = await allKeyed({
      severities: getRuleSeveritiesForFile('src/sum.spec.js'),
      severitiesInCypress: getRuleSeveritiesForFile('cypress/integration/home.spec.js'),
    });

    expect(severities['no-only-tests/no-only-tests']).toBeUndefined();
    expect(severitiesInCypress['no-only-tests/no-only-tests']).toBe(2);
  });

  it.each([
    ['vitest', 'e2e/home.spec.js'],
    ['playwright', 'src/home.spec.js'],
  ] as const)(
    'does not ignore any test files when only the `%s` config is enabled',
    async (configName, filePath) => {
      await expect(getConfigsLintingFile([configName], filePath)).resolves.toStrictEqual([
        configName,
      ]);
    },
  );

  it('does not ignore anything, also in the sub-configs, when the user sets `files`', async () => {
    const {getRuleSeveritiesForFile} = await computeEslintConfig({
      playwright: true,
      ts: true,
      vitest: {files: ['e2e/**'], configNoOnlyTests: true},
    });

    const severities = await getRuleSeveritiesForFile('e2e/home.spec.ts');

    expect(severities).toMatchObject({
      [RULES.vitest]: 2,
      'no-only-tests/no-only-tests': 2,
      'ts/unbound-method': 0,
      'vitest/unbound-method': 2,
    });
  });
});
