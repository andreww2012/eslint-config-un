const FIXTURES = {
  inputWithOnChange: 'preact-input-with-on-change.jsx',
} as const;

describe('reactDoctor: sub config `preact`', () => {
  beforeEach(() => {
    addInstalledPackages({preact: '10.27.0'});
  });

  describe('basic tests', () => {
    it('creates `react-doctor/preact` eslint config when `preact` is installed', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      const config = configResult.getConfigByUnPostfix('react-doctor/preact');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('does not create `react-doctor/preact` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configPreact: false}});

      expect(configResult.getConfigByUnPostfix('react-doctor/preact')).toBeUndefined();
    });

    it('does not create `react-doctor/preact` eslint config when `preact` is not installed', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/preact')).toBeUndefined();
    });

    it('creates `react-doctor/preact` eslint config even when `preact` is not installed if explicitly enabled', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig({reactDoctor: {configPreact: true}});

      expect(configResult.getConfigByUnPostfix('react-doctor/preact')).toBeDefined();
    });

    it('adds `preact` capability to the plugin settings', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(
        configResult.getConfigByUnPostfix('react-doctor/preact')?.settings?.['react-doctor'],
      ).toMatchObject({capabilities: expect.arrayContaining(['preact']) as unknown});
    });

    it('does not add `preact` capability to the plugin settings when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configPreact: false}});

      expect(
        configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'],
      ).not.toMatchObject({capabilities: expect.arrayContaining(['preact']) as unknown});
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getRuleSeverities('react-doctor/preact')).toMatchObject({
        'react-doctor/preact-no-children-length': 2,
        'react-doctor/preact-prefer-oninput': 2,
      });
    });

    it('`react-doctor/preact-prefer-oninput` rule fires on `onChange` on a text input', async () => {
      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.inputWithOnChange,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.inputWithOnChange,
        'react-doctor/preact-prefer-oninput',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"Your users see no live updates because `onChange` on text inputs in Preact core only fires on blur, so use `onInput` instead. `preact/compat` handles this for you."',
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `react-doctor/preact` eslint config', async () => {
        const FILES = ['src/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configPreact: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/preact')?.files).toStrictEqual(
          FILES,
        );
      });

      it('uses `files` of the parent config by default', async () => {
        const FILES = ['app/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

        expect(configResult.getConfigByUnPostfix('react-doctor/preact')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `react-doctor/preact` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          reactDoctor: {configPreact: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/preact')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `react-doctor/preact` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configPreact: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('react-doctor/preact')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses `ignores` of the parent config by default', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/preact')?.ignores,
        ).toIncludeAllMembers(IGNORES);
      });
    });

    it('respects `overrides` and `overridesAny` in `react-doctor/preact` eslint config', async () => {
      const configResult = await computeEslintConfig({
        reactDoctor: {
          configPreact: {
            overrides: {'react-doctor/preact-prefer-oninput': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('react-doctor/preact')).toMatchObject({
        'react-doctor/preact-prefer-oninput': 0,
        'no-console': 0,
      });
    });
  });
});
