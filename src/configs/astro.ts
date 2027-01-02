import globals from 'globals';
import {ERROR, GLOB_ASTRO, GLOB_ASTRO_CLIENT_SCRIPTS, OFF, WARNING} from '../constants';
import {generatePackageToLoadProperty, pluginsLoaders} from '../loaders';
import type {OmitStrict, PickKeysNotStartingWith, PickKeysStartingWith, Prettify} from '../types';
import type {JsxA11yEslintConfigOptions} from './jsx-a11y';
import {resolveFilesOption} from './shared';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  type UnRulesConfigPartial,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [Astro](https://astro.build) specific rules.
 *
 * 📁 Default `files`: <code>**&#47;*.astro</code>
 */
export interface AstroEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<
  ExtraPlugins,
  PickKeysNotStartingWith<UnRulesConfigPartial<'astro'>, 'astro/jsx-a11y'>
> {
  /**
   * A11Y (accessibility) specific rules for Astro components.
   *
   * These rules wrap the rules of
   * [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y) (tried first) or
   * [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x), whichever
   * `eslint-plugin-astro` loads from the project root, so this config also accepts the same options
   * as `jsxA11y` config.
   * If neither can be loaded, this config is always disabled.
   * `eslint-plugin-jsx-a11y-x` is already installed as a dependency, but some package managers
   * (like pnpm by default) don't make it loadable from the project root, so you may need to install
   * it yourself.
   *
   * 📁 Default `files` and `ignores`: inherited from the parent config
   * @default true // if `eslint-plugin-jsx-a11y` or `eslint-plugin-jsx-a11y-x` can be loaded
   */
  configJsxA11y?:
    | boolean
    | Prettify<
        UnFlatConfigEntryBase<
          ExtraPlugins,
          PickKeysStartingWith<UnRulesConfigPartial<'astro'>, 'astro/jsx-a11y'>
        > &
          OmitStrict<JsxA11yEslintConfigOptions, keyof UnFlatConfigEntryBase>
      >;
}

const DEFAULT_ASTRO_FILES: readonly string[] = [GLOB_ASTRO];

export interface AstroConfigResult {
  optionsResolved: AstroEslintConfigOptions;
}

export default defineUnConfig<AstroEslintConfigOptions, readonly [], AstroConfigResult>('astro', {
  enabledBy: {package: 'astro'},
  phase: 'late',
  after: ['ts'],
})(async (context, optionsRaw) => {
  const eslintPluginAstro = await pluginsLoaders.astro(context).then(({module}) => module);

  // The A11Y rules expose the schemas of the rules they wrap only if the wrapped plugin was loaded
  const testJsxA11yRuleSchema = eslintPluginAstro?.rules['jsx-a11y/alt-text']?.meta?.schema;

  const optionsResolved = assignDefaults(optionsRaw, {
    configJsxA11y: true,
  });
  // Must be assigned to options for `ts` config
  optionsResolved.files = resolveFilesOption(optionsResolved.files, DEFAULT_ASTRO_FILES);

  const isTsConfigEnabled = context.configsMeta.ts.enabled;

  context.requestParsing('astro', {
    kind: 'setUpOnly',
    languageOptions: {
      globals: eslintPluginAstro?.environments.astro.globals,
      parserOptions: {
        ...(isTsConfigEnabled && generatePackageToLoadProperty('parser', 'typescriptEslintParser')),
        // The frontmatter may `return` a response, and the default parser fails on it:
        // https://github.com/ota-meshi/eslint-plugin-astro/issues/459
        ecmaFeatures: {globalReturn: true},
      },
      sourceType: 'module',
    },
    ...(isTsConfigEnabled && {
      entryProperties: generatePackageToLoadProperty('processor', 'astroClientSideTsProcessor'),
    }),
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'astro');

  // Legend:
  // 🟢 - in recommended

  configBuilder
    ?.addConfig([
      'astro',
      {
        filesDefault: DEFAULT_ASTRO_FILES,
        parseWith: 'astro',
      },
    ])
    .markCategory('Possible Errors')
    .addRule('missing-client-only-directive-value', ERROR) // 🟢
    .addRule('no-conflict-set-directives', ERROR) // 🟢
    .addRule(
      'no-deprecated-astro-canonicalurl', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule(
      'no-deprecated-astro-fetchcontent', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule('no-deprecated-astro-resolve', ERROR) // 🟢
    .addRule(
      'no-deprecated-getentrybyslug', // cspell:disable-line
      ERROR,
    ) // 🟢
    .addRule('no-exports-from-components', ERROR) // 🟢
    .addRule('no-prerender-export-outside-pages', ERROR) // 🟢
    .addRule('no-unused-define-vars-in-style', ERROR) // 🟢
    .markCategory('Security Vulnerability')
    .addRule('no-set-html-directive', ERROR)
    .addRule('no-unsafe-inline-scripts', ERROR)
    .markCategory('Best Practices')
    .addRule('no-set-text-directive', OFF)
    .addRule('no-unused-css-selector', WARNING)
    .markCategory('Stylistic Issues')
    .addRule('prefer-class-list-directive', ERROR)
    .addRule('prefer-object-class-list', ERROR)
    .addRule('prefer-split-class-list', ERROR)
    .addRule('sort-attributes', ERROR)
    .markCategory('Extension Rules')
    .addRule('semi', OFF)
    .disableAnyRule('node', 'no-top-level-await') // False positives in the frontmatter, which is compiled into a function
    // The frontmatter may `return` a response in some cases and render the page in the other ones
    .disableAnyRule('', 'consistent-return')
    .disableAnyRule('ts', 'consistent-return')
    .enableConfigTesterForPlugin('astro', {
      /* v8 ignore next Only called in the test mode */
      rulesToSkipInConfig: (ruleName) => ruleName.startsWith('jsx-a11y/'),
    })
    .addOverrides();

  // The processor extracting the client-side scripts is only set up along with `ts`
  if (isTsConfigEnabled) {
    configBuilder?.addConfig(
      [
        'astro/client-scripts',
        {applyUserFilesAndIgnores: false, filesDefault: [GLOB_ASTRO_CLIENT_SCRIPTS]},
      ],
      {languageOptions: {globals: globals.browser}},
    );
  }

  const isJsxA11yPluginLoaded =
    Array.isArray(testJsxA11yRuleSchema) && testJsxA11yRuleSchema.length > 0;
  const {files: parentConfigFiles, ignores: parentConfigIgnores, configJsxA11y} = optionsResolved;
  if (configJsxA11y !== false && isJsxA11yPluginLoaded) {
    const {buildJsxA11yConfigs} = await import('./jsx-a11y');
    buildJsxA11yConfigs(context, undefined, {
      prefix: 'astro',
      options: {
        files: parentConfigFiles,
        ignores: parentConfigIgnores,
        ...(typeof configJsxA11y === 'object' && configJsxA11y),
      },
    });
  } else if (typeof optionsRaw === 'object' && optionsRaw.configJsxA11y) {
    context.logger.warn(
      '[astro/jsxA11y] `eslint-plugin-astro` could not load `eslint-plugin-jsx-a11y` or `eslint-plugin-jsx-a11y-x` from the project root, so A11Y rules for Astro components are disabled. To enable them, add `eslint-plugin-jsx-a11y-x` to the dev dependencies of your project',
    );
  }

  return {
    optionsResolved,
  };
});
