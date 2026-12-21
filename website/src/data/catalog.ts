// cspell:ignore amazonwebservices devicon tabler webcomponents wordmark

import {ESSENTIALS_CATEGORY_ID} from './configs-list';

/**
 * How the Configs are grouped in the sidebar and on the catalog page.
 * Every Config is listed in exactly one topic category, and the essential ones are listed a second
 * time under Essentials
 */
export interface CatalogCategory {
  /** Used in URLs and anchors */
  id: string;
  title: string;

  /** One or two sentences shown under the category heading on the catalog page */
  description: string;

  /** Config keys, in the order they are shown */
  configs: readonly string[];
}

const nameCollator = new Intl.Collator('en');

/**
 * The Configs most projects use, shown first and marked with a star where their topic category
 * lists them
 */
export const ESSENTIALS: CatalogCategory = {
  id: ESSENTIALS_CATEGORY_ID,
  title: 'Essentials',
  description:
    'The Configs most projects use, whatever the stack. Each one is also listed under its own topic below, marked with a star.',
  // The most commonly needed ones go first
  configs: [
    'js',
    'ts',
    'unicorn',
    'import',
    'regexp',
    'promise',
    'node',
    'eslintComments',
    'jsdoc',
    'stylistic',
    'packageJson',
    'json',
    'jsonc',
    'markdown',
    'mdx',
    'html',
    'htmlScripts',
    'css',
  ],
};

export const ESSENTIAL_CONFIG_KEYS: ReadonlySet<string> = new Set(ESSENTIALS.configs);

/**
 * What the star of an essential Config tells
 */
export const ESSENTIAL_LABEL = 'Essential';

/**
 * The Configs of these categories are shown sorted by name
 */
const UNSORTED_TOPIC_CATEGORIES: readonly CatalogCategory[] = [
  {
    id: 'frameworks',
    title: 'Web frameworks',
    description:
      'Frontend and backend frameworks. Almost all of these are enabled automatically when the framework is installed.',
    configs: [
      'angular',
      'astro',
      'ember',
      'expo',
      'fioriTools',
      'jsxA11y',
      'lit',
      // eslint-disable-next-line case-police/string-check -- A Config key
      'nestJs',
      // eslint-disable-next-line case-police/string-check -- A Config key
      'nextJs',
      'ngrx',
      'qwik',
      'react',
      'reactDoctor',
      'reactNative',
      'solid',
      'svelte',
      'tsrx',
      'vue',
      'webComponents',
    ],
  },
  {
    id: 'styling',
    title: 'CSS and styling',
    description: 'Stylesheets, CSS written inside JavaScript, and utility-first CSS frameworks.',
    configs: [
      'betterTailwind',
      'clsx',
      'css',
      'cssInJs',
      'pandacss',
      'tailwind',
      'unocss',
      'vanillaExtract',
    ],
  },
  {
    id: 'languages',
    title: 'Languages and file formats',
    description:
      'JavaScript, TypeScript and the other languages and file formats, except CSS: Markdown, HTML, JSON, YAML, TOML, GraphQL, SQL and more.',
    configs: [
      'civet',
      'graphql',
      'html',
      'htmlScripts',
      'js',
      'json',
      'jsonc',
      'jsonSchemaValidator',
      'markdown',
      'markdownLinks',
      'markdownPreferences',
      'mdx',
      'mermaid',
      'postgresql',
      'safeql',
      'soml',
      'sql',
      'toml',
      'ts',
      'yaml',
    ],
  },
  {
    id: 'runtimes',
    title: 'Runtimes, packages and tooling',
    description:
      'Node.js, package manifests, lockfiles, package managers, monorepo tools, CI workflows and cloud runtimes.',
    configs: [
      'awsCdk',
      'cloudfrontFunctions',
      'depend',
      'githubActions',
      'lockfile',
      'node',
      'nodeDependencies',
      'nx',
      'packageJson',
      'pnpm',
      'turbo',
    ],
  },
  {
    id: 'testing',
    title: 'Testing',
    description: 'Test runners, testing utilities and rules made for test files.',
    configs: [
      'ava',
      'cypress',
      'expectType',
      'jest',
      'jestDom',
      'mocha',
      'noOnlyTests',
      'playwright',
      'qunit',
      'storybook',
      'testingLibrary',
      'tests',
      'vitest',
    ],
  },
  {
    id: 'libraries',
    title: 'Libraries',
    description:
      'Rules for specific libraries, enabled automatically when the library is installed.',
    configs: [
      'docusaurus',
      'drizzle',
      'effector',
      'formatJs',
      'i18next',
      'importZod',
      'mobx',
      'remeda',
      'remotion',
      'rxAngular',
      'rxjs',
      'tanstackQuery',
      'tanstackRouter',
      'tanstackStart',
      'unhead',
      'valibot',
      'youDontNeedLodashUnderscore',
      'zod',
      'zodOpenapi',
    ],
  },
  {
    id: 'code-quality',
    title: 'Code quality',
    description:
      'Rules for JavaScript and TypeScript code: best practices, imports, regular expressions, comments, security, performance, sorting and coding style.',
    configs: [
      'antfu',
      'arrowReturnStyle',
      'barrelFiles',
      'boundaries',
      'checkFile',
      'compat',
      'deMorgan',
      'e18e',
      'erasableSyntaxOnly',
      'es',
      'eslintComments',
      'functional',
      'import',
      'importIntegrity',
      'jsdoc',
      'math',
      'moduleInterop',
      'noRelativeImportPaths',
      'noSecrets',
      'noUnsanitized',
      'perfectionist',
      'preferArrowFunctions',
      'promise',
      'regexp',
      'security',
      'sonar',
      'stylistic',
      'treeShaking',
      'tsdoc',
      'un',
      'unicorn',
      'unnecessaryAbstractions',
      'unusedImports',
    ],
  },
  {
    id: 'utilities',
    title: 'Formatting and utilities',
    description:
      'Configs that work together with formatters, help you adopt this package or cover special kinds of files.',
    configs: [
      'casePolice',
      'cli',
      'command',
      'cspell',
      'eslintPlugin',
      'fileProgress',
      'format',
      'header',
      'headers',
      'noPrettierIncompatibleRules',
      'noStylisticRules',
    ],
  },
];

/**
 * The categories every Config belongs to exactly one of
 */
export const TOPIC_CATEGORIES: readonly CatalogCategory[] = UNSORTED_TOPIC_CATEGORIES.map(
  (category) => ({
    ...category,
    configs: category.configs.toSorted((a, b) => nameCollator.compare(a, b)),
  }),
);

/**
 * The categories in the order they are shown
 */
export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [ESSENTIALS, ...TOPIC_CATEGORIES];

/**
 * Icons shown next to the Config names, as file names inside the repository's `assets` directory.
 * Sub-configs are keyed by their path, like `vue/nuxt`
 */
export const CATALOG_ICONS: Readonly<Record<string, string>> = {
  angular: 'devicon-angular.svg',
  'angular/template/html': 'devicon-html5.svg',
  astro: 'devicon-astro.svg',
  ava: 'logos-ava.svg',
  'ava/packageJson': 'devicon-npm.svg',
  awsCdk: 'devicon-amazonwebservices-wordmark.svg',
  betterTailwind: 'devicon-tailwindcss.svg',
  'betterTailwind/css': 'devicon-css3.svg',
  boundaries: 'boundaries.svg',
  civet: 'civet.svg',
  cloudfrontFunctions: 'devicon-amazonwebservices-wordmark.svg',
  cspell: 'vscode-icons-file-type-cspell.svg',
  css: 'devicon-css3.svg',
  'css/scss': 'devicon-sass.svg',
  cssInJs: 'devicon-css3.svg',
  cypress: 'vscode-icons-file-type-light-cypress.svg',
  deMorgan: 'de-morgan.svg',
  depend: 'devicon-npm.svg',
  docusaurus: 'vscode-icons-file-type-docusaurus.svg',
  drizzle: 'simple-icons-drizzle.svg',
  e18e: 'e18e.svg',
  ember: 'devicon-ember.svg',
  eslintPlugin: 'devicon-eslint.svg',
  expo: 'devicon-expo.svg',
  formatJs: 'logos-formatjs.svg',
  githubActions: 'devicon-github.svg',
  graphql: 'logos-graphql.svg',
  html: 'devicon-html5.svg',
  i18next: 'simple-icons-i18next.svg',
  'i18next/vue': 'devicon-vuejs.svg',
  importZod: 'logos-zod.svg',
  jest: 'logos-jest.svg',
  'jest/typescript': 'devicon-typescript.svg',
  js: 'devicon-javascript.svg',
  'jsdoc/typescript': 'devicon-typescript.svg',
  json: 'devicon-json.svg',
  'json/json5': 'vscode-icons-file-type-light-json5.svg',
  jsonc: 'devicon-json.svg',
  'jsonc/json5': 'vscode-icons-file-type-light-json5.svg',
  jsonSchemaValidator: 'logos-json-schema-icon.svg',
  'jsonSchemaValidator/json': 'devicon-json.svg',
  'jsonSchemaValidator/toml': 'tabler-toml.svg',
  'jsonSchemaValidator/yaml': 'devicon-yaml.svg',
  lit: 'logos-lit-icon.svg',
  'lockfile/packageJson': 'devicon-npm.svg',
  markdown: 'mdi-language-markdown.svg',
  'markdown/changesets': 'changesets.svg',
  markdownLinks: 'mdi-language-markdown.svg',
  markdownPreferences: 'mdi-language-markdown.svg',
  mdx: 'vscode-icons-file-type-mdx.svg',
  mermaid: 'logos-mermaid.svg',
  mobx: 'devicon-mobx.svg',
  mocha: 'devicon-mocha.svg',
  nestJs: 'devicon-nestjs.svg',
  nextJs: 'devicon-nextjs.svg',
  ngrx: 'devicon-ngrx.svg',
  node: 'devicon-nodejs.svg',
  noPrettierIncompatibleRules: 'logos-prettier.svg',
  'noSecrets/json': 'devicon-json.svg',
  nx: 'vscode-icons-file-type-light-nx.svg',
  packageJson: 'devicon-npm.svg',
  pandacss: 'logos-pandacss-icon.svg',
  perfectionist: 'perfectionist.svg',
  playwright: 'devicon-playwright.svg',
  pnpm: 'devicon-pnpm.svg',
  'pnpm/packageJson': 'devicon-npm.svg',
  postgresql: 'devicon-postgresql.svg',
  qunit: 'qunit.svg',
  qwik: 'devicon-qwik.svg',
  react: 'devicon-react.svg',
  'react/html': 'devicon-html5.svg',
  'react/reactX': 'eslint-react.svg',
  reactDoctor: 'devicon-react.svg',
  // eslint-disable-next-line case-police/string-check -- A Sub-config path
  'reactDoctor/nextJs': 'devicon-nextjs.svg',
  'reactDoctor/preact': 'logos-preact.svg',
  'reactDoctor/tanstackQuery': 'tanstack.png',
  'reactDoctor/tanstackStart': 'tanstack.png',
  reactNative: 'devicon-react.svg',
  rxjs: 'devicon-rxjs.svg',
  safeql: 'safeql.svg',
  solid: 'devicon-solidjs.svg',
  soml: 'soml.svg',
  sonar: 'simple-icons-sonar.svg',
  sql: 'vscode-icons-file-type-sql.svg',
  storybook: 'logos-storybook-icon.svg',
  stylistic: 'stylistic.svg',
  svelte: 'devicon-svelte.svg',
  'svelte/html': 'devicon-html5.svg',
  tailwind: 'devicon-tailwindcss.svg',
  tanstackQuery: 'tanstack.png',
  tanstackRouter: 'tanstack.png',
  tanstackStart: 'tanstack.png',
  testingLibrary: 'logos-testing-library.svg',
  'testingLibrary/angular': 'devicon-angular.svg',
  'testingLibrary/marko': 'logos-marko-icon.svg',
  'testingLibrary/react': 'devicon-react.svg',
  'testingLibrary/svelte': 'devicon-svelte.svg',
  'testingLibrary/vue': 'devicon-vuejs.svg',
  toml: 'tabler-toml.svg',
  ts: 'devicon-typescript.svg',
  'ts/sortTsconfigKeys': 'vscode-icons-file-type-tsconfig.svg',
  tsdoc: 'vscode-icons-file-type-tsdoc.svg',
  tsrx: 'tsrx.svg',
  turbo: 'material-icon-theme-turborepo.svg',
  un: 'eslint-config-un.svg',
  'unicorn/css': 'devicon-css3.svg',
  'unicorn/html': 'devicon-html5.svg',
  'unicorn/json': 'devicon-json.svg',
  'unicorn/markdown': 'mdi-language-markdown.svg',
  'unicorn/soml': 'soml.svg',
  'unicorn/toml': 'tabler-toml.svg',
  'unicorn/yaml': 'devicon-yaml.svg',
  unocss: 'logos-unocss.svg',
  valibot: 'valibot.svg',
  vanillaExtract: 'vscode-icons-file-type-vanilla-extract.svg',
  vitest: 'devicon-vitest.svg',
  'vitest/typescript': 'devicon-typescript.svg',
  vue: 'devicon-vuejs.svg',
  'vue/i18n': 'vue-i18n.svg',
  'vue/nuxt': 'devicon-nuxt.svg',
  'vue/pinia': 'logos-pinia.svg',
  webComponents: 'logos-webcomponents.svg',
  yaml: 'devicon-yaml.svg',
  youDontNeedLodashUnderscore: 'devicon-plain-lodash.svg',
  zod: 'logos-zod.svg',
  zodOpenapi: 'logos-zod.svg',
};
