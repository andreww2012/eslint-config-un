---
title: Your first config
description: A short tour of eslint-config-un - enable and disable configs, narrow them to some files and change a rule.
---

This page walks through the options you will use most often.
Each step links to a page with the details.

## Start with nothing

```ts
// eslint.config.ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig();
```

Without any options you already get:

- the configs that are always on, like [`js`](/configs/js), [`unicorn`](/configs/unicorn), [`import`](/configs/import) and [`regexp`](/configs/regexp);
- the configs for the packages your project declares: [`ts`](/configs/ts) for [`typescript`](https://npmx.dev/typescript), [`vue`](/configs/vue) for [`vue`](https://npmx.dev/vue), [`vitest`](/configs/vitest) for [`vitest`](https://npmx.dev/vitest) and so on;
- files from `.gitignore` excluded from linting;
- rules that conflict with Prettier or oxfmt turned off, if you use one of them.

## Turn configs on and off

Everything about the individual configs lives in the `configs` option:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    // Enabled by default, but we don't write JSDoc
    jsdoc: false,
    // Disabled by default, but we want it
    security: true,
  },
});
```

The [list of all configs](/configs) shows which ones are enabled by default, and under which condition.

## Narrow a config to some files

A config set to an object is enabled and configured at the same time.
Use `files` and `ignores` to say where it applies:

```ts
export default eslintConfig({
  configs: {
    // By default `node` rules are applied to all files
    node: {
      files: ['server/**', 'scripts/**'],
    },
  },
});
```

A string is a shorthand for `files` with a single pattern, so this does the same for one directory:

```ts
export default eslintConfig({
  configs: {
    node: 'server/**',
  },
});
```

Read more in [Files and ignores](/concepts/files-and-ignores).

## Configure a Sub-config

Many configs have Sub-configs: smaller configs that live in the options of their parent.
Their option names start with `config`:

```ts
export default eslintConfig({
  configs: {
    vue: {
      // This is the `vue/pinia` Sub-config
      configPinia: {
        ignores: ['./path/to/pinia/store/with-many-errors.ts'],
      },
    },
  },
});
```

Read more in [Configs and Sub-configs](/concepts/configs).

## Change a rule

Use `overrides` to change the rules of a config.
A plain severity or an ESLint rule entry works as usual:

```ts
export default eslintConfig({
  configs: {
    unicorn: {
      overrides: {
        'unicorn/no-null': 'off',
        'unicorn/catch-error-name': ['error', {name: 'error'}],
      },
    },
  },
});
```

To change only a part of what is already set, pass a function.
It gets the severity and the options this config has set for the rule:

```ts
export default eslintConfig({
  configs: {
    import: {
      overrides: {
        'import/order': (severity, options) => [
          severity,
          {...options?.[0], 'newlines-between': 'always'},
        ],
      },
    },
  },
});
```

Read more in [Configuring rules](/concepts/rules).

## Use a config's own options

Most configs have options that are simpler than the rule options behind them.
For example, the [`jest`](/configs/jest) config can limit the number of assertions and the nesting of `describe` blocks:

```ts
export default eslintConfig({
  configs: {
    jest: {
      maxAssertionCalls: 5,
      maxNestedDescribes: 2,
    },
  },
});
```

Every config page lists its options.
Your editor shows them too, with the same descriptions.

## Add your own flat configs

Anything that does not fit into the configs goes to `extraConfigs`.
These are regular flat configs, placed after the ones this package generates:

```ts
export default eslintConfig({
  extraConfigs: [
    {
      files: ['src/legacy/**'],
      rules: {
        'no-console': 'off',
      },
    },
  ],
});
```

Read more in [Adding your own flat configs](/guides/custom-flat-configs).

## What's next

- [Configs and Sub-configs](/concepts/configs) explains the model behind all of the above.
- [Type-aware linting](/guides/type-aware-linting) is worth reading if you use TypeScript.
- [Root options](/reference/root-options) lists everything `eslintConfig()` accepts.
