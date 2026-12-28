---
"eslint-config-un": patch
---

testingLibrary: turned off [`testing-library/no-await-sync-events`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-await-sync-events.md) for Marko, Svelte and Vue, where the methods of `fireEvent` are async
