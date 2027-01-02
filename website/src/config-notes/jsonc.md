### `jsonc` or `json`?

Two Configs lint JSON files, with different plugins:

| Config                  | Plugin                                                               | Default status                    |
| ----------------------- | -------------------------------------------------------------------- | --------------------------------- |
| `jsonc` (this one)      | [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc)        | Enabled, unless `json` is enabled |
| [`json`](/configs/json) | [`@eslint/json`](https://npmx.dev/@eslint/json), the official plugin | Disabled                          |

Both support JSON, JSONC and JSON5.

However, `.json` files are parsed differently.
With `json`, they are parsed as strict JSON, so comments and trailing commas are parsing errors.
The exceptions are `tsconfig.json`, `jsconfig.json` and the files of VS Code and dev containers.
With `jsonc`, both are allowed in all `.json` files.
