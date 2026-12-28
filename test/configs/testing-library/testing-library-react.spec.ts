describe('testing-library: sub config `react`', () => {
  describe('basic tests', () => {
    it('creates `testing-library/react` eslint config when enabled', async () => {
      const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

      const config = configResult.getConfigByUnPostfix('testing-library/react');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot(
        '["**/*[._-]spec.?([cm])[jt]s?(x)", "**/*.test.?([cm])[jt]s?(x)", "**/__test?(s)__/**/*.?([cm])[jt]s?(x)"]',
      );
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `testing-library/react` eslint config when `configReact` is disabled', async () => {
      const configResult = await computeEslintConfig({testingLibrary: {configReact: false}});

      expect(configResult.getConfigByUnPostfix('testing-library/react')).toBeUndefined();
    });

    it('creates `testing-library/react` eslint config when `react` package is installed', async () => {
      addInstalledPackages({react: '19.0.0'});

      const configResult = await computeEslintConfig({testingLibrary: true}, {reset: true});

      expect(configResult.getConfigByUnPostfix('testing-library/react')).toBeDefined();
    });
  });

  describe('rules', async () => {
    const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

    it('correctly sets severities by default', () => {
      expect(configResult.getRuleSeverities('testing-library/react')).toMatchObject({
        'testing-library/no-container': 2,
        'testing-library/no-test-id-queries': 1,
        'testing-library/consistent-data-testid': 0,
      });
    });

    it('disables `testing-library/no-dom-import` rule if `@testing-library/react` is not installed', () => {
      expect(
        configResult.getRuleEntrySeverity('testing-library/react', 'testing-library/no-dom-import'),
      ).toBe(0);
    });

    it.each([
      {vitest: false, severity: 2},
      // Vitest has no global `afterEach` by default, so nothing is cleaned up automatically
      {vitest: true, severity: 0},
      {vitest: {useGlobalApis: 'optional'}, severity: 0},
      {vitest: {useGlobalApis: 'always'}, severity: 2},
    ] as const)(
      'sets severity of `testing-library/no-manual-cleanup` rule to $severity if `vitest` config is set to `$vitest`',
      async ({vitest, severity}) => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: true},
          vitest,
        });

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/no-manual-cleanup',
          ),
        ).toBe(severity);
      },
    );

    it('disables `testing-library/no-manual-cleanup` rule if `vitest` is installed and its config is disabled', async () => {
      addInstalledPackages({vitest: '5.0.0'});

      const configResult = await computeEslintConfig({
        testingLibrary: {configReact: true},
        vitest: false,
      });

      expect(
        configResult.getRuleEntrySeverity(
          'testing-library/react',
          'testing-library/no-manual-cleanup',
        ),
      ).toBe(0);
    });

    it('enables `testing-library/no-dom-import` rule if `@testing-library/react` is installed', async () => {
      addInstalledPackages({'@testing-library/react': '1.0.0'});

      const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

      expect(
        configResult.getRuleEntry('testing-library/react', 'testing-library/no-dom-import'),
      ).toStrictEqual([2, 'react']);
    });

    it('includes `fireEvent` in `testing-library/await-async-events` event module list (async for react)', () => {
      expect(
        configResult.getRuleEntry('testing-library/react', 'testing-library/await-async-events'),
      ).toMatchInlineSnapshot('[2, {"eventModule": ["userEvent"]}]');
    });

    it('does not include options in `testing-library/no-await-sync-events` rule (fireEvent is async for react)', () => {
      expect(
        configResult.getRuleEntry('testing-library/react', 'testing-library/no-await-sync-events'),
      ).toMatchInlineSnapshot('[2, {"eventModules": ["fire-event"]}]');
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `testing-library/react` eslint config', async () => {
        const FILES = ['src/**/*.spec.tsx'] as const;

        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('testing-library/react')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `testing-library/react` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('testing-library/react')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `testing-library/react` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('testing-library/react')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });

    it('respects `overrides` and `overridesAny` in `testing-library/react` eslint config', async () => {
      const configResult = await computeEslintConfig({
        testingLibrary: {
          configReact: {
            overrides: {'testing-library/await-async-queries': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(
        configResult.getRuleEntrySeverity(
          'testing-library/react',
          'testing-library/await-async-queries',
        ),
      ).toBe(0);
      expect(configResult.getRuleEntrySeverity('testing-library/react', 'no-console')).toBe(0);
    });
  });

  describe('options', () => {
    describe('option: `allowContainerFirstChild`', () => {
      it('sets `allowContainerFirstChild: true` in `testing-library/no-node-access` rule options by default', async () => {
        const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

        expect(
          configResult.getRuleEntry('testing-library/react', 'testing-library/no-node-access'),
        ).toMatchInlineSnapshot('[2, {"allowContainerFirstChild": true}]');
      });

      it('sets `allowContainerFirstChild: false` in `testing-library/no-node-access` rule options when set to `false`', async () => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {allowContainerFirstChild: false}},
        });

        expect(
          configResult.getRuleEntry('testing-library/react', 'testing-library/no-node-access'),
        ).toMatchInlineSnapshot('[2, {"allowContainerFirstChild": false}]');
      });
    });

    describe('option: `consistentDataTestId`', () => {
      it('does not enforce consistent data-testid in `testing-library/consistent-data-testid` rule by default', async () => {
        const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/consistent-data-testid',
          ),
        ).toBe(0);
      });

      it('enables `testing-library/consistent-data-testid` rule when provided a pattern', async () => {
        const PATTERN = '^[a-z-]+';

        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {consistentDataTestId: {testIdPattern: PATTERN}}},
        });

        expect(
          configResult.getRuleEntryOptions(
            'testing-library/react',
            'testing-library/consistent-data-testid',
          ),
        ).toStrictEqual([{testIdPattern: PATTERN}]);
      });
    });

    describe('option: `preferAssertStyle`', () => {
      it('does not enforce assert style in `testing-library/prefer-explicit-assert` rule by default', async () => {
        const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-explicit-assert',
          ),
        ).toBe(0);
      });

      it('enables `testing-library/prefer-explicit-assert` rule when set to `explicit`', async () => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {preferAssertStyle: 'explicit'}},
        });

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-explicit-assert',
          ),
        ).toBe(2);
      });

      it('enables `testing-library/prefer-implicit-assert` rule when set to `implicit`', async () => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {preferAssertStyle: 'implicit'}},
        });

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-implicit-assert',
          ),
        ).toBe(2);
      });
    });

    describe('option: `preferQueryMatchers`', () => {
      it('disables `testing-library/prefer-query-matchers` rule by default', async () => {
        const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-query-matchers',
          ),
        ).toBe(0);
      });

      it('enables `testing-library/prefer-query-matchers` rule with provided entries', async () => {
        const MATCHERS = [{matcher: 'toBeVisible', query: 'get'}] as const;

        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {preferQueryMatchers: [...MATCHERS]}},
        });

        expect(
          configResult.getRuleEntryOptions(
            'testing-library/react',
            'testing-library/prefer-query-matchers',
          ),
        ).toStrictEqual([{validEntries: MATCHERS}]);
      });
    });

    describe('option: `preferUserEventOverFireEvent`', () => {
      it('enables `testing-library/prefer-user-event` rule by default if `@testing-library/user-event` is installed', async () => {
        addInstalledPackages({'@testing-library/user-event': '14.0.0'});

        const configResult = await computeEslintConfig({testingLibrary: {configReact: true}});

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-user-event',
          ),
        ).toBe(2);
      });

      it('disables `testing-library/prefer-user-event` rule when set to `false`', async () => {
        const configResult = await computeEslintConfig({
          testingLibrary: {configReact: {preferUserEventOverFireEvent: false}},
        });

        expect(
          configResult.getRuleEntrySeverity(
            'testing-library/react',
            'testing-library/prefer-user-event',
          ),
        ).toBe(0);
      });
    });
  });
});
