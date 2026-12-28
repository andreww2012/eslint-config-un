---
"eslint-config-un": patch
---

import, tests: the default `files` of the `tests` config now also include the JavaScript and TypeScript files in `test` and `tests` directories, `test.js`, and type tests like `index.test-d.ts`. With `mode: 'lib'`, [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md) no longer reports the dev dependencies imported there
