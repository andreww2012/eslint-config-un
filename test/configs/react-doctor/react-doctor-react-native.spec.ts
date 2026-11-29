const FIXTURES = {
  imageWithChildren: 'react-native-app/image-with-children.jsx',
} as const;

describe('reactDoctor: sub config `reactNative`', () => {
  beforeEach(() => {
    addInstalledPackages({react: '19.2.0', 'react-native': '0.82.0'});
  });

  describe('basic tests', () => {
    it('creates `react-doctor/react-native` eslint config when `react-native` is installed', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      const config = configResult.getConfigByUnPostfix('react-doctor/react-native');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
    });

    it('creates `react-doctor/react-native` eslint config when `expo` is installed', async () => {
      setInstalledPackages({react: '19.2.0', expo: '54.0.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/react-native')).toBeDefined();
    });

    it('does not create `react-doctor/react-native` eslint config when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configReactNative: false}});

      expect(configResult.getConfigByUnPostfix('react-doctor/react-native')).toBeUndefined();
    });

    it('does not create `react-doctor/react-native` eslint config when `react-native` is not installed', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getConfigByUnPostfix('react-doctor/react-native')).toBeUndefined();
    });

    it('creates `react-doctor/react-native` eslint config even when `react-native` is not installed if explicitly enabled', async () => {
      setInstalledPackages({react: '19.2.0'});

      const configResult = await computeEslintConfig({reactDoctor: {configReactNative: true}});

      expect(configResult.getConfigByUnPostfix('react-doctor/react-native')).toBeDefined();
    });

    it('adds `react-native` capability to the plugin settings', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(
        configResult.getConfigByUnPostfix('react-doctor/react-native')?.settings?.['react-doctor'],
      ).toMatchObject({capabilities: expect.arrayContaining(['react-native']) as unknown});
    });

    it('does not add `react-native` capability to the plugin settings when disabled', async () => {
      const configResult = await computeEslintConfig({reactDoctor: {configReactNative: false}});

      expect(
        configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'],
      ).not.toMatchObject({capabilities: expect.arrayContaining(['react-native']) as unknown});
    });

    describe('`@shopify/flash-list` is installed', () => {
      beforeEach(() => {
        addInstalledPackages({'@shopify/flash-list': '2.1.0'});
      });

      it('adds its major version to the plugin settings', async () => {
        const configResult = await computeEslintConfig('reactDoctor');

        expect(
          configResult.getConfigByUnPostfix('react-doctor/react-native')?.settings?.[
            'react-doctor'
          ],
        ).toMatchObject({shopifyFlashListMajorVersion: 2});
      });

      it('does not add its major version to the plugin settings when disabled', async () => {
        const configResult = await computeEslintConfig({reactDoctor: {configReactNative: false}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor')?.settings?.['react-doctor'],
        ).not.toHaveProperty('shopifyFlashListMajorVersion');
      });
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('reactDoctor');

      expect(configResult.getRuleSeverities('react-doctor/react-native')).toMatchObject({
        'react-doctor/rn-no-image-children': 2,
        'react-doctor/rn-prefer-pressable': 0,
      });
    });

    it('`react-doctor/rn-no-image-children` rule fires on children inside an `Image`', async () => {
      const results = await testEslintConfig(
        'reactDoctor',
        FIXTURES.imageWithChildren,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.imageWithChildren,
        'react-doctor/rn-no-image-children',
      );

      expect(error?.message).toMatchInlineSnapshot(
        `"React Native's <Image> does not render children, so this content silently disappears. Use <ImageBackground> to layer content over an image."`,
      );
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `react-doctor/react-native` eslint config', async () => {
        const FILES = ['src/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configReactNative: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/react-native')?.files).toStrictEqual(
          FILES,
        );
      });

      it('uses `files` of the parent config by default', async () => {
        const FILES = ['app/**/*.tsx'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {files: FILES}});

        expect(configResult.getConfigByUnPostfix('react-doctor/react-native')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `react-doctor/react-native` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          reactDoctor: {configReactNative: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('react-doctor/react-native')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `react-doctor/react-native` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({
          reactDoctor: {configReactNative: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('react-doctor/react-native')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses `ignores` of the parent config by default', async () => {
        const IGNORES = ['**/legacy/**'] as const;

        const configResult = await computeEslintConfig({reactDoctor: {ignores: IGNORES}});

        expect(
          configResult.getConfigByUnPostfix('react-doctor/react-native')?.ignores,
        ).toIncludeAllMembers(IGNORES);
      });
    });

    it('respects `overrides` and `overridesAny` in `react-doctor/react-native` eslint config', async () => {
      const configResult = await computeEslintConfig({
        reactDoctor: {
          configReactNative: {
            overrides: {'react-doctor/rn-no-image-children': 0},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('react-doctor/react-native')).toMatchObject({
        'react-doctor/rn-no-image-children': 0,
        'no-console': 0,
      });
    });
  });
});
