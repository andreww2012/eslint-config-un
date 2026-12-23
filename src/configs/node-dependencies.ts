import {ERROR, GLOB_PACKAGE_JSON, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin to check Node.js dependencies.
 *
 * ⚠️ Note that this plugin is considered experimental.
 *
 * 📁 Default `files`: <code>**&#47;package.json</code>
 */
export interface NodeDependenciesEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'node-dependencies'> {
  /**
   * - `true`: enforces using the absolute version only in `dependencies` and `devDependencies`.
   * - `'always'`: enforces using the absolute version in every dependency type, `peerDependencies`
   *   and `optionalDependencies` included.
   * - `'never'`: same scope as `'always'`, but enforces not using the absolute version.
   * - `false`: do not enforce anything.
   *
   * Affected rule:
   * - [`node-dependencies/absolute-version`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/absolute-version.html)
   * @default false
   */
  enforceAbsoluteVersion?:
    | boolean
    | 'always'
    | 'never'
    | Extract<GetRuleOptions<'node-dependencies', 'absolute-version'>, object>;
}

export default defineUnConfig<NodeDependenciesEslintConfigOptions>('nodeDependencies', {
  enabledBy: {group: 'misc'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enforceAbsoluteVersion: false,
  });

  const {enforceAbsoluteVersion} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'node-dependencies');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'node-dependencies',
      {
        filesDefault: [GLOB_PACKAGE_JSON],
        parseWith: ['jsonc', 'json'],
      },
    ])
    .markCategory('Possible Errors')
    .addRule('compat-engines', ERROR, [{deep: false}]) // 🟢
    .addRule('no-dupe-deps', ERROR) // 🟢
    .addRule('valid-semver', ERROR) // 🟢
    .markCategory('Best Practices')
    .addRule(
      'absolute-version',
      enforceAbsoluteVersion ? ERROR : OFF,
      enforceAbsoluteVersion
        ? [
            enforceAbsoluteVersion === true
              ? {
                  dependencies: 'always',
                  devDependencies: 'always',
                  optionalDependencies: 'ignore',
                  peerDependencies: 'ignore',
                }
              : enforceAbsoluteVersion,
          ]
        : [],
    )
    .addRule('no-deprecated', WARNING, [{devDependencies: true}])
    // TODO option to restrict packages with modern alternatives?
    .addRule('no-restricted-deps', OFF)
    .addRule('require-provenance-deps', OFF)
    .markCategory('Stylistic Issues')
    .addRule('prefer-caret-range-version', OFF)
    .addRule('prefer-tilde-range-version', OFF)
    .enableConfigTesterForPlugin('node-dependencies')
    .addOverrides();
});
