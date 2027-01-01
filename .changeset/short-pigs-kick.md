---
"eslint-config-un": patch
---

svelte: the rules that only target Svelte 5, like [`svelte/no-inspect`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-inspect), are now off if the detected or specified `svelteVersion` is older. [`svelte/no-at-const-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-const-tags) is now only on for Svelte 5.56+, where `{@const}` is legacy syntax