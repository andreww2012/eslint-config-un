### When it is enabled

The Config is enabled when [`typescript`](https://npmx.dev/typescript) is declared in your `package.json`.
Nuxt and Astro starters don't declare it: add [`typescript`](https://npmx.dev/typescript) to `devDependencies`, or `.ts` files fail with `Parsing error: Unexpected token :`.

### Type-aware rules

Rules [requiring type information](https://typescript-eslint.io/rules?=typeInformation) are *enabled* by default, and typed linting [is not free](https://typescript-eslint.io/getting-started/typed-linting#performance), so decide for yourself whether to keep them.

Such rules come not only from [`typescript-eslint`](https://npmx.dev/typescript-eslint) but from many other plugins too.
The [`ts/typeAware`](/configs/ts#typeaware) Sub-config only covers the rules of [`typescript-eslint`](https://npmx.dev/typescript-eslint) itself.
The rules of the other plugins follow the [`typeInfoRules`](/reference/root-options#typeinforules) root option.

Read [Type-aware linting](/guides/type-aware-linting) for the whole picture.

### Things that are easy to miss

- Turning the type-aware rules off does not make linting faster on its own.
  As long as this Config is enabled, the project service is still set up, and that is what takes the time.
  `parserOptions: {projectService: false}` turns it off.
- The ESLint config file itself (`eslint.config.ts`) and the configs of other tools are often not part of any `tsconfig.json`.
  Add them to one, or list them in `allowDefaultProject`.
- The project service only reads files named `tsconfig.json` and the projects they reference.
  A `tsconfig.test.json` covering the `test` directory has to be referenced from a `tsconfig.json`, or be renamed to `test/tsconfig.json`.

```ts
export default eslintConfig({
  configs: {
    ts: {
      // Lint these files with a default project
      allowDefaultProject: ['*.config.ts'],
      configTypeAware: {
        // Leave these files out of type-aware linting
        ignores: ['scripts/one-off/**'],
      },
    },
  },
});
```

### Rule names

The plugin is registered under the `ts` prefix: write [`ts/no-explicit-any`](https://typescript-eslint.io/rules/no-explicit-any), not `@typescript-eslint/no-explicit-any`.
You can [change the prefix back](/concepts/plugins#plugin-prefixes).
