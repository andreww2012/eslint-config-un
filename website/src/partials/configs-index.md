A Config is a ready set of rules for one tool, language or library.
This page lists all of them, grouped by topic.
Open a Config to see what it does, when it is enabled, its Sub-configs and its options.
New to Configs?
Read [Configs and Sub-configs](/concepts/configs) first.

<details>
<summary>How to read the list</summary>

- **Enabled by default** tells when the Config is on if you don't mention it in the `configs` option.
  "When `x` is installed" means the package is [detected in your project](/concepts/package-detection).
- **`misc-enabled`** marks the Configs that are off by default, but can all be enabled at once with [`defaultConfigsStatus: 'misc-enabled'`](/concepts/configs#changing-many-defaults-at-once).
- **Plugin** is the main ESLint plugin behind the Config, with the prefix its rules have.
  Plugins marked "No install needed" are direct dependencies of this package, so they are installed together with it; the others you [install yourself](/getting-started/installation#plugins-you-install-yourself).

</details>
