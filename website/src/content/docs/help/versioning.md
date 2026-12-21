---
title: Versioning policy
description: What counts as a breaking change in eslint-config-un, and what does not.
---

`eslint-config-un` wraps 100+ ESLint plugins and updates them continuously.
To keep major bumps meaningful and rare, we follow standard [SemVer](https://semver.org) with the clarifications below.

## Breaking changes

These changes need a major version:

- Incompatible changes to the options object accepted by `eslintConfig()`: removing or renaming an option, narrowing its type, changing its default value, or adding a required option.
- Removing or renaming a named export or an entry point (`.`, `./snippets`, `./globs`).
- Changing the default prefix of any built-in plugin (for example, `yml` to `yaml`).
- Raising the minimum ESLint or Node.js version.
- A config that was enabled by default becoming disabled by default.
- A plugin moving from a direct dependency to an optional peer dependency.
- Removing or renaming a rule of the built-in `eslint-plugin-un`, `eslint-plugin-un-format` or `eslint-plugin-un-html-scripts`, or changing its default options or schema in an incompatible way.

## Not breaking

These changes can come in any release:

- Changes in lint output, meaning more or fewer errors and warnings.
  This package continuously updates 100+ plugins, many of them optional peer dependencies whose installed version you control.
- Third-party plugin updates absorbed in the same release: added rules, removed rules, schema changes and so on.
- Changes to the shape of the generated ESLint flat config, such as entry names or the order of rules and configs, which are internal details.
- Additive API changes: a widened type, a new optional option, a new named export, a new `eslint-plugin-un` rule.
- Changes to the exported `RuleOptions` type, which is best-effort and informational rather than a stable contract.

## Release cadence

There is no fixed release cadence for major versions: one goes out when enough breaking changes have accumulated.

Non-breaking improvements ship continuously as minor and patch releases of the current stable major.

See the [changelog](https://github.com/andreww2012/eslint-config-un/blob/main/CHANGELOG.md) for what changed in each release.
