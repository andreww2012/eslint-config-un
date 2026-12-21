### Two React plugins

We lint React code with rules from several plugins.
Two of them, [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) and [`eslint-plugin-react`], implement a number of the same rules.

The `pluginX` option decides which implementation wins:

| Value                | Meaning                                               |
| -------------------- | ----------------------------------------------------- |
| `'prefer'` (default) | Take the `@eslint-react` implementation of such rules |
| `'avoid'`            | Take the [`eslint-plugin-react`] implementation       |
| `'only'`             | Use `@eslint-react` only                              |
| `'never'`            | Use [`eslint-plugin-react`] only                      |

The description of that option below lists every rule the two plugins both implement.

### Rule names

[`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin) is registered under the `eslint-react` prefix, because `react` is already taken by [`eslint-plugin-react`].
You can [rename it](/concepts/plugins#plugin-prefixes), for example to `react-x`.

### Default exports

The [`react/allowDefaultExportsInJsxFiles`](/configs/react#allowdefaultexportsinjsxfiles) Sub-config allows default exports in all JSX files.

[`eslint-plugin-react`]: https://npmx.dev/eslint-plugin-react
