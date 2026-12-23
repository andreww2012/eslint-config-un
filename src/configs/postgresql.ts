// cspell:ignore kysely
import {ERROR, GLOB_JS_TS_X, GLOB_SQL, OFF, WARNING} from '../constants';
import type {UnFlatConfigEntryFilesAndIgnores} from '../eslint/eslint-types';
import {generatePackageToLoadProperty} from '../loaders';
import type {Prettify} from '../types';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [PostgreSQL](https://postgresql.org) specific rules.
 * They also apply to `sql` code blocks in Markdown and MDX files.
 *
 * 📁 Default `files`: <code>**&#47;*.sql</code>
 */
export interface PostgresqlEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'postgresql'> {
  /**
   * Lints SQL in the template literals tagged with `sql` (Drizzle, Kysely, postgres.js),
   * `$queryRaw` or `$executeRaw` (Prisma) with the rules of this Config, using the plugin's
   * [`embedded-sql` processor](https://github.com/baseballyama/eslint-plugin-postgresql#sql-written-in-typescript-drizzle-prisma-kysely-postgresjs).
   * The templates are linted as virtual files named like `src/db.ts/0_sql.sql`, which this Config's
   * `files` must match.
   *
   * ⚠️ ESLint runs only one processor per file.
   * On the files shared with `graphql/jsProcessor`, `angular` (with `processInlineTemplates`) or
   * `checkFile/enableCheckFileProcessor`, their processor is used instead of this one
   *
   * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
   * @default false
   */
  configEmbeddedSql?: boolean | Prettify<UnFlatConfigEntryFilesAndIgnores>;
}

export default defineUnConfig<PostgresqlEslintConfigOptions>('postgresql', {
  enabledBy: {
    packages: [
      'pg',
      'postgres',
      '@neondatabase/serverless',
      'pg-promise',
      '@electric-sql/pglite',
      '@vercel/postgres',
    ],
  },
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configEmbeddedSql: false,
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'postgresql');

  // Legend:
  // 🎨 - in `stylistic`
  // 🔴 - NOT in `recommended` or `stylistic`

  configBuilder
    ?.addConfig([
      'postgresql',
      {
        filesDefault: [GLOB_SQL],
        parseWith: 'sql',
      },
    ])
    .addRule('align-column-definitions', ERROR) // 🎨
    .addRule('align-values', ERROR) // 🎨
    .addRule('consistent-as-for-column-alias', ERROR) // 🎨
    .addRule('consistent-as-for-table-alias', ERROR) // 🎨
    .addRule('consistent-between-over-and', ERROR) // 🎨
    .addRule('consistent-create-index-concurrently', OFF) // 🔴
    .addRule('consistent-create-or-replace', OFF) // 🔴
    .addRule('consistent-current-timestamp-over-now', ERROR) // 🎨
    .addRule('consistent-drop-index-concurrently', OFF) // 🔴
    .addRule('consistent-exists-over-in-subquery', OFF) // 🔴
    .addRule('consistent-explicit-inner-join', ERROR) // 🎨
    .addRule('consistent-explicit-outer-join', ERROR) // 🎨
    .addRule('consistent-fk-not-valid', ERROR)
    .addRule('consistent-identity-over-serial', ERROR)
    .addRule('consistent-jsonb-over-json', ERROR)
    .addRule('consistent-reindex-concurrently', ERROR)
    .addRule('consistent-text-over-varchar', ERROR)
    .addRule(
      'consistent-timestamptz', // cspell:disable-line
      ERROR,
    )
    .addRule('no-add-check-constraint-without-not-valid', ERROR)
    .addRule('no-add-column-not-null-without-default', ERROR)
    .addRule('no-add-unique-constraint-directly', ERROR)
    .addRule('no-alter-column-type', ERROR)
    .addRule('no-char-type', ERROR)
    .addRule('no-cluster', ERROR)
    .addRule('no-composite-primary-key', OFF) // 🔴
    .addRule('no-create-role', ERROR)
    .addRule('no-cross-join', ERROR)
    .addRule('no-distinct-on-without-order-by', ERROR)
    .addRule('no-drop-column', ERROR)
    .addRule('no-drop-database', ERROR)
    .addRule('no-drop-not-null', ERROR)
    .addRule('no-drop-schema-cascade', ERROR)
    .addRule('no-drop-table-cascade', ERROR)
    .addRule('no-equality-with-null', ERROR)
    .addRule('no-grant-all', ERROR)
    .addRule('no-grant-to-public', ERROR)
    .addRule('no-group-by-ordinal', ERROR)
    .addRule('no-having-without-group-by', ERROR)
    .addRule('no-identifier-too-long', ERROR)
    .addRule('no-implicit-join', ERROR)
    // Warning as the rule cannot tell whether an index makes such a pattern fast,
    // like a trigram one does
    .addRule('no-leading-wildcard-like', WARNING)
    .addRule('no-locking-subquery-with-limit', ERROR)
    .addRule('no-money-type', ERROR)
    .addRule('no-natural-join', ERROR)
    .addRule('no-not-in-subquery', ERROR)
    .addRule('no-numeric-without-precision', ERROR)
    .addRule('no-on-delete-cascade', ERROR)
    .addRule('no-order-by-ordinal', ERROR)
    .addRule('no-rename-column', ERROR)
    .addRule('no-rename-table', ERROR)
    .addRule('no-rule', ERROR)
    .addRule('no-security-definer-without-search-path', ERROR)
    .addRule('no-select-into', ERROR)
    .addRule('no-select-star', OFF) // 🔴
    .addRule('no-set-not-null', ERROR)
    .addRule('no-set-search-path', ERROR)
    .addRule('no-syntax-error', ERROR)
    .addRule('no-temporary-table', ERROR)
    .addRule('no-time-type', ERROR)
    .addRule('no-truncate-cascade', ERROR)
    .addRule(
      'no-unlogged-table', // cspell:disable-line
      ERROR,
    )
    .addRule('no-unnecessary-quoted-identifier', ERROR) // 🎨
    .addRule('no-update-primary-key', ERROR)
    .addRule('no-update-without-from-binding', ERROR)
    .addRule('no-vacuum-full', ERROR)
    .addRule('no-volatile-default-on-add-column', ERROR)
    .addRule('no-with-recursive-without-limit', ERROR)
    .addRule(
      'plpgsql-keyword-case', // cspell:disable-line
      ERROR,
    ) // 🎨
    .addRule('prefer-add-constraint-not-valid', ERROR)
    .addRule('prefer-bigint-id', ERROR)
    .addRule('prefer-cast-operator', ERROR) // 🎨
    .addRule('prefer-coalesce-over-case', ERROR)
    // Warning as the rule cannot tell whether a column can hold nulls at all
    .addRule('prefer-explicit-null-ordering', WARNING)
    .addRule('prefer-in-list-over-or', ERROR) // 🎨
    .addRule('prefer-keyword-case', ERROR) // 🎨
    .addRule('prefer-not-equals-operator', ERROR) // 🎨
    .addRule('prefer-using-over-on', OFF) // 🔴
    .addRule('require-fk-include-columns', OFF) // 🔴
    .addRule('require-if-exists', OFF) // 🔴
    .addRule('require-index-on-fk-column', OFF) // 🔴
    // Reports most of the queries meant to return every row, like the ones of views
    .addRule('require-limit', OFF)
    .addRule('require-named-constraint', ERROR)
    .addRule('require-on-delete-action', ERROR)
    .addRule('require-primary-key', ERROR)
    .addRule('require-schema-qualified-table', OFF) // 🔴
    .addRule('require-table-columns', OFF) // 🔴
    .addRule('require-trailing-semicolon', ERROR) // 🎨
    .addRule('require-where-in-delete', ERROR)
    .addRule('require-where-in-update', ERROR)
    .addRule('snake-case-column-name', ERROR)
    .addRule('snake-case-table-name', ERROR)
    .enableConfigTesterForPlugin('postgresql')
    .addOverrides();

  const {configEmbeddedSql} = optionsResolved;
  const configBuilderEmbeddedSql = context.createConfigBuilder(configEmbeddedSql, null);
  if (!configBuilderEmbeddedSql) {
    return;
  }

  // The virtual files need the parser even if this Config itself lints nothing
  context.requestParsing('sql', {kind: 'setUpOnly'});
  configBuilderEmbeddedSql.addConfig(
    ['postgresql/embedded-sql', {filesDefault: [GLOB_JS_TS_X]}],
    // @ts-expect-error Type '{ [packageToLoadSymbol]: ...' has no properties in common with type 'FlatConfigEntryForBuilder'
    {...generatePackageToLoadProperty('processor', 'postgresqlEmbeddedSqlProcessor')},
  );
});
