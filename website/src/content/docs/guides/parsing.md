---
title: Parsing non-JS languages
description: How the parsing root option sets up parsers and languages for CSS, JSON, Markdown, Vue and other file types.
---

ESLint can lint much more than JavaScript: CSS, JSON, YAML, Markdown, Vue or Svelte files and so on.
Each of these needs a parser or a language set up for its files.

Normally you don't have to think about it.
An enabled Config requests the languages it needs, and they are set up for the right files.
The [`parsing`](/reference/root-options#parsing) root option is the single place where you can change that.

## Supported languages

The option has one key per language:

`astro`, `civet`, `css`, `ember`, `graphql`, `html`, `json`, `jsonc`, `markdown`, `mdx`, `mermaid`, `plain`, `soml`, `svelte`, `toml`, `ts`, `tsrx`, `vue`, `yaml`.

## What a key accepts

| Value               | Meaning                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `false`             | Never parse anything as this language. The Configs whose rules target it stop matching any file  |
| `true`              | Set the language up even when no enabled Config targets it, using the language's default `files` |
| an object           | Change how the language is set up                                                                |
| an array of objects | Same, for several groups of files                                                                |

For the object and array forms:

- `files` defaults to the union of the `files` of every enabled Config whose rules are written for this language.
- `ignores` are added to the `ignores` of every Config that lints files of this language.
- `dialect` collapses every dialect the enabled Configs requested into the one you name.
- `languageOptions` is merged with what the Configs contributed for this option, `parser` included.
  Passing your own `parser` replaces the parser the dialect would have picked.

## Examples

Keep some CSS files away from every Config that lints CSS:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  parsing: {
    css: {ignores: ['vendor/**/*.css']},
  },
});
```

Set up GraphQL parsing even though no GraphQL Config is enabled, for example to lint GraphQL code blocks in Markdown:

```ts
export default eslintConfig({
  parsing: {
    graphql: true,
  },
});
```

Stop treating any file as TOML:

```ts
export default eslintConfig({
  parsing: {
    toml: false,
  },
});
```

## Details

- Every key produces one flat config entry per language dialect the enabled Configs requested.
  For example, `markdown` may produce both a `gfm` and a `commonmark` entry.
- The array form merges into those same entries, unless one of its elements specifies `files`.
  Then each element gets an entry of its own.
- For a Config that requests a language but does not lint only its files, the language's own default files are used.
  For example, `parsing.tsrx` stays on `.tsrx` and `.ripple` files, even though the [`tsrx`](/configs/tsrx) Config also lints `.js` and `.ts` files.
- The [`ember`](/configs/ember) Config also requests the `ts` language for `.js` files, because ESLint's own parser doesn't support decorators.
- Your `dialect` and `languageOptions` win over the defaults of the language itself, such as the Tailwind CSS syntax used for `.css` files when [`tailwindcss`](https://npmx.dev/tailwindcss) is installed.

## Type information

The TypeScript project service is also set up through the `ts` language.
See [Type-aware linting](/guides/type-aware-linting) for the options made for that.
