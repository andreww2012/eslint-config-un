---
"eslint-config-un": patch
---

typeInfoRules: defaults to `disabled` if the `ts` Config is off and [`typescript`](https://npmx.dev/typescript) is not installed. Before, rules like [`un/prefer-logical-or`](https://eslint-config-un.dev/reference/built-in-rules#unprefer-logical-or) crashed ESLint on `.ts` files in such projects, for example on `eslint.config.ts`
