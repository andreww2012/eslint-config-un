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
   * The same goes for line comments starting with `!`, `/` (like `/// keep-sorted`), `#` (like
   * `//# sourceMappingURL=...`), `#region` and `#endregion`.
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
    .addRule(...setupRule('arrow-parens', OFF)) // 🟢
    .addRule(...setupRule('arrow-spacing', OFF)) // 🟢
    .addRule(...setupRule('block-spacing', OFF)) // 🟢
    .addRule(...setupRule('brace-style', OFF)) // 🟢
    .addRule(...setupRule('comma-dangle', OFF)) // 🟢
    .addRule(...setupRule('comma-spacing', OFF)) // 🟢
    .addRule(...setupRule('comma-style', OFF)) // 🟢
    .addRule(...setupRule('computed-property-spacing', OFF)) // 🟢
    .addRule(...setupRule('curly-newline', OFF))
    .addRule(...setupRule('dot-location', OFF)) // 🟢
    .addRule(...setupRule('eol-last', OFF)) // 🟢
    .addRule(...setupRule('exp-jsx-props-style', OFF))
    .addRule(...setupRule('function-call-spacing', OFF))
    .addRule(...setupRule('generator-star-spacing', OFF)) // 🟢
    .addRule(...setupRule('implicit-arrow-linebreak', OFF))
    .addRule(...setupRule('indent', OFF)) // 🟢
    .addRule(...setupRule('indent-binary-ops', OFF)) // 🟢
    .addRule(...setupRule('jsx-child-element-spacing', OFF))
    .addRule(...setupRule('jsx-closing-bracket-location', OFF)) // 🟢
    .addRule(...setupRule('jsx-closing-tag-location', OFF)) // 🟢
    .addRule(...setupRule('jsx-curly-brace-presence', OFF)) // 🟢
    .addRule(...setupRule('jsx-curly-newline', OFF)) // 🟢
    .addRule(...setupRule('jsx-curly-spacing', OFF)) // 🟢
    .addRule(...setupRule('jsx-equals-spacing', OFF)) // 🟢
    .addRule(...setupRule('jsx-first-prop-new-line', OFF)) // 🟢
    .addRule(...setupRule('jsx-function-call-newline', OFF)) // 🟢
    .addRule(...setupRule('jsx-indent-props', OFF)) // 🟢
    .addRule(...setupRule('jsx-max-props-per-line', OFF)) // 🟢
    .addRule(...setupRule('jsx-newline', OFF))
    .addRule(...setupRule('jsx-one-expression-per-line', OFF)) // 🟢
    .addRule(...setupRule('jsx-pascal-case', OFF))
    .addRule(...setupRule('jsx-quotes', OFF)) // 🟢
    .addRule(...setupRule('jsx-self-closing-comp', OFF))
    .addRule(...setupRule('jsx-shorthand-boolean', OFF))
    .addRule(...setupRule('jsx-shorthand-fragment', OFF))
    .addRule(...setupRule('jsx-tag-spacing', OFF)) // 🟢
    .addRule(...setupRule('jsx-wrap-multilines', OFF)) // 🟢
    .addRule(...setupRule('key-spacing', OFF)) // 🟢
    .addRule(...setupRule('keyword-spacing', OFF)) // 🟢
    .addRule(...setupRule('line-comment-position', OFF))
    .addRule(...setupRule('linebreak-style', OFF))
    .addRule(...setupRule('lines-around-comment', OFF))
    .addRule(...setupRule('lines-between-class-members', OFF)) // 🟢
    .addRule(...setupRule('list-style', OFF)) /** @aka exp-list-style */ // 🟢
    .addRule(...setupRule('max-len', OFF))
    .addRule(...setupRule('max-statements-per-line', OFF)) // 🟢
    .addRule(...setupRule('member-delimiter-style', OFF)) // 🟢
    .addRule(...setupRule('multiline-comment-style', OFF))
    .addRule(...setupRule('multiline-ternary', OFF)) // 🟢
    .addRule(...setupRule('new-parens', OFF)) // 🟢
    .addRule(...setupRule('newline-per-chained-call', OFF))
    .addRule(...setupRule('no-confusing-arrow', OFF))
    .addRule(...setupRule('no-extra-parens', OFF)) // 🟢
    .addRule(...setupRule('no-extra-semi', OFF))
    .addRule(...setupRule('no-floating-decimal', OFF)) // 🟢
    .addRule(...setupRule('no-mixed-operators', OFF)) // 🟢
    .addRule(...setupRule('no-mixed-spaces-and-tabs', OFF)) // 🟢
    .addRule(...setupRule('no-multi-spaces', OFF)) // 🟢
    .addRule(...setupRule('no-multiple-empty-lines', OFF)) // 🟢
    .addRule(...setupRule('no-tabs', OFF)) // 🟢
    .addRule(...setupRule('no-trailing-spaces', OFF)) // 🟢
    .addRule(...setupRule('no-whitespace-before-property', OFF)) // 🟢
    .addRule(
      ...setupRule(
        'nonblock-statement-body-position', // cspell:disable-line
        OFF,
      ),
    )
    .addRule(...setupRule('one-var-declaration-per-line', OFF))
    .addRule(...setupRule('operator-linebreak', OFF)) // 🟢
    .addRule(...setupRule('padded-blocks', OFF)) // 🟢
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
    )
    .addRule(...setupRule('quote-props', OFF)) // 🟢
    .addRule(
      ...setupRule('quotes', ERROR, [
        'single', // Doesn't matter since `ignoreStringLiterals` is true - BUT will be used in fixes
        {
          ignoreStringLiterals: true,
          avoidEscape: true,
          allowTemplateLiterals: 'avoidEscape',
        },
      ]),
    ) // 🟢
    .addRule(...setupRule('rest-spread-spacing', OFF)) // 🟢
    .addRule(...setupRule('semi', OFF)) // 🟢
    .addRule(...setupRule('semi-spacing', OFF)) // 🟢
    .addRule(...setupRule('semi-style', OFF))
    .addRule(...setupRule('space-before-blocks', OFF)) // 🟢
    .addRule(...setupRule('space-before-function-paren', OFF)) // 🟢
    .addRule(...setupRule('space-in-parens', OFF)) // 🟢
    .addRule(...setupRule('space-infix-ops', OFF)) // 🟢
    .addRule(...setupRule('space-unary-ops', OFF)) // 🟢
    .addRule('spaced-comment', OFF) // 🟢
    .addRule(...setupRule('switch-colon-spacing', OFF))
    .addRule(...setupRule('template-curly-spacing', OFF)) // 🟢
    .addRule(...setupRule('template-tag-spacing', OFF)) // 🟢
    .addRule(...setupRule('type-annotation-spacing', OFF)) // 🟢
    .addRule(...setupRule('type-generic-spacing', OFF)) // 🟢
    .addRule(...setupRule('type-named-tuple-spacing', OFF)) // 🟢
    .addRule(...setupRule('wrap-iife', OFF)) // 🟢
    .addRule(...setupRule('wrap-regex', OFF))
    .addRule(...setupRule('yield-star-spacing', OFF)) // 🟢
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
              '!', // `/*! MIT License */`
              '#__PURE__', // `/*#__PURE__*/ createFoo()`
              '@__PURE__', // `/*@__PURE__*/ createFoo()`
              '#__NO_SIDE_EFFECTS__', // `/*#__NO_SIDE_EFFECTS__*/ function createFoo() {}`
              '@__NO_SIDE_EFFECTS__', // `/*@__NO_SIDE_EFFECTS__*/ function createFoo() {}`
            ],
          },
          line: {
            markers: [
              '!', // `//! MIT License`

              // TODO reconsider this item and the `#` marker once this is fixed:
              // https://github.com/eslint-stylistic/eslint-stylistic/issues/1453
              // Workaround for the autofix: an empty string works as "no marker". The position
              // matters, it must stay above all the markers below.
              // The autofix adds a missing space after the first item that the comment starts with.
              // Every comment starts with an empty string, so the autofix stops here and adds the
              // space right after `//`. Otherwise, it would turn `//#__PURE__` into `//# __PURE__`,
              // which bundlers don't recognize
              '',

              '/', // `/// keep-sorted` (a command of `eslint-plugin-command`)
              '#', // `//# sourceMappingURL=index.js.map`
              '#region', // `//#region Helpers`
              '#endregion', // `//#endregion`
            ],
          },
        },
      ]),
    )
    .addOverrides();
});
