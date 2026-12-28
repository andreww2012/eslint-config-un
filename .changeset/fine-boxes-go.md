---
"eslint-config-un": patch
---

packageJson: `"files": []` is no longer reported by [`package-json/no-empty-fields`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md), since it limits the published files to the ones that are always included
