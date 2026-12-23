import {ERROR, GLOB_JSON, GLOB_JSON5, GLOB_JSONC, OFF} from '../constants';
import {JSONC_DEFAULT_FILES} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * JSON, JSONC and JSON5 related rules powered by
 * [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc).
 *
 * 📁 Default `files`: <code>**&#47;*.{json,jsonc,json5}</code>
 */
export interface JsoncEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'jsonc'> {
  /**
   * A dedicated config entry for JSON files.
   *
   * ⚠️ WARNING: no rules are configured by default, this sub-config only exists to provide a
   * convenient way to override rules for JSON files.
   *
   * 📁 Default `files`: <code>**&#47;*.json</code>
   * @default false
   */
  configJson?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'jsonc'>;

  /**
   * A dedicated config entry for JSONC files.
   *
   * ⚠️ WARNING: no rules are configured by default, this sub-config only exists to provide a
   * convenient way to override rules for JSONC files.
   *
   * 📁 Default `files`: <code>**&#47;*.jsonc</code>
   * @default false
   */
  configJsonc?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'jsonc'>;

  /**
   * A dedicated config entry for JSON5 files.
   *
   * ⚠️ WARNING: no rules are configured by default, this sub-config only exists to provide a
   * convenient way to override rules for JSON5 files.
   *
   * 📁 Default `files`: <code>**&#47;*.json5</code>
   * @default false
   */
  configJson5?: boolean | UnFlatConfigEntryBase<ExtraPlugins, 'jsonc'>;
}

export default defineUnConfig<JsoncEslintConfigOptions>('jsonc', {
  enabledBy: {configDisabled: 'json'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configJson: false,
    configJsonc: false,
    configJson5: false,
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'jsonc');

  // Legend:
  // 🟣 = in main

  configBuilder
    ?.addConfig([
      'jsonc/all',
      {
        filesDefault: JSONC_DEFAULT_FILES,
        parseWith: 'jsonc',
      },
    ])
    .markCategory('Main rules')
    .addRule('auto', OFF)
    .addRule('key-name-casing', OFF)
    .addRule('no-bigint-literals', ERROR) // 🟣
    .addRule('no-binary-expression', ERROR) // 🟣
    .addRule('no-binary-numeric-literals', ERROR) // 🟣
    .addRule('no-comments', OFF) // 🟣 (json)
    .addRule('no-escape-sequence-in-identifier', ERROR) // 🟣
    .addRule('no-hexadecimal-numeric-literals', OFF) // 🟣(json, jsonc)
    .addRule('no-infinity', OFF) // 🟣(json, jsonc)
    .addRule('no-nan', OFF) // 🟣(json, jsonc)
    .addRule('no-number-props', ERROR) // 🟣
    .addRule('no-numeric-separators', ERROR) // 🟣
    .addRule('no-octal-numeric-literals', ERROR) // 🟣
    .addRule('no-parenthesized', ERROR) // 🟣
    .addRule('no-plus-sign', OFF) // 🟣(json, jsonc)
    .addRule('no-regexp-literals', ERROR) // 🟣
    .addRule('no-template-literals', ERROR) // 🟣
    .addRule('no-undefined-value', ERROR) // 🟣
    .addRule('no-unicode-codepoint-escapes', ERROR) // 🟣
    .addRule('sort-array-values', OFF)
    .addRule('sort-keys', OFF)
    .addRule('valid-json-number', OFF) // 🟣(json, jsonc)
    .addRule('vue-custom-block/no-parsing-error', ERROR) // 🟣
    .markCategory('Extension rules')
    .addRule('array-bracket-newline', OFF)
    .addRule('array-bracket-spacing', OFF)
    .addRule('array-element-newline', OFF)
    .addRule('comma-dangle', OFF) // 🟣(json)
    .addRule('comma-style', OFF)
    .addRule('indent', OFF)
    .addRule('key-spacing', OFF)
    .addRule('no-dupe-keys', ERROR) // 🟣
    .addRule('no-floating-decimal', OFF) // 🟣(json, jsonc)
    .addRule('no-irregular-whitespace', ERROR)
    .addRule('no-multi-str', OFF) // 🟣(json, jsonc)
    .addRule('no-octal', ERROR) // 🟣
    .addRule('no-octal-escape', OFF)
    .addRule('no-sparse-arrays', ERROR) // 🟣
    .addRule('no-useless-escape', ERROR) // 🟣
    .addRule('object-curly-newline', OFF)
    .addRule('object-curly-spacing', OFF)
    .addRule('object-property-newline', OFF)
    .addRule('quote-props', OFF) // 🟣(json, jsonc)
    .addRule('quotes', OFF) // 🟣(json, jsonc)
    .addRule('space-unary-ops', ERROR) // 🟣
    // Included in the recommended config:
    .disableAnyRule('', 'no-unused-expressions')
    .disableAnyRule('', 'no-unused-vars')
    .disableAnyRule('', 'strict')
    .enableConfigTesterForPlugin('jsonc')
    .addOverrides();

  const {configJson, configJsonc, configJson5} = optionsResolved;
  const configBuilderJson = context.createConfigBuilder(configJson, 'jsonc');
  configBuilderJson
    ?.addConfig([
      'jsonc/json',
      {
        filesDefault: [GLOB_JSON],
        parseWith: ['jsonc', 'json'],
      },
    ])
    .addOverrides();

  const configBuilderJsonc = context.createConfigBuilder(configJsonc, 'jsonc');
  configBuilderJsonc
    ?.addConfig([
      'jsonc/jsonc',
      {
        filesDefault: [GLOB_JSONC],
        parseWith: ['jsonc', 'jsonc'],
      },
    ])
    .addOverrides();

  const configBuilderJson5 = context.createConfigBuilder(configJson5, 'jsonc');
  configBuilderJson5
    ?.addConfig([
      'jsonc/json5',
      {
        filesDefault: [GLOB_JSON5],
        parseWith: ['jsonc', 'json5'],
      },
    ])
    .addOverrides();
});
