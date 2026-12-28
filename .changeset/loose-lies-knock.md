---
"eslint-config-un": patch
---

`.cjs` files are now parsed as CommonJS instead of ES modules, so a top-level `return` is no longer a parsing error
