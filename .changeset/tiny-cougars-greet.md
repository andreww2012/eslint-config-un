---
"eslint-config-un": patch
---

ts, unicorn: disabled [`unicorn/no-optional-chaining-on-undeclared-variable`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-optional-chaining-on-undeclared-variable.md) in TypeScript files, where it reported global variables like `window` and `document`. TypeScript reports undeclared variables itself
