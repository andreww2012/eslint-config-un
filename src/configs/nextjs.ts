import {ERROR, GLOB_JS_TS_X, WARNING} from '../constants';
import type {MaybeReadonlyArray} from '../utils';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `next` property of the `settings` flat config option
 */
export interface NextJsPluginSettings {
  /**
   * If you're using the plugin in a project where Next.js isn't installed in your root directory
   * (such as a monorepo), you can tell the plugin where to find your Next.js application.
   * Path can be relative or absolute, or a glob (i.e. packages/*\/)
   * @default // the `dirname` root option
   */
  rootDir?: MaybeReadonlyArray<string>;
}

/**
 * [Next.js](https://nextjs.org) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface NextJsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'nextjs'> {}

export default defineUnConfig<NextJsEslintConfigOptions>(
  // eslint-disable-next-line case-police/string-check -- Preserve the public option name
  'nextJs',
  {enabledBy: {package: 'next'}},
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const pluginSettings = context.getPluginSettings('nextjs');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'nextjs');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)
  // 🔵 - in Core Web Vitals (error)

  configBuilder
    ?.addConfig([
      'nextjs',
      {
        filesDefault: [GLOB_JS_TS_X],
        settings: {
          next: pluginSettings,
        },
      },
    ])
    .addRule('google-font-display', ERROR) // 🟡
    // "Note: Next.js automatically adds <link rel="preconnect" /> after version 12.0.1."
    .addRule('google-font-preconnect', ERROR) // 🟡
    .addRule('inline-script-id', ERROR) // 🟢
    .addRule('next-script-for-ga', ERROR) // 🟡
    .addRule('no-assign-module-variable', ERROR) // 🟢
    .addRule('no-async-client-component', ERROR) // 🟡
    .addRule('no-before-interactive-script-outside-document', ERROR) // 🟡
    .addRule('no-css-tags', WARNING) // 🟡
    .addRule('no-document-import-in-page', ERROR) // 🟢
    .addRule('no-duplicate-head', ERROR) // 🟢
    .addRule('no-head-element', ERROR) // 🟡
    .addRule('no-head-import-in-document', ERROR) // 🟢
    .addRule('no-html-link-for-pages', WARNING) // 🟡🔵
    .addRule('no-img-element', WARNING) // 🟡
    .addRule('no-location-assign-relative-destination', ERROR) // 🟡
    .addRule('no-page-custom-font', WARNING) // 🟡
    .addRule('no-script-component-in-head', ERROR) // 🟢
    .addRule('no-styled-jsx-in-document', ERROR) // 🟡
    .addRule('no-sync-scripts', ERROR) // 🟡🔵
    .addRule('no-title-in-document-head', ERROR) // 🟡
    .addRule('no-typos', ERROR) // 🟡
    .addRule(
      'no-unwanted-polyfillio', // cspell:disable-line
      ERROR,
    ) // 🟡
    .enableConfigTesterForPlugin('nextjs')
    .addOverrides();
});
