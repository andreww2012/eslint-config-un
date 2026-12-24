---
title: How packages are detected
description: How eslint-config-un decides that a package is installed, which is what enables many Configs by default.
---

Many Configs are enabled automatically when your project uses a certain package.
The detected version of a package matters too: it decides which rules of a framework fit your project.
This page explains how that check works.

## When a package counts as installed

A package counts as installed if both of these are true:

1. It is **declared**, under any name, in one of these `package.json` (or `deno.json`) files:
   - the one closest to the [`dirname`](/reference/root-options#dirname) directory, which is [the current working directory](https://nodejs.org/api/process.html#processcwd) by default;
   - the ones above it;
   - in a monorepo root, the ones of the workspace packages.
2. It can be **resolved** from there.

So a package that is declared but not installed does not count.
An install without dev dependencies, for example in a production build, can change the result.

A few packages also count if a declared package depends on them.
For example, [`@tanstack/query-core`](https://npmx.dev/@tanstack/query-core) comes with [`@tanstack/react-query`](https://npmx.dev/@tanstack/react-query), so the [`tanstackQuery`](/configs/tanstack-query) Config is enabled for React Query users too.
The config pages mention such cases.

:::caution
Nuxt and Astro starters don't declare [`typescript`](https://npmx.dev/typescript).
The [`ts`](/configs/ts) Config then stays disabled, and `.ts` files fail with `Parsing error: Unexpected token :`.
Add [`typescript`](https://npmx.dev/typescript) to `devDependencies` to fix that.
:::

## Other conditions

Not every condition is about a package.
Some Configs depend on another Config, on a file or on a tool:

- [`html`](/configs/html) is enabled unless the [`angular`](/configs/angular) Config is enabled;
- [`css`](/configs/css) is enabled unless [`stylelint`](https://npmx.dev/stylelint) is installed;
- [`githubActions`](/configs/github-actions) is enabled when the `.github/workflows` directory exists;
- [`pnpm`](/configs/pnpm) is enabled when pnpm is detected as the package manager.

Every config page states the exact condition.

## Packages installed under another name

A package declared under a different name is found automatically.
The usual case is an [npm alias](https://docs.npmjs.com/cli/v11/using-npm/package-spec#aliases) like `"vue3": "npm:vue@^3.5.0"`.

The exception is a project that declares the package under its canonical name as well.
Use the [`packageAliases`](/reference/root-options#packagealiases) root option to say which name to look for:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  // The project has both `vue` and `vue3`, and the code uses `vue3`
  packageAliases: {vue: 'vue3'},
});
```

Keys are the canonical package names, values are the names the packages are installed under.

:::note
This option is not applicable to ESLint plugins: they are loaded by their canonical names.
Use [`plugins.<pluginName>.plugin`](/concepts/plugins#replacing-a-plugin) to provide a plugin installed under an alias.
:::

## Overriding the detection

The detection only sets the *default* status of a Config.
You always have the final say:

```ts
export default eslintConfig({
  configs: {
    // `jest` is installed, but we don't want these rules
    jest: false,
    // `vue` is not declared here, but we lint Vue files
    vue: true,
  },
});
```

## Seeing what was detected

Run ESLint with the `DEBUG=eslint-config-un` environment variable to see which Configs ended up enabled.
See [Inspecting the final config](/guides/inspecting).
