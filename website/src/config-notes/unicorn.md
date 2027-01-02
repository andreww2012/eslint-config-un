### Rules for other file types

The plugin has rules that work in any file type, and rules for CSS, HTML, JSON, Markdown, TOML and YAML files.
They live in Sub-configs, and each of those is enabled when the Config of that language is enabled.
For example, [`unicorn/yaml`](/configs/unicorn#yaml) is on when the [`yaml`](/configs/yaml) Config is.

### Replaced rules

Three rules of the plugin run our own implementations by default: [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md), [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md) and [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md).
They keep their names.

The replacements don't require copying a new array that nothing else uses, like the result of `.filter()`.
See [Built-in replacements](/guides/replacing-rules#built-in-replacements) for the differences and for how to turn them off.

### Rules that depend on the Node.js version

Some rules only make sense from a certain Node.js version: [`unicorn/prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) needs `^22.16 || >=24`, and [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md), if you turn it on, needs `>=24`.

Whether they are turned off is decided by the `engines.node` field of your `package.json`.
See [Specifying the supported Node.js version](/configs/node#specifying-the-supported-nodejs-version).
