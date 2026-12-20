import {ERROR, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin with additional rules for ESLint directive comments (like
 * `eslint-disable-next-line`).
 *
 * 📁 Default `files`: all files
 */
export interface EslintCommentsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'eslint-comments'> {
  /**
   * Requires descriptions in ESLint directive comments to explain why they are needed.
   *
   * Affected rule:
   * - [`eslint-comments/require-description`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html)
   * @default false
   */
  requireDescriptions?: boolean;
}

export default defineUnConfig<EslintCommentsEslintConfigOptions>(
  'eslintComments',
  true,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    requireDescriptions: false,
  });

  const {requireDescriptions} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'eslint-comments');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'eslint-comments',
      {
        // Gracefully supports any language plugin that implements `getDisableDirectives`
        // (https://eslint.org/docs/latest/extend/languages#:~:text=getDisableDirectives%28%29):
        // https://github.com/eslint-community/eslint-plugin-eslint-comments/blob/fab0d83f7308ea3921479f95401ec2a406a3b909/lib/internal/get-all-directive-comments.js#L146
        ignoresInternal: false,
        // The rules look for comments in the linted file. The language of SAP Fiori can't list the
        // comments of most of its files, which makes the rules crash
        languagesCrashingRules: ['fiori'],
      },
    ])
    .markCategory('Best Practices')
    .addRule('disable-enable-pair', ERROR, [{allowWholeFile: true}]) /** @since 3.2.0 */ // 🟢
    .addRule('no-aggregating-enable', ERROR) /** @since 3.2.0 */ // 🟢
    .addRule('no-duplicate-disable', ERROR) /** @since 3.2.0 */ // 🟢
    .addRule('no-unlimited-disable', ERROR) /** @since 3.2.0 */ // 🟢
    .addRule('no-unused-enable', ERROR) /** @since 3.2.0 */ // 🟢
    .markCategory('Stylistic')
    .addRule('no-restricted-disable', OFF) /** @since 3.2.0 */
    .addRule('no-use', OFF) /** @since 3.2.0 */
    .addRule('require-description', requireDescriptions ? ERROR : OFF) /** @since 3.2.0 */
    .enableConfigTesterForPlugin('eslint-comments')
    .addOverrides();
});
