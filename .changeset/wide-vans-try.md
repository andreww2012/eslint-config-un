---
"eslint-config-un": patch
---

import: [`import/no-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-default-export.md) no longer reports the files of VitePress (`.vitepress/config.ts`, `.vitepress/theme/index.ts`, `*.data.ts` and `*.paths.ts`) and `app/routes.ts` of React Router and Remix, which must have a default export
