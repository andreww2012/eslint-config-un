---
"eslint-config-un": minor
---

importIntegrity: added `allowedBuiltinModuleProviders` option to choose whose built-in modules [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules) allows to import, like `node` for Node.js. The modules of Astro (`astro:*`), Bun (`bun`, `bun:*`) and SvelteKit (`$app/*` and others starting with `$`) are always allowed when the respective tool is detected
