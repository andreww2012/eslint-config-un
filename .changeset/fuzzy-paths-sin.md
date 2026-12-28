---
"eslint-config-un": patch
---

ts: disabled [`max-classes-per-file`](https://eslint.org/docs/latest/rules/max-classes-per-file), [`ts/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class), [`unicorn/no-static-only-class`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-static-only-class.md) and [`unicorn/prefer-private-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-private-class-fields.md) in `.d.ts` files, because the classes there only describe existing code. Also disabled [`ts/triple-slash-reference`](https://typescript-eslint.io/rules/triple-slash-reference), because an `import` would turn a file with global declarations into a module
