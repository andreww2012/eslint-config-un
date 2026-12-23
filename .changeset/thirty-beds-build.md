---
eslint-config-un: patch
---

json: `package-lock.json` and `npm-shrinkwrap.json` files are now ignored by default, because [`json/no-empty-keys`](https://github.com/eslint/json/blob/HEAD/docs/rules/no-empty-keys.md) reported the empty key npm always adds to them
