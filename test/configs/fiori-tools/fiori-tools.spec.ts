beforeEach(() => {
  addInstalledPackages({'@sap/ux-ui5-tooling': '1.20.0'});
});

describe('basic tests', () => {
  it('creates `fiori-tools` eslint config and loads `fiori-tools` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('fioriTools');

    const config = configResult.getConfigByUnPostfix('fiori-tools');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/webapp/**/*.?([cm])[jt]s"]');
    expect(config?.ignores).toMatchInlineSnapshot(
      '["**/webapp/manifest.json", "**/*.{cds,change,properties,xml}", "!**/*.md?(x)/**/*.*", "**/*.css", "**/*.scss", "**/*.json", "**/*.jsonc", "**/*.json5", "**/*.y?(a)ml", "**/*.toml", "**/*.soml", "**/*.{mmd,mermaid}", "**/*.sql", "**/*.md", "**/*.htm?(l)", "**/*.mdx", "**/*.{graphql,gql}", "**/webapp/test/**", "**/webapp/{localService,localservice}/mockserver.js", "**/*.d.?([cm])ts", "**/changes_preview.{js,ts}", "**/{Gruntfile,gulpfile}.js", "**/{backup,target}/**/webapp/**"]',
    );

    expect(configResult.getLoadedPlugin('fiori-tools')).toBeDefined();
  });

  it('does not create `fiori-tools` eslint config and does not load `fiori-tools` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({fioriTools: false});

    expect(configResult.getConfigByUnPostfix('fiori-tools')).toBeUndefined();
    expect(configResult.getLoadedPlugin('fiori-tools')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `fiori-tools` eslint config', async () => {
      await expectConfigState({}, 'fiori-tools', false);
    });

    it('creates `fiori-tools` eslint config if explicitly enabled', async () => {
      await expectConfigState('fioriTools', 'fiori-tools', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`@sap/ux-ui5-tooling` is installed', () => {
      it('creates `fiori-tools` eslint config by default', async () => {
        await expectConfigState({}, 'fiori-tools', true, 'default');
      });

      it('creates `fiori-tools` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('fioriTools', 'fiori-tools', ['fioriTools', true], 'default');
      });

      it('does not create `fiori-tools` eslint config if explicitly disabled', async () => {
        await expectConfigState({fioriTools: false}, 'fiori-tools', false, 'default');
      });
    });

    describe('`@sap/ux-ui5-tooling` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `fiori-tools` eslint config', async () => {
        await expectConfigState({}, 'fiori-tools', false, 'default');
      });

      it('creates `fiori-tools` eslint config if explicitly enabled', async () => {
        await expectConfigState('fioriTools', 'fiori-tools', true, 'default');
      });

      it('does not create `fiori-tools` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {fioriTools: false},
          'fiori-tools',
          ['fioriTools', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `fiori-tools` eslint config when `@sap/ux-ui5-tooling` is installed', async () => {
      await expectConfigState({}, 'fiori-tools', true, 'misc-enabled');
    });

    it('creates `fiori-tools` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        {fioriTools: true},
        'fiori-tools',
        ['fioriTools', true],
        'misc-enabled',
      );
    });

    it('does not create `fiori-tools` eslint config if explicitly disabled', async () => {
      await expectConfigState({fioriTools: false}, 'fiori-tools', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  localStorageWrite: 'webapp/local-storage-write.js',
} as const;

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('fioriTools');

    expect(configResult.getRuleSeverities('fiori-tools')).toMatchObject({
      'fiori-tools/sap-no-localstorage': 2,
      'fiori-tools/sap-browser-api-error': 0,
    });
  });

  it('`fiori-tools/sap-no-localstorage` rule fires on a `localStorage` write', async () => {
    const results = await testEslintConfig(
      'fioriTools',
      FIXTURES.localStorageWrite,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.localStorageWrite,
      'fiori-tools/sap-no-localstorage',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"Local storage must not be used in a Fiori application"',
    );
  });

  it('does not apply to the tests of the app', async () => {
    const configResult = await computeEslintConfig('fioriTools');

    await expect(
      configResult.getRuleSeveritiesForFile('webapp/test/integration/AllJourneys.js'),
    ).resolves.not.toHaveProperty('fiori-tools/sap-no-localstorage');
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `fiori-tools` eslint config', async () => {
      const FILES = ['app/webapp/**/*.js'] as const;

      const configResult = await computeEslintConfig({fioriTools: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('fiori-tools')?.files).toStrictEqual(FILES);
    });

    it('disables `fiori-tools` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({fioriTools: {files: []}});

      expect(configResult.getConfigByUnPostfix('fiori-tools')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `fiori-tools` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/webapp/thirdparty/**'] as const;

      const configResult = await computeEslintConfig({fioriTools: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('fiori-tools')?.ignores;

      expect(ignores).toIncludeAllMembers([...IGNORES, '**/webapp/test/**']);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `fiori-tools` eslint config', async () => {
    const configResult = await computeEslintConfig({
      fioriTools: {
        overrides: {'fiori-tools/sap-no-localstorage': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('fiori-tools')).toMatchObject({
      'fiori-tools/sap-no-localstorage': 0,
      'no-console': 0,
    });
  });
});
