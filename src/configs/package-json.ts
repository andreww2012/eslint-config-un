import type {AgentName} from 'package-manager-detector';
import {coerce, satisfies} from 'verkit';
import type {UnConfigContext} from '../config-un/shared';
import {ERROR, GLOB_PACKAGE_JSON, OFF} from '../constants';
import {getKeysOfTruthyValues, isEmptyValue, resolveArrayOrBooleanRecord} from '../utils';
import {
  type ArrayOrBooleanRecord,
  type ExtraPluginsType,
  type GetRuleNamesInPlugin,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-package-json`](https://npmx.dev/eslint-plugin-package-json) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `packageJson` property of the `settings` flat config option
 */
export type {PackageJsonPluginSettings} from 'eslint-plugin-package-json';

type IsRequireRule<RuleName extends string> = RuleName extends `require-${infer RequirableField}`
  ? RequirableField
  : never;
type PackageJsonRequirableFields = IsRequireRule<GetRuleNamesInPlugin<'package-json'>>;

type PackageJsonCollection =
  | 'scripts'
  | 'devDependencies'
  | 'dependencies'
  | 'peerDependencies'
  | 'peerDependenciesMeta'
  | 'optionalDependencies'
  | 'config'
  | 'exports'
  | 'overrides'
  // yarn
  | 'resolutions'
  // pnpm
  | 'dependenciesMeta'
  | 'pnpm.allowedDeprecatedVersions'
  | 'pnpm.overrides'
  | 'pnpm.packageExtensions'
  | 'pnpm.patchedDependencies'
  | 'pnpm.peerDependencyRules.allowedVersions'
  | (string & {});

type PackageJsonCollectionsToSort = Partial<Record<PackageJsonCollection, boolean>>;

interface RequireFieldsOption {
  /**
   * Require the specified fields to be present in the `package.json` file
   */
  requireFields?: Partial<Record<PackageJsonRequirableFields, boolean>>;
}

/**
 * An ESLint plugin with rules for consistent, readable, and valid `package.json` files.
 *
 * 📁 Default `files`: <code>**&#47;package.json</code>
 *
 * If the `enforceAbsoluteVersion` option is used, also applies rules from
 * [`eslint-plugin-node-dependencies`](https://npmx.dev/eslint-plugin-node-dependencies)
 * ([docs](https://ota-meshi.github.io/eslint-plugin-node-dependencies)).
 *
 * 📚 Supports multiple configs (array notation)
 */
export interface PackageJsonEslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>
  extends UnFlatConfigEntryBase<ExtraPlugins, 'package-json'>, RequireFieldsOption {
  /**
   * The sorting order of package properties.
   *
   * If [`oxfmt`](https://npmx.dev/oxfmt) is installed, the order is only enforced when you set this
   * option, because by default oxfmt sorts `package.json` too, but in its own order.
   *
   * Affected rule:
   * - [`package-json/order-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/order-properties.md)
   * @default 'sort-package-json' // if `oxfmt` package is not installed
   */
  order?: GetRuleOptions<'package-json', 'order-properties'>['order'];

  /**
   * Enforces that repository entries in a `package.json` use either object or shorthand notation to
   * refer to GitHub repositories when possible.
   *
   * Affected rule:
   * - [`package-json/repository-shorthand`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/repository-shorthand.md)
   * @default 'object'
   */
  repositoryShorthand?: GetRuleOptions<'package-json', 'repository-shorthand'>['form'];

  /**
   * Sort lexically the properties of the specified `package.json` collections.
   *
   * NOTE: "our" default value is not the same as the actual default value of the rule.
   * Namely, we don't sort `scripts`, `config` and `exports` sections, but do sort `resolutions`,
   * `dependenciesMeta` and some of the `pnpm.*` ones.
   *
   * The provided value will be **MERGED** with the default list.
   *
   * Affected rule:
   * - [`package-json/sort-collections`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/sort-collections.md)
   * @default {devDependencies: true, dependencies: true, peerDependencies: true,
   * peerDependenciesMeta: true, optionalDependencies: true, overrides: true, resolutions: true,
   * dependenciesMeta: true, 'pnpm.allowedDeprecatedVersions': true, 'pnpm.overrides': true,
   * 'pnpm.packageExtensions': true, 'pnpm.patchedDependencies': true,
   * 'pnpm.peerDependencyRules.allowedVersions': true}
   * @see https://docs.npmjs.com/cli/v12/configuring-npm/package-json
   */
  collectionsToSort?: PackageJsonCollectionsToSort;

  /**
   * The list of top-level properties that won't be reported by `package-json/no-empty-fields` rule
   * if empty.
   *
   * When provided as an array, it *replaces* the default list.
   * When provided as an object, it is *merged* with the default list, so you can disable a default
   * entry by setting it to `false` (e.g. `{browserslist: false}`).
   * With an empty resulting list, no property is allowed to be empty.
   *
   * Affected rule:
   * - [`package-json/no-empty-fields`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md)
   * @default {browserslist: true}
   */
  propertiesAllowedToBeEmpty?: ArrayOrBooleanRecord;

  /**
   * Indicate that the linted files are for publishable packages.
   * This enables *at least* all rules enabled in the official
   * [`recommended-publishable` config](https://github.com/michaelfaith/eslint-plugin-package-json#supported-rules).
   *
   * If you want to have different configs for publishable and non-publishable `package.json`s,
   * create multiple `packageJson` configs using array notation
   * @default false
   */
  publishable?: boolean;

  /**
   * Disallows unnecessary properties in private packages (marked as `"private": true`).
   *
   * Possible values:
   * - `true`: disallow `files` and `publishConfig`.
   * - `false`: do not disallow any properties.
   * - array: disallow only the listed properties.
   * - object: *merged* with the default list, so you can allow a default property by setting it to
   *   `false` (e.g. `{files: false}`).
   *
   * An empty resulting list disallows nothing.
   *
   * Affected rule:
   * - [`package-json/restrict-private-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-private-properties.md)
   * @default false
   */
  disallowUnnecessaryPropertiesInPrivatePackages?: boolean | ArrayOrBooleanRecord;

  /**
   * Disallow certain top-level properties in `package.json`.
   * This is useful, for example, when you want to keep `package.json` minimal and enforce that
   * certain tool configurations live in their own dedicated files.
   *
   * You can set this to a special value `'popularTools'` to bulk disallow top-level properties for
   * popular tools (`prettier`, `eslintConfig`, `stylelint`, `pnpm`, `babel`, etc).
   *
   * Nothing is disallowed by default, in which case the rule is disabled.
   *
   * Affected rule:
   * - [`package-json/restrict-top-level-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-top-level-properties.md)
   */
  banTopLevelProperties?: ArrayOrBooleanRecord<string, 'booleanOrMessage'> | 'popularTools';

  /**
   * The list of "dist-tags" (like `latest` or `next`) allowed to be used as dependency versions.
   *
   * Possible values:
   * - `true`: disallow all dist-tags.
   * - `false`: allow all dist-tags (disables the rule).
   * - `string[]`: allow only the specified dist-tags.
   * - `object`: raw rule options passed as-is.
   *   Note that if `allowed` is not specified, the rule's own default list is used.
   *
   * Affected rule:
   * - [`package-json/restrict-dist-tags`](https://eslint-plugin-package-json.dev/rules/restrict-dist-tags)
   * @default true
   */
  allowedDistTags?: boolean | string[] | GetRuleOptions<'package-json', 'restrict-dist-tags'>;

  /**
   * Where the package manager should be declared: in `packageManager` or in
   * `devEngines.packageManager`.
   *
   * Possible values:
   * - `true`: enforce `devEngines` if the detected package manager reads
   *   `devEngines.packageManager` (npm 10.9.0+, pnpm 11+, [aube](https://aube.sh) 1.19.0+ or
   *   [Nub](https://nubjs.com)), otherwise disable the rule.
   * - `false`: disable the rule.
   * - `'devEngines'` or `'packageManager'`: enforce the specified field.
   *
   * Affected rule:
   * - [`package-json/consistent-package-manager-declaration`](https://eslint-plugin-package-json.dev/rules/consistent-package-manager-declaration)
   * @default true
   */
  packageManagerDeclaration?:
    | boolean
    | GetRuleOptions<'package-json', 'consistent-package-manager-declaration'>['prefer'];
}

const PACKAGE_MANAGER_VERSIONS_SUPPORTING_DEV_ENGINES: Readonly<
  Partial<Record<AgentName, string>>
> = {
  aube: '>=1.19.0',
  npm: '>=10.9.0',
  nub: '*',
  pnpm: '>=11.0.0',
};

// Note: unlike the rule's default, we don't sort `scripts`, `config` and `exports` sections
const DEFAULT_COLLECTIONS_TO_SORT: Readonly<PackageJsonCollectionsToSort> = {
  devDependencies: true,
  dependencies: true,
  peerDependencies: true,
  peerDependenciesMeta: true,
  optionalDependencies: true,
  overrides: true,
  resolutions: true,
  dependenciesMeta: true,
  'pnpm.allowedDeprecatedVersions': true,
  'pnpm.overrides': true,
  'pnpm.packageExtensions': true,
  'pnpm.patchedDependencies': true,
  'pnpm.peerDependencyRules.allowedVersions': true,
};

const DEFAULT_PROPERTIES_ALLOWED_TO_BE_EMPTY: readonly string[] = ['browserslist'];

const DEFAULT_UNNECESSARY_PROPERTIES_IN_PRIVATE_PACKAGES: readonly string[] = [
  'files',
  'publishConfig',
];

const POPULAR_TOOLS_TOP_LEVEL_PACKAGE_JSON_PROPERTIES = {
  ava: 'AVA',
  babel: 'Babel',
  browserslist: 'Browserslist',
  c8: 'c8',
  commitlint: 'commitlint',
  eslintConfig: 'ESLint',
  jest: 'Jest',
  'lint-staged': 'lint-staged',
  mocha: 'Mocha',
  'nano-staged': 'nano-staged',
  nodemonConfig: 'nodemon',
  np: 'np',
  nyc: 'nyc',
  oclif: 'oclif',
  pnpm: 'pnpm',
  prettier: 'Prettier',
  release: 'semantic-release',
  'release-it': 'release-it',
  renovate: 'Renovate',
  'simple-git-hooks': 'simple-git-hooks',
  'size-limit': 'Size Limit',
  stylelint: 'Stylelint',
  tsd: 'tsd',
  typedoc: 'TypeDoc',
  volta: 'Volta',
  wireit: 'Wireit', // cspell:disable-line
  xo: 'XO',
} as const;

// The version is only known if the project declares it, and the latest versions support the field
const isDevEnginesSupportedByPackageManager = (
  packageManager: UnConfigContext['meta']['usedPackageManager'],
) => {
  const supportedVersions =
    packageManager && PACKAGE_MANAGER_VERSIONS_SUPPORTING_DEV_ENGINES[packageManager.name];
  if (!supportedVersions) {
    return false;
  }

  const version = packageManager.version && coerce(packageManager.version);
  return !version || satisfies(version, supportedVersions);
};

export default defineUnConfig<PackageJsonEslintConfigOptions>('packageJson', {
  supportsMultipleConfigs: true,
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    repositoryShorthand: 'object',
    publishable: false,
    allowedDistTags: true,
    packageManagerDeclaration: true,
  });

  const {
    order,
    repositoryShorthand,
    propertiesAllowedToBeEmpty,
    disallowUnnecessaryPropertiesInPrivatePackages,
    publishable,
    banTopLevelProperties: banTopLevelPropertiesRaw,
    allowedDistTags,
    requireFields,
    packageManagerDeclaration: packageManagerDeclarationRaw,
  } = optionsResolved;

  const banTopLevelProperties = banTopLevelPropertiesRaw
    ? banTopLevelPropertiesRaw === 'popularTools'
      ? Object.entries(POPULAR_TOOLS_TOP_LEVEL_PACKAGE_JSON_PROPERTIES).map(
          ([property, toolName]) => ({
            property,
            message: `Configure ${toolName} in a dedicated config file to avoid bloating package.json and mixing concerns.`,
          }),
        )
      : Object.entries(getKeysOfTruthyValues(banTopLevelPropertiesRaw, 'object')).map(
          ([property, maybeMessage]) => ({
            property,
            ...(typeof maybeMessage === 'string' && {message: maybeMessage}),
          }),
        )
    : [];

  const packageManagerDeclaration =
    packageManagerDeclarationRaw === true
      ? isDevEnginesSupportedByPackageManager(context.meta.usedPackageManager) && 'devEngines'
      : packageManagerDeclarationRaw;

  const pluginSettings = context.getPluginSettings('package-json');

  const propertiesAllowedToBeEmptyList = resolveArrayOrBooleanRecord(
    propertiesAllowedToBeEmpty,
    DEFAULT_PROPERTIES_ALLOWED_TO_BE_EMPTY,
  );

  const hasBannedTopLevelProperties = !isEmptyValue(banTopLevelProperties);

  const configBuilder = context.createConfigBuilder(optionsResolved, 'package-json');

  // Legend:
  // 🟢 - in recommended
  // 🎨 - in stylistic

  configBuilder
    ?.addConfig([
      'package-json',
      {
        filesDefault: [GLOB_PACKAGE_JSON],
        parseWith: ['jsonc', 'json'],
        settings: {
          packageJson: pluginSettings,
        },
      },
    ])
    .addRule('bin-name-casing', ERROR) // 🎨
    .addRule(
      'consistent-package-manager-declaration',
      packageManagerDeclaration ? ERROR : OFF,
      packageManagerDeclaration ? [{prefer: packageManagerDeclaration}] : [],
    )
    .addRule('consistent-property-aliases', ERROR)
    .addRule('exports-subpaths-style', ERROR) // 🎨
    .addRule('no-empty-fields', ERROR, [{ignoreProperties: propertiesAllowedToBeEmptyList}]) // 🟢
    .addRule('no-local-dependencies', ERROR)
    .addRule('no-nonportable-scripts', ERROR)
    .addRule('no-redundant-files', ERROR) // 🟢
    .addRule('no-redundant-publishConfig', ERROR) // 🟢
    .addRule('order-properties', order == null && context.packagesInfo.oxfmt ? OFF : ERROR, [
      {order: order || 'sort-package-json'},
    ]) // 🎨
    .addRule('prefer-rolling-workspace-spec', OFF)
    .addRule('prefer-scoped-name', OFF)
    .addRule('repository-shorthand', ERROR, [
      {form: repositoryShorthand},
    ]) /** @aka prefer-repository-shorthand */ // 🟢
    .addRule('require-attribution', publishable ? ERROR : OFF) // 🟢
    .addRule('require-author', OFF)
    .addRule('require-bin', OFF)
    .addRule('require-browser', OFF)
    .addRule('require-bugs', OFF)
    .addRule('require-bundleDependencies', OFF)
    .addRule('require-config', OFF)
    .addRule('require-contributors', OFF)
    .addRule('require-cpu', OFF)
    .addRule('require-dependencies', OFF)
    .addRule('require-description', publishable ? ERROR : OFF) // 🟢
    .addRule('require-devDependencies', OFF)
    .addRule('require-devEngines', OFF)
    .addRule('require-directories', OFF)
    .addRule('require-engines', OFF)
    .addRule('require-exports', publishable ? ERROR : OFF) // 🟢
    .addRule('require-files', publishable ? ERROR : OFF) // 🟢
    .addRule('require-funding', OFF)
    .addRule('require-gypfile', OFF)
    .addRule('require-homepage', OFF)
    .addRule('require-keywords', OFF)
    .addRule('require-libc', OFF)
    .addRule('require-license', publishable ? ERROR : OFF) // 🟢
    .addRule('require-main', OFF)
    .addRule('require-man', OFF)
    .addRule('require-module', OFF)
    .addRule('require-name', ERROR) // 🟢
    .addRule('require-optionalDependencies', OFF)
    .addRule('require-os', OFF)
    .addRule('require-override-restrictions', ERROR)
    .addRule('require-package-json-export', ERROR)
    .addRule('require-packageManager', OFF)
    .addRule('require-peerDependencies', OFF)
    .addRule('require-peerDependenciesMeta', OFF)
    .addRule('require-private', OFF)
    .addRule('require-publishConfig', OFF)
    .addRule('require-repository', publishable ? ERROR : OFF) // 🟢
    .addRule('require-scripts', OFF)
    .addRule('require-sideEffects', publishable ? ERROR : OFF) // 🟢
    .addRule('require-type', publishable ? ERROR : OFF) // 🟢
    .addRule('require-types', OFF)
    .addRule('require-version', ERROR) // 🟢
    .addRule('restrict-dependency-ranges', OFF)
    .addRule('restrict-dist-tags', allowedDistTags ? ERROR : OFF, [
      Array.isArray(allowedDistTags)
        ? {allowed: allowedDistTags}
        : typeof allowedDistTags === 'object'
          ? allowedDistTags
          : {allowed: []},
    ])
    .addRule(
      'restrict-private-properties',
      disallowUnnecessaryPropertiesInPrivatePackages ? ERROR : OFF,
      typeof disallowUnnecessaryPropertiesInPrivatePackages === 'object'
        ? [
            {
              blockedProperties: resolveArrayOrBooleanRecord(
                disallowUnnecessaryPropertiesInPrivatePackages,
                DEFAULT_UNNECESSARY_PROPERTIES_IN_PRIVATE_PACKAGES,
              ),
            },
          ]
        : [],
    )
    .addRule(
      'restrict-top-level-properties',
      hasBannedTopLevelProperties ? ERROR : OFF,
      hasBannedTopLevelProperties ? [{ban: banTopLevelProperties}] : [],
    )
    .addRule('scripts-name-casing', ERROR) // 🎨
    .addRule('sort-collections', ERROR, [
      getKeysOfTruthyValues({
        ...DEFAULT_COLLECTIONS_TO_SORT,
        ...optionsResolved.collectionsToSort,
      }),
    ]) /** @aka alphabetize-collections */ // 🟢
    .addRule('specify-peers-locally', ERROR) // 🟢
    .addRule('unique-dependencies', ERROR) // 🟢
    .addRule('valid-author', ERROR) // 🟢
    .addRule('valid-bin', ERROR) // 🟢
    .addRule('valid-browser', ERROR) // 🟢
    .addRule('valid-bugs', ERROR) // 🟢
    .addRule('valid-bundleDependencies', ERROR) // 🟢
    .addRule('valid-config', ERROR) // 🟢
    .addRule('valid-contributors', ERROR) // 🟢
    .addRule('valid-cpu', ERROR) // 🟢
    .addRule('valid-dependencies', ERROR) // 🟢
    .addRule('valid-description', ERROR) // 🟢
    .addRule('valid-devDependencies', ERROR) // 🟢
    .addRule('valid-devEngines', ERROR) // 🟢
    .addRule('valid-directories', ERROR) // 🟢
    .addRule('valid-engines', ERROR) // 🟢
    .addRule('valid-exports', ERROR) // 🟢
    .addRule('valid-files', ERROR) // 🟢
    .addRule('valid-funding', ERROR) // 🟢
    .addRule('valid-gypfile', ERROR) // 🟢
    .addRule('valid-homepage', ERROR) // 🟢
    .addRule('valid-keywords', ERROR) // 🟢
    .addRule('valid-libc', ERROR) // 🟢
    .addRule('valid-license', ERROR) // 🟢
    .addRule('valid-main', ERROR) // 🟢
    .addRule('valid-man', ERROR) // 🟢
    .addRule('valid-module', ERROR) // 🟢
    .addRule('valid-name', ERROR) // 🟢
    .addRule('valid-optionalDependencies', ERROR) // 🟢
    .addRule('valid-os', ERROR) // 🟢
    .addRule('valid-packageManager', ERROR) // 🟢
    .addRule('valid-peerDependencies', ERROR) // 🟢
    .addRule('valid-peerDependenciesMeta', ERROR) // 🟢
    .addRule('valid-peerDependenciesMeta-relationship', ERROR) // 🟢
    .addRule('valid-private', ERROR) // 🟢
    .addRule('valid-publishConfig', ERROR) // 🟢
    .addRule('valid-repository', ERROR) // 🟢
    .addRule('valid-repository-directory', ERROR) // 🟢
    .addRule('valid-scripts', ERROR) // 🟢
    .addRule('valid-sideEffects', ERROR) // 🟢
    .addRule('valid-type', ERROR) // 🟢
    .addRule('valid-version', ERROR) // 🟢
    .addRule('valid-workspaces', ERROR) // 🟢
    .enableConfigTesterForPlugin('package-json')
    .addBulkRules(
      requireFields &&
        Object.fromEntries(
          Object.entries(requireFields).map(([field, isRequired]) => [
            `package-json/require-${field}`,
            isRequired ? ERROR : OFF,
          ]),
        ),
    )
    .addOverrides();
});
