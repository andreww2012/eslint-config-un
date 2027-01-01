---
"eslint-config-un": patch
---

format: `--fix` no longer breaks the code if another rule fixes the same place, because all the differences in a file are now fixed at once. In Markdown and MDX code blocks, the fixes of all rules no longer add trailing whitespace to empty lines
