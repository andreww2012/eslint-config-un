---
"eslint-config-un": patch
---

node: an `engines.node` in `package.json` that is not a valid version range, like `lts/*` or a number, no longer makes ESLint fail to start. It is ignored with a warning
