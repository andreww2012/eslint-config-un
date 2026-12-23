import {ERROR, GLOB_JSX_TSX, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Docusaurus](https://docusaurus.io) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]sx</code>
 */
export interface DocusaurusEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'docusaurus'> {}

export default defineUnConfig<DocusaurusEslintConfigOptions>('docusaurus', {
  enabledBy: {package: '@docusaurus/core'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'docusaurus');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig([
      'docusaurus',
      {
        filesDefault: [GLOB_JSX_TSX],
      },
    ])
    .addRule('no-html-links', ERROR) // 🟡
    .addRule('no-untranslated-text', OFF)
    .addRule('prefer-docusaurus-heading', ERROR) // 🟡
    .addRule('string-literal-i18n-messages', ERROR) // 🟢
    .enableConfigTesterForPlugin('docusaurus')
    .addOverrides();
});
