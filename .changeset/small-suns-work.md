---
"eslint-config-un": patch
---

node: [`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md) and [`node/no-unpublished-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unpublished-require.md) are now only enabled if the `mode` option is `lib`, because they are about published packages. The first one is also disabled in config files
