---
"eslint-config-un": patch
---

cypress, jest: the globals of these test runners are now also defined in their support files (the `cypress` directory, `__mocks__` directories and setup files like `jest.setup.js`), so [`no-undef`](https://eslint.org/docs/latest/rules/no-undef) no longer reports them
