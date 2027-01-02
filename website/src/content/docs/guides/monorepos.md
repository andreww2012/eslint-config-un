---
title: Monorepos
description: What to know when you use eslint-config-un in a repository with several packages.
---

`eslint-config-un` works in a monorepo without extra setup.
A few things behave differently there, and this page lists them.

## One config in the root

The simplest setup is a single `eslint.config.ts` in the repository root, with ESLint run from the root.

When the config is built in a monorepo root, the packages declared by the workspace packages count as installed too.
So a Config like [`vue`](/configs/vue) is enabled even if [`vue`](https://npmx.dev/vue) is only declared in `packages/ui/package.json`.
See [How packages are detected](/concepts/package-detection).

Such a Config applies to the whole repository by default.
Narrow it down to the packages that need it:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    vue: {files: ['packages/ui/**']},
    node: {files: ['packages/api/**', 'scripts/**']},
  },
});
```

## Checking the declared dependencies

[`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md) reports imports of packages that are not declared in `package.json`.
It is configured by the `extraneousDependenciesCheck` option of the [`import`](/configs/import) Config.

The rule only reads the `package.json` closest to the linted file.
In a monorepo this means the dev tooling installed at the root is reported as undeclared inside workspace packages.

The `packageDir` sub-option lists the directories to read `package.json` from instead.
Relative paths are resolved against [the current working directory](https://nodejs.org/api/process.html#processcwd), so prefer absolute ones:

```ts
import path from 'node:path';
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    import: {
      extraneousDependenciesCheck: {
        packageDir: [
          import.meta.dirname,
          ...['api', 'ui'].map((name) => path.join(import.meta.dirname, 'packages', name)),
        ],
      },
    },
  },
});
```

The dependencies of all the listed `package.json` files are merged into a single list, so one package importing another's dependency won't be reported.

To avoid that, set the rule per package with [`extraConfigs`](/guides/custom-flat-configs) instead.
Scope each entry by `files`, and list only the root and that package in `packageDir`.

## Path aliases

[`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) only knows the path aliases (the `paths` option) of the root `tsconfig.json` and the projects in its `references`.
If other packages have their own aliases, list their `tsconfig.json` files too, or `jsconfig.json` ones in JavaScript projects:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    import: {
      tsResolverOptions: {
        project: ['tsconfig.json', 'packages/*/tsconfig.json'],
        noWarnOnMultipleProjects: true,
      },
    },
  },
});
```

## The supported Node.js version

Some rules depend on the Node.js versions your code supports.
For the rules we turn on and off ourselves, we read the `engines.node` field of the `package.json` closest to the [`dirname`](/reference/root-options#dirname) directory (the current working directory by default), not the one closest to each linted file.
See the [`node`](/configs/node) config page.

## Nested config files

ESLint [looks up the config file](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-file-resolution) from the directory of each linted file.
A nested `eslint.config.*` file, like the one of an example project or a fixture, is used for its directory instead of yours.

Ignore such directories in your config, and lint them in a separate run with their own config file if needed.
Or remove the nested config files.

## A config file in every package

If you use nested config files on purpose, set the [`dirname`](/reference/root-options#dirname) root option in each of them:

```ts
// packages/ui/eslint.config.ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  dirname: import.meta.dirname,
});
```

Many plugins look for files and packages in the directory ESLint runs in.
When you lint `packages/ui` from the repository root, they look in the root and miss what only the package has.
For example, [`better-tailwindcss`](/configs/better-tailwind) turns all its rules off if [`tailwindcss`](https://npmx.dev/tailwindcss) is only installed in `packages/ui`.
The same option helps when you run ESLint from a subdirectory, where type-aware rules can't find your `tsconfig.json` otherwise.

With a single config in the root, one directory can't fit every package.
Set the plugin settings per package with [`extraConfigs`](/guides/custom-flat-configs) instead:

```ts
import path from 'node:path';
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  extraConfigs: ['app', 'website'].map((name) => ({
    files: [`packages/${name}/**`],
    settings: {
      'better-tailwindcss': {
        cwd: path.join(import.meta.dirname, 'packages', name),
        entryPoint: './src/app.css',
      },
    },
  })),
});
```

## Workspace tools

These Configs are made for monorepo tools and package managers:

- [`pnpm`](/configs/pnpm): rules for `package.json` and `pnpm-workspace.yaml`, enabled when pnpm is your package manager.
- [`nx`](/configs/nx): enabled when [`nx`](https://npmx.dev/nx) is installed.
- [`turbo`](/configs/turbo): enabled when [`turbo`](https://npmx.dev/turbo) is installed.
- [`packageJson`](/configs/package-json): can be configured [several times](/concepts/configs#configs-that-accept-an-array), for example with different rules for the root and for the packages.
- [`boundaries`](/configs/boundaries): enforces which parts of the codebase may import which.
