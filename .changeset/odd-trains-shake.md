---
"eslint-config-un": patch
---

jsdoc: updated [`eslint-plugin-jsdoc` from v65.5.1 to v65.8.3](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.5.1...v65.8.3):

- Added `once` and `refresh` to the default value of the `extraMultilineCommentsStartingWithToIgnore` option, so [`jsdoc/no-bad-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-bad-blocks.md) rule no longer reports Solid's `/* @once */` and `/* @refresh */` comments, like the plugin's own default