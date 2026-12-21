---
title: Severities and warnings
description: How to force one severity for many rules, ban warnings completely and control ESLint's linter options.
---

Every rule comes with a severity: `error`, `warn` or `off`.
This page covers the options that change severities in bulk, and the linter options that report on your `eslint-disable` comments.

## Force one severity

The [`forceSeverity`](/reference/root-options#forceseverity) root option sets the severity of every rule `eslint-config-un` configures, including the rules it turns off:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  // Report everything as a warning while we adopt the config
  forceSeverity: 'warn',
});
```

Rules you set yourself through `overrides`, `overridesAny` or `extraConfigs` keep the severity you gave them.

The same option is available [per Config](/concepts/rules#one-severity-for-a-whole-config), and the Config's value wins over the root one:

```ts
export default eslintConfig({
  forceSeverity: 'error',
  configs: {
    sonar: {forceSeverity: 'warn'},
  },
});
```

## Zero warnings

Some teams don't use warnings at all: a report either fails the build or does not exist.
The [`noWarnings`](/reference/root-options#nowarnings) root option turns on a "zero warnings tolerance" mode:

```ts
export default eslintConfig({
  noWarnings: true,
});
```

When enabled:

- The `warn` severity (`1` or `'warn'`) is **removed from the types** of every option that takes a severity: `forceSeverity` (both root and per Config), the `reportUnusedDisableDirectives` option of the [`vue`](/configs/vue) and [`svelte`](/configs/svelte) Configs, `overrides` and `overridesAny`, the rules in `extraConfigs` and the `linterOptions*` options.
  Using it there is a type error.
- Every `warn` severity `eslint-config-un` would otherwise set by default is **rewritten to `error` at runtime**.
  This includes the default of `linterOptions.reportUnusedDisableDirectives`, which ESLint sets to `'warn'`.

Rules that are turned off stay off: this only promotes warnings to errors.

## Linter options

Three root options set ESLint's [`linterOptions`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects), globally or for certain files only:

| Root option                                  | ESLint option                   | What it does                                              |
| -------------------------------------------- | ------------------------------- | --------------------------------------------------------- |
| `linterOptionsNoInlineConfig`                | `noInlineConfig`                | Ignores all configuration comments, like `eslint-disable` |
| `linterOptionsReportUnusedDisableDirectives` | `reportUnusedDisableDirectives` | Reports `eslint-disable` comments that disable nothing    |
| `linterOptionsReportUnusedInlineConfigs`     | `reportUnusedInlineConfigs`     | Reports inline configs that change nothing                |

Each accepts a plain value, or one or several objects with `files`, `ignores` and `value`:

```ts
export default eslintConfig({
  // One value for all files
  linterOptionsReportUnusedInlineConfigs: 'error',

  // Different values for different files
  linterOptionsReportUnusedDisableDirectives: [
    {files: ['src/**'], value: 'error'},
    {files: ['test/**'], value: 'off'},
  ],
});
```

An entry with `ignores` and no `value` reads as "turn this option off for these paths".
So `{ignores: ['**/*.mdx']}` is enough to silence the option in MDX files.

### Unused disable directives

`reportUnusedDisableDirectives` is `'warn'` by default, or `'error'` when `noWarnings` is on.
A few details about it:

- It does not apply to the text of Markdown files whose code blocks are linted.
  For the reason, see [Code blocks in Markdown and MDX](/guides/markdown-code-blocks#disabling-a-rule-in-a-code-block).
- It is inherited by the rules doing the same job where ESLint does not see the directives itself: [`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html) and [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive).
  They can only take a single severity, so only the entries applying to every file are taken into account.
  `off` makes them stop reporting unused directives without turning the rules themselves off, as they are what makes the directives work in the first place.
- The [`vue`](/configs/vue) and [`svelte`](/configs/svelte) Configs each have a `reportUnusedDisableDirectives` option taking the same severities, which wins over the inherited one.

:::tip
If the set of enabled rules differs between your editor and CI, unused directive reports can delete comments you need.
See [Keep the runs the same](/guides/environments#keep-the-runs-the-same).
:::
