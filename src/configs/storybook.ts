import * as packageUtils from 'empathic/package';
import {ERROR, GLOB_JS_TS_EXTENSION, GLOB_JS_TS_X_EXTENSION, OFF, WARNING} from '../constants';
import {isVersionAtLeast} from '../utils';
import {generateDefaultTestFiles} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Storybook](https://storybook.js.org) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.{stories,story}.?([cm])[jt]s?(x)</code>
 */
export interface StorybookEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'storybook'> {}

export default defineUnConfig<StorybookEslintConfigOptions>('storybook', {
  enabledBy: {package: 'storybook'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const {dirname} = context.rootOptions;
  const packageJsonPath = dirname && packageUtils.up({cwd: dirname});

  const typescriptVersion = context.packagesInfo.typescript?.versions.majorAndMinor;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'storybook');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🤝 - in addon-interactions
  // 🩷 - in CSF (Component Story Format) and CSF strict
  // ❤️ - in CSF strict

  configBuilder
    ?.addConfig([
      'storybook',
      {
        filesDefault: generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION, {
          includeRegularSpecFiles: false,
          includeStorybookStories: true,
        }),
      },
    ])
    .addRule('await-interactions', ERROR) // 🟢🤝
    .addRule('context-in-play-function', ERROR) // 🟢🤝
    .addRule('csf-component', ERROR) // 🩷
    .addRule('default-exports', ERROR) // 🟢🩷
    .addRule('hierarchy-separator', ERROR) // 🟡🩷
    .addRule(
      'meta-satisfies-type',
      typescriptVersion != null && isVersionAtLeast(typescriptVersion, '4.9') ? WARNING : OFF,
    )
    .addRule('no-redundant-story-name', ERROR) // 🟡🩷
    .addRule('no-renderer-packages', ERROR) // 🟢
    .addRule('no-stories-of', ERROR) // ❤️
    .addRule('no-title-property-in-meta', ERROR) // ❤️
    .addRule('no-uninstalled-addons', OFF) // 🟢 (for main.* files)
    .addRule('prefer-pascal-case', ERROR) // 🟡
    .addRule('static-csf-properties', ERROR) // 🟢🩷
    .addRule('story-exports', ERROR) // 🟢🩷
    .addRule('use-storybook-expect', ERROR) // 🟢🤝
    .addRule('use-storybook-testing-library', ERROR) // 🟢🤝
    .disableAnyRule('import', 'no-default-export')
    .disableAnyRule('import', 'no-anonymous-default-export') // 🟢(off)
    .disableAnyRule('react-hooks', 'rules-of-hooks') // 🟢(off)
    .disableAnyRule('eslint-react', 'rules-of-hooks')
    .enableConfigTesterForPlugin('storybook')
    .addOverrides();

  configBuilder
    ?.addConfig(['storybook/main', {applyUserFilesAndIgnores: false}], {
      files: [`.storybook/main.${GLOB_JS_TS_EXTENSION}`],
    })
    .addRule(
      'no-uninstalled-addons',
      ERROR,
      packageJsonPath ? [{packageJsonLocation: packageJsonPath}] : [],
    ) // 🟢
    .addOverrides();

  configBuilder
    ?.addConfig(['storybook/preview', {applyUserFilesAndIgnores: false}], {
      files: [`**/.storybook/preview.${GLOB_JS_TS_X_EXTENSION}`],
    })
    // Storybook lets decorators use hooks, although they are neither components nor hooks
    .disableAnyRule('react-hooks', 'rules-of-hooks')
    .disableAnyRule('eslint-react', 'rules-of-hooks')
    // `overrides` are for the rules about stories, and this file has none
    .addOverrides({onlyAny: true});
});
