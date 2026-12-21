### What it does

The Config disables the rules that are unnecessary or might conflict with [Prettier](https://prettier.io).
[oxfmt](https://oxc.rs/docs/guide/usage/formatter) follows Prettier's output, so the same rules conflict with it too.

It replaces [`eslint-config-prettier`](https://npmx.dev/eslint-config-prettier): the rule list is kept in this package, checked against what Prettier does today, and it respects [plugin prefix renames](/concepts/plugins#plugin-prefixes).

It is always placed at the very end of the generated config, after your [`extraConfigs`](/guides/custom-flat-configs#where-your-configs-end-up).

### Language groups

Rules are grouped by the language Prettier formats.
The groups `js`, `vue`, `json`, `yaml`, `markdown` and `html` are always applied.
The groups `svelte`, `astro` and `toml` are applied only if the matching Prettier plugin is installed.

Read [Prettier and oxfmt](/guides/prettier-and-oxfmt) for the conditions, examples and the oxfmt specifics.
