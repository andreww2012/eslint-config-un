import {ERROR, GLOB_JS_TS_X_EXTENSION, OFF} from '../constants';
import {generateDefaultTestFiles, generateIgnoresOfOtherTestRunners} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`@testing-library/jest-dom`](https://github.com/testing-library/jest-dom/blob/HEAD/README.md)
 * specific rules.
 * Note that, contrary to its name, this package can be used with other testing libraries, for
 * example the `vitest` package, so it doesn't belong to any top-level config.
 *
 * 📁 Default `files`:
 * - <code>**&#47;*{[._-]spec,.test}.?([cm])[jt]s?(x)</code>
 * - <code>\*\*&#47;_\_test?(s)__/*\*&#47;\*.?([cm])[jt]s?(x)</code>
 *
 * ❌ Default `ignores`: only if `cypress` or `playwright` config is enabled and `files` are not set
 * - <code>**&#47;{cypress,e2e,playwright}&#47;**&#47;*.?([cm])[jt]s?(x)</code>, except in the `src`
 *   directories inside of `cypress` and `playwright`
 * - <code>**&#47;*.cy.?([cm])[jt]s?(x)</code>
 */
export interface JestDomEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'jest-dom'> {}

export default defineUnConfig<JestDomEslintConfigOptions>('jestDom', {
  enabledBy: {package: '@testing-library/jest-dom'},
})((context, optionsRaw) => {
  const optionsResolved = assignDefaults(optionsRaw, {});

  const defaultJestDomFiles = generateDefaultTestFiles(GLOB_JS_TS_X_EXTENSION);

  const configBuilder = context.createConfigBuilder(optionsResolved, 'jest-dom');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'jest-dom',
      {
        filesDefault: defaultJestDomFiles,
        ignoresDefault: generateIgnoresOfOtherTestRunners(context, 'unit', optionsRaw),
        ignoresDefaultMergedWithUserIgnores: true,
      },
    ])
    .addRule('prefer-checked', ERROR) // 🟢
    .addRule('prefer-empty', ERROR) // 🟢
    .addRule('prefer-enabled-disabled', ERROR) // 🟢
    .addRule('prefer-focus', ERROR) // 🟢
    .addRule('prefer-in-document', ERROR) // 🟢
    .addRule('prefer-pressed', OFF)
    .addRule('prefer-required', ERROR) // 🟢
    .addRule('prefer-to-be-invalid', ERROR)
    .addRule('prefer-to-have-attribute', ERROR) // 🟢
    .addRule('prefer-to-have-class', ERROR) // 🟢
    .addRule('prefer-to-have-style', ERROR) // 🟢
    .addRule('prefer-to-have-text-content', ERROR) // 🟢
    .addRule('prefer-to-have-value', ERROR) // 🟢
    .enableConfigTesterForPlugin('jest-dom')
    .addOverrides();
});
