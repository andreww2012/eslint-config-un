### It applies to all files

The Config applies to *all* files, so all your code is treated as Node.js code.
In frontend code, or any other code that does not run in Node.js, this produces false positives.
Narrow the Config down with `files` and `ignores`, or turn it off:

```ts
export default eslintConfig({
  configs: {
    node: {files: ['server/**', 'scripts/**']},
  },
});
```

Vue, Svelte and Astro components are treated as Node.js code too, because many projects render them on the server.

If a file runs both in Node.js and in browsers, keep the Config on for it.
[`node/no-unsupported-features/node-builtins`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unsupported-features/node-builtins.md) may then report browser APIs that Node.js does not fully support, like `localStorage` and `navigator`.
List them in the `noUnsupportedFeaturesIgnores` option:

```ts
export default eslintConfig({
  configs: {
    node: {
      noUnsupportedFeaturesIgnores: {nodeBuiltins: ['localStorage', 'navigator']},
    },
  },
});
```

### Specifying the supported Node.js version

Several rules report based on the range of Node.js versions your code has to support: [`node/no-deprecated-api`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-deprecated-api.md), [`node/no-unsupported-features/*`](https://github.com/eslint-community/eslint-plugin-n/tree/HEAD/docs/rules/no-unsupported-features) and [`node/prefer-node-protocol`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-node-protocol.md).

If that range is not set anywhere, the plugin falls back to `>=16.0.0`, so everything added to Node.js after v16 is reported as unsupported.

The recommended way to specify it is the `engines.node` field of your `package.json`:

```json
{
  "engines": {
    "node": "^22.12.0 || >=24"
  }
}
```

Other rules read this field too, for example [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html).

It is also the *only* place we look at when deciding whether to turn off rules that need a certain Node.js version: [`unicorn/prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) (`>=20.11`) and, if you turn it on, [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md) (`>=24`).
For those we read the `package.json` closest to the [`dirname`](/reference/root-options#dirname) directory, which is [the current working directory](https://nodejs.org/api/process.html#processcwd) by default, not the one closest to each linted file, as the plugin does.

If adding that field is not an option, set the version through the plugin settings.
The version-gated rules above do **not** read it:

```ts
export default eslintConfig({
  plugins: {
    node: {
      settings: {version: '^22.12.0 || >=24'},
    },
  },
});
```

The plugin itself looks for the version in this order:

1. the rule's own `version` option
2. `settings.n`
3. `settings.node`
4. `engines.node`
5. `devEngines.runtime` (the entry with `name: "node"`)
6. `>=16.0.0`

### Libraries

[`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md) and [`node/no-unpublished-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unpublished-require.md) only make sense for published packages, so they are only enabled in `lib` [mode](/reference/root-options#mode).

### Scripts inside HTML files and Astro components

This Config does not lint the scripts inside HTML files and the client-side `<script>` blocks of Astro components, because they run in browsers.
See [`htmlScripts`](/configs/html-scripts) for the former.
