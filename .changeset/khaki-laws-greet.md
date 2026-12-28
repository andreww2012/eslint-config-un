---
"eslint-config-un": patch
---

packageJson: disabled [`package-json/order-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/order-properties.md) by default if `oxfmt` is installed, because it sorts `package.json` in another order. To keep the rule, set the `order` option
