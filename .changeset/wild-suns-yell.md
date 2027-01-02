---
"eslint-config-un": patch
---

import: if Vite is installed, paths like `/vite.svg` are no longer reported by [`import/no-absolute-path`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-absolute-path.md) and [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md), because Vite resolves them from the project root and the `public` folder. The autofix of the former is now disabled in all projects, because it turned such paths into ones to the root of the file system
