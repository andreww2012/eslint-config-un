---
"eslint-config-un": patch
---

ts, vue: [`no-implicit-coercion`](https://eslint.org/docs/latest/rules/no-implicit-coercion) and [`vue/no-implicit-coercion`](https://eslint.vuejs.org/rules/no-implicit-coercion.html) no longer report `!!value` in TypeScript files and in the templates of Vue components with TypeScript. The suggested `Boolean(value)` doesn't narrow the type of the value, so the fix could break the types
