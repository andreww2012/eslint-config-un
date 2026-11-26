---
"eslint-config-un": patch
---

node: updated [`eslint-plugin-n` from v18.5.0 to v18.6.0](https://github.com/eslint-community/eslint-plugin-n/compare/v18.5.0...v18.6.0):

- 🔴 not enabled [`node/require-child-process-timeout`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/require-child-process-timeout.md) rule, as long-running child processes, like servers or watchers, often need neither a timeout nor a signal