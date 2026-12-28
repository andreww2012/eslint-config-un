---
"eslint-config-un": patch
---

astro: an early `return` in the frontmatter is no longer a parsing error if `ts` config is disabled. Also turned off [`ts/consistent-return`](https://typescript-eslint.io/rules/consistent-return) and [`consistent-return`](https://eslint.org/docs/latest/rules/consistent-return) in `.astro` files, because they reported such a `return`
