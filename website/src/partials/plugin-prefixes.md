ESLint plugins are registered under a prefix, and a rule name is the prefix plus the rule's own name: [`unicorn/no-null`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-null.md).

Most plugins are registered here under the prefix their own documentation suggests.
The ones in the table below are not: their prefix is shorter, or clearer, or avoids a conflict.

To rename a plugin back, or to rename any other plugin, set [`plugins.<canonical prefix>.prefix`](/concepts/plugins#plugin-prefixes) to the prefix you want.
The canonical prefix is the one in the "Our prefix" column.

:::note
Inside `overrides`, `overridesAny` and `extraConfigs` you still write rules with our prefix, even after a rename.
Rules inside `eslint-disable-*` comments are not renamed for you.
:::
