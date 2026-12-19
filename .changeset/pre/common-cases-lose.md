---
'eslint-config-un': minor
---

Added an experimental `typeInfoRules.experimental.typeAwareCache` option, which makes the ESLint cache (`--cache`) safe to use with the rules that require type information, as the cached result of a file is no longer reused after a change in the files its types depend on
