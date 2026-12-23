---
eslint-config-un: minor
---

[**BREAKING**] jsonc: the config is now enabled by default, unless the `json` config is enabled. It is no longer in the group enabled by `defaultConfigsStatus: 'misc-enabled'`, so if you use that group together with the `json` config, enable `jsonc` explicitly to keep it. As a result, unicorn's ⚙️ `json` sub-config is now enabled by default too
