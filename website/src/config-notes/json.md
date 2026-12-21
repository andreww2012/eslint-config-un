### `json` or `jsonc`?

Two Configs lint JSON files, with different plugins:

| Config                    | Plugin                                                               | Default status                        |
| ------------------------- | -------------------------------------------------------------------- | ------------------------------------- |
| `json` (this one)         | [`@eslint/json`](https://npmx.dev/@eslint/json), the official plugin | Disabled                              |
| [`jsonc`](/configs/jsonc) | [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc)        | Disabled, enabled with `misc-enabled` |

Both support JSON, JSONC and JSON5.
