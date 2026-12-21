### TypeScript in `.vue` files

TypeScript rules are enabled in `.vue` files when the [`vue/enforceTypescriptInScriptSection`](/configs/vue#enforcetypescriptinscriptsection) Sub-config is on, which happens *automatically* when the [`ts`](/configs/ts) Config is enabled.

If some of your `.vue` files are written in TypeScript and others in JavaScript, use that Sub-config's `files` and `ignores` to say which are which:

```ts
export default eslintConfig({
  configs: {
    vue: {
      configEnforceTypescriptInScriptSection: {
        ignores: ['src/legacy/**/*.vue'],
      },
    },
  },
});
```

It is not currently possible to pick rules based on the `lang` attribute of the `<script>` block itself.

### Nuxt

Generate the types of your project before linting, as `nuxt prepare` does.
Without them, [type-aware rules](/guides/type-aware-linting) see much of your code as `any`.

Nuxt starters don't declare [`typescript`](https://npmx.dev/typescript), so add it to `devDependencies` to get the [`ts`](/configs/ts) Config enabled.

### Whitespace in templates

Our [`un/vue-no-trailing-element-whitespace`](/reference/built-in-rules#unvue-no-trailing-element-whitespace) and [`un/vue-no-leading-text-whitespace`](/reference/built-in-rules#unvue-no-leading-text-whitespace) rules check the whitespace at the edges of template elements.

They are off by default, as Prettier and oxfmt add such whitespace unless `htmlWhitespaceSensitivity` is `strict`.
Turn them on in `overrides`:

```ts
export default eslintConfig({
  configs: {
    vue: {
      overrides: {
        'un/vue-no-trailing-element-whitespace': 'error',
        'un/vue-no-leading-text-whitespace': 'error',
      },
    },
  },
});
```

### Unused `eslint-disable` comments in templates

ESLint does not see the directives inside `<template>` itself, so [`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html) reports the unused ones.
It inherits the severity from the [`linterOptionsReportUnusedDisableDirectives`](/guides/severity#unused-disable-directives) root option.
The `reportUnusedDisableDirectives` option of this Config wins over the inherited value.
