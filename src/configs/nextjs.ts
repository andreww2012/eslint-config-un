import {intersectParentConfigFilesWithProvidedFiles} from '../config-un/shared';
import {ERROR, GLOB_JS_TS_X, GLOB_JS_TS_X_EXTENSION, WARNING} from '../constants';
import type {MaybeReadonlyArray} from '../utils';
import {resolveFilesOption, resolveIgnoresOption} from './shared';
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
 * Also allows default exports
 * ([`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md)
 * rule) in the files of the App Router that must have them (like `page`, `layout` or `robots`) in any
 * `app` directory, and in all files in any `pages` directory.
 *
 * 📁 Default `files`: <code>**&#47;*.?([cm])[jt]s?(x)</code>
 */
export interface NextJsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'nextjs'> {}

const FILES_WITH_DEFAULT_EXPORT = [
  // https://nextjs.org/docs/app/api-reference/file-conventions
  `**/app/**/{default,error,forbidden,global-error,global-not-found,layout,loading,not-found,page,template,unauthorized}.${GLOB_JS_TS_X_EXTENSION}`,
  // https://nextjs.org/docs/app/api-reference/file-conventions/metadata
  `**/app/**/{manifest,robots,sitemap}.${GLOB_JS_TS_X_EXTENSION}`,
  // cspell:disable-next-line
  `**/app/**/{apple-icon,icon,opengraph-image,twitter-image}?([0-9]).${GLOB_JS_TS_X_EXTENSION}`,
  // https://nextjs.org/docs/pages/building-your-application/routing/pages-and-layouts
  `**/pages/**/*.${GLOB_JS_TS_X_EXTENSION}`,
] as const;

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

  const files = resolveFilesOption(optionsResolved.files, [GLOB_JS_TS_X]);
  if (files.length > 0) {
    configBuilder
      ?.addConfig(
        [
          'nextjs/allow-default-export',
          {
            applyUserFilesAndIgnores: false,
            ignoresDefault: resolveIgnoresOption(optionsResolved.ignores, []),
          },
        ],
        {
          files: intersectParentConfigFilesWithProvidedFiles(files, [...FILES_WITH_DEFAULT_EXPORT]),
        },
      )
      .disableAnyRule('import', 'no-default-export')
      .addOverrides({onlyAny: true});
  }
});
