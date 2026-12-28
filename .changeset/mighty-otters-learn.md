---
"eslint-config-un": patch
---

ts: [`ts/dot-notation`](https://typescript-eslint.io/rules/dot-notation) now gets `allowIndexSignaturePropertyAccess: true` by default, so it allows the bracket notation for index signatures, like `extensions["html"]` for a `Record<string, string>`. Previously this option, as well as `extraVariableTypesToRemove` for [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars), only had an effect if the base rule from ESLint had options
