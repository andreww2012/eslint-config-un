---
eslint-config-un: patch
---

ava, cspell, json, lockfile, nx, packageJson, unicorn: fixed the rules only working on JSON files parsed by one of the `json` and `jsonc` configs. With the other one, the `nx` rules crashed, and the others reported nothing
