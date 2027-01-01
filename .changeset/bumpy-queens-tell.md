---
"eslint-config-un": patch
---

`oxlintConfig`: [`ts/consistent-type-imports`](https://typescript-eslint.io/rules/consistent-type-imports) no longer requires type imports in the files with decorators, because decorator metadata may need these imports at runtime
