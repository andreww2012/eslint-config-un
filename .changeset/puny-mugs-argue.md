---
"eslint-config-un": patch
---

ts: turned off [`lit/no-template-arrow`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/no-template-arrow.md) in the files linted with type information, because it contradicted [`ts/unbound-method`](https://typescript-eslint.io/rules/unbound-method)
