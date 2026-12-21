### Rule names

The Config uses [`eslint-plugin-import-x`](https://npmx.dev/eslint-plugin-import-x), registered under the `import` prefix: write [`import/order`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/order.md), not `import-x/order`.

### Allowing default exports in more files

The [`import/allowDefaultExport`](/configs/import#allowdefaultexport) Sub-config allows `export default` in config files, dotfiles and Storybook stories.
To add your own patterns to that list, and not replace it, use the function form of `files`:

```ts
export default eslintConfig({
  configs: {
    import: {
      configAllowDefaultExport: {
        files: ({filesDefault}) => [...filesDefault, 'src/pages/**'],
      },
    },
  },
});
```

### Checking the declared dependencies in a monorepo

[`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md), configured by the `extraneousDependenciesCheck` option, only reads the `package.json` closest to the linted file.
In a monorepo this means the dev tooling installed at the root is reported as undeclared inside workspace packages.

The `packageDir` sub-option lists the directories to read `package.json` from instead.
See [Monorepos](/guides/monorepos#checking-the-declared-dependencies) for an example.

### Libraries

In `lib` [mode](/reference/root-options#mode), importing from `devDependencies` is forbidden by [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md).

### Faster rules

The [`useImportIntegrity`](/guides/replacing-rules#faster-import-rules) root option replaces the implementations of a few rules of this plugin with faster ones, keeping the rule names.
