---
name: eslint-config-un-update-dependencies
description: Updating dependencies of eslint-config-un
---

Things to keep in mind when you're asked to update all dependencies:

- "Dependencies" are only this package's npm dependencies - leave dependencies of any other kind (like GitHub Actions) untouched;
- Ignore the release date cooldown, but pay more attention to the packages that break this period primarily from the security standpoint;
- Update them in this order: prod, required peer, optional peer, dev.
  Within these groups, start with ESLint related ones - usually those are plugins;
- Group updates when appropriate - for example, update all `@html-eslint/*` packages in a single commit;
- Keep in mind that new versions may be released during the update session - the list of available updates should be empty in the end;
- With any update, cleanup related `pnpm-workspace.yaml` fields and even unrelated items in `minimumReleaseAgeExclude`.

After updating ESLint plugins, run the `prep` and then the `rule-first-versions` script, which records when the new rules were added.
If a plugin has both new and removed rules, it needs to know which of them were renamed: find that out from the changelog, never guess.

After updating ESLint plugins, end your report with every rule decision, grouped by plugin, like rules enabled/disabled, removed or renamed rules, changed severities, options or plugin metadata, etc.

In changesets, never mention that a rule started or stopped requiring type information.