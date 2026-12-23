import {ERROR, OFF} from '../constants';
import {getKeysOfTruthyValues} from '../utils';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-formatjs`](https://npmx.dev/eslint-plugin-formatjs) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `formatjs` property of the `settings` flat config option
 * @see https://formatjs.github.io/docs/tooling/linter#shared-settings
 */
export interface FormatjsPluginSettings {
  /**
   * Allows you to specify additional function names to check besides `formatMessage` &
   * `$formatMessage`
   */
  additionalFunctionNames?: readonly string[];

  /**
   * Allows you to specify additional component names to check besides `FormattedMessage`
   */
  additionalComponentNames?: readonly string[];

  /**
   * Skips the message descriptors declared via `defineMessage(s)` calls, only checking the ones
   * passed to the formatting functions and components
   */
  excludeMessageDeclCalls?: boolean;

  /**
   * Disables the parsing of the HTML-like tags inside the messages, treating them as plain text
   */
  ignoreTag?: boolean;
}

/**
 * [FormatJS](https://formatjs.github.io) specific rules.
 *
 * 📁 Default `files`: all files
 */
export interface FormatjsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'formatjs'> {
  /**
   * Enforce `defaultMessage` in the message descriptor.
   * `true` is the same as the default value, `false` disables the corresponding rule.
   *
   * Affected rule:
   * - [`formatjs/enforce-default-message`](https://formatjs.github.io/docs/tooling/linter#enforce-default-message)
   * @default 'anything'
   */
  enforceDefaultMessage?: boolean | GetRuleOptions<'formatjs', 'enforce-default-message'>;

  /**
   * Enforce `description` in the message descriptor.
   * `true` is the same as the default value, `false` disables the corresponding rule.
   *
   * Affected rule:
   * - [`formatjs/enforce-description`](https://formatjs.github.io/docs/tooling/linter#enforce-description)
   * @default 'anything'
   */
  enforceDescription?: boolean | GetRuleOptions<'formatjs', 'enforce-description'>;

  /**
   * Enforce or ban explicit ID in `MessageDescriptor`.
   * Not enforced by default.
   *
   * Affected rules:
   * - [`formatjs/enforce-id`](https://formatjs.github.io/docs/tooling/linter#enforce-id)
   * - [`formatjs/no-id`](https://formatjs.github.io/docs/tooling/linter#no-id)
   */
  enforceId?: 'always' | 'never';

  /**
   * Enforce certain plural rules to always be specified/forbidden in a message.
   * Will be merged with the default value.
   *
   * Affected rule:
   * - [`formatjs/enforce-plural-rules`](https://formatjs.github.io/docs/tooling/linter#enforce-plural-rules)
   * @default {other: true}
   */
  enforcePluralRules?: GetRuleOptions<'formatjs', 'enforce-plural-rules'>;

  /**
   * Block usage of specific elements in ICU message.
   *
   * Affected rule:
   * - [`formatjs/blocklist-elements`](https://formatjs.github.io/docs/tooling/linter#blocklist-elements)
   * @default {}
   */
  icuElementsBlocklist?: Partial<
    Record<
      Extract<(GetRuleOptions<'formatjs', 'blocklist-elements'> & {})[number], PropertyKey>,
      boolean
    >
  >;
}

export default defineUnConfig<FormatjsEslintConfigOptions>('formatJs', {
  enabledBy: {package: '@formatjs/icu-messageformat-parser'},
  phase: 'last',
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enforceDefaultMessage: true,
    enforceDescription: true,
  });

  const pluginSettings = context.getPluginSettings('formatjs');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'formatjs');

  const {
    icuElementsBlocklist: icuElementsBlocklistMap = {},
    enforceDefaultMessage,
    enforceDescription,
    enforcePluralRules,
    enforceId,
  } = optionsResolved;
  const icuElementsBlocklist = getKeysOfTruthyValues(icuElementsBlocklistMap);

  // Legend:
  // 🟢 - in recommended and strict
  // 🟣 - in strict

  configBuilder
    ?.addConfig([
      'formatjs',
      {
        settings: {
          formatjs: pluginSettings,
        },
      },
    ])
    // cspell:disable-next-line
    // Default options in `recommended`: ['selectordinal']
    .addRule(
      'blocklist-elements',
      icuElementsBlocklist.length > 0 ? ERROR : OFF,
      icuElementsBlocklist.length > 0 ? [icuElementsBlocklist] : [],
    ) // 🟢
    // Default options in `recommended`: 'literal'
    .addRule(
      'enforce-default-message',
      enforceDefaultMessage ? ERROR : OFF,
      enforceDefaultMessage
        ? [enforceDefaultMessage === true ? 'anything' : enforceDefaultMessage]
        : [],
    ) // 🟢
    // Default options in `recommended`: 'literal'
    .addRule(
      'enforce-description',
      enforceDescription ? ERROR : OFF,
      enforceDescription ? [enforceDescription === true ? 'anything' : enforceDescription] : [],
    ) // 🟢
    // Default options in `recommended`: {idInterpolationPattern: '[sha512:contenthash:base64:10]'}
    .addRule('enforce-id', enforceId === 'always' ? ERROR : OFF) // 🟣
    .addRule('enforce-message-types', OFF)
    .addRule('enforce-placeholders', ERROR) // 🟢
    // Default options in `recommended`: {one: true, other: true}
    .addRule('enforce-plural-rules', ERROR, [{other: true, ...enforcePluralRules}]) // 🟢
    .addRule('no-camel-case', OFF)
    // Default options in `recommended`: {limit: 20}
    .addRule('no-complex-selectors', OFF) // 🟢
    .addRule('no-count-without-plural', ERROR) // 🟣
    .addRule('no-emoji', ERROR) // 🟢
    .addRule('no-id', enforceId === 'never' ? OFF : ERROR)
    .addRule('no-invalid-icu', ERROR)
    .addRule('no-literal-number-symbol', ERROR) // 🟣
    // Default options in `recommended`: {props: {include: [['*', '{label,placeholder,title}']]}}
    .addRule('no-literal-string-in-jsx', OFF) // 🟢
    .addRule('no-literal-string-in-object', OFF)
    .addRule('no-literal-template-placeholder', ERROR) // 🟣
    .addRule('no-missing-icu-plural-one-placeholders', ERROR) // 🟢
    .addRule('no-multiple-plurals', ERROR) // 🟢
    .addRule('no-multiple-whitespaces', ERROR) // 🟢
    .addRule('no-offset', ERROR) // 🟢
    .addRule('no-plural-one-without-count', ERROR) // 🟣
    .addRule('no-useless-message', ERROR) // 🟢
    .addRule('prefer-formatted-message', OFF)
    .addRule('prefer-full-sentence', ERROR) // 🟢
    .addRule('prefer-pound-in-plural', ERROR) // 🟢
    .enableConfigTesterForPlugin('formatjs')
    .addOverrides();
});
