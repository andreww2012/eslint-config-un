---
'eslint-config-un': patch
---

markdownPreferences: [`markdown-preferences/canonical-code-block-language`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/canonical-code-block-language.html) no longer changes the language of `tsx` code blocks to `ts`, which made them fail to parse
