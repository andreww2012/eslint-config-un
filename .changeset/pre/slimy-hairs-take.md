---
"eslint-config-un": minor
---

zod:

- updated [`eslint-plugin-zod` from v5.3.0 to v5.6.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.3.0...eslint-plugin-zod@5.6.2):
  - 🟢 enabled [`zod/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-duplicate-union-members.md) rule
  - 🟢 enabled [`zod/union-intersection-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/union-intersection-style.md) rule
- updated [`eslint-plugin-zod-mini` from v2.2.0 to v2.5.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.2.0...eslint-plugin-zod-mini@2.5.2):
  - 🟢 enabled [`zod-mini/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-duplicate-union-members.md) rule
- updated [`eslint-plugin-zod-core` from v2.1.4 to v2.3.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.1.4...eslint-plugin-zod-core@2.3.2):
  - 🟢 enabled [`zod-core/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/no-duplicate-union-members.md) rule
- the shared settings of these plugins can now be provided via the `plugins.zod.settings`, `plugins.zod-mini.settings` and `plugins.zod-core.settings` root options, where `importSources` lists the modules to treat as Zod in addition to its own ones