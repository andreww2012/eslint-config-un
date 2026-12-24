import {ESLint} from 'eslint';
import type {ReturnTypeAwaited} from '#src/types';

// A rule is left autofixable <=> its `meta.fixable` survives in the registered plugin
const isAutofixable = (
  configResult: ReturnTypeAwaited<typeof computeEslintConfig>,
  ruleName: string,
) => Boolean(configResult.getLoadedPlugin('unicorn')?.rules?.[ruleName]?.meta?.fixable);

describe('option: `autofixDisabledGloballyFor`', () => {
  const DISABLED_BY_DEFAULT_RULE = 'catch-error-name';
  const NOT_DISABLED_BY_DEFAULT_RULE = 'comment-content';

  it('disables autofix only for the default rule list when option is not set', async () => {
    const configResult = await computeEslintConfig('unicorn');

    expect(isAutofixable(configResult, DISABLED_BY_DEFAULT_RULE)).toBe(false);
    expect(isAutofixable(configResult, NOT_DISABLED_BY_DEFAULT_RULE)).toBe(true);
  });

  it('disables autofix for every fixable rule when set to `true`', async () => {
    const configResult = await computeEslintConfig('unicorn', {
      un: {autofixDisabledGloballyFor: true},
    });

    expect(isAutofixable(configResult, DISABLED_BY_DEFAULT_RULE)).toBe(false);
    expect(isAutofixable(configResult, NOT_DISABLED_BY_DEFAULT_RULE)).toBe(false);
  });

  it('disables no autofixes at all when set to `false`', async () => {
    const configResult = await computeEslintConfig('unicorn', {
      un: {autofixDisabledGloballyFor: false},
    });

    expect(isAutofixable(configResult, DISABLED_BY_DEFAULT_RULE)).toBe(true);
    expect(isAutofixable(configResult, NOT_DISABLED_BY_DEFAULT_RULE)).toBe(true);
  });

  it('disables autofix for every fixable rule of a plugin set to `true` in `plugins`', async () => {
    const configResult = await computeEslintConfig('unicorn', {
      un: {autofixDisabledGloballyFor: {plugins: {unicorn: true}}},
    });

    expect(isAutofixable(configResult, NOT_DISABLED_BY_DEFAULT_RULE)).toBe(false);
  });

  it('keeps autofix for a rule set to `false` in `rules` of an opted-in plugin', async () => {
    const configResult = await computeEslintConfig('unicorn', {
      un: {
        autofixDisabledGloballyFor: {
          plugins: {unicorn: true},
          rules: {[`unicorn/${NOT_DISABLED_BY_DEFAULT_RULE}`]: false},
        },
      },
    });

    expect(isAutofixable(configResult, NOT_DISABLED_BY_DEFAULT_RULE)).toBe(true);
    expect(isAutofixable(configResult, DISABLED_BY_DEFAULT_RULE)).toBe(false);
  });

  it('leaves the plugin untouched when none of its fixable rules is selected', async () => {
    const configResult = await computeEslintConfig('regexp', {
      un: {autofixDisabledGloballyFor: {rules: {'regexp/prefer-w': false}}},
    });

    expect(
      configResult.getLoadedPlugin('regexp')?.rules?.['prefer-w']?.meta?.fixable,
    ).toBeDefined();
  });

  it('respects the `prefix` of the `plugins` option', async () => {
    const configResult = await computeEslintConfig('unicorn', {
      un: {
        plugins: {unicorn: {prefix: 'unicorn-renamed'}},
        autofixDisabledGloballyFor: {plugins: {unicorn: true}},
      },
    });

    expect(
      configResult.getLoadedPlugin('unicorn')?.rules?.[NOT_DISABLED_BY_DEFAULT_RULE]?.meta?.fixable,
    ).toBeUndefined();
  });

  // They can't be registered with another implementation under the same name
  describe('vanilla rules', () => {
    const RULE = 'prefer-const';
    const RULE_COPY = `disable-autofix/${RULE}`;

    it('replaces a rule set to `true` in `rules` with its copy without the autofix', async () => {
      const configResult = await computeEslintConfig('js', {
        un: {autofixDisabledGloballyFor: {rules: {[RULE]: true}}},
      });
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: configResult.config,
        ruleFilter: ({ruleId}) => ruleId.endsWith(RULE),
        fix: true,
      });
      const [lintResult] = await eslint.lintText('let value = 1;\nexport {value};\n');

      expect(lintResult?.messages.map(({ruleId}) => ruleId)).toStrictEqual([RULE_COPY]);
      expect(lintResult?.output).toBeUndefined();
    });

    it('keeps the severity and the options of the rule', async () => {
      const {getRuleEntry: getRuleEntryByDefault} = await computeEslintConfig('js');
      const {getRuleEntry} = await computeEslintConfig('js', {
        un: {autofixDisabledGloballyFor: {rules: {[RULE]: true}}},
      });

      expect(getRuleEntry('js', RULE)).toBeUndefined();
      expect(getRuleEntry('js', RULE_COPY)).toStrictEqual(getRuleEntryByDefault('js', RULE));
    });

    it('replaces the rule in every config, so that it can still be turned off', async () => {
      const {getRuleSeveritiesForFile} = await computeEslintConfig('js', {
        un: {
          autofixDisabledGloballyFor: {rules: {[RULE]: true}},
          extraConfigs: [{files: ['**/*.generated.js'], rules: {[RULE]: 0}}],
        },
      });
      const [severities, severitiesInGeneratedFile] = await Promise.all([
        getRuleSeveritiesForFile('file.js'),
        getRuleSeveritiesForFile('file.generated.js'),
      ]);

      expect(severities[RULE_COPY]).toBe(2);
      expect(severitiesInGeneratedFile[RULE_COPY]).toBe(0);
    });

    it('respects a rule entry that disables the autofix as well', async () => {
      const {getRuleEntry} = await computeEslintConfig(
        {js: {overrides: {[RULE]: {severity: 1, disableAutofix: true}}}},
        {un: {autofixDisabledGloballyFor: {rules: {[RULE]: true}}}},
      );

      expect(getRuleEntry('js', RULE)).toBeUndefined();
      expect(getRuleEntry('js', RULE_COPY)).toBe(1);
    });

    it('replaces only the fixable rules when set to `true`, except for the ones set to `false`', async () => {
      const {getRuleSeverities} = await computeEslintConfig('js', {
        un: {autofixDisabledGloballyFor: {plugins: {'': true}, rules: {curly: false}}},
      });
      const severities = getRuleSeverities('js');

      expect(severities).toHaveProperty([RULE_COPY]);
      expect(severities).toHaveProperty(['no-undef']);
      expect(severities).toHaveProperty(['curly']);
      expect(severities).not.toHaveProperty(['disable-autofix/no-undef']);
      expect(severities).not.toHaveProperty(['disable-autofix/curly']);

      const {getRuleEntry} = await computeEslintConfig('js', {
        un: {autofixDisabledGloballyFor: true},
      });

      expect(getRuleEntry('js', RULE_COPY)).toBeDefined();
    });
  });
});
