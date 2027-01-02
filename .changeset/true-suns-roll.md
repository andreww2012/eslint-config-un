---
"eslint-config-un": patch
---

import: [`import/no-duplicates`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-duplicates.md) no longer reports the imports of one file with different query strings, like `./a.svg?raw` and `./a.svg?url`, in TypeScript projects
