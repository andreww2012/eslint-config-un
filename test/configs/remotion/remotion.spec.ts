beforeEach(() => {
  addInstalledPackages({remotion: '4.0.550'});
});

describe('basic tests', () => {
  it('creates `remotion` eslint config and loads `remotion` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('remotion');

    const config = configResult.getConfigByUnPostfix('remotion');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('remotion')).toBeDefined();
  });

  it('does not create `remotion` eslint config and does not load `remotion` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({remotion: false});

    expect(configResult.getConfigByUnPostfix('remotion')).toBeUndefined();
    expect(configResult.getLoadedPlugin('remotion')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `remotion` eslint config', async () => {
      await expectConfigState({}, 'remotion', false);
    });

    it('creates `remotion` eslint config if explicitly enabled', async () => {
      await expectConfigState('remotion', 'remotion', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`remotion` is installed', () => {
      it('creates `remotion` eslint config by default', async () => {
        await expectConfigState({}, 'remotion', true, 'default');
      });

      it('creates `remotion` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('remotion', 'remotion', ['remotion', true], 'default');
      });

      it('does not create `remotion` eslint config if explicitly disabled', async () => {
        await expectConfigState({remotion: false}, 'remotion', false, 'default');
      });
    });

    describe('`remotion` is not installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `remotion` eslint config', async () => {
        await expectConfigState({}, 'remotion', false, 'default');
      });

      it('creates `remotion` eslint config if explicitly enabled', async () => {
        await expectConfigState('remotion', 'remotion', true, 'default');
      });

      it('does not create `remotion` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState({remotion: false}, 'remotion', ['remotion', false], 'default');
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `remotion` eslint config when `remotion` is installed', async () => {
      await expectConfigState({}, 'remotion', true, 'misc-enabled');
    });

    it('creates `remotion` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState({remotion: true}, 'remotion', ['remotion', true], 'misc-enabled');
    });

    it('does not create `remotion` eslint config if explicitly disabled', async () => {
      await expectConfigState({remotion: false}, 'remotion', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  mathRandomCall: 'math-random-call.js',
  nativeImgElement: 'native-img-element.jsx',
} as const;

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('remotion');

    expect(configResult.getRuleSeverities('remotion')).toMatchObject({
      'remotion/deterministic-randomness': 2,
      'remotion/non-pure-animation': 1,
      'remotion/slow-css-property': 0,
    });
  });

  it('`remotion/deterministic-randomness` rule fires on a `Math.random()` call', async () => {
    const results = await testEslintConfig(
      'remotion',
      FIXTURES.mathRandomCall,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.mathRandomCall,
      'remotion/deterministic-randomness',
    );

    expect(error?.message).toMatchInlineSnapshot(`
      "The result of Math.random() will change between frames while in rendering mode.
      Use the \`random()\` API from Remotion to get a deterministic pseudorandom value.
      If you are sure you want a true random value, use \`random(null)\` to hide this warning.
      See: https://remotion.dev/docs/using-randomness"
    `);
  });

  it('`remotion/warn-native-media-tag` rule fires on a native `<img>` element', async () => {
    const results = await testEslintConfig(
      'remotion',
      FIXTURES.nativeImgElement,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.nativeImgElement,
      'remotion/warn-native-media-tag',
    );

    expect(error?.message).toMatchInlineSnapshot(
      `"Prefer the <Img /> tag from 'remotion' package, because it will wait until the image is loaded when you are rendering your video."`,
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `remotion` eslint config', async () => {
      const FILES = ['src/remotion/**/*.tsx'] as const;

      const configResult = await computeEslintConfig({remotion: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('remotion')?.files).toStrictEqual(FILES);
    });

    it('disables `remotion` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({remotion: {files: []}});

      expect(configResult.getConfigByUnPostfix('remotion')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `remotion` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({remotion: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('remotion')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `remotion` eslint config', async () => {
    const configResult = await computeEslintConfig({
      remotion: {
        overrides: {'remotion/slow-css-property': 1},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('remotion')).toMatchObject({
      'remotion/slow-css-property': 1,
      'no-console': 0,
    });
  });
});
