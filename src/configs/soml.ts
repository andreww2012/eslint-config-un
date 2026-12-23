import {ERROR, GLOB_SOML, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [SOML](https://github.com/soml-lang/soml) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.soml</code>
 */
export interface SomlEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'soml'> {}

export default defineUnConfig<SomlEslintConfigOptions>('soml', {
  enabledBy: {package: 'soml-lang'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'soml');

  // Legend:
  // 🔴 - NOT in recommended & unopinionated
  // 🟣 - NOT in unopinionated

  configBuilder
    ?.addConfig([
      'soml',
      {
        filesDefault: [GLOB_SOML],
        parseWith: 'soml',
      },
    ])
    .addRule('format', ERROR) // 🟣
    // Key names are dictated by the programs reading the file
    .addRule('key-name-casing', OFF) // 🔴
    .addRule('no-block-string-edge-blank-lines', ERROR) // 🟣
    .addRule('no-block-string-trailing-whitespace', ERROR)
    .addRule('no-confusable-keys', ERROR)
    .addRule('no-decimal-file-modes', ERROR)
    .addRule('no-dotted-key-collisions', ERROR) // 🟣
    .addRule('no-doubled-backslashes-in-literal-strings', ERROR) // 🟣
    // Command arguments often repeat strings on purpose, like `['-e', 'a', '-e', 'b']`
    .addRule('no-duplicate-array-items', OFF) // 🔴
    .addRule('no-empty-keys', ERROR)
    .addRule('no-escapes-in-literal-strings', ERROR) // 🟣
    .addRule('no-escapes-in-paths', ERROR)
    .addRule('no-float-trailing-zeros', ERROR) // 🟣
    .addRule('no-invisible-characters', ERROR)
    .addRule('no-loss-of-precision', ERROR)
    .addRule('no-misplaced-block-string-delimiters', ERROR)
    .addRule('no-mixed-number-types', ERROR) // 🟣
    .addRule('no-negative-zero', ERROR) // 🟣
    .addRule('no-placeholder-values', ERROR) // 🟣
    .addRule('no-quoted-keywords', ERROR) // 🟣
    .addRule('no-quoted-values-in-arrays', ERROR) // 🟣
    .addRule('no-sizes-as-durations', ERROR)
    .addRule('no-surrounding-whitespace-in-keys', ERROR) // 🟣
    .addRule('no-unnormalized-keys', ERROR)
    .addRule('no-zero-duration-parts', ERROR) // 🟣
    .addRule('numeric-separators-style', ERROR) // 🟣
    .addRule('prefer-bare-keys', ERROR) // 🟣
    .addRule('prefer-block-strings', ERROR) // 🟣
    .addRule('prefer-literal-strings', ERROR) // 🟣
    // A local offset tells the reader which time zone the value was written for
    .addRule('prefer-utc-instants', OFF) // 🔴
    .addRule('sort-keys', OFF) // 🔴
    .addRule('spaced-comment', ERROR) // 🟣
    .enableConfigTesterForPlugin('soml')
    .addOverrides();
});
