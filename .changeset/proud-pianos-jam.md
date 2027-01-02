---
"eslint-config-un": patch
---

lockfile:

- `yarn.lock` is now parsed as plain text, so:
  - Yarn 1 lockfiles no longer fail with a parsing error;
  - comments in Yarn 2+ lockfiles are no longer reported by [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment);
  - `eslint-disable` comments no longer work inside it
- `bun.lockb` no longer causes a parsing error when ignored with [`parsing.plain.ignores`](https://eslint-config-un.dev/reference/root-options#parsing)
- updated [`eslint-parser-plain` from v0.1.1 to v0.1.2](https://github.com/so1ve/eslint-parser-plain/compare/v0.1.1...v0.1.2)
