---
"eslint-config-un": patch
---

tests: turned off [`no-unused-expressions`](https://eslint.org/docs/latest/rules/no-unused-expressions) and [`ts/no-unused-expressions`](https://typescript-eslint.io/rules/no-unused-expressions) if `chai` or `cypress` is installed, because they reported assertions like `expect(value).to.be.true`
