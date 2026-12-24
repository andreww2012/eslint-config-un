import type {BetterTailwindPluginSettings} from '../configs/better-tailwind';
import type {BoundariesPluginSettings} from '../configs/boundaries';
import type {ClsxPluginSettings} from '../configs/clsx';
import type {CompatPluginSettings} from '../configs/compat';
import type {CssInJsPluginSettings} from '../configs/css-in-js';
import type {EmberPluginSettings} from '../configs/ember';
import type {EsPluginSettings} from '../configs/es';
import type {EslintPluginPluginSettings} from '../configs/eslint-plugin';
import type {FileProgressPluginSettings} from '../configs/file-progress';
import type {FormatjsPluginSettings} from '../configs/formatjs';
import type {FunctionalPluginSettings} from '../configs/functional';
import type {HtmlPluginSettings} from '../configs/html';
import type {ImportPluginSettings} from '../configs/import';
import type {ImportIntegrityPluginSettings} from '../configs/import-integrity';
import type {JestPluginSettings} from '../configs/jest';
import type {JsdocPluginSettings} from '../configs/jsdoc';
import type {JsonSchemaValidatorPluginSettings} from '../configs/json-schema-validator';
import type {JsxA11yPluginSettings} from '../configs/jsx-a11y';
import type {LitA11yPluginSettings, LitPluginSettings} from '../configs/lit';
import type {MathPluginSettings} from '../configs/math';
import type {MdxPluginSettings} from '../configs/mdx';
import type {MochaPluginSettings} from '../configs/mocha';
import type {NextJsPluginSettings} from '../configs/nextjs';
import type {NodePluginSettings} from '../configs/node';
import type {PackageJsonPluginSettings} from '../configs/package-json';
import type {PandacssPluginSettings} from '../configs/pandacss';
import type {PerfectionistPluginSettings} from '../configs/perfectionist';
import type {PlaywrightPluginSettings} from '../configs/playwright';
import type {PnpmPluginSettings} from '../configs/pnpm';
import type {
  ReactHooksPluginSettings,
  ReactPluginSettings,
  ReactXPluginSettings,
} from '../configs/react';
import type {ReactDoctorPluginSettings} from '../configs/react-doctor';
import type {RegexpPluginSettings} from '../configs/regexp';
import type {RemedaPluginSettings} from '../configs/remeda';
import type {SolidPluginSettings} from '../configs/solid';
import type {SonarPluginSettings} from '../configs/sonar';
import type {SqlPluginSettings} from '../configs/sql';
import type {SveltePluginSettings} from '../configs/svelte';
import type {TailwindPluginSettings} from '../configs/tailwind';
import type {TestingLibraryPluginSettings} from '../configs/testing-library';
import type {UnocssPluginSettings} from '../configs/unocss';
import type {VanillaExtractPluginSettings} from '../configs/vanilla-extract';
import type {VitestPluginSettings} from '../configs/vitest';
import type {VueI18nPluginSettings} from '../configs/vue';
import type {WebComponentsPluginSettings} from '../configs/web-components';
import type {YamlPluginSettings} from '../configs/yaml';
import type {ZodPluginSettings} from '../configs/zod';
import type {Prettify} from '../types';
import {isGlobPattern, toForwardSlashes} from '../utils';
import type {UnConfigContext} from './shared';

/**
 * The [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * every plugin that has any accepts, keyed by the canonical plugin prefix.
 *
 * The keys must be the known plugin prefixes
 */
export interface PluginSettingsMap {
  'better-tailwindcss': BetterTailwindPluginSettings;
  boundaries: BoundariesPluginSettings;
  clsx: ClsxPluginSettings;
  compat: CompatPluginSettings;
  'css-in-js': CssInJsPluginSettings;
  ember: EmberPluginSettings;
  es: EsPluginSettings;
  'eslint-plugin': EslintPluginPluginSettings;
  'eslint-react': ReactXPluginSettings;
  'file-progress': FileProgressPluginSettings;
  formatjs: FormatjsPluginSettings;
  functional: FunctionalPluginSettings;
  html: HtmlPluginSettings;
  import: ImportPluginSettings;
  'import-integrity': ImportIntegrityPluginSettings;
  jest: JestPluginSettings;
  jsdoc: JsdocPluginSettings;
  'json-schema-validator': JsonSchemaValidatorPluginSettings;
  'jsx-a11y': JsxA11yPluginSettings;
  lit: LitPluginSettings;
  'lit-a11y': LitA11yPluginSettings;
  math: MathPluginSettings;
  mdx: MdxPluginSettings;
  mocha: MochaPluginSettings;
  nextjs: NextJsPluginSettings;
  node: NodePluginSettings;
  'package-json': PackageJsonPluginSettings;
  pandacss: PandacssPluginSettings;
  perfectionist: PerfectionistPluginSettings;
  playwright: PlaywrightPluginSettings;
  pnpm: PnpmPluginSettings;
  react: ReactPluginSettings;
  'react-doctor': ReactDoctorPluginSettings;
  'react-hooks': ReactHooksPluginSettings;
  regexp: RegexpPluginSettings;
  remeda: RemedaPluginSettings;
  solid: SolidPluginSettings;
  sonar: SonarPluginSettings;
  sql: SqlPluginSettings;
  svelte: SveltePluginSettings;
  tailwindcss: TailwindPluginSettings;
  'testing-library': TestingLibraryPluginSettings;
  unocss: UnocssPluginSettings;
  'vanilla-extract': VanillaExtractPluginSettings;
  vitest: VitestPluginSettings;
  'vue-i18n': VueI18nPluginSettings;
  wc: WebComponentsPluginSettings;
  yaml: YamlPluginSettings;
  zod: ZodPluginSettings;
  'zod-core': ZodPluginSettings;
  'zod-mini': ZodPluginSettings;
}

const SETTINGS_FROM_DIRNAME: Readonly<{
  [Plugin in keyof PluginSettingsMap]?: (dirname: string) => Partial<PluginSettingsMap[Plugin]>;
}> = {
  'better-tailwindcss': (dirname) => ({cwd: dirname}),
  boundaries: (dirname) => ({rootPath: dirname}),
  // The plugin replaces all backslashes in the path with forward slashes and takes the result as a
  // glob, so there is no way to escape it
  nextjs: (dirname) => (isGlobPattern(toForwardSlashes(dirname)) ? {} : {rootDir: dirname}),
  pandacss: (dirname) => ({cwd: dirname}),
  'vue-i18n': (dirname) => ({cwd: dirname}),
};

/**
 * Returns the settings of the plugin, with the ones that take a directory defaulted to the `dirname`
 * root option
 */
export const resolvePluginSettings = <Plugin extends keyof PluginSettingsMap>(
  {dirname, plugins}: Readonly<UnConfigContext['rootOptions']>,
  pluginPrefix: Plugin,
) => {
  const {settings} =
    // eslint-disable-next-line un/no-type-assertion -- Picks out this plugin's settings, and `Prettify` gives the interfaces an index signature so that the type is assignable to `Record<string, unknown>`
    (plugins?.[pluginPrefix] || {}) as {settings?: Prettify<PluginSettingsMap[Plugin]>};
  const settingsFromDirname = dirname && SETTINGS_FROM_DIRNAME[pluginPrefix]?.(dirname);
  return settingsFromDirname ? {...settingsFromDirname, ...settings} : settings;
};
