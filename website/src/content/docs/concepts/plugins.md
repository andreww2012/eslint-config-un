---
title: Plugins
description: How eslint-config-un installs, loads and names ESLint plugins, and how to change their prefixes, settings and implementations.
---

Almost every Config is backed by an ESLint plugin.
This page explains where the plugins come from and what you can change about them.
All of them are listed in [All plugins], with their supported versions, shared settings and rules.

All per-plugin options live in the [`plugins`](/reference/root-options#plugins) root option, keyed by the plugin's **canonical prefix**: the prefix this package registers the plugin under by default.

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  plugins: {
    'eslint-react': {prefix: 'react-x'},
    regexp: {settings: {allowedCharacterRanges: 'all'}},
  },
});
```

## Which plugins you have to install

- **Plugins that need no installation** are direct dependencies of this package.
  These are the commonly used ones, and your package manager installs them together with `eslint-config-un`.
- **Plugins you install yourself** are optional peer dependencies.
  These are usually the framework or library specific ones.
  You install them once a Config that needs them is enabled.

The [list of all configs](/configs), the [list of all plugins][All plugins] and the page of every config and plugin mark each plugin as one or the other.

`eslint-config-un` refuses to run when a Config needs a plugin that is not installed, and prints the list of the packages to add.
See [Installation](/getting-started/installation#plugins-you-install-yourself).

Three plugins are built into the package itself: `un`, `format` and `html-scripts`.
Their rules are listed in [Built-in rules](/reference/built-in-rules).

## Loading on demand

Once every flat config is built, only the plugins that are actually used are loaded.
This keeps the startup fast: a plugin of a disabled Config is never imported.

The [`loadPluginsOnDemand`](/reference/root-options#loadpluginsondemand) root option controls this.
Set it to `false` to always load every plugin, or name the plugins that must always be loaded:

```ts
export default eslintConfig({
  loadPluginsOnDemand: {
    alwaysLoad: ['perfectionist'],
  },
});
```

The object notation is useful when you enable some of a plugin's rules only through [configuration comments](https://eslint.org/docs/latest/use/configure/rules#use-configuration-comments).
Without it, ESLint reports `Definition for rule ... was not found` for such a comment.

## Plugin prefixes

ESLint plugins are registered under a prefix, such as `unicorn` or `vue`.
A rule name is then the prefix plus the rule's own name, for example [`unicorn/no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md).

Some plugins are registered here under a different prefix than their own documentation suggests.
Most often the prefix is shorter: `ts` for [`typescript-eslint`](/plugins/ts), `import` for [`eslint-plugin-import-x`](/plugins/import), `node` for [`eslint-plugin-n`](/plugins/node).
The full list with reasons is in [Default plugin prefixes](/reference/plugin-prefixes).

You can change the prefix of any registered plugin.
Set `plugins.<canonical prefix>.prefix` to the prefix you want:

```ts
export default eslintConfig({
  plugins: {
    // Rename back to what the plugin's docs use
    ts: {prefix: '@typescript-eslint'},
    // A shorter name for a long prefix
    'better-tailwindcss': {prefix: 'tailwind'},
  },
});
```

:::note
Inside `overrides`, `overridesAny` and `extraConfigs` you still write rules with the original prefix, even after a rename.
`eslint-config-un` renames them for you.
:::

:::caution
Rules inside `eslint-disable-*` comments are not renamed for you.
After a rename you have to update those comments yourself.
:::

## Plugin settings

Some plugins read [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings).
Set them with `plugins.<canonical prefix>.settings`:

```ts
export default eslintConfig({
  plugins: {
    node: {
      settings: {version: '^22.12.0 || >=24'},
    },
  },
});
```

Things to know:

- The option exists only for the plugins that accept settings, and is typed per plugin.
  The page of each plugin in [All plugins] describes its settings.
- The settings are applied only when at least one Config using that plugin is enabled.
- Each Config decides which `settings` property they end up under.
  The [`eslint-plugin-clsx`](/plugins/clsx) settings, for instance, go to `settings.clsxOptions`.
- Some Configs merge their own values in: [`react`](/configs/react), for example, adds the detected React version.

## Replacing a plugin

`plugins.<canonical prefix>.plugin` replaces the plugin implementation.
This is useful when you lint the repository of one of the supported plugins and want to use its development version:

```ts
/* eslint-disable import/export, import/first -- Hidden files of the type checker */
// @filename: src/index.ts
import type {ESLint} from 'eslint';

declare const plugin: ESLint.Plugin;
export default plugin;
// @filename: eslint.config.ts
// ---cut---
import {eslintConfig} from 'eslint-config-un';
import myUnicorn from './src/index.js';

export default eslintConfig({
  plugins: {
    unicorn: {plugin: myUnicorn},
  },
});
```

It is also the way to provide a plugin installed under an [npm alias](https://docs.npmjs.com/cli/v11/using-npm/package-spec#aliases).
Your package manager's overrides work for changing the version of a plugin too, with a [few exceptions](/help/troubleshooting#some-dependencies-are-inlined-into-the-package-code).

## Replacing single rules

You can also replace the implementation of a single rule and keep its name.
See [Replacing rule implementations](/guides/replacing-rules).

## Your own plugins

Plugins this package does not know about go to the [`extraPlugins`](/reference/root-options#extraplugins) root option.
See [Adding your own flat configs](/guides/custom-flat-configs#your-own-plugins).

[All plugins]: /plugins
