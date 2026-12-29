---
"eslint-config-un": patch
---

Improved the detection of editors, which [`environment`](https://eslint-config-un.dev/reference/root-options#environment) option and [`isInEditor()`](https://eslint-config-un.dev/reference/main-entrypoint#isineditor) use: Zed, TextMate and some others are now detected, and the built-in terminals of JetBrains IDEs, Zed, Vim and Emacs no longer count as an editor