---
title: Disabling rule autofix
description: How to keep a rule on but turn off its autofix, either everywhere or only in some files.
---

Sometimes a rule is useful, but its autofix is not safe to apply without looking.
ESLint still [has no way to disable autofix for a single rule](https://github.com/eslint/rfcs/pull/125).
This config fills that gap.

You can turn a rule's autofix off in two ways:

| Way                       | Rule name                             | Use it when                                   |
| ------------------------- | ------------------------------------- | --------------------------------------------- |
| [Globally](#globally)     | Stays the same                        | The autofix should be off everywhere          |
| [Per Config](#per-config) | Becomes `disable-autofix/<rule name>` | The autofix should be off for some files only |

## Globally

Use the [`autofixDisabledGloballyFor`](/reference/root-options#autofixdisabledgloballyfor) root option.
It works for any fixable rule:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  autofixDisabledGloballyFor: {
    rules: {
      'ts/array-type': true,
    },
  },
});
```

The rule keeps its name, so `eslint-disable` comments and your overrides stay the same.

### Autofixes disabled by default

Some rules already have their autofix disabled by default, because it is known to be unsafe.
The full list is in the [description of the option](/reference/root-options#autofixdisabledgloballyfor).

To turn such an autofix back on, set the rule to `false`:

```ts
export default eslintConfig({
  autofixDisabledGloballyFor: {
    rules: {
      'unicorn/prefer-at': false,
    },
  },
});
```

### A whole plugin at once

You can disable the autofixes of every rule of a plugin, and then bring some of them back:

```ts
export default eslintConfig({
  autofixDisabledGloballyFor: {
    plugins: {
      ts: true,
    },
    rules: {
      'ts/array-type': false,
    },
  },
});
```

### All or nothing

The option also accepts a boolean:

- `true` disables the autofix of every fixable rule of every plugin;
- `false` disables no autofixes at all, including the ones disabled by default.

## Per Config

To disable the autofix only for the files of one Config, use the [object form](/concepts/rules#the-object-form) of the rule entry:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    unicorn: {
      overrides: {
        'unicorn/prefer-spread': {
          severity: 2,
          disableAutofix: true,
        },
      },
    },
  },
});
```

Add `files` or `ignores` to the same object to narrow it down further.

:::caution
The rule is renamed to `disable-autofix/<rule name>`, here `disable-autofix/unicorn/prefer-spread`.
This is the price of doing it per file.
Use the new name in `eslint-disable` comments.
:::

Under the hood this creates a plugin with the `disable-autofix` prefix and copies the rule into it, with all autofixes removed.
The copy replaces the original rule entry in the resulting config.
