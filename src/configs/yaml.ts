import {ERROR, OFF} from '../constants';
import {YAML_DEFAULT_FILES} from './shared';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-yml`](https://npmx.dev/eslint-plugin-yml) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `yml` property of the `settings` flat config option
 */
export interface YamlPluginSettings {
  /**
   * The number of spaces in a single indentation level, used as the default by the rules that
   * indent the code.
   * Values below 2 are treated as 2
   * @default 2
   */
  indent?: number;
}

/**
 * YAML specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.y?(a)ml</code>
 *
 * ❌ Default `ignores`: <code>**&#47;{aube-lock.yaml,pnpm-lock.yaml,yarn.lock}</code>
 *
 * ⚠️ Will be merged with the user provided `ignores`.
 * Use the function form of `ignores` to replace them instead
 */
export interface YamlEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'yaml'> {
  /**
   * `true` is the same as the default value, `false` disables the rule.
   *
   * Affected rule:
   * - [`yaml/file-extension`](https://ota-meshi.github.io/eslint-plugin-yml/rules/file-extension.html)
   * @default 'yml'
   */
  enforceExtension?: boolean | 'yml' | 'yaml';

  /**
   * Enforce a specific casing style for keys.
   * It is not enforced by default, but passing an empty object here will enforce `camelCase` style
   * (default value for this rule).
   * If present, `ignores` values will be merged with `<<`.
   *
   * Affected rule:
   * - [`yaml/key-name-casing`](https://ota-meshi.github.io/eslint-plugin-yml/rules/key-name-casing.html)
   */
  casing?: GetRuleOptions<'yaml', 'key-name-casing'>;

  /**
   * `true` is the same as the default value, `false` disables the rule.
   *
   * Affected rule:
   * - [`yaml/quotes`](https://ota-meshi.github.io/eslint-plugin-yml/rules/quotes.html)
   * @default 'single'
   */
  quotes?: boolean | 'single' | 'double';

  /**
   * `yaml-eslint-parser` parser options (used by `eslint-plugin-yml` under the hood)
   * @see https://ota-meshi.github.io/eslint-plugin-yml/user-guide#parser-options
   */
  parserOptions?: {
    /**
     * The YAML version the parser assumes when the document does not declare one
     * @see https://github.com/ota-meshi/yaml-eslint-parser#advanced-configuration
     */
    defaultYAMLVersion?: '1.2' | '1.1';
  };
}

const CONFIG_DEFAULT_IGNORES = ['**/yarn.lock', '**/pnpm-lock.yaml', '**/aube-lock.yaml'] as const;

export default defineUnConfig<YamlEslintConfigOptions>('yaml', {
  enabledBy: {group: 'misc'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enforceExtension: true,
    quotes: true,
  });

  const {enforceExtension, parserOptions, quotes} = optionsResolved;

  const pluginSettings = context.getPluginSettings('yaml');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'yaml');

  // Legend:
  // 🟣 = in standard

  configBuilder
    ?.addConfig(
      [
        'yaml',
        {
          filesDefault: YAML_DEFAULT_FILES,
          ignoresDefault: CONFIG_DEFAULT_IGNORES,
          ignoresDefaultMergedWithUserIgnores: true,
          parseWith: 'yaml',
          settings: {
            yml: pluginSettings,
          },
        },
      ],
      {
        ...(parserOptions && {languageOptions: {parserOptions}}),
      },
    )
    .markCategory('Base rules')
    .addRule('block-mapping', ERROR) // 🟣
    .addRule('block-mapping-colon-indicator-newline', ERROR)
    .addRule('block-mapping-question-indicator-newline', ERROR) // 🟣
    .addRule('block-sequence', ERROR) // 🟣
    .addRule('block-sequence-hyphen-indicator-newline', ERROR) // 🟣
    // TODO why reporting here?
    .addRule(
      'file-extension',
      enforceExtension ? ERROR : OFF,
      enforceExtension ? [{extension: enforceExtension === true ? 'yml' : enforceExtension}] : [],
    )
    .addRule('indent', ERROR) // 🟣
    .addRule('key-name-casing', optionsResolved.casing == null ? OFF : ERROR, [
      {...optionsResolved.casing, ignores: ['<<', ...(optionsResolved.casing?.ignores || [])]},
    ])
    .addRule('max-len', OFF)
    .addRule('no-boolean-key', OFF)
    .addRule('no-empty-document', ERROR) // 🟣
    .addRule('no-empty-key', ERROR) // 🟣
    .addRule('no-empty-mapping-value', ERROR) // 🟣
    .addRule('no-empty-sequence-entry', ERROR) // 🟣
    .addRule('no-tab-indent', ERROR) // 🟣
    .addRule('no-trailing-zeros', OFF)
    // TODO option to ignore if a string is ISO 8601 date?
    .addRule('plain-scalar', ERROR) // 🟣
    .addRule('quotes', quotes ? ERROR : OFF, [
      {prefer: typeof quotes === 'string' ? quotes : 'single'},
    ]) // 🟣
    .addRule('require-string-key', OFF)
    .addRule('sort-keys', OFF)
    .addRule('sort-sequence-values', OFF)
    .addRule('vue-custom-block/no-parsing-error', ERROR)
    .markCategory('Extension rules')
    .addRule('flow-mapping-curly-newline', ERROR) // 🟣
    .addRule('flow-mapping-curly-spacing', ERROR) // 🟣
    .addRule('flow-sequence-bracket-newline', ERROR) // 🟣
    .addRule('flow-sequence-bracket-spacing', ERROR) // 🟣
    .addRule('key-spacing', ERROR) // 🟣
    .addRule('no-irregular-whitespace', ERROR) // 🟣
    .addRule('no-multiple-empty-lines', ERROR)
    .addRule('no-trailing-spaces', ERROR) // 🟣
    .addRule('spaced-comment', ERROR) // 🟣
    .disableAnyRule('', 'no-irregular-whitespace') // 🟣
    .disableAnyRule('', 'no-unused-vars') // 🟣
    .disableAnyRule('', 'spaced-comment') // 🟣
    .enableConfigTesterForPlugin('yaml')
    .addOverrides();

  if (context.meta.usedPackageManager?.name === 'pnpm') {
    configBuilder
      ?.addConfig(
        [
          'yaml/pnpm-workspace.yaml',
          {
            applyUserFilesAndIgnores: false,
            parseWith: 'yaml',
          },
        ],
        {
          files: ['**/pnpm-workspace.yaml'],
        },
      )
      .addRule('file-extension', OFF);
  }
});
