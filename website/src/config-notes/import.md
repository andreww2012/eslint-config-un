### Rule names

The Config uses [`eslint-plugin-import-x`](https://npmx.dev/eslint-plugin-import-x), registered under the `import` prefix: write [`import/order`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/order.md), not `import-x/order`.

### Allowing default exports in more files

The [`import/allowDefaultExport`](/configs/import#allowdefaultexport) Sub-config allows `export default` in config files, dotfiles, Storybook stories, and some files of VitePress, React Router and Remix.
Your own patterns are added to that list.
For example, the entry file of a Cloudflare Worker or an Obsidian plugin must have a default export too, but it can have any name:

```ts
export default eslintConfig({
  configs: {
    import: {
      configAllowDefaultExport: {
        files: ['src/worker.ts'],
      },
    },
  },
});
```

To replace the list, use the function form of `files`.

### Checking the declared dependencies in a monorepo

[`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md), configured by the `extraneousDependenciesCheck` option, only reads the `package.json` closest to the linted file.
In a monorepo this means the dev tooling installed at the root is reported as undeclared inside workspace packages.

The `packageDir` sub-option lists the directories to read `package.json` from instead.
See [Monorepos](/guides/monorepos#checking-the-declared-dependencies) for an example.

### Libraries

In `lib` [mode](/reference/root-options#mode), importing from `devDependencies` is forbidden by [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md).

### Faster rules

The [`useImportIntegrity`](/guides/replacing-rules#faster-import-rules) root option replaces the implementations of a few rules of this plugin with faster ones, keeping the rule names.
