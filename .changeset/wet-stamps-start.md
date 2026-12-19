---
'eslint-config-un': minor
---

Added the `typeInfoRules.experimental` root option with two experimental settings:

- `backend` to get type information from a native implementation of the TypeScript compiler (the official one or [`tsrs`](https://npmx.dev/tsrs))
- `runExternalCode` which corresponds to the same [TypeScript compiler option](https://www.typescriptlang.org/docs/handbook/content-mappers/introduction.html#cli-and-editor-support)
