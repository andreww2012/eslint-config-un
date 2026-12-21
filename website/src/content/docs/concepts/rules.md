---
title: Configuring rules
description: How to change the severity and the options of rules with overrides, the function form and the object form of a rule entry.
---

Every rule of every supported plugin already has a severity, and many have options set.
This page shows how to change them.

## `overrides` and `overridesAny`

Every Config has two options for changing rules.
Both are similar to ESLint's `rules`:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    unicorn: {
      overrides: {
        'unicorn/no-null': 'off',
      },
      overridesAny: {
        'no-console': 'error',
      },
    },
  },
});
```

The difference between them:

- `overrides` only accepts the rules tied to this Config, so the autocompletion list is short and relevant.
- `overridesAny` accepts *any* rule name.
- `overridesAny` is applied **after** `overrides`.

The difference is purely a TypeScript one: at runtime both accept any rule.

The rules you set apply to the files of that Config only.
For the [`unicorn`](/configs/unicorn) Config above, both rules follow the `files` and `ignores` of [`unicorn`](/configs/unicorn).

## Rule entry forms

A rule can be set in four ways.

### A severity

<!-- eslint-skip -->

```ts
overrides: {
  'unicorn/no-null': 'off', // or 0, 1, 2, 'warn', 'error'
},
```

### A severity with options

This is the usual ESLint array form.
The options you pass replace the ones this config has set:

<!-- eslint-skip -->

```ts
overrides: {
  'unicorn/filename-case': ['error', {case: 'kebabCase'}],
},
```

### The function form

A function is called with the severity and the options `eslint-config-un` has set for that rule.
It returns any of the other forms.
This lets you **change a single option**, or only the severity, without repeating the rest:

<!-- eslint-skip -->

```ts
overrides: {
  // Keep the severity, change one option
  'import/order': (severity, options) => [severity, {...options?.[0], 'newlines-between': 'always'}],
  // Keep the options, change the severity
  'unicorn/no-array-for-each': (severity, options) => ['warn', ...(options || [])],
},
```

The severity is passed as a number: `0`, `1` or `2`.
It is `0` if the rule is not configured by this Config at all.

### The object form

The object form adds settings that ESLint does not have:

<!-- eslint-skip -->

```ts
overrides: {
  'unicorn/catch-error-name': {
    severity: 'error',
    options: [{name: 'error'}],
    disableAutofix: true,
    files: ['src/**'],
    ignores: ['src/generated/**'],
  },
},
```

| Property         | Meaning                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `severity`       | The severity of the rule. Required                                                         |
| `options`        | The options of the rule, as an array                                                       |
| `disableAutofix` | Turns off the autofix of the rule, see [Disabling rule autofix](/guides/disabling-autofix) |
| `files`          | Limits the rule to these files                                                             |
| `ignores`        | Excludes these files from the rule                                                         |

`files` and `ignores` only work if:

- at least one of them is provided and is not empty;
- `files` of the current Config is not an empty array.

When both conditions hold, a separate flat config item is created with:

- `name`: the current Config's name plus a `/@rule/<rule name with its prefix>` suffix;
- `files`: the ones given here, [intersected with the Config's `files`](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-with-an-and-operation) if the Config has any;
- `ignores`: the Config's ones plus the ones given here.

## One severity for a whole Config

`forceSeverity` sets the severity of every rule a Config configures, including the rules it turns off:

```ts
export default eslintConfig({
  configs: {
    // Even when enabled, all `perfectionist` rules are off by default
    perfectionist: {
      forceSeverity: 'error',
    },
    // Report everything from `sonar` as a warning
    sonar: {
      forceSeverity: 'warn',
    },
  },
});
```

Rules set through `overrides` or `overridesAny` keep the severity you gave them.

There is a root option with the same name that does this for all Configs at once.
The severity forced on a Config wins over the one forced on the root level.
See [Severities and warnings](/guides/severity).

## Rule names and plugin prefixes

A rule name is the plugin prefix plus the rule's own name, for example [`unicorn/no-null`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-null.md).
Some plugins are registered under a shorter prefix than their documentation suggests: `ts` and not `@typescript-eslint`, `import` and not `import-x`.
See [Default plugin prefixes](/reference/plugin-prefixes).

You can [rename any prefix](/concepts/plugins#plugin-prefixes).
Inside `overrides`, `overridesAny` and `extraConfigs` you still write rules with the original prefix, even after a rename.

## Rules outside of any Config

To set rules for files or in ways that no Config covers, use your own flat configs in [`extraConfigs`](/guides/custom-flat-configs).
Their `rules` accept everything `overrides` does, including the function and the object forms.

## See also

- [Disabling rule autofix](/guides/disabling-autofix)
- [Replacing rule implementations](/guides/replacing-rules)
- [Config options reference](/reference/config-options)
