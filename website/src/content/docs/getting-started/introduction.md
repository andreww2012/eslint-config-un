---
title: Introduction
description: What eslint-config-un is, what it gives you and which problems it solves.
---

`eslint-config-un` is an ESLint config that supports 100+ plugins.
You call one function, `eslintConfig()`, and get a ready [flat config](https://eslint.org/docs/latest/use/configure/configuration-files).

Every rule of every supported plugin already has a severity, and many of them have options set too.
You can change any of that without rewriting the defaults by hand.

## Features

- **100+ plugins supported.**
  Vanilla ESLint rules, [`typescript-eslint`](https://typescript-eslint.io/rules), [`unicorn`](https://npmx.dev/eslint-plugin-unicorn), [`regexp`](https://npmx.dev/eslint-plugin-regexp), [`node`](https://github.com/eslint-community/eslint-plugin-n), [Vue](https://eslint.vuejs.org), [Angular](https://npmx.dev/angular-eslint), [React](https://github.com/jsx-eslint/eslint-plugin-react) and its sister plugins, [Solid](https://npmx.dev/eslint-plugin-solid), [Tailwind CSS](https://github.com/schoero/eslint-plugin-better-tailwindcss), [CSS](https://github.com/eslint/css), [YAML](https://github.com/ota-meshi/eslint-plugin-yml) and many more.
  See [all configs](/configs).
- **Zero configuration by default.**
  Exporting `eslintConfig()` from your `eslint.config.ts` is enough to get started.
  Configs for the frameworks and tools you use are [enabled automatically](/concepts/package-detection).
- **Strictly typed.**
  Every option and every rule name is covered by TypeScript types.
- **Well documented.**
  Every config and all of its options are documented with JSDoc, available right in your editor, and on this site.
- **Respects your `.gitignore`.**
  Files listed in `.gitignore`, including nested ones, are [excluded from linting](/concepts/files-and-ignores#files-ignored-by-git) by default.
- **Works great with Prettier and oxfmt.**
  Conflicting rules are [disabled automatically](/guides/prettier-and-oxfmt) if you use any of them.
- **Supports oxlint.**
  The same options give an [oxlint config](/guides/oxlint) with the same rules.
- **Rename plugin prefixes** if you want to.
  Many of them are [shortened by default](/reference/plugin-prefixes).
- **Bring your own plugins**, and their rules will be [typed as much as possible](/guides/custom-flat-configs#your-own-plugins).

## Problems it solves

### Changing one option of a rule usually means repeating all the others

Here you get the severity and the options this config has already set, so you only write what you want to change:

<!-- eslint-skip -->

```ts
overrides: {
  'import/order': (severity, options) => [severity, {...options?.[0], 'newlines-between': 'always'}],
},
```

Read more in [Configuring rules](/concepts/rules).

### Rule options are not always convenient to write

Configs come with [options of their own](/concepts/configs#custom-options).
They are often simpler than the rule options, and can cover several rules at once.
For example, one option of the [`jest`](/configs/jest) config sets up all the `jest/padding-around-*` rules.

### A rule whose autofix you don't trust has to be turned off entirely

ESLint has [no way to turn off the autofix of a single rule](https://github.com/eslint/rfcs/pull/125).
This config [does it for you](/guides/disabling-autofix), either for a rule as a whole or per file.
Autofixes that are known to be unsafe are already disabled by default, and you can turn them back on.

### Limiting a rule to certain files means writing another config block

Every [rule entry](/concepts/rules#the-object-form) accepts its own `files` and `ignores`.

### Rules requiring type information need a config and a parser of their own

Every such rule is [moved into a separate config](/guides/type-aware-linting) for TypeScript files, with the parser set up.

## How this site is organized

- **Start here** takes you from installation to a working config.
- **Core concepts** explains the building blocks: Configs, Sub-configs, rule overrides and plugins.
- **Guides** cover one task each, like disabling an autofix or linting code blocks in Markdown.
- **Configs** has a page for every Config, with its Sub-configs and options.
- **Reference** lists every root option, export and environment variable.
- **Help** has the FAQ, troubleshooting tips and the versioning policy.
