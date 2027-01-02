---
"eslint-config-un": patch
---

testingLibrary: turned off [`testing-library/no-manual-cleanup`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-manual-cleanup.md) for React and Vue if Vitest is used, unless the `useGlobalApis` option of the `vitest` config is `always`. Without a global `afterEach`, their Testing Library doesn't clean up automatically
