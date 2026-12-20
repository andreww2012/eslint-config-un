import {ERROR, GLOB_JSON, GLOB_TS_X, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Nx](https://nx.dev) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])ts?(x)</code>
 */
export interface NxEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'nx'> {
  /**
   * Enforces the module boundaries declared by the Nx project tags.
   *
   * Affected rule:
   * - [`nx/enforce-module-boundaries`](https://nx.dev/docs/kb/enforce-module-boundaries)
   * @default false
   */
  enforceModuleBoundaries?: boolean | GetRuleOptions<'nx', 'enforce-module-boundaries'>;
}

export default defineUnConfig<NxEslintConfigOptions>('nx', {enabledBy: {package: 'nx'}})((
  context,
  optionsRaw,
) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enforceModuleBoundaries: false,
  });

  const {enforceModuleBoundaries} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'nx');

  configBuilder
    ?.addConfig([
      'nx',
      {
        filesDefault: [GLOB_TS_X],
      },
    ])
    .addRule('directive-checks', ERROR)
    .addRule(
      'enforce-module-boundaries',
      enforceModuleBoundaries ? ERROR : OFF,
      typeof enforceModuleBoundaries === 'object' ? [enforceModuleBoundaries] : [],
    )
    .addOverrides();

  const configBuilderJson = context.createConfigBuilder(optionsResolved, 'nx');

  configBuilderJson
    ?.addConfig([
      'nx/json',
      {
        filesDefault: [GLOB_JSON],
        parseWith: 'jsonc',
        // The rules crash on JSON files that aren't parsed by `jsonc-eslint-parser`. One of them is
        // the manifest of SAP Fiori apps, which has a language of its own
        languagesCrashingRules: ['fiori'],
      },
    ])
    .addRule('dependency-checks', ERROR) /** @since 16.4.0 */
    .addRule('directive-checks', OFF) /** @since 24.1.0 */
    .addRule('enforce-module-boundaries', OFF) /** @since 16.0.0 */
    .addRule('nx-plugin-checks', ERROR) /** @since 16.0.0 */
    .enableConfigTesterForPlugin('nx')
    .addOverrides();
});
