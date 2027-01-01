---
"eslint-config-un": patch
---

import, node: [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md), [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) and the similar `node` rules no longer report the imports of `vscode` in VS Code extensions, because the editor provides this module. A project is treated as an extension if `@types/vscode` is installed or `engines.vscode` is set in `package.json`
