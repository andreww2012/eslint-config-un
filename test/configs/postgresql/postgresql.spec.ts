import {GLOB_SQL} from '../../../src/constants';

const FIXTURES = {
  deleteWithoutWhere: 'delete-without-where.sql',
  misspelledKeyword: 'misspelled-keyword.sql',
  sqlCodeBlocksMd: 'sql-code-blocks.md',
  sqlCodeBlockMdx: 'sql-code-block.mdx',
} as const;

beforeEach(() => {
  addInstalledPackages({pg: '8.16.0'});
});

describe('basic tests', () => {
  it('creates `postgresql` and `parsing/sql` eslint configs and loads `postgresql` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('postgresql');

    const config = configResult.getConfigByUnPostfix('postgresql');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/*.sql"]');

    const ignores = config?.ignores;

    expect(ignores?.length).toBeGreaterThan(0);
    expect(ignores).not.toIncludeAnyMembers([GLOB_SQL]);

    const parsingConfig = configResult.getConfigByUnPostfix('parsing/sql');

    expect(parsingConfig?.files).toMatchInlineSnapshot('["**/*.sql"]');
    // Without `meta`, ESLint cannot cache the lint results
    expect(parsingConfig?.languageOptions).toMatchObject({
      parser: {
        meta: {name: 'eslint-plugin-postgresql/parser', version: expect.any(String) as unknown},
        parseForESLint: expect.any(Function) as unknown,
      },
    });

    expect(configResult.getLoadedPlugin('postgresql')).toBeDefined();
  });

  it('does not create `postgresql` and `parsing/sql` eslint configs and does not load `postgresql` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({postgresql: false});

    expect(configResult.getConfigByUnPostfix('postgresql')).toBeUndefined();
    expect(configResult.getConfigByUnPostfix('parsing/sql')).toBeUndefined();
    expect(configResult.getLoadedPlugin('postgresql')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `postgresql` eslint config', async () => {
      await expectConfigState({}, 'postgresql', false);
    });

    it('creates `postgresql` eslint config if explicitly enabled', async () => {
      await expectConfigState('postgresql', 'postgresql', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    describe('`pg` is installed', () => {
      it('creates `postgresql` eslint config by default', async () => {
        await expectConfigState({}, 'postgresql', true, 'default');
      });

      it('creates `postgresql` eslint config and prints a warning if explicitly enabled', async () => {
        await expectConfigState('postgresql', 'postgresql', ['postgresql', true], 'default');
      });

      it('does not create `postgresql` eslint config if explicitly disabled', async () => {
        await expectConfigState({postgresql: false}, 'postgresql', false, 'default');
      });
    });

    describe('only `postgres` is installed', () => {
      beforeEach(() => {
        setInstalledPackages({postgres: '3.4.0'});
      });

      it('creates `postgresql` eslint config by default', async () => {
        await expectConfigState({}, 'postgresql', true, 'default');
      });
    });

    describe('no PostgreSQL client is installed', () => {
      beforeEach(() => {
        setInstalledPackages({});
      });

      it('does not create `postgresql` eslint config', async () => {
        await expectConfigState({}, 'postgresql', false, 'default');
      });

      it('creates `postgresql` eslint config if explicitly enabled', async () => {
        await expectConfigState('postgresql', 'postgresql', true, 'default');
      });

      it('does not create `postgresql` eslint config and prints a warning if explicitly disabled', async () => {
        await expectConfigState(
          {postgresql: false},
          'postgresql',
          ['postgresql', false],
          'default',
        );
      });
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `postgresql` eslint config when `pg` is installed', async () => {
      await expectConfigState({}, 'postgresql', true, 'misc-enabled');
    });

    it('creates `postgresql` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState(
        {postgresql: true},
        'postgresql',
        ['postgresql', true],
        'misc-enabled',
      );
    });

    it('does not create `postgresql` eslint config if explicitly disabled', async () => {
      await expectConfigState({postgresql: false}, 'postgresql', false, 'misc-enabled');
    });
  });
});

describe('rules', () => {
  it('correctly sets severities by default', async () => {
    const configResult = await computeEslintConfig('postgresql');

    expect(configResult.getRuleSeverities('postgresql')).toMatchObject({
      'postgresql/require-where-in-delete': 2,
      'postgresql/no-leading-wildcard-like': 1,
      'postgresql/require-limit': 0,
    });
  });

  it('`postgresql/require-where-in-delete` rule fires on a .sql file deleting every row', async () => {
    const results = await testEslintConfig(
      'postgresql',
      FIXTURES.deleteWithoutWhere,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.deleteWithoutWhere,
      'postgresql/require-where-in-delete',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"DELETE without WHERE removes every row in the table. Add a WHERE clause, or use TRUNCATE if you really mean to empty the table."',
    );
  });

  it('`postgresql/no-syntax-error` rule fires on a .sql file with a misspelled keyword', async () => {
    const results = await testEslintConfig(
      'postgresql',
      FIXTURES.misspelledKeyword,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.misspelledKeyword,
      'postgresql/no-syntax-error',
    );

    expect(error?.message).toMatchInlineSnapshot(
      '"PostgreSQL syntax error: syntax error at or near "SELEC""',
    );
  });

  describe('code blocks inside .md files', async () => {
    const results = await testEslintConfig(
      {postgresql: true, markdown: true},
      FIXTURES.sqlCodeBlocksMd,
      import.meta.dirname,
    );

    it('`postgresql/no-equality-with-null` rule fires in a `sql` code block', () => {
      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.sqlCodeBlocksMd,
        'postgresql/no-equality-with-null',
      );

      expect(error?.line).toBe(4);
    });

    it('`postgresql/require-where-in-delete` rule does not fire in a `sql` code block', () => {
      expect(
        findLintMessageFromLintResults(
          results,
          FIXTURES.sqlCodeBlocksMd,
          'postgresql/require-where-in-delete',
        ),
      ).toBeUndefined();
    });
  });

  it('`postgresql/no-equality-with-null` rule fires in a `sql` code block inside an .mdx file', async () => {
    const results = await testEslintConfig(
      {postgresql: true, mdx: true},
      FIXTURES.sqlCodeBlockMdx,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.sqlCodeBlockMdx,
      'postgresql/no-equality-with-null',
    );

    expect(error?.line).toBe(4);
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `postgresql` eslint config', async () => {
      const FILES = ['migrations/**/*.sql'] as const;

      const configResult = await computeEslintConfig({postgresql: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('postgresql')?.files).toStrictEqual(FILES);
      expect(configResult.getConfigByUnPostfix('parsing/sql')?.files).toStrictEqual(FILES);
    });

    it('disables `postgresql` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({postgresql: {files: []}});

      expect(configResult.getConfigByUnPostfix('postgresql')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('parsing/sql')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `postgresql` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/seeds/**'] as const;

      const configResult = await computeEslintConfig({postgresql: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('postgresql')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `postgresql` eslint config', async () => {
    const configResult = await computeEslintConfig({
      postgresql: {
        overrides: {'postgresql/require-where-in-delete': 0},
        overridesAny: {'no-console': 0},
      },
    });

    expect(configResult.getRuleSeverities('postgresql')).toMatchObject({
      'postgresql/require-where-in-delete': 0,
      'no-console': 0,
    });
  });
});
