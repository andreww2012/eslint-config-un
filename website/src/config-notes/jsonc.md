### `jsonc` or `json`?

Two Configs lint JSON files, with different plugins:

| Config                  | Plugin                                                               | Default status                        |
| ----------------------- | -------------------------------------------------------------------- | ------------------------------------- |
| `jsonc` (this one)      | [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc)        | Disabled, enabled with `misc-enabled` |
| [`json`](/configs/json) | [`@eslint/json`](https://npmx.dev/@eslint/json), the official plugin | Disabled                              |

Both support JSON, JSONC and JSON5.
