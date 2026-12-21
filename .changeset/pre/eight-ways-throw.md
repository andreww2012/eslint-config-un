---
"eslint-config-un": minor
---

unicorn: updated [`eslint-plugin-unicorn` from v80.0.0 to v81.0.2](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v80.0.0...v81.0.2):

- 🟢 enabled [`unicorn/no-adjacent-block-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-adjacent-block-comments.md) rule, also in the ⚙️ `unicorn/css`, ⚙️ `unicorn/json` and ⚙️ `unicorn/soml` sub-configs, added it to the `noStylisticRules` config and ⚠️ disabled autofix for it
- 🟢 enabled [`unicorn/no-caught-error-message-rewrite`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-caught-error-message-rewrite.md) rule
- 🟢 enabled [`unicorn/no-magic-escape-sequences`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-magic-escape-sequences.md) rule and added it to the `noStylisticRules` config
- 🟢 enabled [`unicorn/prefer-map-get`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-map-get.md) rule
- 🟢 enabled [`unicorn/prefer-named-character-references`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-named-character-references.md) rule with the `checkStrings: true` option, also in the ⚙️ `unicorn/css`, ⚙️ `unicorn/html`, ⚙️ `unicorn/json`, ⚙️ `unicorn/markdown`, ⚙️ `unicorn/soml`, ⚙️ `unicorn/toml` and ⚙️ `unicorn/yaml` sub-configs, and added it to the `noStylisticRules` config. Use the new `preferNamedCharacterReferences` option to configure it for all of them at once
- 🟢 enabled [`unicorn/prefer-string-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-coercion.md) rule and added it to the `noStylisticRules` config
- 🔴 not enabled [`unicorn/no-two-element-array-literal-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-two-element-array-literal-loop.md) rule, as such loops avoid duplication
- Re-enabled autofix for [`unicorn/no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md) rule, since it no longer changes the inferred return types and the function `length`
- ⚠️ Disabled the new autofix for [`unicorn/prefer-default-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-default-parameters.md) rule, since it changes the function `length`
