import {ESLint} from 'eslint';
import {GLOB_HTM_HTML, GLOB_YML_YAML} from '#src/constants';

const FIXTURES = {
  licenseAndBundlerAnnotationComments: 'license-and-bundler-annotation-comments.js',
  commentWithoutSpace: 'comment-without-space.js',
  lineCommentsWithMarkers: 'line-comments-with-markers.js',
} as const;

describe('stylistic: sub config `spacedComment`', () => {
  describe('basic tests', () => {
    it('creates `stylistic/spaced-comment` eslint config by default', async () => {
      const configResult = await computeEslintConfig('stylistic');

      const config = configResult.getConfigByUnPostfix('stylistic/spaced-comment');

      expect(config).toBeDefined();
      expect(config?.files).toBeUndefined();
      expect(config?.ignores).toIncludeAllMembers([GLOB_YML_YAML, GLOB_HTM_HTML]);
    });

    it('creates `stylistic/spaced-comment` eslint config when set to `true`', async () => {
      const configResult = await computeEslintConfig({stylistic: {configSpacedComment: true}});

      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeDefined();
    });

    it('does not create `stylistic/spaced-comment` eslint config when set to `false`', async () => {
      const configResult = await computeEslintConfig({stylistic: {configSpacedComment: false}});

      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('stylistic')).toBeDefined();
    });

    it('does not create `stylistic/spaced-comment` eslint config when the parent config is disabled', async () => {
      const configResult = await computeEslintConfig({stylistic: false});

      expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
    });
  });

  describe('rules', () => {
    it('correctly sets severities by default', async () => {
      const configResult = await computeEslintConfig('stylistic');

      expect(configResult.getRuleSeverities('stylistic/spaced-comment')).toMatchObject({
        'stylistic/spaced-comment': 2,
      });
    });

    it('sets `stylistic/spaced-comment` rule options by default', async () => {
      const configResult = await computeEslintConfig('stylistic');

      expect(
        configResult.getRuleEntry('stylistic/spaced-comment', 'stylistic/spaced-comment'),
      ).toMatchInlineSnapshot(
        '[2, "always", {"block": {"balanced": true, "markers": ["!", "#__PURE__", "@__PURE__", "#__NO_SIDE_EFFECTS__", "@__NO_SIDE_EFFECTS__"]}, "line": {"markers": ["!", "", "/", "#", "#region", "#endregion"]}}]',
      );
    });

    it('only leaves `stylistic/spaced-comment` rule on when the sub-config is enabled', async () => {
      const [enabled, disabled] = await Promise.all(
        [true, false].map(async (configSpacedComment) => {
          const configResult = await computeEslintConfig({
            js: true,
            // Its rules include this one too
            stylistic: {configSpacedComment, customizeOptions: {}},
          });
          return await configResult.getRuleSeveritiesForFile('file.js');
        }),
      );

      expect(enabled?.['stylistic/spaced-comment']).toBe(2);
      expect(disabled?.['stylistic/spaced-comment']).toBe(0);
    });

    it('`stylistic/spaced-comment` rule reports a comment without a space after its start', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.commentWithoutSpace,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.commentWithoutSpace,
        'stylistic/spaced-comment',
      );

      expect(error?.message).toMatchInlineSnapshot(
        `"Expected space or tab after '/*' in comment."`,
      );
    });

    it('`stylistic/spaced-comment` rule does not report license comments and bundler annotations', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.licenseAndBundlerAnnotationComments,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.licenseAndBundlerAnnotationComments,
          'stylistic/spaced-comment',
        ),
      ).toBeUndefined();
    });

    it('`stylistic/spaced-comment` rule does not report line comments that need no space', async () => {
      const results = await testEslintConfig(
        'stylistic',
        FIXTURES.lineCommentsWithMarkers,
        import.meta.dirname,
      );

      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.lineCommentsWithMarkers,
          'stylistic/spaced-comment',
        ),
      ).toBeUndefined();
    });

    it.each([
      ['//text', '// text'],
      ['//#__PURE__', '// #__PURE__'],
      ['//#count = 0;', '// #count = 0;'],
      ['//// text', '// // text'],
      ['//!text', '//! text'],
    ])('`stylistic/spaced-comment` rule fixes `%s` to `%s`', async (comment, fixedComment) => {
      const {config} = await computeEslintConfig('stylistic');
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: config,
        fix: ({ruleId}) => ruleId === 'stylistic/spaced-comment',
      });

      const [result] = await eslint.lintText(`${comment}\n`, {filePath: 'file.js'});

      expect(result?.output).toBe(`${fixedComment}\n`);
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('inherits `files` from the parent config', async () => {
        const FILES = ['src/**/*.js'] as const;

        const configResult = await computeEslintConfig({stylistic: {files: FILES}});

        expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.files).toStrictEqual(
          FILES,
        );
      });

      it('uses user-provided `files` in `stylistic/spaced-comment` eslint config', async () => {
        const FILES = ['lib/**/*.js'] as const;

        const configResult = await computeEslintConfig({
          stylistic: {files: ['src/**/*.js'], configSpacedComment: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `stylistic/spaced-comment` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          stylistic: {configSpacedComment: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeUndefined();
        expect(configResult.getConfigByUnPostfix('stylistic')).toBeDefined();
      });

      it('does not disable `stylistic/spaced-comment` eslint config when set to empty array in the parent config', async () => {
        const configResult = await computeEslintConfig({stylistic: {files: []}});

        expect(configResult.getConfigByUnPostfix('stylistic/spaced-comment')).toBeDefined();
      });
    });

    describe('option: `ignores`', () => {
      it('inherits `ignores` from the parent config', async () => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResult = await computeEslintConfig({stylistic: {ignores: IGNORES}});

        const ignores = configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });

      it('uses user-provided `ignores` in `stylistic/spaced-comment` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResult = await computeEslintConfig({
          stylistic: {configSpacedComment: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
        expect(configResult.getConfigByUnPostfix('stylistic')?.ignores).not.toIncludeAnyMembers(
          IGNORES,
        );
      });

      it('keeps ignoring YAML and HTML files when the function form replaces the implicit ignores', async () => {
        const IGNORES = ['**/fixtures/**'] as const;

        const configResults = await Promise.all([
          computeEslintConfig({stylistic: {ignores: () => [...IGNORES]}}),
          computeEslintConfig({
            stylistic: {configSpacedComment: {ignores: () => [...IGNORES]}},
          }),
        ]);

        configResults.forEach((configResult) => {
          expect(
            configResult.getConfigByUnPostfix('stylistic/spaced-comment')?.ignores,
          ).toIncludeAllMembers([...IGNORES, GLOB_YML_YAML, GLOB_HTM_HTML]);
        });
      });
    });

    it('respects `overrides` and `overridesAny` in `stylistic/spaced-comment` eslint config', async () => {
      const configResult = await computeEslintConfig({
        stylistic: {
          configSpacedComment: {
            overrides: {'stylistic/spaced-comment': 1},
            overridesAny: {'no-console': 0},
          },
        },
      });

      expect(configResult.getRuleSeverities('stylistic/spaced-comment')).toMatchObject({
        'stylistic/spaced-comment': 1,
        'no-console': 0,
      });
    });
  });
});
