import {ERROR} from '../constants';
import type {NonEmptyTuple} from '../types';
import {type MaybeReadonlyArray, isArray} from '../utils';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin to ensure that files begin with the given comment.
 *
 * There is also an alternative, the `headers` Config, which is powered by
 * [`eslint-plugin-headers`](https://npmx.dev/eslint-plugin-headers).
 *
 * 📁 Default `files`: all files
 */
export interface HeaderEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'header'> {
  /**
   * Options of
   * [the only rule, `header/header`](https://github.com/Stuk/eslint-plugin-header/blob/HEAD/README.md#usage)
   */
  options?:
    | {
        /**
         * Path to the file whose contents are the expected header
         */
        pathToFileWithComment: string;
      }
    | {
        /**
         * The comment syntax the header is written with
         * @default 'block'
         */
        commentStyle?: 'block' | 'line';

        /**
         * The expected header, either verbatim or as a pattern with a template to autofix to
         */
        comment: MaybeReadonlyArray<
          | string
          | {
              /**
               * A regular expression the existing header must match
               */
              pattern: string;

              /**
               * What a missing or non-matching header is replaced with
               */
              template?: string;
            }
        >;

        /**
         * How many empty lines must separate the header from the rest of the file
         * @default 1
         */
        numberOfNewlinesAfterHeader?: number;

        /**
         * The line endings the header is expected to use
         * @default // detected from the current OS
         */
        lineEndings?: 'windows' | 'unix';
      }
    | GetRuleOptions<'header', 'header', 'all'>;
}

export default defineUnConfig<HeaderEslintConfigOptions>(
  'header',
  false,
)((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const {options: ruleOptions} = optionsResolved;

  const configBuilder = context.createConfigBuilder(optionsResolved, 'header');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig('header')
    .addRule(
      'header',
      ERROR,
      ruleOptions
        ? Array.isArray(ruleOptions)
          ? ruleOptions
          : 'pathToFileWithComment' in ruleOptions
            ? [ruleOptions.pathToFileWithComment]
            : [
                ruleOptions.commentStyle || 'block',
                isArray(ruleOptions.comment) ? [...ruleOptions.comment] : ruleOptions.comment,
                ...(ruleOptions.numberOfNewlinesAfterHeader == null &&
                ruleOptions.lineEndings == null
                  ? ([] satisfies readonly [])
                  : ([
                      ruleOptions.numberOfNewlinesAfterHeader ?? 1,
                      ...(ruleOptions.lineEndings == null
                        ? ([] satisfies readonly [])
                        : ([{lineEndings: ruleOptions.lineEndings}] satisfies NonEmptyTuple)),
                    ] satisfies NonEmptyTuple)),
              ]
        : [],
    ) /** @since 0.0.1 */
    .enableConfigTesterForPlugin('header')
    .addOverrides();
});
