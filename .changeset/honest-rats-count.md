---
"eslint-config-un": minor
---

svelte: updated [`eslint-plugin-svelte` from v3.24.1 to v3.26.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.24.1...eslint-plugin-svelte@3.26.0):

- 🟢 enabled the following new rules:
  - [`svelte/no-event-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-event-directive)
  - [`svelte/no-legacy-component-creation`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-legacy-component-creation)
  - [`svelte/no-legacy-slots`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-legacy-slots)
  - [`svelte/no-script-context-module`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-script-context-module)
  - [`svelte/no-svelte-component`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-svelte-component)
  - [`svelte/no-svelte-self`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-svelte-self)
  - [`svelte/prefer-attachments`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-attachments)
- ❓ for Svelte 5.62+, where `class:` directives are deprecated, enabled the new rule [`svelte/no-class-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-class-directive) and disabled the opposite one, [`svelte/prefer-class-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-class-directive)