---
"eslint-config-un": patch
---

valibot: updated [`eslint-plugin-valibot` from v1.6.0 to v1.7.1](https://github.com/nimaebra/eslint-plugin-valibot/compare/v1.6.0...v1.7.1):

- [`valibot/no-single-member-union`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-single-member-union.md) rule is no longer turned off by the `noStylisticRules` config, as unwrapping a union can change which values pass the validation
