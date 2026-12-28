---
"eslint-config-un": patch
---

`oxlintConfig`: [`unicorn/no-return-array-push`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-return-array-push.md) and `sonar/bitwise-operators` are now turned off in the files ESLint lints with type information, because oxlint gives them none and they report more without it
