---
"eslint-config-un": minor
---

vue: updated [`eslint-plugin-vue` from v10.12.1 to v10.13.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.12.1...v10.13.0):

- [`vue/v-on-handler-style`](https://eslint.vuejs.org/rules/v-on-handler-style.html) rule now disallows `$event` in inline handlers and allows inline functions with parameters instead (new `["inline", "inline-function"]` option)
- 🟢 enabled [`vue/no-deprecated-html-elements`](https://eslint.vuejs.org/rules/no-deprecated-html-elements.html) rule, which now reports most of the tags disallowed by default instead of [`vue/no-restricted-html-elements`](https://eslint.vuejs.org/rules/no-restricted-html-elements.html). The `disallowedHtmlTags` option affects both rules