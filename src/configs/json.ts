import type {PARSING_LANGUAGES} from '../config-un/parsing';
import {ERROR, GLOB_JSON, GLOB_JSON5, GLOB_JSONC, OFF} from '../constants';
import {resolvePluginPrefix} from '../eslint/eslint-utils';
import {arrayify, objectEntriesUnsafe} from '../utils';
import {resolveFilesOption} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * JSON, JSONC and JSON5 related rules powered by the official
 * [`@eslint/json`](https://npmx.dev/@eslint/json) language plugin.
 *
 * 📁 Default `files`: <code>**&#47;*.{json,jsonc,json5}</code>
 *
 * Comments and trailing commas are allowed in <code>{tsconfig,jsconfig}*.json</code>,
 * <code>*.{tsconfig,jsconfig}*.json</code> and the files of VS Code (<code>.vscode</code> directory)
 * and dev containers (<code>.devcontainer</code> directory and <code>.devcontainer.json</code>),
 * unless the `parsing.json` root option has a `dialect`.
 *
 * ❌ Default `ignores`: <code>**&#47;package-lock.json</code>,
 * <code>**&#47;npm-shrinkwrap.json</code>
 *
 * ⚠️ Will be merged with the user provided `ignores`.
 * Use the function form of `ignores` to replace them instead
 */
export interface JsonEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'json'> {
  /**
   * Parses the matched files with the `jsonc` language, which allows comments and trailing commas.
   *
   * 📁 Default `files`: <code>**&#47;*.jsonc</code>
   * @default true
   */
  configJsonc?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'json'>;

  /**
   * Parses the matched files with the `json5` language.
   *
   * 📁 Default `files`: <code>**&#47;*.json5</code>
   * @default true
   */
  configJson5?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'json'>;
}

const JSON_SUB_CONFIGS_FILES: Readonly<
  Record<keyof (typeof PARSING_LANGUAGES)['json']['dialects'], readonly string[]>
> = {
  json: [GLOB_JSON],
  jsonc: [GLOB_JSONC],
  json5: [GLOB_JSON5],
};

// The tools reading these files allow comments and trailing commas in them
const JSON_FILES_WITH_COMMENTS_GLOBS = [
  '**/?(*.){tsconfig,jsconfig}*.json',
  '**/{.vscode,.devcontainer}/**/*.json',
  '**/.devcontainer.json',
] as const;

// npm generates these files and uses an empty key in them, which would be reported
const NPM_LOCKFILES_GLOBS = ['**/package-lock.json', '**/npm-shrinkwrap.json'] as const;

export default defineUnConfig<JsonEslintConfigOptions>(
  'json',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configJsonc: true,
    configJson5: true,
  });

  const {configJsonc, configJson5} = optionsResolved;

  const optionsPerLanguage = {
    json: optionsResolved,
    jsonc: configJsonc,
    json5: configJson5,
  };

  const isDialectSetByUser = arrayify(context.rootOptions.parsing?.json).some(
    (entry) => typeof entry === 'object' && entry.dialect != null,
  );
  if (!isDialectSetByUser && resolveFilesOption(optionsResolved.files, [GLOB_JSON]).length > 0) {
    // Not the files of the `json/jsonc` config: its rules would override the ones the user sets up
    // for all JSON files
    context.requestParsing('json', {
      kind: 'setUpOnly',
      dialect: 'json',
      nameSuffix: 'with-comments',
      files: [...JSON_FILES_WITH_COMMENTS_GLOBS],
      entryProperties: {language: `${resolvePluginPrefix(context, 'json')}/jsonc`},
      languageOptions: {allowTrailingCommas: true},
    });
  }

  // Legend:
  // 🔴 - NOT in `recommended`

  objectEntriesUnsafe(JSON_SUB_CONFIGS_FILES).forEach(([languageName, filesDefault]) => {
    const configBuilder = context.createConfigBuilder(optionsPerLanguage[languageName], 'json');

    configBuilder
      ?.addConfig([
        `json/${languageName}`,
        {
          filesDefault,
          ...(languageName === 'json' && {
            ignoresDefault: NPM_LOCKFILES_GLOBS,
            ignoresDefaultMergedWithUserIgnores: true,
          }),
          parseWith: ['json', languageName],
        },
      ])
      .addRule('no-duplicate-keys', ERROR)
      .addRule('no-empty-keys', ERROR)
      .addRule('no-unnormalized-keys', ERROR)
      .addRule('no-unsafe-values', ERROR)
      .addRule('sort-keys', OFF) // 🔴
      .addRule('top-level-interop', OFF) // 🔴
      .enableConfigTesterForPlugin('json')
      .addOverrides();
  });
});
