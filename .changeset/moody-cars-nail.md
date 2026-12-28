---
"eslint-config-un": patch
---

htmlScripts, unicorn: `--fix` no longer puts `</script>` into the strings of inline scripts and of Svelte and Vue components, which ended the script early. In inline scripts, the ways to avoid the tag, like `<\/script>`, are also no longer reported. In components, [`unicorn/no-useless-concat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-concat.md) and [`unicorn/prefer-literal-ascii`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-literal-ascii.md) are off
