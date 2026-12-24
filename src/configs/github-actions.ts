import * as findUp from 'empathic/find';
import {ERROR, GLOB_YML_YAML_EXTENSION, OFF} from '../constants';
import {
  type ExtraPluginsType,
  type GetRuleOptions,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * An ESLint plugin with rules for consistent, readable and valid GitHub Actions files.
 *
 * 📁 Default `files`: <code>.github/workflows/*.y?(a)ml</code>
 */
export interface GithubActionsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'github-actions'> {
  /**
   * Maximum number of jobs that should be present in an action file.
   *
   * Not enforced by default.
   *
   * Affected rule:
   * - [`github-actions/max-jobs-per-action`](https://eslint-plugin-github-action.ntnyq.com/rules/max-jobs-per-action.html)
   */
  maxJobsPerAction?: number;

  /**
   * Will be merged with the default value.
   *
   * Affected rules:
   * - `actionName`:
   *   [`github-actions/require-action-name`](https://eslint-plugin-github-action.ntnyq.com/rules/require-action-name.html)
   * - `actionRunName`:
   *   [`github-actions/require-action-run-name`](https://eslint-plugin-github-action.ntnyq.com/rules/require-action-run-name.html)
   * - `jobName`:
   *   [`github-actions/require-job-name`](https://eslint-plugin-github-action.ntnyq.com/rules/require-job-name.html)
   * - `jobStepName`:
   *   [`github-actions/require-job-step-name`](https://eslint-plugin-github-action.ntnyq.com/rules/require-job-step-name.html)
   * @default {actionName: true, jobName: true}
   */
  require?: Partial<Record<'actionName' | 'actionRunName' | 'jobName' | 'jobStepName', boolean>>;

  /**
   * Enforces `<job>.steps.uses` style.
   *
   * By default, release tags are expected if the
   * [actions lockfile](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles)
   * exists, as it pins their commits, and commit SHAs otherwise.
   *
   * `true` is the same as the default value, `false` disables the corresponding rule.
   *
   * Affected rule:
   * - [`github-actions/prefer-step-uses-style`](https://eslint-plugin-github-action.ntnyq.com/rules/prefer-step-uses-style.html)
   * @default {commit: true, allowRepository: true}
   * @default {release: true, allowRepository: true} // if `.github/workflows/actions.lock` exists
   */
  usesStyle?: boolean | GetRuleOptions<'github-actions', 'prefer-step-uses-style'>;
}

export default defineUnConfig<GithubActionsEslintConfigOptions>('githubActions', {
  enabledBy: {pathExists: '.github/workflows'},
  phase: 'late',
  after: ['yaml'],
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    usesStyle: true,
  });

  const {maxJobsPerAction, usesStyle: usesStyleRaw} = optionsResolved;
  const usesStyle =
    usesStyleRaw === true
      ? {
          ...(findUp.file('.github/workflows/actions.lock', {cwd: context.projectDirectory}) == null
            ? {commit: true}
            : {release: true}),
          allowRepository: true,
        }
      : usesStyleRaw;
  const require: GithubActionsEslintConfigOptions['require'] & {} = {
    actionName: true,
    jobName: true,
    ...optionsResolved.require,
  };

  const configBuilder = context.createConfigBuilder(optionsResolved, 'github-actions');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'github-actions',
      {
        filesDefault: [`.github/workflows/*.${GLOB_YML_YAML_EXTENSION}`],
        parseWith: 'yaml',
      },
    ])
    .addRule('action-name-casing', OFF)
    .addRule('job-id-casing', ERROR)
    .addRule(
      'max-jobs-per-action',
      maxJobsPerAction == null ? OFF : ERROR,
      maxJobsPerAction == null ? [] : [maxJobsPerAction],
    )
    .addRule('no-external-job', OFF)
    .addRule('no-invalid-key', ERROR) // 🟢
    .addRule('no-top-level-env', OFF)
    .addRule('no-top-level-permissions', OFF)
    .addRule('no-unpinned-uses', OFF)
    .addRule('prefer-cancel-in-progress', OFF)
    .addRule('prefer-fail-fast', OFF)
    // Reason for disabling: extension should be controlled by `yaml/file-extension`
    .addRule('prefer-file-extension', OFF) // 🟢
    .addRule('prefer-step-uses-style', usesStyle ? ERROR : OFF, usesStyle ? [usesStyle] : [])
    .addRule('require-action-name', require.actionName ? ERROR : OFF) // 🟢
    .addRule('require-action-run-name', require.actionRunName ? ERROR : OFF)
    .addRule('require-concurrency-group', OFF)
    .addRule('require-job-name', require.jobName ? ERROR : OFF)
    .addRule('require-job-step-name', require.jobStepName ? ERROR : OFF)
    .addRule('valid-timeout-minutes', ERROR) // 🟢
    .addRule('valid-trigger-events', ERROR) // 🟢
    // Example: `pull_request:` may be empty
    .disableAnyRule('yaml', 'no-empty-mapping-value')
    .enableConfigTesterForPlugin('github-actions')
    .addOverrides();
});
