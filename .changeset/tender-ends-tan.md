---
"eslint-config-un": minor
---

importIntegrity: added `allowedBuiltinModuleProviders` option to choose whose built-in modules [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules) allows to import, like `node` for Node.js. The modules of Astro (`astro:*`) and Bun (`bun`, `bun:*`) are always allowed when the respective tool is detected
