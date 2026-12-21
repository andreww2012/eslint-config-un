### When to use it

This Config is useful when adopting `eslint-config-un` in an existing project.
With it you can deal with the stylistic reports and with all the others separately.

A rule counts as stylistic if fixing what it reports never changes how the code works.

### Turn the stylistic rules off

```ts
export default eslintConfig({
  configs: {
    noStylisticRules: true,
  },
});
```

### Turn on the stylistic rules only

The opposite is possible too: enable the stylistic rules and disable all the others.
This is handy for fixing the style in one go:

```ts
export default eslintConfig({
  configs: {
    noStylisticRules: {
      enableRules: {
        rules: true,
        disableAllOtherRules: true,
      },
    },
  },
});
```

Then run ESLint with `--fix --fix-type problem,suggestion,layout`.

The [migration guide](/getting-started/migration#deal-with-the-reports) shows where both steps fit.

### Order

The Config is always placed at the very end of the generated config, after your [`extraConfigs`](/guides/custom-flat-configs#where-your-configs-end-up).
