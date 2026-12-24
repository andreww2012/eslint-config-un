---
title: Files and ignores
description: How to choose which files a Config applies to, and which files ESLint skips entirely.
---

There are two levels of file selection:

- **Per Config**: the `files` and `ignores` options of a Config or a Sub-config say where its rules apply.
- **Global**: the `ignores` and `files` root options, and your `.gitignore`, say which files ESLint looks at in the first place.

## Per Config: `files` and `ignores`

Both options mean exactly the same as the matching [ESLint flat config properties](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-and-ignores).
Every Config has sensible defaults, shown on its page.

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    node: {
      files: ['server/**', 'scripts/**'],
      ignores: ['scripts/legacy/**'],
    },
  },
});
```

### The string shorthand

A Config or a Sub-config set to a string is a shorthand for its `files` with only this pattern:

```ts
export default eslintConfig({
  configs: {
    // Same as `node: {files: ['backend/**']}`
    node: 'backend/**',
  },
});
```

### Empty arrays

An empty array is treated differently from ESLint:

- An empty array for `files` **disables the Config**, but leaves its Sub-configs alone.
- An empty array for `ignores` drops the default ignore list of the Config.

### The function form

Most of the time you want to *add* patterns to the defaults, not replace them.
For that, both options also accept a function.

The function is called with the patterns the option would have resolved to if it were not passed.
The patterns it returns **completely replace** them, unless it returns `undefined`.

```ts
export default eslintConfig({
  configs: {
    import: {
      configAllowDefaultExport: {
        // Allow `export default` in a few more files
        files: ({filesDefault}) => [...filesDefault, 'src/pages/**'],
      },
    },
  },
});
```

For `ignores`, the function gets two lists:

- `ignoresDefault`: the Config's own default ignores;
- `ignoresImplicit`: the globs of the file types the Config is not meant to lint.

```ts
export default eslintConfig({
  configs: {
    unicorn: {
      ignores: ({ignoresDefault, ignoresImplicit}) => [
        ...ignoresDefault,
        ...ignoresImplicit,
        'src/generated/**',
      ],
    },
  },
});
```

### One rule, some files

You don't need a separate config block to limit a single rule to some files.
The object form of a rule entry has `files` and `ignores` of its own, see [Configuring rules](/concepts/rules#the-object-form).

### Ready-made globs

The `eslint-config-un/globs` entrypoint exports the glob patterns this package uses itself, like `GLOB_TS` or `GLOB_MARKDOWN`.
See the [list of globs](/reference/globs).

## Global ignores

The [`ignores`](/reference/root-options#ignores) root option lists the files ESLint must not lint at all:

```ts
export default eslintConfig({
  ignores: ['dist/**', 'coverage/**'],
});
```

Your patterns are merged with the default ones.
The defaults are exported as [`DEFAULT_GLOBAL_IGNORES`](/reference/main-entrypoint#default_global_ignores).

To use only your own patterns, switch to the object notation and set `override` to `true`:

```ts
export default eslintConfig({
  ignores: {
    files: ['dist/**'],
    override: true,
  },
});
```

## Files ignored by Git

By default, the files git ignores are added to the global ignores.

The rules are read for the [`dirname`](/reference/root-options#dirname) directory, which is [the current working directory](https://nodejs.org/api/process.html#processcwd) by default, from every source git reads them from:

- `.gitignore` files in it, in its subdirectories and in its parents up to the repository root;
- `.git/info/exclude`;
- submodules and nested repositories.

The only exception is the global ignore file (`core.excludesFile`), since it differs between machines.

Set the [`gitignore`](/reference/root-options#gitignore) root option to `false` to turn all of this off.
You can also pass an object, which is handed to [`gitignore-reader-x`](https://npmx.dev/gitignore-reader-x), the package that does the actual work.

## Global `files`

ESLint only lints the files that at least one config object matches.
For other files it prints `File ignored because no matching configuration was supplied`.

The [`files`](/reference/root-options#files) root option tells ESLint that some files are meant to be linted, even if no enabled Config targets their extension:

```ts
export default eslintConfig({
  files: ['**/*.txt'],
});
```

This creates a flat config entry with only these `files` and no rules.
The rules for such files come from your own [`extraConfigs`](/guides/custom-flat-configs).
