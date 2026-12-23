import type {PluginSettings as EslintPluginTailwindcssSettings} from 'eslint-plugin-tailwindcss';
import {ERROR, OFF, WARNING} from '../constants';
import {maybeCall, objectKeysUnsafe} from '../utils';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

// ⚠️ Please keep up to date with the plugin's source code
const DEFAULT_PLUGIN_SETTINGS = {
  attributes: ['class', 'className', 'ngClass', '@apply'],
  functions: [
    'classnames',
    'classNames',
    'clsx',
    'cn',
    'ctl',
    'cva',
    'tv',
    'tw',
    'twMerge',
    'twJoin',
  ],
  parseKeyFunctions: ['classnames', 'classNames', 'clsx'],
  ignoredKeys: ['defaultVariants', 'compoundVariants', 'compoundSlots'],
} as const;

type OverwriteOrDeriveFromDefault<Value> = Value | ((defaultValue: Value) => Value);

export type TailwindPluginSettings = {
  [Key in keyof EslintPluginTailwindcssSettings]?: Key extends keyof typeof DEFAULT_PLUGIN_SETTINGS
    ? OverwriteOrDeriveFromDefault<NonNullable<EslintPluginTailwindcssSettings[Key]>>
    : EslintPluginTailwindcssSettings[Key];
};

/**
 * [Tailwind CSS](https://tailwindcss.com) specific rules, the "original" plugin.
 *
 * ⚠️ WARNING: disabled by default, superseded by `betterTailwind` config
 *
 * 📁 Default `files`: all files
 */
export interface TailwindEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'tailwindcss'> {}

export default defineUnConfig<TailwindEslintConfigOptions>('tailwind', {
  enabledBy: false,
  requires: {pluginLoadable: 'tailwindcss'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const pluginSettings = context.getPluginSettings('tailwindcss');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'tailwindcss');

  // Legend:
  // 🟢 - in recommended
  // 🟡 - in recommended (warns)

  configBuilder
    ?.addConfig([
      'tailwind',
      {
        settings: {
          tailwindcss: {
            ...pluginSettings,
            ...objectKeysUnsafe(DEFAULT_PLUGIN_SETTINGS).reduce<TailwindPluginSettings>(
              (acc, settingKey) => {
                if (pluginSettings?.[settingKey]) {
                  acc[settingKey] = maybeCall(pluginSettings[settingKey], [
                    ...DEFAULT_PLUGIN_SETTINGS[settingKey],
                  ]);
                }

                return acc;
              },
              {},
            ),
          } satisfies TailwindPluginSettings,
        },
      },
    ])
    .addRule('classnames-order', WARNING) // 🟡
    .addRule('enforces-canonical-classname', WARNING) // 🟡
    .addRule('enforces-negative-arbitrary-values', WARNING) // 🟡
    .addRule('enforces-shorthand', WARNING) // 🟡
    .addRule('important-modifier-suffix', ERROR) // 🟡
    .addRule('no-arbitrary-value', OFF)
    .addRule('no-contradicting-classname', ERROR) // 🟢
    .addRule('no-custom-classname', OFF) // 🟡
    .addRule('no-unnecessary-arbitrary-value', WARNING) // 🟡
    .enableConfigTesterForPlugin('tailwindcss')
    .addOverrides();
});
