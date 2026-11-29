import {type EslintParser, type ModuleLoader, generateModuleLoader} from './shared';

export const parsersLoaders = {
  '@angular-eslint/template-parser': generateModuleLoader(
    '@angular-eslint/template-parser',
    '@angular-eslint/template-parser',
    () => import('@angular-eslint/template-parser'),
  ),
  '@html-eslint/parser': generateModuleLoader(
    '@html-eslint/parser',
    '@html-eslint/parser',
    () => import('@html-eslint/parser'),
  ),
  '@tsrx/eslint-parser': generateModuleLoader(
    '@tsrx/eslint-parser',
    '@tsrx/eslint-parser',
    () => import('@tsrx/eslint-parser'),
  ),
  'astro-eslint-parser': generateModuleLoader(
    'astro-eslint-parser',
    'astro-eslint-parser',
    () => import('astro-eslint-parser'),
  ),
  'ember-eslint-parser': generateModuleLoader(
    'ember-eslint-parser',
    'ember-eslint-parser',
    () => import('ember-eslint-parser'),
  ),
  'eslint-parser-plain': generateModuleLoader(
    'eslint-parser-plain',
    'eslint-parser-plain',
    () => import('eslint-parser-plain'),
  ),
  'graphql-eslint-parser': generateModuleLoader(
    'graphql-eslint-parser',
    '@graphql-eslint/eslint-plugin',
    () => import('@graphql-eslint/eslint-plugin').then((module) => module.parser),
  ),
  'mdx-eslint-parser': generateModuleLoader(
    'mdx-eslint-parser',
    'eslint-mdx',
    () => import('eslint-mdx'),
  ),
  'postgresql-eslint-parser': generateModuleLoader(
    'postgresql-eslint-parser',
    'eslint-plugin-postgresql',
    // The plugin bundles the parser and only exposes it through its presets, without the `meta`
    // that ESLint needs to cache the lint results
    () =>
      import('eslint-plugin-postgresql').then(({default: plugin}) => ({
        // eslint-disable-next-line un/no-type-assertion -- The plugin types its presets as any config
        ...(plugin.configs?.['recommended'] as {languageOptions: {parser: EslintParser}})
          .languageOptions.parser,
        meta: {name: 'eslint-plugin-postgresql/parser', version: plugin.meta?.version},
      })),
  ),
  'svelte-eslint-parser': generateModuleLoader(
    'svelte-eslint-parser',
    'svelte-eslint-parser',
    () => import('svelte-eslint-parser'),
  ),
  'vue-eslint-parser': generateModuleLoader(
    'vue-eslint-parser',
    'vue-eslint-parser',
    () => import('vue-eslint-parser'),
  ),
} satisfies Record<string, ModuleLoader<EslintParser, string, boolean>>;

export type ParserPrefix = keyof typeof parsersLoaders;
