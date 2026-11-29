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
 * [PostgreSQL](https://www.postgresql.org) specific rules.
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

  const {configEmbeddedSql} = optionsResolved;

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
    .addRule('align-column-definitions', ERROR) /** @since 0.4.0 */ // 🎨
    .addRule('align-values', ERROR) /** @since 0.7.0 */ // 🎨
    .addRule('consistent-as-for-column-alias', ERROR) /** @since 0.14.0 */ // 🎨
    .addRule('consistent-as-for-table-alias', ERROR) /** @since 0.14.0 */ // 🎨
    .addRule('consistent-between-over-and', ERROR) /** @since 0.14.0 */ // 🎨
    .addRule('consistent-create-index-concurrently', OFF) /** @since 0.12.0 */ // 🔴
    .addRule('consistent-create-or-replace', OFF) /** @since 0.11.0 */ // 🔴
    .addRule('consistent-current-timestamp-over-now', ERROR) /** @since 0.28.0 */ // 🎨
    .addRule('consistent-drop-index-concurrently', OFF) /** @since 0.14.0 */ // 🔴
    .addRule('consistent-exists-over-in-subquery', OFF) /** @since 0.27.0 */ // 🔴
    .addRule('consistent-explicit-inner-join', ERROR) /** @since 0.14.0 */ // 🎨
    .addRule('consistent-explicit-outer-join', ERROR) /** @since 0.14.0 */ // 🎨
    .addRule('consistent-fk-not-valid', ERROR) /** @since 0.14.0 */
    .addRule('consistent-identity-over-serial', ERROR) /** @since 0.14.0 */
    .addRule('consistent-jsonb-over-json', ERROR) /** @since 0.14.0 */
    .addRule('consistent-reindex-concurrently', ERROR) /** @since 0.14.0 */
    .addRule('consistent-text-over-varchar', ERROR) /** @since 0.14.0 */
    .addRule(
      'consistent-timestamptz', // cspell:disable-line
      ERROR,
    ) /** @since 0.13.0 */
    .addRule('no-add-check-constraint-without-not-valid', ERROR) /** @since 0.10.0 */
    .addRule('no-add-column-not-null-without-default', ERROR) /** @since 0.3.0 */
    .addRule('no-add-unique-constraint-directly', ERROR) /** @since 0.10.0 */
    .addRule('no-alter-column-type', ERROR) /** @since 0.3.0 */
    .addRule('no-char-type', ERROR) /** @since 0.2.0 */
    .addRule('no-cluster', ERROR) /** @since 0.3.0 */
    .addRule('no-composite-primary-key', OFF) /** @since 0.18.0 */ // 🔴
    .addRule('no-create-role', ERROR) /** @since 0.3.0 */
    .addRule('no-cross-join', ERROR) /** @since 0.2.0 */
    .addRule('no-distinct-on-without-order-by', ERROR) /** @since 0.3.0 */
    .addRule('no-drop-column', ERROR) /** @since 0.3.0 */
    .addRule('no-drop-database', ERROR) /** @since 0.3.0 */
    .addRule('no-drop-not-null', ERROR) /** @since 0.3.0 */
    .addRule('no-drop-schema-cascade', ERROR) /** @since 0.3.0 */
    .addRule('no-drop-table-cascade', ERROR) /** @since 0.2.0 */
    .addRule('no-equality-with-null', ERROR) /** @since 0.10.0 */
    .addRule('no-grant-all', ERROR) /** @since 0.10.0 */
    .addRule('no-grant-to-public', ERROR) /** @since 0.2.0 */
    .addRule('no-group-by-ordinal', ERROR) /** @since 0.3.0 */
    .addRule('no-having-without-group-by', ERROR) /** @since 0.3.0 */
    .addRule('no-identifier-too-long', ERROR) /** @since 0.15.0 */
    .addRule('no-implicit-join', ERROR) /** @since 0.2.0 */
    // Warning as the rule cannot tell whether an index makes such a pattern fast,
    // like a trigram one does
    .addRule('no-leading-wildcard-like', WARNING) /** @since 0.3.0 */
    .addRule('no-locking-subquery-with-limit', ERROR) /** @since 0.23.0 */
    .addRule('no-money-type', ERROR) /** @since 0.2.0 */
    .addRule('no-natural-join', ERROR) /** @since 0.2.0 */
    .addRule('no-not-in-subquery', ERROR) /** @since 0.2.0 */
    .addRule('no-numeric-without-precision', ERROR) /** @since 0.3.0 */
    .addRule('no-on-delete-cascade', ERROR) /** @since 0.5.0 */
    .addRule('no-order-by-ordinal', ERROR) /** @since 0.3.0 */
    .addRule('no-rename-column', ERROR) /** @since 0.3.0 */
    .addRule('no-rename-table', ERROR) /** @since 0.3.0 */
    .addRule('no-rule', ERROR) /** @since 0.5.0 */
    .addRule('no-security-definer-without-search-path', ERROR) /** @since 0.10.0 */
    .addRule('no-select-into', ERROR) /** @since 0.3.0 */
    .addRule('no-select-star', OFF) /** @since 0.2.0 */ // 🔴
    .addRule('no-set-not-null', ERROR) /** @since 0.3.0 */
    .addRule('no-set-search-path', ERROR) /** @since 0.3.0 */
    .addRule('no-syntax-error', ERROR) /** @since 0.1.0 */
    .addRule('no-temporary-table', ERROR) /** @since 0.3.0 */
    .addRule('no-time-type', ERROR) /** @since 0.3.0 */
    .addRule('no-truncate-cascade', ERROR) /** @since 0.2.0 */
    .addRule(
      'no-unlogged-table', // cspell:disable-line
      ERROR,
    ) /** @since 0.3.0 */
    .addRule('no-unnecessary-quoted-identifier', ERROR) /** @since 0.4.0 */ // 🎨
    .addRule('no-update-primary-key', ERROR) /** @since 0.8.0 */
    .addRule('no-update-without-from-binding', ERROR) /** @since 0.10.0 */
    .addRule('no-vacuum-full', ERROR) /** @since 0.3.0 */
    .addRule('no-volatile-default-on-add-column', ERROR) /** @since 0.10.0 */
    .addRule('no-with-recursive-without-limit', ERROR) /** @since 0.5.0 */
    .addRule(
      'plpgsql-keyword-case', // cspell:disable-line
      ERROR,
    ) /** @since 0.4.0 */ // 🎨
    .addRule('prefer-add-constraint-not-valid', ERROR) /** @since 0.5.0 */
    .addRule('prefer-bigint-id', ERROR) /** @since 0.3.0 */
    .addRule('prefer-cast-operator', ERROR) /** @since 0.8.0 */ // 🎨
    .addRule('prefer-coalesce-over-case', ERROR) /** @since 0.3.0 */
    // Warning as the rule cannot tell whether a column can hold nulls at all
    .addRule('prefer-explicit-null-ordering', WARNING) /** @since 0.3.0 */
    .addRule('prefer-in-list-over-or', ERROR) /** @since 0.5.0 */ // 🎨
    .addRule('prefer-keyword-case', ERROR) /** @since 0.4.0 */ // 🎨
    .addRule('prefer-not-equals-operator', ERROR) /** @since 0.4.0 */ // 🎨
    .addRule('prefer-using-over-on', OFF) /** @since 0.31.0 */ // 🔴
    .addRule('require-fk-include-columns', OFF) /** @since 0.16.0 */ // 🔴
    .addRule('require-if-exists', OFF) /** @since 0.9.0 */ // 🔴
    .addRule('require-index-on-fk-column', OFF) /** @since 0.10.0 */ // 🔴
    // Reports most of the queries meant to return every row, like the ones of views
    .addRule('require-limit', OFF) /** @since 0.1.0 */
    .addRule('require-named-constraint', ERROR) /** @since 0.3.0 */
    .addRule('require-on-delete-action', ERROR) /** @since 0.8.0 */
    .addRule('require-primary-key', ERROR) /** @since 0.2.0 */
    .addRule('require-schema-qualified-table', OFF) /** @since 0.3.0 */ // 🔴
    .addRule('require-table-columns', OFF) /** @since 0.17.0 */ // 🔴
    .addRule('require-trailing-semicolon', ERROR) /** @since 0.4.0 */ // 🎨
    .addRule('require-where-in-delete', ERROR) /** @since 0.2.0 */
    .addRule('require-where-in-update', ERROR) /** @since 0.2.0 */
    .addRule('snake-case-column-name', ERROR) /** @since 0.2.0 */
    .addRule('snake-case-table-name', ERROR) /** @since 0.2.0 */
    .enableConfigTesterForPlugin('postgresql')
    .addOverrides();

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
