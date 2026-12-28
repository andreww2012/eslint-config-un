---
"eslint-config-un": patch
---

node: [`unicorn/prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) is now only enabled if `engines.node` is within `^22.16 || >=24`, where `import.meta.dirname` and `import.meta.filename` are stable. In older versions, its fix was reported by [`node/no-unsupported-features/node-builtins`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unsupported-features/node-builtins.md)
