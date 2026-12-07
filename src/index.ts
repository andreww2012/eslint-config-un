import {eslintConfigInternal} from './config-un/config-eslint';
import type {
  ReplacedRuleEntriesOfPlugins,
  ValidatedPluginReplacements,
} from './config-un/rule-replacement-types';
import type {EslintConfigUnOptions, ExtraPluginsType} from './config-un/shared';
import type {PluginPrefix} from './loaders';
import type {Prettify} from './types';

type ConfigOptions<
  ExtraPlugins extends ExtraPluginsType,
  NoWarnings extends boolean,
  Replacements extends Record<string, unknown>,
> = Prettify<
  EslintConfigUnOptions<
    ExtraPlugins,
    {noWarnings: NoWarnings; replacedRuleEntries: ReplacedRuleEntriesOfPlugins<Replacements>}
  > & {
    noWarnings?: NoWarnings;
    // Only the plugin prefixes are mapped, so that no index signature lets typos through when
    // nothing is inferred
    plugins?: {
      [Plugin in keyof Replacements & PluginPrefix]?: {
        replacements?: ValidatedPluginReplacements<Plugin, Replacements[Plugin], ExtraPlugins>;
      };
    };
  }
>;

/**
 * Generates an [ESLint](https://eslint.org) config applying the rules of the enabled Configs.
 *
 * You may export the returned value straight from the eslint config file.
 */
export const eslintConfig = <
  const ExtraPlugins extends ExtraPluginsType = never,
  NoWarnings extends boolean = false,
  // Any other default breaks the contextual typing of the option
  const Replacements extends Record<string, unknown> = Record<string, unknown>,
>(
  options: ConfigOptions<ExtraPlugins, NoWarnings, Replacements> = {},
) =>
  eslintConfigInternal(
    // eslint-disable-next-line un/no-type-assertion -- Comparing the two huge config types would be very slow: the type checker would adjust the type of every config to `noWarnings` and the rule replacements
    options as EslintConfigUnOptions<ExtraPlugins>,
  );

/**
 * Generates an [oxlint](https://oxc.rs/docs/guide/usage/linter) config applying the same rules as
 * `eslintConfig` with the same options, to the files oxlint lints.
 *
 * You may export the returned value straight from the oxlint config file.
 */
export const oxlintConfig = async <
  const ExtraPlugins extends ExtraPluginsType = never,
  NoWarnings extends boolean = false,
  // Any other default breaks the contextual typing of the option
  const Replacements extends Record<string, unknown> = Record<string, unknown>,
>(
  options: ConfigOptions<ExtraPlugins, NoWarnings, Replacements> = {},
) => {
  // Loaded on demand, so that ESLint never loads it
  const {oxlintConfigInternal} = await import('./config-un/config-oxlint');
  return await oxlintConfigInternal(
    // eslint-disable-next-line un/no-type-assertion -- Comparing the two huge config types would be very slow, as in `eslintConfig`
    options as EslintConfigUnOptions,
  );
};

export {defineRuleReplacements} from './config-un/rule-replacements';
export type {RuleOptions} from './eslint-types.gen';
export {DEFAULT_GLOBAL_IGNORES} from './constants';

export {default as globals} from 'globals';
export {isInCi, isInEditor} from './utils';
