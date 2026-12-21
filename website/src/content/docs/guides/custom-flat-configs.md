---
title: Adding your own flat configs
description: How to add your own flat configs and plugins next to the ones eslint-config-un generates.
---

Configs cover a lot, but not everything.
For the rest, you can add regular flat configs and plugins of your own.

## `extraConfigs`

Pass your own flat configs in the [`extraConfigs`](/reference/root-options#extraconfigs) root option:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {/* ... */},

  extraConfigs: [
    {
      files: ['src/big-list-of-something.ts'],
      rules: {
        'perfectionist/sort-objects': 2,
        'perfectionist/sort-object-types': 2,
      },
    },

    // More flat configs ...
  ],
});
```

These are ordinary flat config objects with two additions:

- Rule names and their options are typed.
- `rules` is richer than ESLint's: it accepts everything [`overrides`](/concepts/rules) does, including the function form and the object form.

```ts
export default eslintConfig({
  extraConfigs: [
    {
      files: ['scripts/**'],
      rules: {
        // The function form works here too
        'import/order': (severity, options) => [
          severity,
          {...options?.[0], 'newlines-between': 'never'},
        ],
      },
    },
  ],
});
```

If you [renamed a plugin prefix](/concepts/plugins#plugin-prefixes), keep writing rules with the original prefix here.
They are renamed for you.

### Where your configs end up

Your configs are placed after all the configs this package generates, except the last two:

1. Everything generated from the `configs` option
2. **Your `extraConfigs`**
3. The config that disables the rules incompatible with Prettier ([`noPrettierIncompatibleRules`](/configs/no-prettier-incompatible-rules))
4. The config that disables the stylistic rules ([`noStylisticRules`](/configs/no-stylistic-rules))

This way you always have the final say, and those two can still do their job.

## Full control over the result

`eslintConfig()` returns a promise of an array of flat configs.
You can `await` it and then put your own flat configs wherever you like:

```ts
import {eslintConfig} from 'eslint-config-un';

export default [
  {
    // Goes before everything
    name: 'my/first',
    rules: {/* ... */},
  },
  ...(await eslintConfig()),
  {
    // Goes after everything, even after the Prettier related config
    name: 'my/last',
    rules: {/* ... */},
  },
];
```

Configs added this way are plain ESLint: the rule names in them are not typed, and renamed prefixes are not applied.

The [flat config composer from the `eslint-flat-config-utils` package](https://npmx.dev/eslint-flat-config-utils) is a good tool for inserting, replacing and removing configs by name.

## Your own plugins

Plugins this package does not know about go to the [`extraPlugins`](/reference/root-options#extraplugins) root option, keyed by their prefix:

```ts
/* eslint-disable import/export, import/first -- Hidden files of the type checker */
// @filename: eslint/my-plugin.ts
import type {ESLint} from 'eslint';

declare const plugin: ESLint.Plugin;
export default plugin;
// @filename: eslint-plugin-lazy.d.ts
declare module 'eslint-plugin-lazy' {
  import type {ESLint} from 'eslint';

  const plugin: ESLint.Plugin;
  export default plugin;
}
// @filename: eslint.config.ts
// ---cut---
import {eslintConfig} from 'eslint-config-un';
import myPlugin from './eslint/my-plugin.js';

export default eslintConfig({
  extraPlugins: {
    my: myPlugin,
    // A function is called only if the plugin is used
    lazy: () => import('eslint-plugin-lazy').then((module) => module.default),
  },

  extraConfigs: [
    {
      rules: {
        'my/some-rule': 'error',
      },
    },
  ],
});
```

What you get:

- The prefixes, and where possible the rule names, show up in the `rules` types of your configs and in `overridesAny`.
- Like the built-in plugins, they are loaded only if they are used.

The prefixes must not clash with the built-in ones, like `ts` or `unicorn`, nor with the prefixes you set through [`plugins.<pluginName>.prefix`](/concepts/plugins#plugin-prefixes).

## A separate rule for every restriction

ESLint's `no-restricted-*` rules take one list of restrictions, so a single restriction cannot be turned off or given its own severity.

The `eslint-config-un/snippets` entrypoint re-exports three helpers from the [`eslint-no-restricted` package](https://npmx.dev/eslint-no-restricted).
Each of them builds a plugin with a separate rule for every restriction you pass.
Pass that plugin to `extraPlugins` to use it.
See [Snippets](/reference/snippets#createnorestrictedrule).
