---
"eslint-config-un": patch
---

react: the problems with keys are no longer reported twice when `pluginX` is `prefer` (default) or `only`, and [`react/jsx-key`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-key.md) now reports them when it is `avoid` or `never`. If `configReactX` is `false`, set `pluginX` to `avoid` or `never` to keep these reports
