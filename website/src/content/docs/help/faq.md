---
title: FAQ
description: Short answers to the questions people ask most often about eslint-config-un.
---

## Do I have to install any of the used plugins?

Some plugins are direct dependencies of this package, but most are optional peer dependencies that you install yourself.

`eslint-config-un` refuses to run when a Config needs a plugin that is not installed.
Run ESLint with this config once to get the list of the packages you need to add.

See [Plugins you install yourself](/getting-started/installation#plugins-you-install-yourself).

## How do I add my own flat configs?

Use the [`extraConfigs`](/guides/custom-flat-configs) option.
Your configs are placed after all of the generated configs, except the last two: the one that disables the rules incompatible with Prettier, and the one that disables the stylistic rules.
Their `rules` option is richer than ESLint's: it accepts everything `overrides` does.

You can also `await` the `eslintConfig()` call and then put your own flat configs [wherever you like](/guides/custom-flat-configs#full-control-over-the-result).

## How do I know how eslint-config-un configures rules?

There is too much of it to write down, so the fastest ways are:

- the [config inspector](/guides/inspecting#the-config-inspector), which shows every rule with its severity and options;
- the source code: every Config lives in the [`src/configs`](https://github.com/andreww2012/eslint-config-un/tree/main/src/configs) directory.

The [config pages](/configs) on this site describe the options of every Config, and many option descriptions list the rules they affect.

## How exactly does eslint-config-un know if some package is installed?

A package counts as installed if it's declared, under any name, in one of the relevant `package.json` (or `deno.json`) files and can be resolved from there.
The full answer is in [How packages are detected](/concepts/package-detection).

## How do I see which configs are enabled, which rules have their autofix disabled, and so on?

Run ESLint with the `DEBUG=eslint-config-un` environment variable set to turn on debug output.
You can also inspect the final config with [`@eslint/config-inspector`](https://npmx.dev/@eslint/config-inspector).

See [Inspecting the final config](/guides/inspecting).

## Why is a rule named `ts/...` and not `@typescript-eslint/...`?

Many plugins are registered under a shorter prefix by default.
The [full list](/reference/plugin-prefixes) explains every rename, and you can [change any prefix](/concepts/plugins#plugin-prefixes) back.

## Can I turn off the autofix of one rule?

Yes, globally or per Config.
See [Disabling rule autofix](/guides/disabling-autofix).

## Why are type-aware rules enabled by default?

Rules that need type information find real bugs, so they are on by default.
They are also slower.
[Type-aware linting](/guides/type-aware-linting) explains how to turn them off, and how to actually get the speed back.

## Can I use it with a JavaScript config file?

Yes.
We strongly recommend a TypeScript config file, but `eslint.config.js` works too.
Add the [`@ts-check` directive](https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html#ts-check) at the start of the file to keep the type checking.

## Does it work with Prettier, oxfmt or other formatters?

Yes.
Rules that conflict with Prettier or oxfmt are disabled automatically when one of them is installed.
See [Prettier and oxfmt](/guides/prettier-and-oxfmt).

## How often are the plugins updated?

We aim to update the plugins that are direct dependencies of this package within a month of their release.
If you can't wait, or need another version, use your package manager's overrides.
A few dependencies are [inlined into the package](/help/troubleshooting#some-dependencies-are-inlined-into-the-package-code) and cannot be overridden this way.

## Something is not listed here

Check [Troubleshooting](/help/troubleshooting), or [open an issue](https://github.com/andreww2012/eslint-config-un/issues).
