const FIXTURES = {
  sqlTaggedTemplate: 'sql-tagged-template.js',
} as const;

describe('postgresql: sub config `embeddedSql`', () => {
  describe('basic tests', () => {
    it('creates `postgresql/embedded-sql` eslint config with the `embedded-sql` processor if set to `true`', async () => {
      const configResult = await computeEslintConfig({postgresql: {configEmbeddedSql: true}});

      const config = configResult.getConfigByUnPostfix('postgresql/embedded-sql');

      expect(config).toBeDefined();
      expect(config?.files).toMatchInlineSnapshot('["**/*.?([cm])[jt]s?(x)"]');
      expect(config?.ignores?.length).toBeGreaterThan(0);
      expect(config?.processor).toMatchObject({meta: {name: 'postgresql/embedded-sql'}});
    });

    it('does not create `postgresql/embedded-sql` eslint config by default', async () => {
      const configResult = await computeEslintConfig('postgresql');

      expect(configResult.getConfigByUnPostfix('postgresql/embedded-sql')).toBeUndefined();
    });

    it('creates `postgresql/embedded-sql` and `parsing/sql` eslint configs independently of main `postgresql` config being disabled via `files: []`', async () => {
      const configResult = await computeEslintConfig({
        postgresql: {files: [], configEmbeddedSql: true},
      });

      expect(configResult.getConfigByUnPostfix('postgresql')).toBeUndefined();
      expect(configResult.getConfigByUnPostfix('postgresql/embedded-sql')).toBeDefined();
      expect(configResult.getConfigByUnPostfix('parsing/sql')?.files).toMatchInlineSnapshot(
        '["**/*.sql"]',
      );
    });
  });

  describe('rules', () => {
    it('`postgresql/no-equality-with-null` rule fires in a `sql` tagged template literal', async () => {
      const results = await testEslintConfig(
        {postgresql: {configEmbeddedSql: true}},
        FIXTURES.sqlTaggedTemplate,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.sqlTaggedTemplate,
        'postgresql/no-equality-with-null',
      );

      expect(error?.line).toBe(3);
    });
  });

  describe('un options', () => {
    describe('option: `files`', () => {
      it('uses user-provided `files` in `postgresql/embedded-sql` eslint config', async () => {
        const FILES = ['src/db/**/*.ts'] as const;

        const configResult = await computeEslintConfig({
          postgresql: {configEmbeddedSql: {files: FILES}},
        });

        expect(configResult.getConfigByUnPostfix('postgresql/embedded-sql')?.files).toStrictEqual(
          FILES,
        );
      });

      it('disables `postgresql/embedded-sql` eslint config when set to empty array', async () => {
        const configResult = await computeEslintConfig({
          postgresql: {configEmbeddedSql: {files: []}},
        });

        expect(configResult.getConfigByUnPostfix('postgresql/embedded-sql')).toBeUndefined();
      });
    });

    describe('option: `ignores`', () => {
      it('uses user-provided `ignores` in `postgresql/embedded-sql` eslint config and merges them with defaults', async () => {
        const IGNORES = ['**/migrations/**'] as const;

        const configResult = await computeEslintConfig({
          postgresql: {configEmbeddedSql: {ignores: IGNORES}},
        });

        const ignores = configResult.getConfigByUnPostfix('postgresql/embedded-sql')?.ignores;

        expect(ignores).toIncludeAllMembers(IGNORES);
        expect(ignores?.length).toBeGreaterThan(IGNORES.length);
      });
    });
  });
});
