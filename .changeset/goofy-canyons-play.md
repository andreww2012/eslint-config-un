---
"eslint-config-un": patch
---

markdownPreferences: if Prettier or oxfmt is installed, [`markdown-preferences/padding-line-between-blocks`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/padding-line-between-blocks.html) no longer requires a blank line after an HTML block. The formatters remove it after `<!-- prettier-ignore -->`
