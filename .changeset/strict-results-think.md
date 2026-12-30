---
"eslint-config-un": patch
---

The types of the options of some rules are now more precise. For example, [`jest/no-hooks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-hooks.md) only accepts the names of the existing hooks, `imports` of [`ember/no-deprecated-imports`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-deprecated-imports.md) only accepts the modules the rule knows, and `maxProps` of [`vue/max-props`](https://eslint.vuejs.org/rules/max-props.html) is required
