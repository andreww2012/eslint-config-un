import type eslintPluginStylistic from '@stylistic/eslint-plugin';
import {ERROR, OFF, type RuleSeverity} from '../constants';
import type {EslintRuleEntry} from '../eslint/eslint-types';
import {eslintToUnRuleSeverity} from '../eslint/eslint-utils';
import {pluginsLoaders} from '../loaders';
import type {OmitStrict} from '../types';
import {mapKeys, substringAfter} from '../utils';
import {
  type ExtraPluginsType,
  type GetRuleNamesInPlugin,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * Stylistic/formatting only rules for JS/TS(X).
 * Only a small number of rules is enabled by default.
 *
 * 📁 Default `files`: all files
 */
export interface StylisticEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'stylistic'> {
  /**
   * Enforces a space after the start of comments and before the end of block comments.
   * Block comments starting with `!` (license comments) and with bundler annotations, such as
   * `#__PURE__`, are allowed to have no space after the start.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   *
   * Affected rule:
   * - [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment)
   * @default true
   */
  configSpacedComment?:
    | boolean
    | UnFlatConfigEntryBase<
        ExtraPlugins,
        Pick<UnRulesConfigPartial<'stylistic'>, 'stylistic/spaced-comment'>
      >;

  /**
   * Customization function directly coming from
   * [the plugin](https://eslint.style/guide/config-presets#configuration-factory).
   *
   * This, if used, will override severity and options set by us
   */
  customizeOptions?: OmitStrict<
    Parameters<(typeof eslintPluginStylistic)['configs']['customize']>[0] & {},
    'pluginName'
  >;

  /**
   * Requires a blank line after block-like statements: `if`, loops, `switch`, `try`, function
   * declarations, variables holding a function and others that end with a block.
   *
   * Not required after classes and calls that take a function, like `describe(() => {...})`,
   * and between `case` clauses.
   *
   * Affected rule:
   * - [`stylistic/padding-line-between-statements`](https://eslint.style/rules/padding-line-between-statements)
   * @default false
   */
  enforceBlankLineAfterBlocks?: boolean;
}

/**
 * Note: matches both `import 'foo'` and `import {} from 'foo'` - but not `import {bar} from 'foo'`
 */
const SIDE_EFFECTS_ONLY_IMPORT_ESLINT_SELECTOR = 'ImportDeclaration[specifiers.length=0]';

const BLANK_LINE_AFTER_BLOCKS_RULE_OPTIONS: Readonly<
  GetRuleOptions<'stylistic', 'padding-line-between-statements', 'all'>
> = [
  {blankLine: 'always', prev: 'block-like', next: '*'},
  // A clause ending with a block is block-like too
  {blankLine: 'any', prev: ['case', 'default'], next: ['case', 'default']},
];

export default defineUnConfig<StylisticEslintConfigOptions>(
  'stylistic',
  true,
)(async (context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    configSpacedComment: true,
    enforceBlankLineAfterBlocks: false,
  });

  const {configSpacedComment, customizeOptions, enforceBlankLineAfterBlocks} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'stylistic');

  let configProducedByCustomize: Partial<Record<string, EslintRuleEntry>> | undefined;
  if (customizeOptions) {
    const {customize} = await pluginsLoaders.stylistic(context).then(({module}) => module.configs);
    configProducedByCustomize = mapKeys(
      customize(customizeOptions).rules ||
        /* v8 ignore start The customized config always has rules */
        {},
      /* v8 ignore stop */
      (_, key) => substringAfter(key, '@stylistic/'),
    );
  }

  const setupRule = <
    RuleName extends GetRuleNamesInPlugin<'stylistic'>,
    _RuleOptions = GetRuleOptions<'stylistic', RuleName, 'all'>,
  >(
    ruleName: RuleName,
    severity: RuleSeverity = OFF,
    options?: NoInfer<_RuleOptions>,
  ): readonly [RuleName, RuleSeverity, _RuleOptions] => {
    const customizedRuleEntry = configProducedByCustomize?.[ruleName];
    const severityFinal =
      customizedRuleEntry == null
        ? severity
        : eslintToUnRuleSeverity(
            Array.isArray(customizedRuleEntry) ? customizedRuleEntry[0] : customizedRuleEntry,
          );
    const optionsFinal = Array.isArray(customizedRuleEntry)
      ? customizedRuleEntry.slice(1)
      : options || [];
    return [
      ruleName,
      severityFinal,
      // eslint-disable-next-line un/no-type-assertion -- The options come from the preset of the same plugin
      optionsFinal as _RuleOptions,
    ];
  };

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig('stylistic')
    .addRule(...setupRule('arrow-parens', OFF)) /** @since 0.0.12 */ // 🟢
    .addRule(...setupRule('arrow-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('block-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('brace-style', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('comma-dangle', OFF)) /** @since 0.0.5 */ // 🟢
    .addRule(...setupRule('comma-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('comma-style', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('computed-property-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('curly-newline', OFF)) /** @since 2.9.0 */
    .addRule(...setupRule('dot-location', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('eol-last', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('exp-jsx-props-style', OFF)) /** @since 5.8.0 */
    .addRule(...setupRule('function-call-spacing', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('generator-star-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('implicit-arrow-linebreak', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('indent', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('indent-binary-ops', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('jsx-child-element-spacing', OFF)) /** @since 1.5.0-beta.0 */
    .addRule(...setupRule('jsx-closing-bracket-location', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-closing-tag-location', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-curly-brace-presence', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-curly-newline', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-curly-spacing', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-equals-spacing', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-first-prop-new-line', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-function-call-newline', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-indent-props', OFF)) /** @since 1.8.0 */ // 🟢
    .addRule(...setupRule('jsx-max-props-per-line', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-newline', OFF)) /** @since 0.0.7 */
    .addRule(...setupRule('jsx-one-expression-per-line', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-pascal-case', OFF)) /** @since 1.6.0 */
    .addRule(...setupRule('jsx-quotes', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('jsx-self-closing-comp', OFF)) /** @since 0.1.0 */
    .addRule(...setupRule('jsx-shorthand-boolean', OFF)) /** @since 6.0.0 */
    .addRule(...setupRule('jsx-shorthand-fragment', OFF)) /** @since 6.0.0 */
    .addRule(...setupRule('jsx-tag-spacing', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('jsx-wrap-multilines', OFF)) /** @since 0.0.7 */ // 🟢
    .addRule(...setupRule('key-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('keyword-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('line-comment-position', OFF)) /** @since 2.1.0 */
    .addRule(...setupRule('linebreak-style', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('lines-around-comment', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('lines-between-class-members', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('list-style', OFF)) /** @since 5.5.0 */ /** @aka exp-list-style */ // 🟢
    .addRule(...setupRule('max-len', OFF)) /** @since 0.0.6 */
    .addRule(...setupRule('max-statements-per-line', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('member-delimiter-style', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('multiline-comment-style', OFF)) /** @since 2.1.0 */
    .addRule(...setupRule('multiline-ternary', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('new-parens', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('newline-per-chained-call', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('no-confusing-arrow', OFF)) /** @since 0.0.6 */
    .addRule(...setupRule('no-extra-parens', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('no-extra-semi', OFF)) /** @since 0.0.6 */
    .addRule(...setupRule('no-floating-decimal', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('no-mixed-operators', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('no-mixed-spaces-and-tabs', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('no-multi-spaces', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('no-multiple-empty-lines', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('no-tabs', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('no-trailing-spaces', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('no-whitespace-before-property', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(
      ...setupRule(
        'nonblock-statement-body-position', // cspell:disable-line
        OFF,
      ),
    ) /** @since 0.0.4 */
    .addRule(...setupRule('one-var-declaration-per-line', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('operator-linebreak', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('padded-blocks', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(
      ...setupRule('padding-line-between-statements', ERROR, [
        {blankLine: 'never', prev: 'import', next: 'import'},
        {
          blankLine: 'any',
          prev: 'import',
          next: {selector: SIDE_EFFECTS_ONLY_IMPORT_ESLINT_SELECTOR},
        },
        {
          blankLine: 'any',
          prev: {selector: SIDE_EFFECTS_ONLY_IMPORT_ESLINT_SELECTOR},
          next: 'import',
        },
        ...(enforceBlankLineAfterBlocks ? BLANK_LINE_AFTER_BLOCKS_RULE_OPTIONS : []),
      ]),
    ) /** @since 0.0.4 */
    .addRule(...setupRule('quote-props', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(
      ...setupRule('quotes', ERROR, [
        'single', // Doesn't matter since `ignoreStringLiterals` is true - BUT will be used in fixes
        {
          ignoreStringLiterals: true,
          avoidEscape: true,
          allowTemplateLiterals: 'avoidEscape',
        },
      ]),
    ) /** @since 0.0.5 */ // 🟢
    .addRule(...setupRule('rest-spread-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('semi', OFF)) /** @since 0.0.5 */ // 🟢
    .addRule(...setupRule('semi-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('semi-style', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('space-before-blocks', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('space-before-function-paren', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('space-in-parens', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('space-infix-ops', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('space-unary-ops', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule('spaced-comment', OFF) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('switch-colon-spacing', OFF)) /** @since 0.0.4 */
    .addRule(...setupRule('template-curly-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('template-tag-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('type-annotation-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .addRule(...setupRule('type-generic-spacing', OFF)) /** @since 1.5.0-beta.0 */ // 🟢
    .addRule(...setupRule('type-named-tuple-spacing', OFF)) /** @since 1.5.0-beta.0 */ // 🟢
    .addRule(...setupRule('wrap-iife', OFF)) /** @since 0.0.6 */ // 🟢
    .addRule(...setupRule('wrap-regex', OFF)) /** @since 0.0.6 */
    .addRule(...setupRule('yield-star-spacing', OFF)) /** @since 0.0.4 */ // 🟢
    .enableConfigTesterForPlugin('stylistic')
    .addOverrides();

  // TODO possible to do anything with this?
  // Note: do not exclude YAML or HTML files from ignore-list. This rule is triggered
  // on all YAML comments because they all are considered Block for whatever reason:
  // https://github.com/ota-meshi/yaml-eslint-parser/blob/498dc41fbed52abd4e508bc903d98e3d1d62d555/src/convert.ts#L1581
  // Might crash on HTML files (if receives a comment node with `CommentContent` type)
  context
    .createConfigBuilder(configSpacedComment, 'stylistic')
    ?.addConfig([
      'stylistic/spaced-comment',
      {
        inheritFilesAndIgnoresFrom: optionsResolved,
        ignoresInternalAlwaysApplied: true,
      },
    ])
    .addRule(
      ...setupRule('spaced-comment', ERROR, [
        'always',
        {
          block: {
            balanced: true,
            // License comments, which minification keeps, and bundler annotations
            markers: [
              '!',
              '#__PURE__',
              '@__PURE__',
              '#__NO_SIDE_EFFECTS__',
              '@__NO_SIDE_EFFECTS__',
            ],
          },
        },
      ]),
    )
    .addOverrides();
});
