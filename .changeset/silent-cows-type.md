---
"eslint-config-un": minor
---

Added support for [oxlint](https://oxc.rs/docs/guide/usage/linter): use `oxlintConfig`, which takes the same options as `eslintConfig` and generates an oxlint config running the same rules. A number rules are now marked as incompatible with oxlint. You can set the new `disableInOxlint` trait to do that with the provided rule replacements
