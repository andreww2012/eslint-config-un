---
"eslint-config-un": patch
---

nx, cspell: the rules linting JSON files now also work with the `json` Config on. Before, [`nx/dependency-checks`](https://nx.dev/docs/kb/dependency-checks) and `nx/nx-plugin-checks` crashed ESLint, and [`cspell/spellchecker`](https://github.com/streetsidesoftware/cspell/blob/HEAD/packages/cspell-eslint-plugin/README.md) reported nothing
