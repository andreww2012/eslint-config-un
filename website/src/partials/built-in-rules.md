`eslint-config-un` comes with three plugins of its own.
Their rules are not present in any other plugin.

| Plugin                          | Prefix         | Config                                 |
| ------------------------------- | -------------- | -------------------------------------- |
| `eslint-plugin-un`              | `un`           | [`un`](/configs/un)                    |
| `eslint-plugin-un-format`       | `format`       | [`format`](/configs/format)            |
| `eslint-plugin-un-html-scripts` | `html-scripts` | [`htmlScripts`](/configs/html-scripts) |

You configure these rules like any other: through `overrides` of their Config, or in [`extraConfigs`](/guides/custom-flat-configs).

Removing or renaming one of these rules, or changing its options in an incompatible way, is a breaking change, see the [versioning policy](/help/versioning).
