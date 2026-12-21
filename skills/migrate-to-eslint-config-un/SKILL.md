---
name: migrate-to-eslint-config-un
description: Migrate a project's existing ESLint setup to eslint-config-un in reviewable steps. Use when asked to adopt, switch to or migrate to eslint-config-un.
---

# Migrating a project to `eslint-config-un`

The migration is a sequence of **checkpoints**.
Each checkpoint leaves the project in a working state that a human can review on its own.
Finish a checkpoint, record it the way the user chose, and only then start the next one.

Two sources describe the options of `eslint-config-un`:

- the documentation at <https://eslint-config-un.dev>;
- the JSDoc in the type declarations of the installed package, which always matches the installed version.

When this skill and one of them disagree, they win.

## Before the first checkpoint

1. Read the supported versions from the registry: the `engines.node` and `peerDependencies.eslint` fields of `eslint-config-un`.
   If the project's ESLint major is older than the supported one, stop here and tell the user: upgrading ESLint is a migration of its own and has to be finished first.
2. Start from a clean working tree.
3. Ask the user how to record a checkpoint: a commit per checkpoint on a new branch, or a stop for their review after each one.
4. Record the **baseline**: run the project's lint, test, typecheck and format commands, and keep their results.
   Later checkpoints are compared with it.

Done when the versions are supported, the tree is clean, the user has answered, and the baseline is recorded.

## Checkpoint 1: inventory

Write the inventory down in your reply to the user.
Change no files in this checkpoint.

- **Config sources**: `eslint.config.*`, `.eslintrc*`, the `eslintConfig` field of `package.json`, `.eslintignore`, and nested config files in subdirectories.
- **Dependencies**: `eslint` itself and everything related to it in every `package.json` of the workspace: plugins, parsers, shareable configs, `typescript-eslint`, `globals`, `eslint-config-prettier` and the like.
- **Decisions**: everything the project chose on purpose.
  These are rules turned on, turned off or given options, per-file overrides, ignores, globals, plugin settings, parser options, processors and local rules.
  A value that only comes from a preset the project extends is a default, not a decision.
- **Lint commands**: scripts in `package.json`, CI workflows, git hooks, and ESLint settings in the editor config.

Done when every line of every config source is covered by a decision in the inventory, or marked as a default.

## Checkpoint 2: dependencies

1. Remove **every** dependency from the inventory with the project's package manager.
   `eslint-config-un` has to resolve the plugin versions it expects, and leftovers cause problems that are hard to debug.
2. Install `eslint-config-un` and the latest `eslint` as dev dependencies.
3. Install `jiti` too if the config file will be a TypeScript one, which is the recommended choice.

Done when no ESLint-related dependency other than these is left in any `package.json` of the workspace.

## Checkpoint 3: the new config

1. Create `eslint.config.ts` that exports the result of `eslintConfig()`, and delete every old config source.
   If the user wants to stay with JavaScript, start the file with `// @ts-check`.
2. Port every decision from the inventory, following [`porting.md`](./porting.md).
   Port decisions only: defaults come from `eslint-config-un` now.
3. Run ESLint without `--fix` until it gets past the loading stage:
   - **A list of packages to install.**
     A Config that needs a plugin is enabled.
     Install the plugin if the project uses that tool, and disable the Config if it does not.
     Ask the user when you cannot tell.
   - **`Definition for rule '<name>' was not found`.**
     An `eslint-disable` comment uses a plugin prefix that changed.
     Rename the rule in the comment, see the prefix section of [`porting.md`](./porting.md).
4. Update the lint commands from the inventory where they pass options that no longer apply.

Done when ESLint prints lint reports and no loading errors, and every decision of the inventory is either ported or dropped with a reason you can state.

## Checkpoint 4: stylistic reports

Stylistic rules are the ones whose fixes never change how the code works, so they are safe to fix in bulk.

1. Enable the stylistic rules only:

   ```ts
   export default eslintConfig({
     configs: {
       noStylisticRules: {
         enableRules: {rules: true, disableAllOtherRules: true},
       },
     },
   });
   ```

2. Run ESLint with `--fix --fix-type problem,suggestion,layout`.
   Leaving out the `directive` fix type keeps the `eslint-disable` comments that only look unused in this mode.
3. Read the whole diff, then fix the remaining reports by hand.

Done when ESLint reports nothing in this mode, and the test and typecheck results match the baseline.

## Checkpoint 5: all other reports

1. Replace the value of `noStylisticRules` with `true`, which turns the stylistic rules off.
2. Run ESLint without `--fix`.
   Fixes of these rules can change behavior, so every change in this checkpoint is made by hand.
3. Group the reports by rule and show the user a table: the rule, the number of reports, one example, and the action you propose.
   The actions are: fix the code, change the rule options, limit the rule to some files, or turn the rule off.
4. Wait for the user's decision on every rule whose action is not "fix the code", then apply the decisions.

Cases that come up often:

- TypeScript files outside of any `tsconfig.json`: list them in the `allowDefaultProject` option of the `ts` Config, or leave them out of type-aware linting with the `ignores` of its `typeAware` Sub-config.
- Code blocks in Markdown that fail to parse: put `<!-- eslint-skip -->` before the block.
- `eslint-disable` comments reported as unused: delete them.
- Node.js rules reported in code that does not run in Node.js: narrow the `files` of the `node` Config.

Done when ESLint reports no errors in this mode, every remaining warning is one the user accepted, and the test and typecheck results match the baseline.

## Checkpoint 6: finish

1. Remove the `noStylisticRules` entry.
2. Run every lint command from the inventory the way the project runs it.
3. Run the test, typecheck and format commands, and compare all results with the baseline.
4. Report to the user: the Configs you disabled, the rules you turned off or reconfigured and why, the decisions you dropped, and anything they should check by hand.

Done when every lint command passes and the report is delivered.

## Rules for every checkpoint

- A report goes away through a code fix or through a decision in the config.
  An `eslint-disable` comment is for a single exception, and it states its reason.
- A change that can alter runtime behavior is made by hand and covered by the project's tests.
- Something the old setup did that `eslint-config-un` cannot do is reported to the user, not silently dropped.
