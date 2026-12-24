import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {resolvePluginSettings} from '#src/config-un/plugin-settings';
import {writeJsonFile} from '#src/utils';

const DIRNAME = path.resolve('/project');

// The directory does not exist, so there are no ignore files to read in it
const BASE_OPTIONS = {dirname: DIRNAME, gitignore: false} as const;

type ConfigsOption = Parameters<typeof computeEslintConfig>[0];
type UnOptions = (Parameters<typeof computeEslintConfig>[1] & {})['un'] & {};

const getParserOptions = async (
  configName: string,
  configs: ConfigsOption,
  unOptions: UnOptions = {},
) =>
  (
    await computeEslintConfig(configs, {
      un: {...BASE_OPTIONS, ...unOptions},
      internalOptions: {},
    })
  ).getConfigByUnPostfix(configName)?.languageOptions?.['parserOptions'];

const getPluginSettings = async (
  configName: string,
  configs: ConfigsOption,
  unOptions: UnOptions = {},
) =>
  (await computeEslintConfig(configs, {un: {...BASE_OPTIONS, ...unOptions}})).getConfigByUnPostfix(
    configName,
  )?.settings;

const createProject = async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'eslint-config-un-dirname-spec-'));
  onTestFinished(() => fs.rm(directory, {recursive: true, force: true}));

  await Promise.all([
    fs.mkdir(path.join(directory, '.git')),
    fs.mkdir(path.join(directory, '.github', 'workflows'), {recursive: true}),
    fs.writeFile(path.join(directory, '.gitignore'), '/only-ignored-in-the-project.js'),
    writeJsonFile(path.join(directory, 'package.json'), {engines: {node: '>=14'}}),
  ]);
  return directory;
};

describe('option: `dirname`', () => {
  describe('`tsconfigRootDir` parser option', () => {
    it.each(['parsing/ts', 'parsing/ts/type-aware'])(
      'is set in `%s` config',
      async (configName) => {
        await expect(getParserOptions(configName, 'ts')).resolves.toMatchObject({
          tsconfigRootDir: DIRNAME,
        });
      },
    );

    it('is set in the configs with type information split off from the other configs', async () => {
      await expect(
        getParserOptions('eslint-plugin/@type-information', 'eslintPlugin', {
          typeInfoRules: 'standalone',
        }),
      ).resolves.toMatchObject({tsconfigRootDir: DIRNAME, projectService: true});
    });

    it('is not set by default', async () => {
      await expect(
        getParserOptions('parsing/ts/type-aware', 'ts', {dirname: undefined}),
      ).resolves.not.toHaveProperty('tsconfigRootDir');
    });

    it.each<{option: string; configs: ConfigsOption; unOptions?: UnOptions}>([
      {
        option: 'typeInfoRules.parserOptions',
        configs: 'ts',
        unOptions: {typeInfoRules: {parserOptions: {tsconfigRootDir: '/custom'}}},
      },
      {
        option: 'configs.ts.parserOptions',
        configs: {ts: {parserOptions: {tsconfigRootDir: '/custom'}}},
      },
    ])('can be overridden with `$option`', async ({configs, unOptions}) => {
      await expect(
        getParserOptions('parsing/ts/type-aware', configs, unOptions),
      ).resolves.toMatchObject({tsconfigRootDir: '/custom'});
    });

    it('is an absolute path even if the option is a relative one', async () => {
      await expect(
        getParserOptions('parsing/ts/type-aware', 'ts', {dirname: 'packages/ui'}),
      ).resolves.toMatchObject({tsconfigRootDir: path.resolve('packages/ui')});
    });
  });

  describe('plugin settings', () => {
    it.each<{configName: string; configs: ConfigsOption; settings: Record<string, unknown>}>([
      {
        configName: 'better-tailwindcss',
        configs: 'betterTailwind',
        settings: {'better-tailwindcss': {cwd: DIRNAME}},
      },
      {
        configName: 'boundaries',
        configs: 'boundaries',
        settings: {'boundaries/root-path': DIRNAME},
      },
      {
        configName: 'import-integrity',
        configs: 'importIntegrity',
        settings: {'import-integrity': {packageRootDir: DIRNAME}},
      },
      {configName: 'nextjs', configs: {nextJs: true}, settings: {next: {rootDir: DIRNAME}}},
      {
        configName: 'vue/i18n',
        configs: {vue: {configI18n: true}},
        settings: {'vue-i18n': {cwd: DIRNAME}},
      },
    ])('are set in `$configName` config', async ({configName, configs, settings}) => {
      await expect(getPluginSettings(configName, configs)).resolves.toStrictEqual(settings);
    });

    it('are set in the config `useImportIntegrity` option creates', async () => {
      await expect(
        getPluginSettings('global-setup/import-integrity', 'import', {useImportIntegrity: true}),
      ).resolves.toStrictEqual({'import-integrity': {packageRootDir: DIRNAME}});
    });

    // The settings of this plugin are only used to load it
    it('are set for `pandacss` plugin', () => {
      expect(resolvePluginSettings({dirname: DIRNAME}, 'pandacss')).toStrictEqual({cwd: DIRNAME});
    });

    it('are not set by default', async () => {
      await expect(
        getPluginSettings('better-tailwindcss', 'betterTailwind', {dirname: undefined}),
      ).resolves.toBeUndefined();
    });

    it('are merged with the ones the user provides', async () => {
      await expect(
        getPluginSettings('better-tailwindcss', 'betterTailwind', {
          plugins: {'better-tailwindcss': {settings: {entryPoint: 'app.css'}}},
        }),
      ).resolves.toStrictEqual({'better-tailwindcss': {cwd: DIRNAME, entryPoint: 'app.css'}});
    });

    it('can be overridden by the user', async () => {
      await expect(
        getPluginSettings('better-tailwindcss', 'betterTailwind', {
          plugins: {'better-tailwindcss': {settings: {entryPoint: 'app.css', cwd: 'packages/ui'}}},
        }),
      ).resolves.toStrictEqual({'better-tailwindcss': {cwd: 'packages/ui', entryPoint: 'app.css'}});
    });

    it('are not set for `import-integrity` plugin when the monorepo root directory is specified', async () => {
      await expect(
        getPluginSettings('import-integrity', 'importIntegrity', {
          plugins: {'import-integrity': {settings: {monorepoRootDir: '/monorepo'}}},
        }),
      ).resolves.toStrictEqual({'import-integrity': {monorepoRootDir: '/monorepo'}});
    });

    it.each(['/[project]', String.raw`D:\[project]`])(
      'are not set for `nextjs` plugin when the path would be taken as a glob: `%s`',
      async (dirname) => {
        await expect(
          getPluginSettings('nextjs', {nextJs: true}, {dirname: path.resolve(dirname)}),
        ).resolves.toBeUndefined();
      },
    );
  });

  describe('rule options', () => {
    const RULES = {
      markdownLinks: ['markdown-links', 'markdown-links/no-missing-path'],
      storybook: ['storybook/main', 'storybook/no-uninstalled-addons'],
      turbo: ['turbo', 'turbo/no-undeclared-env-vars'],
    } as const;

    const getRuleOptions = async (
      ruleKey: keyof typeof RULES,
      configs: ConfigsOption = ruleKey,
      dirname = DIRNAME,
    ) => {
      const [configName, ruleName] = RULES[ruleKey];
      const configResult = await computeEslintConfig(configs, {un: {...BASE_OPTIONS, dirname}});
      return configResult.getRuleEntryOptions(configName, ruleName);
    };

    it('are set for `markdown-links/no-missing-path` rule', async () => {
      await expect(getRuleOptions('markdownLinks')).resolves.toStrictEqual([{basePath: DIRNAME}]);
    });

    it('are set for `turbo/no-undeclared-env-vars` rule', async () => {
      await expect(getRuleOptions('turbo')).resolves.toStrictEqual([{cwd: DIRNAME}]);
    });

    it('are set for `storybook/no-uninstalled-addons` rule to the closest `package.json`', async () => {
      const packageJsonPath = path.resolve('package.json');

      await expect(
        getRuleOptions('storybook', 'storybook', path.resolve('test/configs')),
      ).resolves.toStrictEqual([{packageJsonLocation: packageJsonPath}]);
    });

    it('are not set for `storybook/no-uninstalled-addons` rule if there is no `package.json`', async () => {
      await expect(
        getRuleOptions('storybook', 'storybook', path.parse(import.meta.dirname).root),
      ).resolves.toStrictEqual([]);
    });

    it.each(['markdownLinks', 'storybook', 'turbo'] as const)(
      'are not set by default in `%s` config',
      async (ruleKey) => {
        const [configName, ruleName] = RULES[ruleKey];

        const configResult = await computeEslintConfig(ruleKey);

        expect(configResult.getRuleEntryOptions(configName, ruleName)).toStrictEqual([]);
      },
    );

    it('are merged with the ones the user provides', async () => {
      await expect(
        getRuleOptions('markdownLinks', {
          markdownLinks: {
            check: {missingLocalPath: {severityWarn: true, options: {checkAnchor: false}}},
          },
        }),
      ).resolves.toStrictEqual([{basePath: DIRNAME, checkAnchor: false}]);
      await expect(
        getRuleOptions('turbo', {turbo: {undeclaredEnvVarsOptions: {allowList: ['^CI_']}}}),
      ).resolves.toStrictEqual([{cwd: DIRNAME, allowList: ['^CI_']}]);
    });

    it('can be overridden by the user', async () => {
      await expect(
        getRuleOptions('markdownLinks', {
          markdownLinks: {check: {missingLocalPath: {options: {basePath: '/custom'}}}},
        }),
      ).resolves.toStrictEqual([{basePath: '/custom'}]);
      await expect(
        getRuleOptions('turbo', {turbo: {undeclaredEnvVarsOptions: {cwd: '/custom'}}}),
      ).resolves.toStrictEqual([{cwd: '/custom'}]);
    });

    it('do not turn on `markdown-links/no-missing-path` rule the user turned off', async () => {
      const configResult = await computeEslintConfig(
        {markdownLinks: {check: {missingLocalPath: false}}},
        {un: BASE_OPTIONS},
      );

      expect(configResult.getRuleEntrySeverity(...RULES.markdownLinks)).toBe(0);
    });
  });

  describe('files of the project', () => {
    it('derives the ignores from the `.gitignore` in the directory', async () => {
      const configResult = await computeEslintConfig({}, {un: {dirname: await createProject()}});

      expect(
        configResult.getConfigByUnPostfix('global-setup/ignores/gitignore')?.ignores,
      ).toStrictEqual(['only-ignored-in-the-project.js']);
    });

    it('lets `gitignore.cwd` option override the directory', async () => {
      const configResult = await computeEslintConfig(
        {},
        {un: {dirname: DIRNAME, gitignore: {cwd: await createProject()}}},
      );

      expect(
        configResult.getConfigByUnPostfix('global-setup/ignores/gitignore')?.ignores,
      ).toStrictEqual(['only-ignored-in-the-project.js']);
    });

    it('enables the configs depending on a path existing in the directory', async () => {
      const directory = await createProject();

      await expectConfigState({}, 'github-actions', true, {
        mode: 'default',
        un: {dirname: directory},
      });

      await fs.rm(path.join(directory, '.github'), {recursive: true});

      await expectConfigState({}, 'github-actions', false, {
        mode: 'default',
        un: {dirname: directory},
      });
    });

    it('reads `engines.node` from the `package.json` closest to the directory', async () => {
      const RULE = ['node', 'unicorn/prefer-import-meta-properties'] as const;

      const configResultDefault = await computeEslintConfig('node');
      const configResult = await computeEslintConfig('node', {
        un: {dirname: await createProject()},
      });

      expect(configResultDefault.getRuleEntry(...RULE)).toBeUndefined();
      expect(configResult.getRuleEntrySeverity(...RULE)).toBe(0);
    });
  });
});
