import type {ConfigKey} from '../../../src/configs/index.gen';
import type {PluginPrefix} from '../../../src/loaders';

interface PluginFamily {
  configs?: readonly ConfigKey[];
  plugins?: readonly PluginPrefix[];
}

/**
 * The groups of similar plugins
 */
// The plugins of the same Config are always similar, so they don't need a family
export const PLUGIN_FAMILIES: readonly PluginFamily[] = [
  // Frameworks
  {configs: ['angular', 'ngrx', 'rxAngular']},
  // eslint-disable-next-line case-police/string-check -- A Config key
  {configs: ['expo', 'jsxA11y', 'nextJs', 'react', 'reactDoctor', 'reactNative']},
  {configs: ['lit', 'webComponents']},
  {configs: ['tanstackQuery', 'tanstackRouter', 'tanstackStart']},

  // Styles
  {configs: ['betterTailwind', 'tailwind']},
  {configs: ['cssInJs', 'pandacss', 'vanillaExtract']},

  // Languages
  {plugins: ['html', 'html-angular', 'html-react', 'html-scripts', 'html-svelte']},
  {configs: ['json', 'jsonc', 'jsonSchemaValidator']},
  {configs: ['markdown', 'markdownLinks', 'markdownPreferences', 'mdx']},
  {configs: ['postgresql', 'safeql', 'sql']},
  {configs: ['erasableSyntaxOnly', 'expectType', 'ts']},

  // Tests
  {configs: ['ava', 'jest', 'mocha', 'qunit', 'vitest']},
  {configs: ['jest', 'jestDom', 'testingLibrary']},
  {configs: ['cypress', 'playwright']},

  // Packages and libraries
  {configs: ['depend', 'lockfile', 'nodeDependencies', 'packageJson', 'pnpm']},
  {configs: ['nx', 'turbo']},
  {configs: ['importZod', 'zod', 'zodOpenapi']},
  {configs: ['rxAngular', 'rxjs']},

  // Code quality
  {plugins: ['jsx-a11y', 'lit-a11y', 'vuejs-accessibility']},
  {plugins: ['formatjs', 'i18next', 'vue-i18n']},
  {configs: ['arrowReturnStyle', 'preferArrowFunctions']},
  {configs: ['barrelFiles', 'import', 'importIntegrity', 'noRelativeImportPaths', 'unusedImports']},
  {configs: ['casePolice', 'cspell']},
  {configs: ['compat', 'es']},
  {configs: ['header', 'headers']},
  {configs: ['jsdoc', 'tsdoc']},
  {configs: ['noSecrets', 'noUnsanitized', 'security']},
];
