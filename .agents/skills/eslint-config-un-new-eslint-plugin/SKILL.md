---
name: eslint-config-un-new-eslint-plugin
description: Adding support for a new ESLint plugin for eslint-config-un
---

<!-- eslint-disable markdown-preferences/heading-casing -- Rule is not ideal -->

## Intro

CRITICAL: when you're uncertain when making a decision, it's always better to ask than make a questionable assumption.

The scripts this guide tells you to run are `package.json` scripts.

## Guide

### Step 0: installation

When you are asked to support a new ESLint plugin, you need to first check if it is already installed.
If not, you need to decide whether it should be strongly associated with:

- A new Config like most of the existing plugins do.
  Example: `eslint-plugin-jsdoc` is associated with the `jsdoc` Config;
- An existing Config, usually in the form of a Sub-config.
  Example: `@intlify/eslint-plugin-vue-i18n` is associated with the `vue` Config as the `vue-i18n` Sub-config;
- Something else entirely (rare and should be discussed further).

The plugin likely needs to be added to `peerDependencies`, `peerDependenciesMeta` and `devDependencies` of `package.json` like most of the existing plugins.
The most important criterion of inclusion in regular `dependencies` is popularity: that plugin should be popular enough that it would create friction for most users if they had to install it themselves.
But we believe all the popular plugins are already supported.

### Step 1: Adding plugin loader and choosing prefix

Add a plugin loader [here](../../../src/loaders/plugins.ts), maintaining the alphabetical order.
The plugin prefix should be the one that the plugin developer recommends in the docs.

Make sure to read the plugin docs.
Common documentation locations are:

- Bundled `README.md`;
- Repo likely specified in `repository` field of the plugin's `package.json`;
- Website specified in `homepage` field.

ONLY IF the plugin type does not satisfy the expected plugin type (check TS errors in this file), add `satisfies Promise<EslintPlugin> (as unknown) as Promise<EslintPlugin>` and then put `// @ts-expect-error Types mismatch` directive before the line on which the error occurs.

### Step 1*: Adding other loaders

Sometimes the plugin requires parser/processor/etc. for its rules to work.
If you installed new packages for that, make sure to add them to `src/loaders/{parsers,packages}.ts`, following the same algorithm.

### Step 2: Updating generated artifacts

For every new plugin, create `src/plugins/<plugin prefix>.ts` with `configs` and an empty `rules` object first, otherwise the next command fails.

Then run the `prep` script.
It generates two kinds of artifacts:

- The plugin rules' types: its output gives you the exact rules that this plugin provides;
- Final Config types and JSDoc for them and other technical artifacts.

You will run this command again after writing the Config file for the second item.

### Step 3: Config file

#### Step 3.1: Choosing Config name

You need to come up with a name for the new Config.

It should be descriptive and concise, ideally very close to the plugin name.
It should not include generic words like "eslint", "plugin", or contain other irrelevant words (for example, a company name that maintains the plugin and publishes it under their npm scope).
The rule of thumb: just by looking at the Config name, most of the users should be able to unmistakably guess which plugin it is associated with.

#### Step 3.2: Creating Config file

Create a new Config file in `src/configs/` if it should have one.
The general file structure can be inferred from the `eslint-config-un new config` snippet in `.vscode/snippets.code-snippets` or from the existing Config files.

### Step 4: Config file content

#### Step 4.1: Config options

This file should export `<ConfigName>EslintConfigOptions<ExtraPlugins extends ExtraPluginsType = never>` interface extending `UnFlatConfigEntryBase<ExtraPlugins, '<plugin prefix>'>`.
This type includes all the Config's custom options.
The order of the options is as follows (all are optional):

- `configXxx`: sub-configs.
  Should have the type of `boolean | UnFlatConfigEntryBase<ExtraPlugins, '<plugin prefix>'> & { /* optional custom options */}`.
- All the other custom options.

You may only *suggest* implementing some custom options at the end.

If the plugin accepts any, export a `<PluginName>PluginSettings` type from the Config file, register it in `src/config-un/plugin-settings.ts` under the canonical plugin prefix, and read it in the Config body with `context.getPluginSettings('<plugin prefix>')`.
The type should preferably be imported from the plugin itself, but most of the plugins don't export it, so it should be constructed manually from the docs/source code.

DO NOT assign `files` or `ignores` to the options - this is needed in exceptional cases (for example, if the resolved `files` array is used in another config) and ruins `filesDefault` logic!

The interface MUST carry a JSDoc comment, which will become the Config's public documentation.
It should only include:

- Short config description;
- Default Config `files` (must match the `filesDefault` passed to the main `addConfig` call).

#### Step 4.2: Config manifest

The second argument of `defineUnConfig` describes everything the generator needs.
The most important property is `enabledBy`, defining the conditions under which this Config is enabled by default, or declaring the enablement unconditionally using a boolean literal (`true` if omitted).
All of its properties are optional, and a manifest that would only set `enabledBy` to a boolean must be replaced with that boolean.
Every package named in `enabledBy` must be listed in `PACKAGES_TO_GET_INFO_FOR` in `src/constants.ts`, otherwise it will not type check.

#### Step 4.3: Rules

Initially, there will likely be a single config builder instance with a single ESLint config, which should include all the plugin *non-deprecated* rules.

If different rules should be applied to different file types, you likely need to create sub-config(s) generating the respective configs.

After every `addRule` statement, we annotate the rule with:

- `@since` custom JSDoc tag.
  It signifies the first version of the plugin in which this rule appeared.
  You can find this out from the output of the `rules-finder` script, which takes the full plugin package name.
- Emojis like `🟢`, `🟡`, etc.
  They signify if the rule is included in one of the main rule presets, usually named "recommended", "strict", "stylistic", etc.
  You can find more information on presets in the plugin docs and/or by directly inspecting the plugin object, specifically `configs` property.
  There should be no spaces between consecutive emojis.
  Most often used emojis:
  - 🟢 - in `recommended`
  - 🟡 - in `recommended` (warns)
  - 🎨 - in `stylistic`
  - 🔴 - NOT in `recommended`

  This is not strict and may vary from plugin to plugin.
  See the examples at `src/configs/package-json.ts`, `src/configs/jsdoc.ts`, `src/configs/e18e.ts`, etc, if needed.
  IMPORTANT: `🟢`/`🟡` and `🔴` are **mutually exclusive**: pick one system based on which is the minority.
  Every emoji used in annotations must appear in the legend section.

#### Step 4.4: Plugin metadata file

Fill in `src/plugins/<plugin prefix>.ts`, which holds what we know about the plugin and each of its rules.
Read `src/plugins/shared.ts` for the contract, and `src/plugins/unicorn.ts` (or any other plugin file) for a file exercising most of it.

Run the `type-info-rules` script with `--plugin <plugin prefix>` to find out which rules consume TypeScript type information, and fill in `requiresTypeInfo` from what it reports.
Do not copy the report blindly.
Open the plugin source and confirm every rule it names, because the script cannot prove every case.
If you decide a reported rule does not count, write `requiresTypeInfo: [false, '<why>']` so that the next run stops reporting it.

Run the `oxlint-rules` script to find the rules that fail or report differently in oxlint, and record the confirmed ones with `disableInOxlint`.
It can't find the rules that report more without type information: record one with `'typedFiles'` when oxlint reports in our own code what ESLint does not.
The `check:oxlint-rules` script fails for a recorded rule that lints the fixtures in oxlint as in ESLint: add code the rule goes wrong on to `FIXTURE_FILES_FOR_RULES_DISABLED_IN_OXLINT` in `scripts/src/oxlint/fixtures.ts`, or drop the trait if the rule works in oxlint now.
If oxlint has its own versions of the rules of the plugin, set `oxlintNativePlugin` to the name of that oxlint plugin.

Set `gitTag` from the tags the plugin's repo really has.
You may list all of them with `git ls-remote --tags --refs <repo URL>`, because the GitHub tags API returns one page at a time, and in a monorepo its first page may hold only the tags of other packages.

Two judgment calls the contract cannot spell out:

- `stylistic`: after fixing the issue reported by the rule, the logic of the program should not change in any way.
  IMPORTANT semi-exception: rules dictating naming patterns should not be considered stylistic, as sometimes identifiers and other names may affect runtime.
- `disableInCodeBlocks`: for rules that realistically fire on natural snippets and whose value doesn't carry over to them, since a snippet is never run, type-checked or maintained as part of a codebase.
  That is, they guard how code behaves when it runs (`runtimeOnly`), require strict or explicit types (`typeStrictness`), guard how a codebase is organized or a project's own conventions (`tooStrict`), depend on context a snippet lacks (imports, the file name, declarations elsewhere, the rest of a Markdown document: `fragment`), flag what examples do on purpose (placeholders, unused values, alternatives in one block), or only concern performance.
  Rules about how code reads (formatting, ordering, naming, readability limits like `complexity`) and rules catching a mistake visible in the snippet itself stay enabled.
  Rules that throw without type information are disabled there automatically, because type information is not available there, so the `prep` script rejects an entry on them.

### Step 5: Documentation

The page of a new Config is generated from the JSDoc of its options, so make that JSDoc complete.
Add the Config to a category of the catalog in the `website` directory: the site build fails for a Config missing there.
Do NOT add a config logo if it doesn't exist.

### Step 6: Testing

Run the `prep` script first: it validates the manifest and will name the exact problem if there is one.

Then ensure there are no TypeScript/ESLint/oxfmt/knip/... errors.
Run the `check` script, or run the individual scripts separately if one of them prevents the chain from completing: `ts`, `eslint` (pass it the changed files), `format`, `knip`, `check:spelling`.
IMPORTANT: ignore errors in files you haven't modified!

Write tests for the new Config following [`eslint-config-un-config-tests`](../eslint-config-un-config-tests/SKILL.md) instructions.
Ensure the coverage of the new Config satisfies the numbers outlined in the aforementioned skill.
IMPORTANT: code within `enableConfigTesterForPlugin` options should be skipped for coverage using `v8 ignore` comments; see `src/configs/svelte.ts` and `src/configs/react.ts` for examples.

Adding a Config changes the resolved cascade order, so `test/config-gen/cascade-order.spec.ts` will fail.
Confirm the new entries appear where you expect, then update the snapshot by running the `t` script with `run test/config-gen/cascade-order.spec.ts -u`.

### Step 7: Changelog

Create a new changelog entry in `.changeset` directory.
It should be named following `human-id` naming convention: <https://raw.githubusercontent.com/RienNeVaPlus/human-id/3cd6519a9b0acf35ce8d9ce0d0e7231708381598/index.ts>
Add this to the start of the file:

```md
---
'eslint-config-un': minor
---
```

Then use the following template for the description (put a blank line after the frontmatter and IGNORE ALL THE COMMENTS in the following snippet for the actual description):

```md
Added a new config `<configName>` which uses [`<pluginName>`](https://npmx.dev/<pluginName>),

<!-- Use one of the options below (without actually creating any line breaks! don't forget emojis!): -->

✅ enabled by default
❓ enabled if `<package-name-1>` or `<package-name-2>` package is installed
❓ enabled if `defaultConfigsStatus` is set to `misc-enabled`
❓ enabled if <custom condition>
❌ disabled by default
<enabled/disabled> by default
```
