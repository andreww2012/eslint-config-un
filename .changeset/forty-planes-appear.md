---
"eslint-config-un": patch
---

ember, import: correct code of Ember apps is no longer reported by [`array-callback-return`](https://eslint.org/docs/latest/rules/array-callback-return) (`Router.map()`), [`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md) (files in `app` and `addon`, in directories like `src/services`, and components), [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) (`@ember/*`, `@embroider/virtual/*` and imports of `.gjs` and `.gts` files) and [`no-undef`](https://eslint.org/docs/latest/rules/no-undef) (types and browser globals in components)
