---
title: Configs and Sub-configs
description: The building blocks of eslint-config-un - what Configs and Sub-configs are, and how to enable, disable and configure them.
---

`eslint-config-un` is built around **Configs** and **Sub-configs**.
On this page both are called Configs, unless the difference matters.

A Config is similar to an ESLint flat config object, but with a few useful extensions.
It is *usually* tied to one or more ESLint plugins, and produces one or more flat config items.
For example, the [`vue`] Config sets up [`eslint-plugin-vue`](https://npmx.dev/eslint-plugin-vue), its parser and its rules for `.vue` files.

All Configs live in the `configs` root option:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    vue: true,
    jsdoc: false,
  },
});
```

## Enabling and disabling

A Config can be set to one of these values:

| Value               | Meaning                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| `true`              | Enable the Config with its default options                                     |
| `false`             | Disable the Config and all of its Sub-configs                                  |
| a string            | Enable it for one `files` pattern: `'backend/**'` is `{files: ['backend/**']}` |
| an object           | Enable it with these options                                                   |
| an array of objects | Configure it several times, see [below](#configs-that-accept-an-array)         |

If you don't mention a Config at all, its default status applies.

```ts
export default eslintConfig({
  configs: {
    // Disabled by default, but passing an options object enables it
    perfectionist: {
      files: ['src/big-list-of-something.ts'],
      overrides: {
        'perfectionist/sort-objects': 2,
      },
    },
    // Same as `{files: ['backend/**']}`
    node: 'backend/**',
  },
});
```

## Which Configs are enabled by default

Every Config falls into one of three groups:

- **Always enabled**, like [`js`](/configs/js) or [`unicorn`](/configs/unicorn).
- **Enabled under a condition.**
  Most often the condition is that a package is installed: [`vue`] needs [`vue`](https://npmx.dev/vue), [`jest`](/configs/jest) needs [`jest`](https://npmx.dev/jest).
  [How packages are detected](/concepts/package-detection) explains how that check works.
- **Disabled** until you enable them, like [`perfectionist`](/configs/perfectionist).

The [list of all configs](/configs) shows the default status of every Config, and so does each config page.

### Changing many defaults at once

The [`defaultConfigsStatus`](/reference/root-options#defaultconfigsstatus) root option changes the default status of many Configs:

- `'misc-enabled'` enables a group of Configs that are otherwise disabled by default: [`e18e`](/configs/e18e), [`jsonc`](/configs/jsonc), [`jsonSchemaValidator`](/configs/json-schema-validator), [`lockfile`](/configs/lockfile), [`nodeDependencies`](/configs/node-dependencies), [`security`](/configs/security), [`sonar`](/configs/sonar), [`toml`](/configs/toml) and [`yaml`](/configs/yaml).
- `'all-disabled'` treats every top-level Config as disabled, unless you enable it explicitly.
  This is handy when you want to pick every Config yourself.

```ts
export default eslintConfig({
  defaultConfigsStatus: 'misc-enabled',
});
```

## Sub-configs

A Sub-config is a Config located within another Config's options.
It works the same way as a Config and accepts the same kinds of values.

Every Sub-config is an option whose name starts with `config`.
In these docs we write the name of a Sub-config as a path: [`vue/pinia`](/configs/vue#pinia) is the `configPinia` option of the [`vue`] Config.

```ts
export default eslintConfig({
  configs: {
    vue: {
      // The `vue/pinia` Sub-config
      configPinia: {
        ignores: ['./path/to/pinia/store/with-many-errors.ts'],
      },
      // The `vue/a11y` Sub-config
      configA11y: false,
    },
  },
});
```

Sub-configs have a default status of their own.
For example, [`vue/pinia`](/configs/vue#pinia) is enabled only when [`pinia`](https://npmx.dev/pinia) is installed.
Sub-configs can be nested: [`vue/nuxt/nuxtConfig`](/configs/vue#nuxtconfig) is a Sub-config of [`vue/nuxt`](/configs/vue#nuxt-1).

Two rules are worth remembering:

- If the parent Config is disabled by passing `false`, all its Sub-configs are disabled too.
- Passing an empty array to the parent's `files` disables the parent, but **not** its Sub-configs.

The second rule lets you use a Sub-config without its parent:

```ts
export default eslintConfig({
  configs: {
    vue: {
      // We're not ready to lint `*.vue` files yet, but the Sub-configs stay on
      files: [],
    },
  },
});
```

## Options every Config has

| Option          | What it does                                           |
| --------------- | ------------------------------------------------------ |
| `files`         | The files the Config applies to                        |
| `ignores`       | The files the Config skips                             |
| `overrides`     | Changes the rules tied to this Config                  |
| `overridesAny`  | Same, but accepts any rule name                        |
| `forceSeverity` | Sets one severity for every rule the Config configures |

`files` and `ignores` are explained in [Files and ignores](/concepts/files-and-ignores), and the other three in [Configuring rules](/concepts/rules).
The exact types are in the [Config options reference](/reference/config-options).

## Custom options

On top of the common options, most Configs have options of their own.
They are often simpler than the rule options behind them, and one option can set up several rules.

```ts
export default eslintConfig({
  configs: {
    jest: {
      // Sets up all the `jest/padding-around-*` rules
      paddingAround: {expect: false},
    },
  },
});
```

Custom options differ from Config to Config.
They are documented on the [config pages](/configs) and with JSDoc in your editor.

## Configs that accept an array

A few Configs can be configured several times, each time for different files.
They accept an array of option objects:

- [`format`](/configs/format)
- [`packageJson`](/configs/package-json)

```ts
export default eslintConfig({
  configs: {
    packageJson: [
      {files: ['package.json']},
      {files: ['packages/*/package.json'], overrides: {/* ... */}},
    ],
  },
});
```

## Only the used plugins are loaded

Once every flat config is built, only the plugins that are actually used are loaded.
A disabled Config costs nothing at startup.
The [`loadPluginsOnDemand`](/reference/root-options#loadpluginsondemand) root option controls this.

[`vue`]: /configs/vue
