### Before linting

Generate the types of your project before linting, as `astro sync` does.
Without them, [type-aware rules](/guides/type-aware-linting) see much of your code as `any`.

Astro starters don't declare [`typescript`](https://npmx.dev/typescript), so add it to `devDependencies` to get the [`ts`](/configs/ts) Config enabled.

### Accessibility rules

The accessibility rules of the plugin live in the [`astro/jsxA11y`](/configs/astro#jsxa11y) Sub-config.
It is enabled when [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y) or [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x) can be loaded.
