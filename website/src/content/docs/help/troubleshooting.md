---
title: Troubleshooting
description: Known problems and caveats of eslint-config-un, with ways to fix or avoid them.
---

## ESLint asks me to install packages

A Config that needs a plugin is enabled, and the plugin is not installed.
Install the packages from the list, or disable the Configs you don't need.
See [Plugins you install yourself](/getting-started/installation#plugins-you-install-yourself).

## `Parsing error: Unexpected token :` in `.ts` files

The [`ts`](/configs/ts) Config is not enabled, most likely because [`typescript`](https://npmx.dev/typescript) is not declared in your `package.json`.
Nuxt and Astro starters, for example, don't declare it.
Add [`typescript`](https://npmx.dev/typescript) to `devDependencies`.

## `Parsing error: 'return' outside of function` in `.js` files

`.js` files are parsed as ES modules, where a top-level `return` is not allowed, even in packages without `"type": "module"` in their `package.json`.
A bundler or a compiler may turn such files into CommonJS, so it's impossible to tell which syntax they have.
If all your `.js` files are CommonJS modules, say so in [`extraConfigs`](/guides/custom-flat-configs):

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  extraConfigs: [
    {
      files: ['**/*.js'],
      languageOptions: {sourceType: 'commonjs'},
    },
  ],
});
```

`.cjs` files are parsed as CommonJS modules by default.

## `Definition for rule '...' was not found`

This error has two common causes:

- **A renamed prefix.**
  The rule in an `eslint-disable` comment uses a prefix that is not registered, most often `@typescript-eslint` instead of `ts`.
  Rename it in the comment, or [change the prefix back](/concepts/plugins#plugin-prefixes).
- **A plugin that was not loaded.**
  Plugins are [loaded on demand](/concepts/plugins#loading-on-demand), so a rule that is only mentioned in comments has no plugin behind it.
  Add the plugin to `loadPluginsOnDemand.alwaysLoad`.

## `File ignored because no matching configuration was supplied`

None of the enabled Configs targets the extension of this file.
Use the [`files` root option](/concepts/files-and-ignores#global-files) to tell ESLint that such files are meant to be linted.

## The set of enabled rules differs between runs

The config is built every time ESLint starts, from things that can change: the environment, offline mode, the installed packages and the config cache.

The usual symptom is an *Unused eslint-disable directive* report that appears in one place and not in another, and `--fix` deleting comments you need.

Read [Keep the runs the same](/guides/environments#keep-the-runs-the-same) for the reasons and the fixes.

## Changes to my setup are not picked up in the editor

In editors, the built config is [cached](/guides/environments#config-caching) for up to an hour.
Most changes invalidate the cache, but not all of them.
Restart the ESLint server of your editor, or delete `node_modules/.cache/eslint-config-un/config.json`.

## `The inferred type of 'default' cannot be named without a reference to ...`

The full message looks like this:

```text
The inferred type of 'default' cannot be named without a reference to './node_modules/eslint-config-un/dist/eslint.mjs'. This is likely not portable. A type annotation is necessary
```

You get it when exporting the value returned by `eslintConfig()` in your ESLint config file.
It means TypeScript compiles that file with the [`declaration: true` flag](https://typescriptlang.org/tsconfig#declaration), but cannot reach a file it needs to infer the type of the returned value.

Here are the possible fixes.

### Do not set `declaration: true` for the ESLint config file

Your ESLint config file may be included in the TypeScript project by mistake.
It may also be included in a [`composite`](https://typescriptlang.org/tsconfig#composite) project, which implies `declaration: true`.

In that case, exclude the config file from the composite project if you can, and use one of the other fixes if you can't.

### Wrap the returned value in `defineConfig`

```ts
import {defineConfig} from 'eslint/config';
import {eslintConfig} from 'eslint-config-un';

export default defineConfig(await eslintConfig(/* ... */));
```

### Mark the export as internal

Mark the export with the `@internal` JSDoc annotation and set `stripInternal: true` in your tsconfig.
See [the TypeScript docs](https://typescriptlang.org/tsconfig#stripInternal) for the details.

## Some files are linted with a different config

ESLint [looks up the config file](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-file-resolution) from the directory of each linted file.
A nested `eslint.config.*` file, like the one of an example project or a fixture, is used for its directory instead of yours.

Ignore such directories in your config, and lint them in a separate run with their own config file if needed.
Or remove the nested config files.

## Type-aware rules report too much, or everything is `any`

Generate the types of your framework before linting, like `nuxt prepare`, `astro sync` or `svelte-kit sync` do.
See [Type-aware linting](/guides/type-aware-linting#things-that-are-easy-to-miss).

## A file is not found by the project service

A TypeScript file that is not part of any `tsconfig.json` makes the project service throw.
See [Files outside of any `tsconfig.json`](/guides/type-aware-linting#files-outside-of-any-tsconfigjson).

## The `node` rules report my frontend code

The [`node`](/configs/node) Config applies to all files by default.
Narrow it down with `files` and `ignores`, or turn it off.

## Parsing errors in Markdown code blocks

See [Reports you may see](/guides/markdown-code-blocks#reports-you-may-see) in the code blocks guide.

## Some dependencies are inlined into the package code

If you don't want to wait for us to update a dependency, or need a different version of one for any other reason, your package manager's overrides will do the job.

The exceptions are these three dependencies, whose code is inlined into the published package:

| Package name                                                                  | Reason                                                                                                                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [`eslint-plugin-file-progress`](/plugins/file-progress)                       | Patched by us so that it doesn't leave the terminal cursor hidden or erase the end of ESLint's output                                       |
| [`eslint-plugin-arrow-return-style-x`](/plugins/arrow-return-style)           | Its [`@typescript-eslint/utils`](https://npmx.dev/@typescript-eslint/utils) dependency is overridden to a version that works with ESLint 10 |
| [`@eslint-community/eslint-plugin-eslint-comments`](/plugins/eslint-comments) | [Crashes](https://github.com/eslint-community/eslint-plugin-eslint-comments/issues/322) under Yarn Plug'n'Play otherwise                    |

To use another version of one of these, provide the plugin yourself with [`plugins.<pluginName>.plugin`](/concepts/plugins#replacing-a-plugin).
