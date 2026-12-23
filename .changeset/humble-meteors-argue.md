---
"eslint-config-un": minor
---

An empty array is no longer ignored in the following options:

- jest, vitest: `asyncMatchers: []` now means that no matchers are async in [`jest/valid-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md) and [`vitest/valid-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/valid-expect.md), instead of falling back to `toReject` and `toResolve`
- jsxA11y, astro: `ambiguousWordsForAnchorText: {words: []}` now disables [`jsx-a11y/anchor-ambiguous-text`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/anchor-ambiguous-text.md), instead of falling back to the words the rule has by default
- packageJson: `propertiesAllowedToBeEmpty: []` now means that no properties are allowed to be empty in [`package-json/no-empty-fields`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md), instead of falling back to `files`. The same goes for `{browserslist: false}`