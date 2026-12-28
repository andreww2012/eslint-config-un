---
"eslint-config-un": patch
---

unicorn: disabled [`unicorn/no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md), because it removed the `return undefined` that [`consistent-return`](https://eslint.org/docs/latest/rules/consistent-return) and [`array-callback-return`](https://eslint.org/docs/latest/rules/array-callback-return) require
