import path from 'node:path';
import {GLOB_FIORI, GLOB_FIORI_MANIFEST} from '../../../src/constants';
import {allKeyed} from '../../../src/utils';

const FIXTURES = {
  appWithFlexibilityDisabled: 'fiori-app-with-flexibility-disabled',
  appWithFlexibilityDisabledManifest: 'fiori-app-with-flexibility-disabled/webapp/manifest.json',
  codeBlocksMd: 'code-blocks.md',
  i18nBundle: 'webapp/i18n/i18n.properties',
  xmlView: 'webapp/view/Main.view.xml',
} as const;

// The plugin looks for the app in the current working directory
const pretendToRunInsideApp = () => {
  const cwdSpy = vi
    .spyOn(process, 'cwd')
    .mockReturnValue(
      path.join(import.meta.dirname, 'fixtures', FIXTURES.appWithFlexibilityDisabled),
    );
  onTestFinished(() => cwdSpy.mockRestore());
};

beforeEach(() => {
  addInstalledPackages({'@sap/ux-ui5-tooling': '1.20.0'});
});

describe('fioriTools: sub config `manifestAndAnnotations`', () => {
  describe('basic tests', () => {
    it('creates `fiori-tools/manifest-and-annotations` and `parsing/fiori` eslint configs if `fioriTools` is set to `true`', async () => {
      const configResult = await computeEslintConfig('fioriTools');

      const config = configResult.getConfigByUnPostfix('fiori-tools/manifest-and-annotations');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot(
        '["**/webapp/manifest.json", "**/*.{cds,change,properties,xml}"]',
      );
      expect(config?.ignores).not.toIncludeAnyMembers([
        GLOB_FIORI,
        GLOB_FIORI_MANIFEST,
        '**/*.json',
      ]);

      const parsingConfig = configResult.getConfigByUnPostfix('parsing/fiori');

      expect(parsingConfig?.files).toMatchInlineSnapshot(
        '["**/webapp/manifest.json", "**/*.{cds,change,properties,xml}"]',
      );
      expect(parsingConfig?.language).toMatchInlineSnapshot('"fiori-tools/fiori"');
    });

    it('does not create `fiori-tools/manifest-and-annotations` and `parsing/fiori` eslint configs if `configManifestAndAnnotations` is set to `false`', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: {configManifestAndAnnotations: false},
      });

      expect(
        configResult.getConfigByUnPostfix('fiori-tools/manifest-and-annotations'),
      ).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('parsing/fiori')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('fiori-tools')).toBeDefined();
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('fioriTools');

      expect(configResult.getRuleSeverities('fiori-tools/manifest-and-annotations')).toMatchObject({
        'fiori-tools/sap-flex-enabled': 1,
        'fiori-tools/sap-no-inline-delete-with-multiselect': 2,
      });
    });

    it('`fiori-tools/sap-flex-enabled` rule fires on the manifest of an app with flexibility disabled', async () => {
      pretendToRunInsideApp();

      const results = await testEslintConfig(
        'fioriTools',
        FIXTURES.appWithFlexibilityDisabledManifest,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.appWithFlexibilityDisabledManifest,
        'fiori-tools/sap-flex-enabled',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"`flexEnabled` must be set to `true` to enable UI adaptation features."',
      );
    });
  });

  describe('effect on the other configs', () => {
    it.each([
      ['json', 'json/no-duplicate-keys'],
      ['jsonc', 'jsonc/no-dupe-keys'],
      ['jsonSchemaValidator', 'json-schema-validator/no-invalid'],
      ['noSecrets', 'no-secrets/no-secrets'],
      ['unicorn', 'unicorn/no-loss-of-precision'],
    ] as const)(
      'lints the manifest of the app together with `%s` config',
      async (name, ruleName) => {
        // `markdown` config makes ESLint skip some files completely, and the manifest must not
        // become one of them.
        // `unicorn` config lints JSON files only if `json` or `jsonc` config is enabled
        const configResult = await computeEslintConfig({
          json: true,
          [name]: true,
          fioriTools: true,
          markdown: true,
        });

        await expect(
          configResult.getRuleSeveritiesForFile('webapp/manifest.json'),
        ).resolves.toContainKeys(['fiori-tools/sap-flex-enabled', ruleName]);
      },
    );

    it('lints the manifest of the app together with the rules of `json` config that have their own `files`', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: true,
        json: {overrides: {'json/no-empty-keys': {severity: 2, files: ['**/manifest.json']}}},
      });

      await expect(
        configResult.getRuleSeveritiesForFile('webapp/manifest.json'),
      ).resolves.toContainKeys(['fiori-tools/sap-flex-enabled', 'json/no-empty-keys']);
    });

    it('`fiori-tools`, `json` and `jsonc` rules all fire on the same manifest', async () => {
      pretendToRunInsideApp();

      const results = await testEslintConfig(
        {
          fioriTools: true,
          json: {overrides: {'json/sort-keys': 2}},
          jsonc: {overrides: {'jsonc/sort-keys': [2, 'asc']}},
        },
        FIXTURES.appWithFlexibilityDisabledManifest,
        import.meta.dirname,
      );

      expect(
        new Set(results.flatMap((result) => result.messages).map(({ruleId}) => ruleId)),
      ).toStrictEqual(
        new Set(['fiori-tools/sap-flex-enabled', 'json/sort-keys', 'jsonc/sort-keys']),
      );
    });

    const ignoresWithManifest = [GLOB_FIORI_MANIFEST];

    it.each([
      [
        '`configManifestAndAnnotations` is set to `false`',
        {fioriTools: {configManifestAndAnnotations: false}},
        undefined,
      ],
      [
        'user-provided `files` of `fiori-tools/manifest-and-annotations` eslint config leave it out',
        {fioriTools: {configManifestAndAnnotations: {files: [GLOB_FIORI]}}},
        undefined,
      ],
      [
        'user-provided `ignores` of `fiori-tools/manifest-and-annotations` eslint config have it',
        {fioriTools: {configManifestAndAnnotations: {ignores: ignoresWithManifest}}},
        undefined,
      ],
      [
        '`ignores` of `fiori` parsing have it',
        {fioriTools: true},
        {parsing: {fiori: {ignores: ignoresWithManifest}}},
      ],
      ['`fiori` parsing is disabled', {fioriTools: true}, {parsing: {fiori: false}}],
    ] as const)(
      'leaves the manifest of the app to `json` and `jsonc` configs if %s',
      async (_, configs, un) => {
        const configResult = await computeEslintConfig(
          {...configs, json: true, jsonc: true},
          un && {un},
        );

        const ruleNames = Object.keys(
          await configResult.getRuleSeveritiesForFile('webapp/manifest.json'),
        );

        expect(ruleNames).toIncludeAllMembers(['json/no-duplicate-keys', 'jsonc/no-dupe-keys']);
        expect(ruleNames.filter((ruleName) => ruleName.startsWith('fiori-tools/'))).toStrictEqual(
          [],
        );
      },
    );

    it.each([
      ['casePolice', 'case-police'],
      ['cspell', 'cspell'],
      ['noStylisticRules', 'no-stylistic-rules'],
    ] as const)(
      'does not make `%s` config, which applies to files of any language, ignore anything',
      async (name, eslintConfigName) => {
        const configResult = await computeEslintConfig({[name]: true, fioriTools: true});

        expect(configResult.getConfigByUnPostfix(eslintConfigName)?.ignores).toBeUndefined();
      },
    );

    it('keeps the rules disabled by `noStylisticRules` config disabled for the manifest of the app', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: true,
        jsonc: {overrides: {'jsonc/indent': 2}},
        noStylisticRules: true,
      });

      await expect(
        configResult.getRuleSeveritiesForFile('webapp/manifest.json'),
      ).resolves.toHaveProperty(['jsonc/indent'], 0);
    });

    it('does not crash on the manifest of the app if `nx` config, whose rules lint JSON files, is enabled', async () => {
      const results = await testEslintConfig(
        // `nx/nx-plugin-checks` needs a real Nx workspace
        {fioriTools: true, nx: {overrides: {'nx/nx-plugin-checks': 0}}},
        FIXTURES.appWithFlexibilityDisabledManifest,
        import.meta.dirname,
      );

      expect(results.flatMap((result) => result.messages).filter(({fatal}) => fatal)).toStrictEqual(
        [],
      );
    });

    it.each([FIXTURES.xmlView, FIXTURES.i18nBundle])(
      'does not crash on `%s` if `eslintComments` config, which lints files of any language, is enabled',
      async (fixture) => {
        const results = await testEslintConfig(
          {eslintComments: true, fioriTools: true},
          fixture,
          import.meta.dirname,
        );

        expect(results.flatMap((result) => result.messages)).toStrictEqual([]);
      },
    );

    it('makes the other configs ignore annotations, flexibility changes and i18n files only if `fiori-tools/manifest-and-annotations` eslint config is enabled', async () => {
      const {configResult, configResultWithoutSubConfig} = await allKeyed({
        configResult: computeEslintConfig('fioriTools'),
        configResultWithoutSubConfig: computeEslintConfig({
          fioriTools: {configManifestAndAnnotations: false},
        }),
      });

      expect(configResult.getConfigByUnPostfix('fiori-tools')?.ignores).toContain(GLOB_FIORI);
      expect(
        configResultWithoutSubConfig.getConfigByUnPostfix('fiori-tools')?.ignores,
      ).not.toContain(GLOB_FIORI);
    });

    it('makes the other configs ignore a file if any of several `fiori` parsing entries parses it', async () => {
      const configResult = await computeEslintConfig(
        {eslintComments: true, fioriTools: true},
        {
          un: {
            parsing: {
              fiori: [
                {files: ['**/annotations/*.xml']},
                {files: ['**/*.xml'], ignores: ['**/webapp/**']},
              ],
            },
          },
        },
      );

      await expect(
        configResult.getRuleSeveritiesForFile('webapp/annotations/annotation.xml'),
      ).resolves.not.toHaveProperty(['eslint-comments/no-duplicate-disable']);
    });

    it('does not make the other configs ignore unrelated files if its `ignores` have a negated pattern', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: {configManifestAndAnnotations: {ignores: ['**/*.xml', '!**/keep/**']}},
        js: true,
      });

      await expect(
        configResult.getRuleSeveritiesForFile('src/keep/index.js'),
      ).resolves.toHaveProperty('no-debugger');
    });

    it('does not undo what the other configs ignore with its own `ignores`', async () => {
      const configResult = await computeEslintConfig(
        {
          fioriTools: {configManifestAndAnnotations: {ignores: ['**/legacy/**']}},
          html: true,
          htmlScripts: true,
        },
        {un: {parsing: {html: {ignores: ['**/legacy/**']}}}},
      );

      const ignores = configResult.getConfigByUnPostfix('parsing/html/html-scripts')?.ignores || [];

      expect(ignores).toIncludeAllMembers(['!**/legacy/**', '**/legacy/**']);
      expect(ignores.indexOf('!**/legacy/**')).toBeLessThan(ignores.indexOf('**/legacy/**'));
    });

    it('makes the other configs ignore its files if the function form of their `ignores` keeps any of the implicit ones', async () => {
      let implicitIgnores: readonly string[] = [];

      const configResult = await computeEslintConfig({
        fioriTools: true,
        js: {
          ignores: ({ignoresImplicit}) => {
            implicitIgnores = ignoresImplicit;
            return ignoresImplicit.slice(0, 1);
          },
        },
      });

      expect(configResult.getConfigByUnPostfix('js')?.ignores).toContain(GLOB_FIORI);
      // Users must never see the internal placeholders, which are not globs
      expect(implicitIgnores).toSatisfyAll((glob: string) => glob.startsWith('**/'));
    });

    it('makes the other configs ignore nothing if the function form of their `ignores` drops the implicit ones', async () => {
      const configResult = await computeEslintConfig({fioriTools: true, js: {ignores: () => []}});

      expect(configResult.getConfigByUnPostfix('js')?.ignores).toBeUndefined();
    });

    it('leaves `json` code blocks to `json` config even if user-provided `files` match all JSON files', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: {configManifestAndAnnotations: {files: ['**/*.json']}},
        json: true,
        markdown: true,
      });

      await expect(
        configResult.getRuleSeveritiesForFile('README.md/0_0.json'),
      ).resolves.toContainKey('json/no-duplicate-keys');
      expect(
        configResult.getConfigByUnPostfix('markdown/code-blocks')?.files,
      ).toMatchInlineSnapshot(
        '["**/*.md/**/*.?([cm])[jt]s?(x)", "**/*.md/**/*.{json,jsonc,json5,md}"]',
      );
    });

    it('does not lint `cds` and `xml` code blocks inside an `.md` file', async () => {
      const CONFIGS = {eslintComments: true, fioriTools: true, markdown: true} as const;

      const {configResult, results} = await allKeyed({
        configResult: computeEslintConfig(CONFIGS),
        results: testEslintConfig(CONFIGS, FIXTURES.codeBlocksMd, import.meta.dirname),
      });

      await expect(
        Promise.all(
          ['README.md/0_0.cds', 'README.md/1_1.xml'].map(
            async (codeBlock) => await configResult.getRuleSeveritiesForFile(codeBlock),
          ),
        ),
      ).resolves.toStrictEqual([{}, {}]);
      expect(
        results
          .flatMap((result) => result.messages)
          .filter((message) => message.fatal || message.ruleId?.startsWith('fiori-tools/')),
      ).toStrictEqual([]);
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `fiori-tools/manifest-and-annotations` eslint config', async () => {
        const FILES = ['app/webapp/manifest.json'] as const;

        const configResult = await computeEslintConfig({
          fioriTools: {configManifestAndAnnotations: {files: FILES}},
        });

        expect(
          configResult.getConfigByUnPostfix('fiori-tools/manifest-and-annotations')?.files,
        ).toStrictEqual(FILES);
      });

      it('makes the other configs, except for the ones linting JSON, ignore the user-provided `files` of `fiori-tools/manifest-and-annotations` eslint config', async () => {
        // JSON files have to be recognized even if the globs don't mention `.json`
        const FILES = ['app/webapp/manifest.*', 'app/annotations/*'] as const;

        const configResult = await computeEslintConfig({
          fioriTools: {configManifestAndAnnotations: {files: FILES}},
          json: true,
        });

        expect(configResult.getConfigByUnPostfix('fiori-tools')?.ignores).toIncludeAllMembers(
          FILES,
        );
        expect(configResult.getConfigByUnPostfix('json/json')?.ignores).not.toIncludeAnyMembers(
          FILES,
        );
        await expect(
          configResult.getRuleSeveritiesForFile('app/webapp/manifest.json'),
        ).resolves.toContainKeys(['fiori-tools/sap-flex-enabled', 'json/no-duplicate-keys']);
      });

      it('disables `fiori-tools/manifest-and-annotations` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          fioriTools: {configManifestAndAnnotations: {files: []}},
        });

        expect(
          configResult.getConfigByUnPostfix('fiori-tools/manifest-and-annotations'),
        ).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `fiori-tools/manifest-and-annotations` eslint config', async () => {
        const IGNORES = ['**/webapp/changes/**'] as const;

        const configResult = await computeEslintConfig({
          fioriTools: {configManifestAndAnnotations: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix(
          'fiori-tools/manifest-and-annotations',
        )?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });

    it('respects `overrides` and `overridesAny` in `fiori-tools/manifest-and-annotations` eslint config', async () => {
      const configResult = await computeEslintConfig({
        fioriTools: {
          configManifestAndAnnotations: {
            overrides: {'fiori-tools/sap-flex-enabled': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('fiori-tools/manifest-and-annotations')).toMatchObject({
        'fiori-tools/sap-flex-enabled': 0,
        'no-console': 0,
      });
    });
  });
});
