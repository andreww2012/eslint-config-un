import {ERROR, GLOB_MARKDOWN, OFF, WARNING} from '../constants';
import type {NonEmptyTuple} from '../types';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

type IssueType = 'deadUrls' | 'missingFragments' | 'missingLocalPath' | 'selfDestinationLinks';

/**
 * An ESLint plugin that provides rules for checking the validity of links and URLs in Markdown
 * files.
 *
 * Since it's scoped only to Markdown files, the checker itself isn't perfect and it may
 * significantly slow down linting, the config is disabled by default.
 * We recommend that you use [`lychee` link checker](https://lychee.cli.rs) instead.
 *
 * 📁 Default `files`: <code>**&#47;*.md</code>
 */
export interface MarkdownLinksEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'markdown-links'> {
  /**
   * What types of issues the links are checked for.
   * By default, all issues are enabled.
   * The value you provide here will be **deeply merged** with the default value.
   *
   * You can also use this option to more conveniently control the options of the corresponding
   * rules.
   *
   * Affected rules:
   * - `deadUrls`:
   *   [`markdown-links/no-dead-urls`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-dead-urls.html)
   * - `missingFragments`:
   *   [`markdown-links/no-missing-fragments`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-fragments.html)
   * - `missingLocalPath`:
   *   [`markdown-links/no-missing-path`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-path.html)
   * - `selfDestinationLinks`:
   *   [`markdown-links/no-self-destination`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-self-destination.html)
   * @default
   * ```ts
   * {
   *   deadUrls: {options: {checkAnchor: false}, severityWarn: true},
   *   missingFragments: true,
   *   missingLocalPath: true,
   *   selfDestinationLinks: true,
   * }
   * ```
   */
  check?: {
    [Key in IssueType]?:
      | boolean
      | {
          /**
           * Options passed to the rule performing this check
           */
          options?: GetRuleOptions<
            'markdown-links',
            Key extends 'deadUrls'
              ? 'no-dead-urls'
              : Key extends 'missingFragments'
                ? 'no-missing-fragments'
                : Key extends 'missingLocalPath'
                  ? 'no-missing-path'
                  : never
          >;

          /**
           * Report this check as a warning instead of an error
           */
          severityWarn?: boolean;
        };
  };
}

export default defineUnConfig<MarkdownLinksEslintConfigOptions>(
  'markdownLinks',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const configBuilder = context.createConfigBuilder(optionsResolved, 'markdown-links');

  const {dirname} = context.rootOptions;

  const deadUrls = optionsResolved.check?.deadUrls;
  const missingLocalPath = optionsResolved.check?.missingLocalPath;
  const check: MarkdownLinksEslintConfigOptions['check'] & {} = {
    ...optionsResolved.check,
    deadUrls: deadUrls !== false && {
      severityWarn: true, // Sites these days are sensitive to making tons of requests quickly
      ...(typeof deadUrls === 'object' && deadUrls),
      options: {
        // High number of false positives
        checkAnchor: false,
        ...(typeof deadUrls === 'object' && deadUrls.options),
      },
    },
    ...(dirname &&
      missingLocalPath !== false && {
        missingLocalPath: {
          ...(typeof missingLocalPath === 'object' && missingLocalPath),
          options: {
            basePath: dirname,
            ...(typeof missingLocalPath === 'object' && missingLocalPath.options),
          },
        },
      }),
  };

  const getCheckSeverity = <
    Type extends IssueType,
    RuleOptions = Extract<
      (MarkdownLinksEslintConfigOptions['check'] & {})[Type],
      Record<string, unknown>
    >['options'] & {},
  >(
    issueType: Type,
  ) => {
    const checkInfo = check[issueType];
    const isCheckInfoObject = typeof checkInfo === 'object';
    return [
      checkInfo === false ? OFF : isCheckInfoObject && checkInfo.severityWarn ? WARNING : ERROR,
      // eslint-disable-next-line ts/no-unnecessary-type-assertion, un/no-type-assertion -- Wrong
      (isCheckInfoObject && checkInfo.options != null ? [checkInfo.options] : []) as [
        RuleOptions,
      ] extends [never]
        ? []
        : [RuleOptions],
    ] satisfies NonEmptyTuple;
  };

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'markdown-links',
      {
        filesDefault: [GLOB_MARKDOWN],
        parseWith: ['markdown', 'commonmark'],
      },
    ])
    .addRule('no-dead-urls', ...getCheckSeverity('deadUrls'))
    .addRule('no-missing-fragments', ...getCheckSeverity('missingFragments'))
    .addRule('no-missing-path', ...getCheckSeverity('missingLocalPath')) // 🟢
    .addRule('no-self-destination', ...getCheckSeverity('selfDestinationLinks')) // 🟢
    .enableConfigTesterForPlugin('markdown-links')
    .addOverrides();
});
