---
title: Code blocks in Markdown and MDX
description: How fenced code blocks inside Markdown and MDX files are linted, which rules are off there and how to disable a rule for a block.
---

When the [`markdown`](/configs/markdown) or [`mdx`](/configs/mdx) Config is enabled, which is the default, the rules from the other Configs are also applied to the fenced code blocks inside your Markdown files.

````md
Some text.

```js
const answer = 42; // This code is linted
```
````

## How it works

A code block is not linted as a part of the Markdown file.
[`@eslint/markdown`](https://npmx.dev/@eslint/markdown) and [`eslint-mdx`](https://npmx.dev/eslint-mdx) cut it out and give it to ESLint as a separate *virtual* file.

The virtual file is named `<Markdown file>/<number>_<name>`, where the name defaults to `<number>.<extension>`: `README.md/0_0.js`, `docs.mdx/1_0.js`.
The extension comes from the language of the block: `javascript` becomes `js`, and so on.
Blocks without a language, as well as skipped ones, are not counted.

Linting of code blocks lives in a Sub-config of each Config: [`markdown/codeBlocks`] and [`mdx/codeBlocks`].

## Rules disabled in code blocks

Not every rule makes sense in a snippet:

- some are too strict for code that is never executed;
- some report problems you cannot fix in a snippet at all, like a missing import;
- the rules that throw without type information can't run, because code blocks never have it.

That is why a number of rules are disabled in code blocks by default.
The full list shows up as autocompletion for the `markdownCodeBlocksRules.doNotDisable` option.

The [`markdownCodeBlocksRules`](/reference/root-options#markdowncodeblocksrules) root option changes which rules those are:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  markdownCodeBlocksRules: {
    // More rules to disable in every code block
    additionalDisabledRules: {
      eqeqeq: true,
    },
    // Rules to keep enabled, even though they are disabled by default
    doNotDisable: {
      'no-undef': true,
    },
  },
});
```

## Controlling the Sub-config

The [`markdown/codeBlocks`] and [`mdx/codeBlocks`] Sub-configs give you more control:

```ts
export default eslintConfig({
  configs: {
    markdown: {
      configCodeBlocks: {
        // Only lint the blocks of these Markdown files
        files: ['docs/**/*.md'],
        // Change rules for code blocks only
        overridesAny: {
          'no-var': 'off',
        },
      },
    },
    // Don't lint code blocks in MDX files at all
    mdx: {
      configCodeBlocks: false,
    },
  },
});
```

Its `files` and `ignores` match the *Markdown* or *MDX* files, not the virtual files of the blocks.

## Disabling a rule in a code block

An `eslint-disable` comment placed in the Markdown text does not reach the code inside a block, because the block is a separate file.
Here is what works instead.

### A comment right before the block

Put an HTML comment right before the block.
It is not rendered, and the processor moves it inside the virtual file:

````md
<!-- eslint-disable eqeqeq -->

```js
const isSame = a == b;
```
````

In MDX, HTML comments are not valid, so use `{/* eslint-disable eqeqeq */}`.

- Only comments starting with `eslint` or `global ` are picked up, and they apply to the next block only.
- Anything between such a comment and the block cancels it, except blank lines and other comments of the same kind.
- `eslint-disable-next-line` points at the first line of the block, because the comment is inserted above the code.

### A comment inside the block

An ordinary comment inside the block works as in any other file, but your readers see it too.

### Skipping the whole block

Put `<!-- eslint-skip -->` right before the block, or `{/* eslint-skip */}` in MDX.
The whole next block is not linted at all.

### The config file

If the rule should be off in many blocks, do it in the config:

- [`markdownCodeBlocksRules.additionalDisabledRules`](/reference/root-options#markdowncodeblocksrules) for every block of every file;
- `overrides` of [`markdown/codeBlocks`] or [`mdx/codeBlocks`] for every block of the files that Sub-config is applied to;
- an [`extraConfigs`](/guides/custom-flat-configs) entry with `files` matching the virtual paths, like `['**/*.md/**/*.ts']` or `['docs/**/*.md/**']`.

## Matching a single block

Block numbers change as soon as you add or remove a block, so avoid matching them.
Name the block instead: both [`@eslint/markdown`](https://npmx.dev/@eslint/markdown) and [`eslint-mdx`](https://npmx.dev/eslint-mdx) read the name from the opening fence.

````md
```ts filename="example.ts"
const example = 1;
```
````

Such a block becomes `README.md/3_example.ts`, so `['**/*.md/**/*_example.ts']` matches it.

## Reports you may see

### Parsing error in a block

This happens in a block whose language needs its own parser, like Vue, Svelte or GraphQL.

Blocks are ordinary files for ESLint, so such a language needs a parser set up for its extension.
The `files` patterns do not have to mention Markdown: `**/*.vue` covers `README.md/0_0.vue` as well.

Such blocks are only linted if a parser is set up for their extension, by an enabled Config or by the [`parsing`](/guides/parsing) root option, like `parsing: {graphql: true}`.
So this error means that the parser fails on the block itself.
Leave the block out of linting with the global [`ignores`](/concepts/files-and-ignores#global-ignores): `ignores: ['**/*.md/**/*.graphql']`.

### Unused eslint-disable directive on the comment before a block

In Markdown files, the directive is unused in the block, for example because the rule is already disabled in code blocks by default.
The [`codeBlocks`][`markdown/codeBlocks`] Sub-config turns off these reports for the Markdown text itself.

In MDX files, the comment is also reported for the MDX text, where it is almost always unused, and the autofix removes it even if the block needs it.
Turn this off with:

```ts
export default eslintConfig({
  linterOptionsReportUnusedDisableDirectives: {ignores: ['**/*.mdx']},
});
```

### `eslint-comments/disable-enable-pair` in MDX files

MDX files are parsed as code, so [`eslint-comments/disable-enable-pair`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/disable-enable-pair.html) wants a matching comment.
Add `{/* eslint-enable eqeqeq */}` after the block.

[`mdx/codeBlocks`]: /configs/mdx#codeblocks
[`markdown/codeBlocks`]: /configs/markdown#codeblocks
