// cspell:ignore tronweb viem
import {ERROR, OFF, WARNING} from '../constants';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-sonarjs`](https://npmx.dev/eslint-plugin-sonarjs) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned directly to the `settings` flat config option
 */
export interface SonarPluginSettings {
  /**
   * The extensions of the files the rules treat as tests, with or without the leading dot.
   *
   * Affected rules:
   * - `sonar/no-debug-commands-in-ui-tests`
   * - `sonar/no-empty-test-file`
   * - `sonar/no-fixed-wait-in-tests`
   * - `sonar/prefer-cypress-should`
   * @default ['.js', '.mjs', '.cjs', '.jsx', '.vue', '.ts', '.mts', '.cts', '.tsx']
   */
  testFileExtensions?: readonly string[];

  /**
   * The names of the globals the rules must treat as already defined, in addition to the ones they
   * discover in the global scope.
   *
   * Affected rule:
   * - `sonar/declarations-in-global-scope`
   */
  predefinedGlobals?: readonly string[];

  /**
   * The module type of every linted file.
   * Setting it treats files as modules even if they contain no `import` or `export`.
   *
   * Affected rule:
   * - `sonar/declarations-in-global-scope`
   */
  detectedModuleType?: 'module' | 'commonjs';
}

/**
 * An ESLint plugin with a multitude of different rules from
 * [SonarSource](https://sonarsource.com).
 *
 * 📁 Default `files`: all files
 */
export interface SonarEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'sonar'> {
  /**
   * Enables rules that are specific to [aws-cdk-lib](https://npmx.dev/aws-cdk-lib)
   *
   * Affected rules:
   * - `sonar/aws-apigateway-public-api`
   * - `sonar/aws-ec2-rds-dms-public`
   * - `sonar/aws-ec2-unencrypted-ebs-volume`
   * - `sonar/aws-efs-unencrypted`
   * - `sonar/aws-iam-all-privileges`
   * - `sonar/aws-iam-privilege-escalation`
   * - `sonar/aws-iam-public-access`
   * - `sonar/aws-opensearchservice-domain`
   * - `sonar/aws-rds-unencrypted-databases`
   * - `sonar/aws-restricted-ip-admin-access`
   * - `sonar/aws-s3-bucket-granted-access`
   * - `sonar/aws-s3-bucket-insecure-http`
   * - `sonar/aws-s3-bucket-public-access`
   * - `sonar/aws-s3-bucket-versioning`
   * - `sonar/aws-sagemaker-unencrypted-notebook`
   * - `sonar/aws-sns-unencrypted-topics`
   * - `sonar/aws-sqs-unencrypted-queue`
   * @default true // if `aws-cdk-lib` package is installed
   */
  enableAwsRules?: boolean;

  /**
   * Enables rules that are specific to [helmet](https://npmx.dev/helmet)
   *
   * Affected rules:
   * - `sonar/content-security-policy`
   * - `sonar/no-mime-sniff`
   * - `sonar/no-referrer-policy`
   * - `sonar/strict-transport-security`
   * @default true // if `helmet` package is installed
   */
  enableHelmetRules?: boolean;

  /**
   * Enables rules that are specific to test or assertion libraries
   *
   * Affected rules:
   * - `sonar/assertions-in-test-cases`
   * - `sonar/assertions-in-tests`
   * - `sonar/async-test-assertions`
   * - `sonar/chai-determinate-assertion`
   * - `sonar/composite-assertions`
   * - `sonar/disabled-timeout`
   * - `sonar/explicit-test-skip`
   * - `sonar/hooks-before-test-cases`
   * - `sonar/inverted-assertion-arguments`
   * - `sonar/no-code-after-done`
   * - `sonar/no-debug-commands-in-ui-tests`
   * - `sonar/no-duplicate-parameterized-test-case`
   * - `sonar/no-duplicate-test-title`
   * - `sonar/no-empty-parameterized-test-dataset`
   * - `sonar/no-empty-test-title`
   * - `sonar/no-fixed-wait-in-tests`
   * - `sonar/no-forced-browser-interaction`
   * - `sonar/no-incompatible-assertion-types`
   * - `sonar/no-incomplete-assertions`
   * - `sonar/no-interpolation-in-inline-snapshots`
   * - `sonar/no-mixed-completion-style`
   * - `sonar/no-same-argument-assert`
   * - `sonar/no-trivial-assertions`
   * - `sonar/parameterized-tests`
   * - `sonar/prefer-cypress-should`
   * - `sonar/prefer-specific-assertions`
   * - `sonar/stable-tests`
   * - `sonar/synchronous-exception-assertions`
   * - `sonar/synchronous-suite-callback`
   * - `sonar/test-check-exception`
   * @default false
   */
  testsRules?: boolean;
}

export default defineUnConfig<SonarEslintConfigOptions>('sonar', {
  enabledBy: {group: 'misc'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {
    enableAwsRules: context.packagesInfo['aws-cdk-lib'] != null,
    enableHelmetRules: context.packagesInfo.helmet != null,
    testsRules: false,
  });

  const pluginSettings = context.getPluginSettings('sonar');

  const configBuilder = context.createConfigBuilder(optionsResolved, 'sonar');

  const {enableAwsRules, enableHelmetRules, testsRules} = optionsResolved;
  const awsRulesSeverity = enableAwsRules ? ERROR : OFF;
  const helmetRulesSeverity = enableHelmetRules ? ERROR : OFF;
  const testRulesSeverity = testsRules ? ERROR : OFF;

  // Legend:
  // [S1234] - Sonar rule code
  // 🟢 - in recommended
  // 🔤 - rule for regular expressions
  // 🧪 - rule for testing frameworks
  // 📦 - rule for specific package(s) or node module(s)
  // ⚠️ - rule is disabled (or kept disabled) because it overlaps with other rule(s) or by other
  // reason(s) listed hereinafter
  // 🔵 - JSX/HTML rule

  const mainConfig = configBuilder?.addConfig([
    'sonar',
    {
      settings: {
        '': pluginSettings,
      },
    },
  ]);

  mainConfig
    ?.addRule('anchor-precedence', ERROR) // [S5850] 🟢🔤
    // ⚠️ Handled by TypeScript
    .addRule('argument-type', OFF) // [S3782] 🟢
    .addRule('arguments-order', ERROR) // [S2234] 🟢
    // ⚠️ `prefer-rest-params`
    .addRule('arguments-usage', OFF) // [S3513]
    // ⚠️ Handled by TypeScript
    .addRule('array-callback-without-return', OFF) // [S3796] 🟢
    // ⚠️ `no-array-constructor`, `unicorn/no-new-array`
    .addRule('array-constructor', OFF) // [S1528]
    // ⚠️ Prettier
    .addRule('arrow-function-convention', OFF) // [S3524]
    .addRule('assertions-in-test-cases', testRulesSeverity) // [S8784] 🟢🧪 📦 `mocha`, `jest`, `vitest`, `jasmine`, `@playwright/test`, `cypress`, `supertest`, `chai`, `sinon`, `node:assert`
    .addRule('assertions-in-tests', testRulesSeverity) // [S2699] 🟢🧪 📦 `chai`, `sinon`, `supertest`, `vitest`
    // Packages list: https://github.com/SonarSource/SonarJS/blob/9c68f4924a8054fbaded7bec02cc9be4a40a7e50/packages/analysis/src/jsts/rules/S8780/rule.ts#L31
    .addRule('async-test-assertions', testRulesSeverity) // [S8780] 🟢🧪 📦 `jest`, `@jest/globals`, `vitest`, `jasmine`, `jasmine-core`, `jasmine-node`, `karma-jasmine`, `@playwright/test`
    .addRule('avoid-mutating-nested-properties-of-shallow-clones', ERROR) // [S9135] 🟢 📦 `lodash`, `lodash-es`, `underscore`
    .addRule('aws-apigateway-public-api', awsRulesSeverity) // [S6333] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-ec2-rds-dms-public', awsRulesSeverity) // [S6329] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-ec2-unencrypted-ebs-volume', awsRulesSeverity) // [S6275] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-efs-unencrypted', awsRulesSeverity) // [S6332] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-iam-all-privileges', awsRulesSeverity) // [S6302] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-iam-all-resources-accessible', OFF) // [S6304] 📦 `aws-cdk-lib`
    .addRule('aws-iam-privilege-escalation', awsRulesSeverity) // [S6317] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-iam-public-access', awsRulesSeverity) // [S6270] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-opensearchservice-domain', awsRulesSeverity) // [S6308] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-rds-unencrypted-databases', awsRulesSeverity) // [S6303] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-restricted-ip-admin-access', awsRulesSeverity) // [S6321] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-s3-bucket-granted-access', awsRulesSeverity) // [S6265] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-s3-bucket-insecure-http', awsRulesSeverity) // [S6249] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-s3-bucket-public-access', awsRulesSeverity) // [S6281] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-s3-bucket-versioning', awsRulesSeverity) // [S6252] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-sagemaker-unencrypted-notebook', awsRulesSeverity) // [S6319] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-sns-unencrypted-topics', awsRulesSeverity) // [S6327] 🟢 📦 `aws-cdk-lib`
    .addRule('aws-sqs-unencrypted-queue', awsRulesSeverity) // [S6330] 🟢 📦 `aws-cdk-lib`
    .addRule('bitwise-operators', ERROR) // [S1529] 🟢
    // ⚠️ `block-scoped-var`, `vars-on-top`
    .addRule('block-scoped-var', OFF) // [S2392] 🟢
    .addRule('bool-param-default', OFF) // [S4798]
    // ⚠️ Prettier
    .addRule('call-argument-line', OFF) // [S1472] 🟢
    .addRule('chai-determinate-assertion', testRulesSeverity) // [S6092] 🟢🧪 📦 `chai`
    // ⚠️ `camelcase`
    .addRule('class-name', OFF) // [S101] 🟢
    .addRule('class-prototype', OFF) // [S3525]
    // ⚠️ `no-eval`, `no-new-func`, `no-script-url`; also, the changelog says it was removed in
    // v4.0.0, but it is still shipped
    .addRule('code-eval', OFF) // [S1523] 🟢
    // ⚠️ Unreliable metric and cannot be universally applied to all projects
    .addRule('cognitive-complexity', OFF) // [S3776] 🟢
    .addRule('comma-or-logical-or-case', ERROR) // [S3616] 🟢
    .addRule('comment-regex', OFF) // [S124]
    .addRule('composite-assertions', testRulesSeverity) // [S9073] 🧪 📦 `jest`, `@jest/globals`, `vitest`, `bun:test`, `node:assert`
    // ⚠️ `regexp/prefer-w`, `regexp/prefer-plus-quantifier`
    .addRule('concise-regex', OFF) // [S6353] 🟢🔤
    // ⚠️ `no-new`
    .addRule('constructor-for-side-effects', OFF) // [S1848] 🟢
    .addRule('content-length', ERROR) // [S5693] 🟢 📦 `formidable`, `multer`, `body-parser`
    .addRule('content-security-policy', helmetRulesSeverity) // [S5728] 🟢 📦 `helmet`
    .addRule('cookie-no-httponly', ERROR) // [S3330] 🟢 📦 `cookie-session`, `express-session`, `cookies`, `csurf`
    .addRule('cors', ERROR) // [S5122] 🟢 📦 `node:http`, `cors`
    .addRule('csrf', ERROR) // [S4502] 🟢 📦 `csurf`
    .addRule('cyclomatic-complexity', OFF) // [S1541]
    .addRule('declarations-in-global-scope', OFF) // [S3798]
    // ⚠️ `import/no-deprecated`, `ts/no-deprecated` which also likely do the job better
    .addRule('deprecation', OFF) // [S1874] 🟢
    .addRule('destructuring-assignment-syntax', OFF) // [S3514]
    // ⚠️ Other rules & TypeScript itself; has false positives
    .addRule('different-types-comparison', OFF) // [S3403] 🟢
    .addRule('disabled-auto-escaping', ERROR) // [S5247] 🟢 📦 `mustache`, `handlebars`, `markdown-it`, `marked`, `kramed`
    .addRule('disabled-resource-integrity', ERROR) // [S5725] 🟢
    .addRule('disabled-timeout', testRulesSeverity) // [S6080] 🟢🧪 📦 `chai`
    .addRule('dompurify-unsafe-config', ERROR) // [S8479] 🟢 📦 `dompurify`, `isomorphic-dompurify`
    // ⚠️ `regexp/no-dupe-characters-character-class`
    .addRule('duplicates-in-character-class', OFF) // [S5869] 🟢🔤
    .addRule('dynamically-constructed-templates', ERROR) // [S7790] 🟢 📦 `pug`, `ejs`
    .addRule('elseif-without-else', OFF) // [S126]
    // ⚠️ `regexp/no-empty-group` (and also `sonar/no-empty-group`), `regexp/no-empty-alternative`,
    // `regexp/no-trivially-nested-quantifier`
    .addRule('empty-string-repetition', OFF) // [S5842] 🟢🔤
    .addRule('encryption-secure-mode', ERROR) // [S5542] 🟢 📦 `node:crypto`
    // Not disabling because, despite being mostly covered by
    // `regexp/no-useless-dollar-replacements` rule, finds more problems
    .addRule('existing-groups', ERROR) // [S6328] 🟢🔤
    // Note: `jest`, `jasmine`, `ava` and `qunit` are explicitly unsupported (they have no in-body
    // `this.skip()`-style skip)
    .addRule('explicit-test-skip', testRulesSeverity) // [S8968] 🟢🧪 📦 `@playwright/test`, `node:test`, `bun:test`, `vitest`, `mocha`
    .addRule('expression-complexity', OFF) // [S1067]
    .addRule('file-header', OFF) // [S1451]
    .addRule('file-name-differ-from-class', OFF) // [S3317]
    .addRule('file-permissions', ERROR) // [S2612] 🟢 📦 `node:fs`, `node:process`
    .addRule('file-uploads', ERROR) // [S2598] 🟢 📦 `formidable`, `multer`
    // ⚠️ Completely forbids FIXME comments
    .addRule('fixme-tag', OFF) // [S1134] 🟢
    // Reason for not enabling: covered by `guard-for-in` rule
    .addRule('for-in', OFF) // [S1535]
    .addRule('for-loop-increment-sign', ERROR) // [S2251] 🟢
    // ⚠️ IMHO too restrictive + some cases covered by `unicorn/consistent-function-scoping`
    .addRule('function-inside-loop', OFF) // [S1515] 🟢
    .addRule('function-name', OFF) // [S100]
    // ⚠️ certainly not for everyone
    .addRule('function-return-type', OFF) // [S3800] 🟢
    .addRule('future-reserved-words', ERROR) // [S1527] 🟢
    // ⚠️ `require-yield`. Does not seem to report on empty yields like `yield;`
    .addRule('generator-without-yield', OFF) // [S3531] 🟢
    .addRule('hardcoded-secret-signatures', ERROR) // [S6437] 🟢 📦 `cookie-parser`, `node:crypto`, `jose`, `jsonwebtoken`, `node-jose`, `superagent`, `express-session`
    .addRule('hashing', ERROR) // [S4790] 🟢 📦 `node:crypto`
    .addRule('hooks-before-test-cases', testRulesSeverity) // [S8782] 🟢🧪
    // ⚠️ Handled by TypeScript
    .addRule('in-operator-type-error', OFF) // [S3785] 🟢
    .addRule('inconsistent-function-call', ERROR) // [S3686] 🟢
    .addRule('index-of-compare-to-positive-number', ERROR) // [S2692] 🟢
    .addRule('insecure-cookie', ERROR) // [S2092] 🟢 📦 `cookie-session`, `express-session`, `cookies`, `csurf`
    .addRule('insecure-jwt-token', ERROR) // [S5659] 🟢 📦 `jsonwebtoken`
    .addRule('inverted-assertion-arguments', testRulesSeverity) // [S3415] 🟢🧪 📦 `mocha`
    .addRule('jsx-no-leaked-render', ERROR) // [S6439] 🟢🔵
    // ⚠️ `no-labels`
    .addRule('label-position', OFF) // [S1439] 🟢
    // Note: only checks `window.open` calls, as browsers already imply `noopener` for links
    .addRule('link-with-target-blank', ERROR) // [S5148] 🟢
    .addRule('links-identical-texts-different-targets', WARNING) // [S1101] 🟢🔵
    .addRule('max-lines', OFF) // [S104]
    .addRule('max-lines-per-function', OFF) // [S138]
    // ⚠️ Not for every project
    .addRule('max-switch-cases', OFF) // [S1479] 🟢
    .addRule('max-union-size', OFF) // [S4622]
    .addRule('memoize-cache-key', ERROR) // [S8932] 🟢 📦 `lodash`, `lodash-es`, `underscore`
    .addRule('misplaced-loop-counter', ERROR) // [S1994] 🟢
    .addRule('nested-control-flow', OFF) // [S134]
    // ⚠️ Handled by TypeScript
    .addRule('new-operator-misuse', OFF); // [S2999] 🟢

  mainConfig
    ?.addRule('no-all-duplicated-branches', ERROR) // [S3923] 🟢
    // ⚠️ Seems too restrictive for me, alphabetical sorting is not a very rare requirement
    .addRule('no-alphabetical-sort', OFF) // [S2871] 🟢
    .addRule('no-angular-bypass-sanitization', ERROR) // [S6268] 🟢 📦 `@angular/*`
    // ⚠️ `ts/no-array-delete`; works on TS code only anyway
    .addRule('no-array-delete', OFF) // [S2870] 🟢
    // ⚠️ Handled by TypeScript
    .addRule('no-associative-arrays', OFF) // [S3579] 🟢
    // ⚠️ Seems too restrictive for me
    .addRule('no-async-constructor', OFF) // [S7059] 🟢
    // Reason for keeping disabled: should mostly be covered by `no-global-assign`
    .addRule('no-built-in-override', OFF) // [S2424]
    .addRule('no-case-label-in-switch', ERROR) // [S1219] 🟢
    .addRule('no-clear-text-protocols', WARNING) // [S5332] 🟢 📦 `nodemailer`, `ftp`, `telnet-client`, `aws-cdk-lib`
    .addRule('no-code-after-done', testRulesSeverity) // [S6079] 🟢🧪 📦 `mocha`
    .addRule('no-collapsible-if', OFF) // [S1066]
    // TODO disable autofix?
    .addRule('no-collection-size-mischeck', ERROR) // [S3981] 🟢
    // ⚠️ Seems too restrictive
    .addRule('no-commented-code', OFF) // [S125]
    // ⚠️ `regexp/no-control-character`
    .addRule('no-control-regex', OFF) // [S6324] 🟢🔤
    // ⚠️ `no-useless-assignment`
    .addRule('no-dead-store', OFF) // [S1854] 🟢
    .addRule('no-debounce-throttle-in-render', ERROR) // [S9114] 🟢 📦 `lodash`, `lodash-es`, `underscore`, `react`
    .addRule('no-debug-commands-in-ui-tests', testRulesSeverity) // [S8959] 🟢🧪 📦 `cypress`, `@playwright/test` (only `cy`/`page` patterns are checked, not package imports)
    .addRule('no-default-utility-imports', ERROR) // [S8927] 🟢 📦 `lodash`, `lodash-es`, `rxjs`, `rambda`, `validator`
    .addRule('no-delete-var', ERROR) // [S3001] 🟢
    // ⚠️ `ts/no-duplicate-type-constituents`
    .addRule('no-duplicate-in-composite', OFF) // [S4621] 🟢
    .addRule('no-duplicate-parameterized-test-case', testRulesSeverity) // [S9078] 🟢🧪 📦 `jest`, `@jest/globals`, `vitest`, `bun:test`
    .addRule('no-duplicate-string', OFF) // [S1192]
    .addRule('no-duplicate-test-title', testRulesSeverity) // [S8754] 🟢🧪 📦 `jest`, `mocha`, `vitest`, `@playwright/test`
    .addRule('no-duplicated-branches', ERROR) // [S1871] 🟢
    .addRule('no-element-overwrite', ERROR) // [S4143] 🟢
    // Reason for keeping enabled: not caught by `eslint-plugin-regexp`
    .addRule('no-empty-after-reluctant', ERROR) // [S6019] 🟢🔤
    // ⚠️ `regexp/no-empty-alternative`
    .addRule('no-empty-alternatives', OFF) // [S6323] 🟢🔤
    // ⚠️ `regexp/no-empty-character-class`
    .addRule('no-empty-character-class', OFF) // [S2639] 🟢🔤
    .addRule('no-empty-collection', ERROR) // [S4158] 🟢
    // ⚠️ `regexp/no-empty-group`
    .addRule('no-empty-group', OFF) // [S6331] 🟢🔤
    .addRule('no-empty-parameterized-test-dataset', testRulesSeverity) // [S8998] 🟢🧪 📦 `jest`, `@jest/globals`, `vitest`, `bun:test`
    // ⚠️ Only `.test`, `.spec` and `.cy` files are considered test files, and these name markers
    // are not configurable
    .addRule('no-empty-test-file', OFF) // [S2187] 🟢🧪 `jasmine`, `jest`, `mocha`, `cypress`, `vitest`, `@playwright/test`, `node:test`, Deno (only test API patterns are checked, not package imports: https://github.com/SonarSource/SonarJS/blob/6b11c6ee96a415548f9e754f6764a0b3c30aa45f/packages/analysis/src/jsts/rules/S2187/rule.ts#L26)
    .addRule('no-empty-test-title', testRulesSeverity) // [S8781] 🟢🧪 📦 `jest`, `mocha`, `vitest`, `@playwright/test`
    .addRule('no-equals-in-for-termination', ERROR) // [S888] 🟢
    // ⚠️ `jest/no-focused-tests`, `vitest/no-focused-tests`. For other testing frameworks, one can
    // enable this rule manually
    .addRule('no-exclusive-tests', OFF) // [S6426] 🟢🧪 (only patterns are checked, not package imports)
    .addRule('no-extra-arguments', ERROR) // [S930] 🟢
    // ⚠️ `no-fallthrough`
    .addRule('no-fallthrough', OFF) // [S128] 🟢
    .addRule('no-fixed-wait-in-tests', testRulesSeverity) // [S2925] 🟢🧪 📦 `cypress` (only `cy` patterns are checked, not package imports)
    .addRule('no-floating-point-equality', ERROR) // [S1244] 🟢
    .addRule('no-for-in-iterable', ERROR) // [S4139]
    .addRule('no-forced-browser-interaction', testRulesSeverity) // [S8783] 🟢🧪 📦 `@playwright/test`, `cypress`
    .addRule('no-function-declaration-in-block', OFF) // [S1530]
    .addRule('no-global-this', ERROR) // [S2990] 🟢
    // Note: with cases noncompliant with this rule, ESLint fails on parsing stage anyway due to the
    // assuming of being in a strict mode
    .addRule('no-globals-shadowing', ERROR) // [S2137] 🟢
    .addRule('no-gratuitous-expressions', ERROR) // [S2589] 🟢
    // Warning because has false positives (triggered on any strings looking like IP addresses)
    .addRule('no-hardcoded-ip', WARNING) // [S1313] 🟢 📦 `node:net`
    .addRule('no-hardcoded-passwords', ERROR) // [S2068] 🟢 📦 `mysql`
    // "This rule detects variables/fields having a name matching a list of words (secret, token,
    // credential, auth, api[_.-]?key) being assigned a pseudorandom hard-coded value. The
    // pseudorandomness of the hard-coded value is based on its entropy and the probability to be
    // human-readable."
    .addRule('no-hardcoded-secrets', ERROR) // [S6418] 🟢
    .addRule('no-hook-setter-in-body', ERROR) // [S6442] 🟢 📦 `react`
    // ⚠️ `no-dupe-else-if`, `no-duplicate-case`
    .addRule('no-identical-conditions', OFF) // [S1862] 🟢
    // Note: partially overlaps with `no-self-compare`
    .addRule('no-identical-expressions', ERROR) // [S1764] 🟢
    .addRule('no-identical-functions', ERROR) // [S4144] 🟢
    .addRule('no-ignored-exceptions', ERROR) // [S2486] 🟢
    .addRule('no-ignored-return', ERROR) // [S2201] 🟢
    // Reason for keeping disabled: should mostly be covered by `import/no-extraneous-dependencies`
    .addRule('no-implicit-dependencies', OFF) // [S4328]
    .addRule('no-implicit-global', ERROR) // [S2703] 🟢
    .addRule('no-in-misuse', ERROR) // [S4619] 🟢
    .addRule('no-incompatible-assertion-types', testRulesSeverity) // [S5845] 🟢🧪 📦 jest, jasmine, playwright, chai-like, `node:assert`
    .addRule('no-incomplete-assertions', testRulesSeverity) // [S2970] 🟢🧪 (only patterns are checked, not package imports)
    // ⚠️ `consistent-return`
    .addRule('no-inconsistent-returns', OFF) // [S3801]
    // ⚠️ `ts/restrict-plus-operands`
    .addRule('no-incorrect-string-concat', OFF) // [S3402]
    .addRule('no-internal-api-use', ERROR) // [S6627] 🟢
    .addRule('no-interpolation-in-inline-snapshots', testRulesSeverity) // [S8967] 🟢🧪 📦 `jest`, `@jest/globals`, `vitest`
    // ⚠️ `regexp/no-invalid-regexp`
    .addRule('no-invalid-regexp', OFF) // [S5856] 🟢🔤
    .addRule('no-invariant-returns', ERROR) // [S3516] 🟢
    .addRule('no-inverted-boolean-check', ERROR) // [S1940] 🟢
    // ⚠️ `no-labels`
    .addRule('no-labels', OFF) // [S1119] 🟢
    // Note: in TypeScript code, calling a literal is already a type error
    .addRule('no-literal-call', ERROR) // [S6958] 🟢
    .addRule('no-mime-sniff', helmetRulesSeverity) // [S5734] 🟢 📦 `helmet`
    // `{un,unicorn}/no-array-reverse` are better alternatives
    .addRule('no-misleading-array-reverse', OFF) // [S4043] 🟢
    // ⚠️ `regexp/no-misleading-unicode-character`
    .addRule('no-misleading-character-class', OFF) // [S5868] 🟢🔤
    .addRule('no-mixed-completion-style', testRulesSeverity) // [S8960] 🧪 📦 `jest`, `@jest/globals`, `mocha`, `jasmine`, `jasmine-core`, `jasmine-node`, `karma-jasmine`
    .addRule('no-mutate-reactive-state-in-updated-hook', ERROR) // [S9163] 🟢 📦 `vue`
    // ⚠️ Too noisy in practice
    .addRule('no-nested-assignment', OFF) // [S1121] 🟢
    // ⚠️ Too noisy in practice
    .addRule('no-nested-conditional', OFF) // [S3358] 🟢
    // ⚠️ Too noisy in practice
    .addRule('no-nested-functions', OFF) // [S2004] 🟢
    .addRule('no-nested-incdec', OFF) // [S881]
    .addRule('no-nested-switch', OFF) // [S1821]
    // ⚠️ Seems too restrictive for me
    .addRule('no-nested-template-literals', OFF) // [S4624] 🟢
    // ⚠️ `playwright/no-networkidle`
    .addRule('no-networkidle-wait', OFF) // [S9332] 🧪 📦 `@playwright/test`
    .addRule('no-os-command-from-path', ERROR) // [S4036] 🟢 📦 `node:child_process`
    .addRule('no-parameter-reassignment', ERROR) // [S1226] 🟢
    // ⚠️ `no-new-wrappers`
    .addRule('no-primitive-wrappers', OFF) // [S1533] 🟢
    .addRule('no-redundant-assignments', ERROR) // [S4165] 🟢
    .addRule('no-redundant-boolean', ERROR) // [S1125] 🟢
    .addRule('no-redundant-jump', ERROR) // [S3626] 🟢
    .addRule('no-redundant-optional', ERROR) // [S4782] 🟢
    .addRule('no-reference-error', OFF) // [S3827]
    .addRule('no-referrer-policy', helmetRulesSeverity) // [S5736] 🟢 📦 `helmet`
    // ⚠️ `no-regex-spaces`, `regexp/prefer-quantifier`
    .addRule('no-regex-spaces', OFF) // [S6326] 🟢🔤
    .addRule('no-require-or-define', OFF) // [S3533]
    .addRule('no-return-type-any', OFF) // [S4324]
    .addRule('no-same-argument-assert', testRulesSeverity) // [S5863] 🟢🧪 📦 `chai`
    // ⚠️ Purely stylistic, handled by Prettier
    .addRule('no-same-line-conditional', OFF) // [S3972] 🟢
    // ⚠️ Unsure about this one, it seems to me that it might disallow "normal" code which could be
    // hard to "fix"
    .addRule('no-selector-parameter', OFF) // [S2301] 🟢
    .addRule('no-session-cookies-on-static-assets', ERROR) // [S8441] 🟢 📦 `express-session`, `cookie-session`
    // ⚠️ `jest/no-disabled-tests`, `vitest/no-disabled-tests`
    .addRule('no-skipped-tests', OFF) // [S1607] 🟢🧪 `jasmine`, `jest`, `mocha`, node.js (only patterns are checked, not package imports)
    .addRule('no-small-switch', ERROR) // [S1301] 🟢
    .addRule('no-sonar-comments', OFF) // [S1291]
    .addRule('no-table-as-layout', ERROR) // [S5257] 🟢🔵
    .addRule('no-trivial-assertions', testRulesSeverity) // [S5914] 🟢🧪 📦 jest, jasmine, playwright, chai-like, `node:assert`
    // ⚠️ Reports on promise-returning functions marked with `void `
    .addRule('no-try-promise', OFF) // [S4822] 🟢
    .addRule('no-undefined-argument', ERROR) // [S4623] 🟢
    // ⚠️ Useful in some cases, for example in `mongoose` to remove the property from the document
    .addRule('no-undefined-assignment', OFF) // [S2138]
    // ⚠️ `curly` and Prettier
    .addRule('no-unenclosed-multiline-block', OFF) // [S2681] 🟢
    .addRule('no-uniq-key', ERROR) // [S6486] 🟢🔵
    // ⚠️ `no-new`
    .addRule('no-unthrown-error', OFF) // [S3984] 🟢
    .addRule('no-unused-collection', ERROR) // [S4030] 🟢
    .addRule('no-unused-function-argument', OFF) // [S1172]
    // ⚠️ `no-unused-vars`
    .addRule('no-unused-vars', OFF) // [S1481] 🟢
    .addRule('no-use-of-empty-return-value', ERROR) // [S3699] 🟢
    // ⚠️ `no-useless-catch`
    .addRule('no-useless-catch', OFF) // [S2737] 🟢
    .addRule('no-useless-increment', ERROR) // [S2123] 🟢
    // Reason for disabling: disallows `string & {}` pattern and has false positives
    .addRule('no-useless-intersection', OFF) // [S4335] 🟢
    .addRule('no-useless-react-setstate', ERROR) // [S6443] 🟢 📦 `react`
    // ⚠️ `no-use-before-define`, `block-scoped-var`, `vars-on-top`
    .addRule('no-variable-usage-before-declaration', OFF) // [S1526]
    .addRule('no-vue-class-component', ERROR) // [S9145] 🟢 📦 `vue-class-component`, `vue-property-decorator`
    .addRule('no-vue-mixins', ERROR) // [S9150] 🟢 📦 `vue`
    .addRule('no-weak-cipher', ERROR) // [S5547] 🟢 📦 `node:crypto`
    .addRule('no-weak-keys', ERROR) // [S4426] 🟢 📦 `node:crypto`
    .addRule('no-wildcard-import', OFF) // [S2208]
    .addRule('non-existent-operator', ERROR) // [S2757] 🟢
    // ⚠️ TypeScript
    .addRule('non-number-in-arithmetic-expression', OFF) // [S3760]
    // ⚠️ TypeScript
    .addRule('null-dereference', OFF) // [S2259] 🟢
    .addRule('object-alt-content', ERROR) // [S5264] 🟢🔵
    // ⚠️ TypeScript
    .addRule('operation-returning-nan', OFF) // [S3757]
    .addRule('parameterized-tests', testRulesSeverity) // [S5976] 🟢🧪 📦 `jest`, `@jest/globals`, `vitest`, `@playwright/test`
    .addRule('post-message', ERROR) // [S2819] 🟢
    .addRule('prefer-cypress-should', testRulesSeverity) // [S9162] 🟢🧪 📦 `cypress` (only `cy` patterns are checked, not package imports)
    // ⚠️ `default-case-last`
    .addRule('prefer-default-last', OFF) // [S4524] 🟢
    .addRule('prefer-immediate-return', OFF) // [S1488]
    .addRule('prefer-native-axios-alternative', ERROR) // [S9339] 🟢 📦 `axios`
    .addRule('prefer-native-jquery-alternative', ERROR) // [S9144] 🟢 📦 `jquery`
    .addRule('prefer-native-lodash-alternative', ERROR) // [S8907] 🟢 📦 `lodash`, `lodash-es`, `underscore`
    .addRule('prefer-object-literal', ERROR) // [S2428]
    .addRule('prefer-promise-shorthand', ERROR) // [S4634] 🟢
    // ⚠️ IMHO this is not a common practice
    .addRule('prefer-read-only-props', OFF) // [S6759] 🟢
    // ⚠️ `RegExp.prototype.exec` mutates the state of the regexp:
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec#return_value
    .addRule('prefer-regexp-exec', OFF) // [S6594] 🟢🔤
    .addRule('prefer-single-boolean-return', WARNING) // [S1126] 🟢
    .addRule('prefer-specific-assertions', testRulesSeverity) // [S5906] 🟢🧪 📦 jest, jasmine, playwright, chai-like, `node:assert`
    .addRule('prefer-type-guard', ERROR) // [S4322] 🟢
    .addRule('prefer-while', ERROR) // [S1264] 🟢
    .addRule('production-debug', ERROR) // [S4507] 🟢 📦 `errorhandler`
    // ⚠️ Simply reports on every usage of `Math.random`
    .addRule('pseudo-random', OFF) // [S2245] 🟢
    .addRule('public-static-readonly', ERROR) // [S1444] 🟢
    .addRule('publicly-writable-directories', ERROR) // [S5443] 🟢 📦 `node:fs`
    .addRule('reduce-initial-value', ERROR) // [S6959] 🟢
    // ⚠️ Sometimes this technique is useful
    .addRule('redundant-type-aliases', OFF) // [S6564] 🟢
    .addRule('regex-complexity', WARNING, [{threshold: 40}]) // [S5843] 🟢🔤
    .addRule('review-blockchain-mnemonic', ERROR) // [S7639] 🟢 📦 `ethers`, `viem`, `tronweb`
    .addRule('session-regeneration', ERROR) // [S5876] 🟢 📦 `passport`
    .addRule('shorthand-property-grouping', OFF) // [S3499]
    // ⚠️ `regexp/no-useless-character-class`
    .addRule('single-char-in-character-classes', OFF) // [S6397] 🟢🔤
    // ⚠️ `regexp/prefer-character-class`
    .addRule('single-character-alternation', OFF) // [S6035] 🟢🔤
    // ⚠️ `regexp/no-super-linear-backtracking`
    .addRule('slow-regex', OFF) // [S5852] 🟢🔤
    .addRule('sql-queries', ERROR) // [S2077] 🟢 📦 `mysql`, `pg`
    .addRule('stable-tests', testRulesSeverity) // [S5973] 🟢🧪
    .addRule('stateful-regex', ERROR) // [S6351] 🟢🔤
    .addRule('strict-transport-security', helmetRulesSeverity) // [S5739] 🟢 📦 `helmet`
    .addRule('strings-comparison', WARNING) // [S3003]
    .addRule('super-linear-regex', ERROR) // [S8786] 🟢
    .addRule('synchronous-exception-assertions', testRulesSeverity) // [S9072] 🟢🧪 📦 `@jest/globals`, `vitest`, `bun:test`
    .addRule('synchronous-suite-callback', testRulesSeverity) // [S8785] 🟢🧪 📦 `jest`, `@jest/globals`, `mocha`, `cypress`
    .addRule('table-header', WARNING) // [S5256] 🟢🔵
    .addRule('table-header-reference', WARNING) // [S5260] 🟢🔵
    .addRule('test-check-exception', testRulesSeverity) // [S5958] 🟢🧪 (only patterns are checked, not package imports)
    // ⚠️ `testing-library/prefer-query-by-disappearance`
    .addRule('testing-library-prefer-query-by-disappearance', OFF) // [S9153] 🟢🧪 📦 `@testing-library/*`
    // ⚠️ `testing-library/prefer-presence-queries`
    .addRule('testing-library-query-assertion', OFF) // [S9027] 🟢🧪 📦 `@testing-library/*`
    // Reason for disabling: completely forbids TODO comments and has false positives
    .addRule('todo-tag', OFF) // [S1135] 🟢
    .addRule('too-many-break-or-continue-in-loop', OFF) // [S135]
    // ⚠️ TypeScript
    .addRule('unicode-aware-regex', OFF) // [S5867] 🔤
    // ⚠️ `unused-imports/no-unused-imports`, `ts/no-unused-vars`, `no-unused-vars`
    .addRule('unused-import', OFF) // [S1128] 🟢
    .addRule('unused-named-groups', ERROR) // [S5860] 🟢🔤
    .addRule('unverified-certificate', ERROR) // [S4830] 🟢 📦 `node:https`, `node:tls`
    .addRule('unverified-hostname', ERROR) // [S5527] 🟢 📦 `node:https`, `node:tls`
    // ⚠️ `no-const-assign`
    .addRule('updated-const-var', OFF) // [S3500] 🟢
    .addRule('updated-loop-counter', WARNING) // [S2310] 🟢
    .addRule('use-type-alias', WARNING) // [S4323] 🟢
    // ⚠️ TypeScript
    .addRule('values-not-convertible-to-numbers', OFF) // [S3758]
    .addRule('variable-name', OFF) // [S117]
    // ⚠️ `vitest/hoisted-apis-on-top`
    .addRule('vitest-mock-at-module-scope', OFF) // [S9169] 🟢🧪 📦 `vitest`
    // ⚠️ `no-void`
    .addRule('void-use', OFF) // [S3735] 🟢
    .addRule('weak-ssl', ERROR) // [S4423] 🟢 📦 `node:https`, `node:tls`
    .addRule('x-powered-by', ERROR) // [S5689] 🟢 📦 `express`, `helmet`
    .addRule('xml-parser-xxe', ERROR) // [S2755] 🟢 📦 `libxmljs`
    .enableConfigTesterForPlugin('sonar')
    .addOverrides();
});
