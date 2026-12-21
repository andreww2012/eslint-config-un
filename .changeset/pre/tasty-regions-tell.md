---
"eslint-config-un": patch
---

import: updated [`eslint-plugin-import-x` from v4.18.1 to v4.20.4](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.18.1...v4.20.4):

- 🔴 not enabled [`import/no-self-package-import`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-self-package-import.md) rule, as importing a package by its own name is a common way to test or use its public entry points