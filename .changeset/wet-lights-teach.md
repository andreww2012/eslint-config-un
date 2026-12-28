---
"eslint-config-un": patch
---

import: [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) no longer reports the path aliases of `jsconfig.json` in JavaScript projects. Other `import` rules now check these imports too, and [`import/order`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/order.md) expects them before the relative ones
