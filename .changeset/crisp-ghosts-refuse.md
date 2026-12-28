---
"eslint-config-un": patch
---

angular: turned off [`ts/consistent-type-imports`](https://typescript-eslint.io/rules/consistent-type-imports), because its autofix made the imports of injected classes type-only, which Angular cannot compile
