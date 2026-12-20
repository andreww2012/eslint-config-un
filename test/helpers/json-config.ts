import type {EslintConfigUnOptions} from '../../src/config-un/shared';

/**
 * Checks that the rule reports the JSON file parsed by the `jsonc` Config, and that the reports stay
 * the same if the `json` Config, which parses JSON files differently, is enabled too
 */
export const expectSameReportsWithJsonConfig = async (
  configName: keyof (EslintConfigUnOptions['configs'] & {}),
  ruleName: string,
  fixturePath: string,
  searchFixturesRelativeToPath: string,
) => {
  const [reports, reportsWithJson] = await Promise.all(
    [
      {[configName]: true, jsonc: true},
      {[configName]: true, jsonc: true, json: true},
    ].map(async (configs) =>
      findLintMessageFromLintResults(
        await testEslintConfig(configs, fixturePath, searchFixturesRelativeToPath),
        fixturePath,
        ruleName,
        {all: true},
      ),
    ),
  );

  expect(reports).not.toBeEmpty();
  expect(reportsWithJson).toStrictEqual(reports);
};
