### Everything is off by default

Even when this Config is enabled, all of its rules and Sub-configs are *off* by default.
There is one Sub-config per `sort-*` rule, for example [`perfectionist/sortObjects`](/configs/perfectionist#sortobjects) for [`perfectionist/sort-objects`](https://perfectionist.dev/rules/sort-objects).

Turn on only what you need:

```ts
export default eslintConfig({
  configs: {
    perfectionist: {
      configSortObjects: true,
      configSortImports: {
        files: ['src/**'],
      },
    },
  },
});
```

To turn all the rules on, either set every Sub-config to `true`, or use this shorthand:

```ts
export default eslintConfig({
  configs: {
    perfectionist: {
      forceSeverity: 'error',
    },
  },
});
```

### Sorting only some files

A common use is sorting one big list and nothing else:

```ts
export default eslintConfig({
  configs: {
    perfectionist: {
      files: ['src/big-list-of-something.ts'],
      overrides: {
        'perfectionist/sort-objects': 2,
      },
    },
  },
});
```
