---
title: Type-aware linting
description: How rules that need TypeScript type information are handled, what they cost and how to control them.
---

Some rules need TypeScript type information to work.
They can find bugs that other rules can't, like a promise nobody awaits.
They are also slower, because TypeScript has to build your project first.

## The short version

- Rules [requiring type information](https://typescript-eslint.io/rules?=typeInformation) are **enabled** by default.
- Typed linting [is not free](https://typescript-eslint.io/getting-started/typed-linting#performance), so decide for yourself whether to keep them.
- Such rules come not only from [`typescript-eslint`] but from many other plugins too.
  All of them are controlled by one root option, [`typeInfoRules`].

To opt out of typed linting completely:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  typeInfoRules: 'disabled',
  configs: {
    ts: {
      parserOptions: {projectService: false},
    },
  },
});
```

The second part matters.
Turning the rules off does not make linting faster on its own: as long as the [`ts`] Config is enabled, [the project service](https://typescript-eslint.io/packages/parser#projectservice) is still set up, and that is what takes the time.

## How it works

`eslint-config-un` knows which rules of all the plugins require type information.
They fall into two groups:

- rules that **throw** when type information is not available;
- rules that only work partially, or do nothing, without it.

By default, every rule of the first group is **moved** into a separate ESLint config, limited to the files that have type information.
Those are TypeScript files, plus the Astro, Svelte and Vue files the [`ts`] Config sets up type information for.

The rules of the second group stay where they are, so they still run on the other files, like plain JavaScript ones.

This way a rule never crashes on a file without type information, and you don't have to set up a parser yourself.

## Modes

The value of `typeInfoRules`, or its `mode` property, chooses the strategy:

| Mode         | What happens                                                                                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `splitOnly`  | The rules are moved, but no parser is configured: the project service comes from the [`ts`] Config. **The default when the [`ts`] Config is enabled**, which is the most common case                                                       |
| `standalone` | The rules are moved, and the parser, including the project service, is configured in the generated config. That config only covers TypeScript files. The default when the [`ts`] Config is disabled but [`typescript`] is installed        |
| `asIs`       | Nothing is moved, and the rules stay in their original Configs. Making type information available to them is up to you                                                                                                                     |
| `disabled`   | Nothing is moved, and every rule that throws without type information is turned off everywhere. Rules that only work partially without it stay enabled. The default when the [`ts`] Config is disabled and [`typescript`] is not installed |

:::note
The following configs are never split, so for them every mode except `disabled` behaves like `asIs`:

- [`ts/typeAware`](/configs/ts#typeaware), [`vitest/typescript`](/configs/vitest#typescript) and [`jest/typescript`](/configs/jest#typescript), because they set up type-aware linting themselves;
- [`unicorn/css`](/configs/unicorn#css), because CSS files never have type information.
:::

## Files outside of any `tsconfig.json`

The project service throws for a TypeScript file that is not part of any `tsconfig.json`.
This often happens with the ESLint config file itself, `eslint.config.ts`, and with the configs of other tools.

You have three ways out:

1. Add the files to a `tsconfig.json`.
2. List them in `allowDefaultProject`, so that they are linted with a default project:

   ```ts
   export default eslintConfig({
     typeInfoRules: {
       allowDefaultProject: ['*.config.ts'],
     },
   });
   ```

3. Exclude them from type-aware linting with `ignores`:

   ```ts
   export default eslintConfig({
     typeInfoRules: {
       ignores: ['scripts/one-off/**'],
     },
   });
   ```

The object notation of `typeInfoRules` accepts:

- `mode`: one of the modes above.
- `ignores`: glob patterns excluded from type-aware linting.
  They are added to the `ignores` of every generated config and of the never-split configs above.
- `allowDefaultProject`: a shortcut for [`parserOptions.projectService.allowDefaultProject`](https://typescript-eslint.io/packages/parser#allowdefaultproject).
- `parserOptions`: the full parser options, when the shortcut is not enough.
- `experimental`: the settings of the features that are not stable yet, see [Experimental settings](#experimental-settings).

The [`ts`] Config has options with the same names, and those win for the `ts` type-aware config.

:::note
`allowDefaultProject` and `parserOptions` only take effect where a type-aware parser is actually set up: in the `standalone` split configs, and in the type-aware config of [`ts`] whenever that Config is enabled.
In the `asIs` and `disabled` modes they matter only if the `ts` type-aware config is enabled.
:::

:::note
In the config generated for [oxlint](/guides/oxlint), the mode and `ignores` apply to the type-aware rules of oxlint the same way, while `allowDefaultProject` and `parserOptions` have no effect.
:::

## Experimental settings

The `experimental` property of [`typeInfoRules`] holds the settings of the features that are not stable yet.

:::caution
These settings may change or be removed at any time.
:::

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  typeInfoRules: {
    experimental: {backend: 'tsrs', typeAwareCache: true},
  },
});
```

### A native TypeScript backend

Set `backend` to `'tsgo'` or `'tsrs'` to get type information from a native implementation of the TypeScript compiler, through one of the [experimental backends](https://typescript-eslint.io/packages/parser#experimental-native-backends) of [`typescript-eslint`].

- `tsgo` is the compiler of TypeScript 7, written in Go.
  It needs [`typescript`] 7.1 installed under the `@typescript/native` name, for example as `"@typescript/native": "npm:typescript@^7.1.2"`.
- `tsrs` is [a port](https://github.com/oxc-project/tsrs) of that compiler to Rust.
  It needs the [`tsrs`](https://npmx.dev/tsrs) package installed.

Both also need [`typescript`] 6.0 installed under its own name.

How much faster linting gets, if at all, depends on the project and on how many files are linted.
More memory may be used, and a few rules may report differently.

The classic backend is still used:

- for the files not written in JavaScript or TypeScript, like Vue or Svelte ones, even with `runExternalCode`;
- for the files that are not part of any `tsconfig.json`;
- where type information comes from [`project`](https://typescript-eslint.io/packages/parser#project) or [`programs`](https://typescript-eslint.io/packages/parser#programs) instead of the project service;
- with a warning, if the backend cannot be loaded.

A type-aware rule that fails with the backend, or uses a part of the TypeScript API missing from it, is skipped, with a warning, in the files where that happens.

### Types of the files in other languages

Set `runExternalCode` to `true` to let the `backend` run the external programs that a `tsconfig.json` specifies, like its `contentMappers`, which turn the files in other languages into TypeScript code.
With it, JavaScript and TypeScript files get the types of the files in other languages that they import.
Those files themselves, like Vue ones, are still linted with the classic backend, which has no content mappers.
[`typescript-eslint`] [can't lint them with the `backend` yet](https://github.com/typescript-eslint/typescript-eslint/issues/13375).

### A cache that is safe with type information

Set `typeAwareCache` to `true` to make the cache of ESLint ([`--cache`](https://eslint.org/docs/latest/use/command-line-interface#--cache)) safe to use with the rules that require type information.
ESLint reuses the cached result of a file if the file and its config have not changed, while a report of such a rule may also depend on other files, so the cache [goes stale](https://github.com/typescript-eslint/typescript-eslint/issues/11677).
With this option, the cached result of a file with type information is only reused if none of these have changed either:

- the files it imports, directly or not;
- the files of the same project with global declarations or module augmentations;
- the files of the installed packages that the project gets types from;
- the TypeScript configs.

It patches the internals of ESLint, so an ESLint update may turn it off, which is reported with a warning.

## Things that are easy to miss

- The [`ts/typeAware`](/configs/ts#typeaware) Sub-config only covers the type-aware rules of [`typescript-eslint`] itself.
  The rules of the other plugins follow `typeInfoRules`.
- The project service only reads files named `tsconfig.json` and the projects they reference.
  A `tsconfig.test.json` covering the `test` directory has to be referenced from a `tsconfig.json`, or be renamed to `test/tsconfig.json`.
- Generate the types of your framework before linting, like `nuxt prepare`, `astro sync` or `svelte-kit sync` do.
  Without them, type-aware rules see much of your code as `any`.
- Code blocks in Markdown never have type information, so the rules that throw without it are [disabled there](/guides/markdown-code-blocks).

## See also

- [`ts` config][`ts`]
- [`typeInfoRules` in the root options reference][`typeInfoRules`]
- [Typed linting in the `typescript-eslint` docs](https://typescript-eslint.io/getting-started/typed-linting)

[`typescript`]: https://npmx.dev/typescript
[`typeInfoRules`]: /reference/root-options#typeinforules
[`typescript-eslint`]: https://npmx.dev/typescript-eslint
[`ts`]: /configs/ts
