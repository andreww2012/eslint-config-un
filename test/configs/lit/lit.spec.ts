import type {LitPluginSettings} from '#src/configs/lit';
import {allKeyed} from '#src/utils';

beforeEach(() => {
  addInstalledPackages({lit: '3.0.0'});
});

describe('basic tests', () => {
  it('creates `lit` and `lit-a11y` eslint configs and loads `lit` and `lit-a11y` plugins if set to `true`', async () => {
    const configResult = await computeEslintConfig('lit');

    const config = configResult.getConfigByUnPostfix('lit');

    expect(config).toBeDefined();
    expect(configResult.getConfigByUnPostfix('lit-a11y')).toBeDefined();
    expect(config?.files).toBeUndefined();
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('lit')).toBeDefined();
    expect(configResult.getLoadedPlugin('lit-a11y')).toBeDefined();
  });

  it('does not create `lit` and `lit-a11y` eslint configs and does not load `lit` and `lit-a11y` plugins if set to `false`', async () => {
    const configResult = await computeEslintConfig({lit: false});

    expect(configResult.getConfigByUnPostfix('lit')).toBeUndefined();
    expect(configResult.getConfigByUnPostfix('lit-a11y')).toBeUndefined();
    expect(configResult.getLoadedPlugin('lit')).toBeUndefined();
    expect(configResult.getLoadedPlugin('lit-a11y')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `lit` eslint config', async () => {
      await expectConfigState({}, 'lit', false);
    });

    it('creates `lit` eslint config if explicitly enabled', async () => {
      await expectConfigState('lit', 'lit', true);
    });

    it('does not create `lit` eslint config and prints a warning if explicitly disabled', async () => {
      await expectConfigState({lit: false}, 'lit', ['lit', false]);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('lit is installed', () => {
      it('creates `lit` eslint config', async () => {
        await expectConfigState({}, 'lit', true, 'default');
      });

      it('creates `lit` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('lit', 'lit', ['lit', true], 'default');
      });

      it('does not create `lit` eslint config if explicitly disabled', async () => {
        await expectConfigState({lit: false}, 'lit', false, 'default');
      });
    });

    describe('lit is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `lit` eslint config', async () => {
        await expectConfigState({}, 'lit', false, 'default');
      });

      it('creates `lit` eslint config if explicitly enabled', async () => {
        await expectConfigState('lit', 'lit', true, 'default');
      });

      it('does not create `lit` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({lit: false}, 'lit', ['lit', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    describe('lit is installed', () => {
      it('creates `lit` eslint config', async () => {
        await expectConfigState({}, 'lit', true, 'misc-enabled');
      });

      it('creates `lit` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('lit', 'lit', ['lit', true], 'misc-enabled');
      });

      it('does not create `lit` eslint config if explicitly disabled', async () => {
        await expectConfigState({lit: false}, 'lit', false, 'misc-enabled');
      });
    });

    describe('lit is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `lit` eslint config', async () => {
        await expectConfigState({}, 'lit', false, 'misc-enabled');
      });

      it('does not create `lit` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({lit: false}, 'lit', ['lit', false], 'misc-enabled');
      });
    });
  });
});

const FIXTURES = {
  eventHandlerAsArrowFunction: 'event-handler-as-arrow-function.ts',
  htmlAttributeWithQuotedTemplateExpression: 'html-attribute-with-quoted-template-expression.ts',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('lit');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('lit')).toMatchObject({
      'lit/attribute-names': 2,
      'lit/ban-attributes': 0,
    });
  });

  it('`lit/quoted-expressions` rule fires on a template with a quoted expression', async () => {
    const results = await testEslintConfig(
      'lit',
      FIXTURES.htmlAttributeWithQuotedTemplateExpression,
      {
        // `.ts` files are not matched by any other config, so an extra config has to match them
        un: {extraConfigs: [{files: ['**/*.ts']}]},
        searchFixturesRelativeToPath: import.meta.dirname,
      },
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.htmlAttributeWithQuotedTemplateExpression,
      'lit/quoted-expressions',
    );

    expect(error?.message).toMatchInlineSnapshot(
      // eslint-disable-next-line no-template-curly-in-string, un/no-multiple-consecutive-spaces -- Snapshot
      '"Expressions must not be quoted inside templates  (e.g. `foo="${bar}"`)"',
    );
  });
});

describe('rules contradicting `ts/unbound-method`', () => {
  it('keeps `lit/no-template-arrow` rule on in the files without type information', async () => {
    const configResult = await computeEslintConfig({lit: true, ts: true});

    const {severitiesInTs, severitiesInJs} = await allKeyed({
      severitiesInTs: configResult.getRuleSeveritiesForFile('file.ts'),
      severitiesInJs: configResult.getRuleSeveritiesForFile('file.js'),
    });

    expect(severitiesInTs['lit/no-template-arrow']).toBe(0);
    expect(severitiesInJs['lit/no-template-arrow']).toBe(2);
  });

  it('allows passing an event handler as an arrow function if `ts` config is enabled', async () => {
    const [lintResult] = await testEslintConfig(
      {lit: true, ts: true},
      FIXTURES.eventHandlerAsArrowFunction,
      import.meta.dirname,
    );

    expect(lintResult?.messages.map(({ruleId}) => ruleId)).not.toIncludeAnyMembers([
      // `null` is for parsing errors
      null,
      'lit/no-template-arrow',
      'ts/unbound-method',
    ]);
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `lit` eslint config', async () => {
      const FILES = ['src/**/*.ts'] as const;

      const configResult = await computeEslintConfig({lit: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('lit')?.files).toStrictEqual(FILES);
    });

    it('disables `lit` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({lit: {files: []}});

      expect(configResult.getConfigByUnPostfix('lit')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `lit` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({lit: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('lit')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `lit` eslint config', async () => {
    const configResult = await computeEslintConfig({
      lit: {overrides: {'lit/attribute-names': 0}, overridesAny: {'no-console': 0}},
    });

    expect(configResult.getRuleEntrySeverity('lit', 'lit/attribute-names')).toBe(0);
    expect(configResult.getRuleEntrySeverity('lit', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `settings`', () => {
    it('does not set plugin settings when lit is enabled without options', async () => {
      const configResult = await computeEslintConfig('lit');

      expect(configResult.getConfigByUnPostfix('lit')?.settings?.['lit']).toBeUndefined();
    });

    it('assigns `elementBaseClasses` to `lit` settings property', async () => {
      const SETTINGS: Readonly<LitPluginSettings> = {elementBaseClasses: ['MyBaseElement']};

      const configResult = await computeEslintConfig('lit', {
        un: {plugins: {lit: {settings: SETTINGS}}},
      });

      expect(configResult.getConfigByUnPostfix('lit')?.settings?.['lit']).toStrictEqual(SETTINGS);
    });
  });
});
