---
"eslint-config-un": patch
---

ava, jest, jestDom, mocha, qunit, testingLibrary, vitest, cypress, playwright: if several test runners are used, for example Vitest and Playwright, their rules no longer apply to the files that clearly belong to another runner, like `e2e/home.spec.js` and `src/utils/sum.spec.js`. Previously the autofixes of one runner could break the tests of the other
