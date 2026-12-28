---
"eslint-config-un": patch
---

cli: [`unicorn/prefer-top-level-await`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-top-level-await.md) is no longer enabled for `.js` and `.ts` files in packages without `"type": "module"`, where top-level `await` is a syntax error
