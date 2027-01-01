---
"eslint-config-un": patch
---

tsdoc: the `jsdoc` rules no longer contradict [`tsdoc/syntax`](https://tsdoc.org/pages/packages/eslint-plugin-tsdoc). [`jsdoc/check-tag-names`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-tag-names.md) now prefers `@typeParam` to `@template` and accepts `@virtual`. The `@yields` tag, types in tags and tags for the properties of destructured parameters, like `@param options.name`, are not required
