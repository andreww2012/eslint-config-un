---
"eslint-config-un": patch
---

import, importIntegrity: [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) and [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules) no longer report the virtual modules of UnoCSS (like `uno.css`) and Vite plugins (`virtual:*`), and the former no longer reports the ones of Docusaurus (like `@docusaurus/Link` and `@theme/Layout`), if the tool is installed
