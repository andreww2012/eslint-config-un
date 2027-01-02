---
title: Prettier and oxfmt
description: How rules that conflict with Prettier or oxfmt are turned off, and how to control that.
---

If you format your code with [Prettier](https://prettier.io) or [oxfmt](https://oxc.rs/docs/guide/usage/formatter), some lint rules become unnecessary, and some fight with the formatter.
`eslint-config-un` turns such rules off for you.

## How it works

The [`noPrettierIncompatibleRules`](/configs/no-prettier-incompatible-rules) Config disables the rules that are unnecessary or might conflict with Prettier.
It is enabled by default when [`prettier`](https://npmx.dev/prettier) or [`oxfmt`](https://npmx.dev/oxfmt) is installed.

oxfmt follows Prettier's output, so the same rules conflict with it too.

The Config replaces [`eslint-config-prettier`](https://npmx.dev/eslint-config-prettier):

- the rule list is kept in this package and checked against what Prettier does today;
- it respects [plugin prefix renames](/concepts/plugins#plugin-prefixes);
- it is placed at the very end, after your [`extraConfigs`](/guides/custom-flat-configs#where-your-configs-end-up), so nothing turns these rules back on by accident.

## Language groups

Rules are grouped by the language Prettier formats.

The groups `js`, `vue`, `json`, `yaml`, `markdown` and `html` are always applied.

Groups for the languages Prettier can only format through an extra plugin are applied **only if one of these packages is installed**:

| Group    | Applied when                                                                                                      |
| -------- | ----------------------------------------------------------------------------------------------------------------- |
| `svelte` | [`prettier-plugin-svelte`](https://npmx.dev/prettier-plugin-svelte) is installed                                  |
| `astro`  | [`prettier-plugin-astro`](https://npmx.dev/prettier-plugin-astro) is installed                                    |
| `toml`   | [`prettier-plugin-toml`](https://npmx.dev/prettier-plugin-toml) or [`oxfmt`](https://npmx.dev/oxfmt) is installed |

The `languages` option forces any group on or off:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    noPrettierIncompatibleRules: {
      languages: {toml: true, markdown: false},
    },
  },
});
```

## Keeping or dropping single rules

Use `overrides` and `overridesAny` of the Config, as usual:

```ts
// ---cut-start---
import type {Rule} from 'eslint';
import {eslintConfig} from 'eslint-config-un';

declare const somePlugin: {rules: {'some-rule': Rule.RuleModule}};
// ---cut-end---
export default eslintConfig({
  // ---cut-start---
  extraPlugins: {'some-plugin': somePlugin},
  // ---cut-end---
  configs: {
    noPrettierIncompatibleRules: {
      overrides: {
        // Keep this rule on despite Prettier
        'stylistic/indent': 'error',
        // Turn off one of the Prettier-related rules we leave enabled
        curly: 'off',
      },
      overridesAny: {'some-plugin/some-rule': 'off'},
    },
  },
});
```

## Svelte files and oxfmt

oxfmt formats Svelte files only when its `svelte` option is on, and its config cannot be read to detect that.
If you use it, set two options yourself:

```ts
export default eslintConfig({
  configs: {
    noPrettierIncompatibleRules: {
      languages: {svelte: true},
    },
    svelte: {
      isPrettierPluginSvelteUsed: true,
    },
  },
});
```

The [`svelte`](/configs/svelte) Config warns you about it.

## `package.json` and oxfmt

Unlike Prettier, oxfmt sorts the properties of `package.json`, in its own order.
That is why the [`package-json/order-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/order-properties.md) rule is off by default if oxfmt is installed.
If you turned off its `sortPackageJson` option, set `order` of the [`packageJson`](/configs/package-json) Config to turn the rule back on:

```ts
export default eslintConfig({
  configs: {
    packageJson: {
      order: 'sort-package-json',
    },
  },
});
```

## Vue templates and whitespace

Prettier and oxfmt add whitespace at the edges of template elements, unless `htmlWhitespaceSensitivity` is `strict`.
That is why the [`un/vue-no-trailing-element-whitespace`](/reference/built-in-rules#unvue-no-trailing-element-whitespace) and [`un/vue-no-leading-text-whitespace`](/reference/built-in-rules#unvue-no-leading-text-whitespace) rules are off by default.
See the [`vue`](/configs/vue) config page.

## Formatting through ESLint

If you would rather run a formatter as an ESLint rule, look at the [`format`](/configs/format) Config.

## Not using a formatter

If neither package is installed, the Config stays off, and the formatting rules keep reporting.
To turn off the stylistic rules as a whole, for example while adopting this config, use [`noStylisticRules`](/configs/no-stylistic-rules).
