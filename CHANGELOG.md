## 1.1.0

### Minor Changes

- [`c24067d`](https://github.com/andreww2012/eslint-config-un/commit/c24067d233be8c5947d1d53800f0ac49d55489d9) - valibot: updated [`eslint-plugin-valibot` from v1.7.2 to v1.9.0](https://github.com/nimaebra/eslint-plugin-valibot/compare/v1.7.2...v1.9.0):
  
  - 🟢 enabled the following new rules:
    - [`valibot/no-duplicate-schema-options`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-duplicate-schema-options.md)
    - [`valibot/no-empty-custom-schema`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-empty-custom-schema.md)
    - [`valibot/no-invalid-variant-option`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-invalid-variant-option.md)
    - [`valibot/no-piped-entries-spread`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-piped-entries-spread.md)
    - [`valibot/no-raw-check-without-add-issue`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-raw-check-without-add-issue.md)
    - [`valibot/no-stateful-regex`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-stateful-regex.md)
    - [`valibot/no-uncalled-valibot-api`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-uncalled-valibot-api.md)
    - [`valibot/no-unreachable-union-member`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-unreachable-union-member.md)
    - [`valibot/prefer-strict-tuple-over-array-length`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/prefer-strict-tuple-over-array-length.md)

- [`1b6f04e`](https://github.com/andreww2012/eslint-config-un/commit/1b6f04e7558792d548a6ebd63dd43c267c15b821) - jsdoc: updated [`eslint-plugin-jsdoc` from v65.10.0 to v65.12.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.10.0...v65.12.1):
  
  - [`jsdoc/check-param-names`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-param-names.md) and [`jsdoc/check-property-names`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-property-names.md) rules now report parameters and properties of a primitive type, like `string`, if their own properties are documented too

- [`64cf640`](https://github.com/andreww2012/eslint-config-un/commit/64cf640c55a0cb9b873b2a753273babe31cfbd1e) - svelte: updated [`eslint-plugin-svelte` from v3.24.1 to v3.26.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.24.1...eslint-plugin-svelte@3.26.0):
  
  - ❓ enabled the following new rules for Svelte 5+:
    - [`svelte/no-event-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-event-directive)
    - [`svelte/no-legacy-component-creation`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-legacy-component-creation)
    - [`svelte/no-legacy-slots`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-legacy-slots)
    - [`svelte/no-script-context-module`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-script-context-module)
    - [`svelte/no-svelte-component`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-svelte-component)
    - [`svelte/no-svelte-self`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-svelte-self)
  - ❓ for Svelte 5.62+, where actions and `class:` directives are deprecated:
    - enabled the new rules [`svelte/no-class-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-class-directive) and [`svelte/prefer-attachments`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-attachments)
    - disabled [`svelte/prefer-class-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-class-directive), the opposite of [`svelte/no-class-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-class-directive)

- [`12e2d8e`](https://github.com/andreww2012/eslint-config-un/commit/12e2d8e923a030e225863aa53c7e474ba8465fc1) - ts: updated [`typescript-eslint` from v8.77.0 to v8.79.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.77.0...v8.79.0):
  
  - 🟢 enabled [`ts/no-misleading-return-type`](https://typescript-eslint.io/rules/no-misleading-return-type) rule
  - 🟢 enabled [`ts/no-unnecessary-type-annotations`](https://typescript-eslint.io/rules/no-unnecessary-type-annotations) rule
  - 🟢 enabled [`ts/no-unsafe-never`](https://typescript-eslint.io/rules/no-unsafe-never) rule
  - 🟢 enabled [`ts/restrict-comparison-operands`](https://typescript-eslint.io/rules/restrict-comparison-operands) rule
  - 🔴 not enabled [`ts/prefer-at`](https://typescript-eslint.io/rules/prefer-at) rule, as [`unicorn/prefer-at`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-at.md) covers it
  - 🔴 not enabled [`ts/require-types-exports`](https://typescript-eslint.io/rules/require-types-exports) rule, as it is still experimental

- [`bdae913`](https://github.com/andreww2012/eslint-config-un/commit/bdae91387a903ef22b3a99d87b435b02941ceeca) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.108.9 to v5.109.0](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.108.9...@tanstack/eslint-plugin-query@5.109.0):
  
  - 🟢 enabled [`tanstack-query/no-unfiltered-cache-subscribe`](https://tanstack.com/query/latest/docs/eslint/no-unfiltered-cache-subscribe) rule

### Patch Changes

- [`ebbe312`](https://github.com/andreww2012/eslint-config-un/commit/ebbe31278ddf98b89e9658d6dbf94040f3272fea) - angular: updated [`@angular-eslint/{eslint-plugin,eslint-plugin-template,template-parser}` from v22.9.0 to v22.9.1](https://github.com/angular-eslint/angular-eslint/compare/v22.9.0...v22.9.1)

- [`977cde3`](https://github.com/andreww2012/eslint-config-un/commit/977cde3de0b7a35cbb7fc557fd884eb807e82e73) - mobx: updated [`eslint-plugin-mobx` from v1.0.0 to v1.0.2](https://github.com/mobxjs/mobx/compare/eslint-plugin-mobx@1.0.0...eslint-plugin-mobx@1.0.2)

- [`4a9e61b`](https://github.com/andreww2012/eslint-config-un/commit/4a9e61b34eca443d4fe71a8c87943e579f8879f4) - postgresql: updated [`eslint-plugin-postgresql` from v0.31.0 to v0.32.1](https://github.com/baseballyama/eslint-plugin-postgresql/compare/v0.31.0...v0.32.1)

- [`cdc581c`](https://github.com/andreww2012/eslint-config-un/commit/cdc581cca0cb0e4f16ac9a86e75accebce92256d) - packageJson: updated [`eslint-plugin-package-json` from v1.15.1 to v1.15.3](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.15.1...v1.15.3)

- [`00255bc`](https://github.com/andreww2012/eslint-config-un/commit/00255bcdad814be22646c9866bf44b5a8895ccad) - expectType: updated [`eslint-plugin-expect-type` from v0.7.3 to v0.8.0](https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type/compare/v0.7.3...v0.8.0)

- [`ab68758`](https://github.com/andreww2012/eslint-config-un/commit/ab68758ebb66ab736d3a1a2d41e7104fbe2382d0) - mdx: updated [`eslint-mdx` from v3.10.2 to v3.10.3](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.10.2...eslint-mdx@3.10.3) and [`eslint-plugin-mdx` from v3.10.2 to v3.10.3](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.10.2...eslint-plugin-mdx@3.10.3)

- [`76c51a4`](https://github.com/andreww2012/eslint-config-un/commit/76c51a47ee0c5e976dfc60ff3245e3c5c99ccc64) - vitest: updated [`@vitest/eslint-plugin` from v1.6.28 to v1.6.30](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.28...v1.6.30)

- [`183b69c`](https://github.com/andreww2012/eslint-config-un/commit/183b69c51b048200df74d34c9bed16ee732fcfc0) - import: updated [`eslint-plugin-import-x` from v4.20.4 to v4.20.5](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.20.4...v4.20.5)

- [`c3496f6`](https://github.com/andreww2012/eslint-config-un/commit/c3496f642e295dc65e44db4e8814bd2e542ae4fe) - storybook: updated [`eslint-plugin-storybook` from v11.1.0 to v11.1.2](https://github.com/storybookjs/storybook/compare/v11.1.0...v11.1.2)

- [`33d2388`](https://github.com/andreww2012/eslint-config-un/commit/33d2388fb8213cb91e8967492ee62a8b3811da64) - jest: updated [`eslint-plugin-jest` from v29.18.3 to v29.19.0](https://github.com/jest-community/eslint-plugin-jest/compare/v29.18.3...v29.19.0)

- [`f8dab13`](https://github.com/andreww2012/eslint-config-un/commit/f8dab13d86947624e2554d59e91fa4b5ca22e9e5) - erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.7.3 to v0.8.0](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.7.3...0.8.0)

- [`98a8cfc`](https://github.com/andreww2012/eslint-config-un/commit/98a8cfc0d46f715ed5d5590b2d02ab215b4471a3) - mermaid: updated [`@mmd-toolkit/eslint-plugin` from v0.5.1 to v0.5.2](https://github.com/mmd-toolkit/mmd-toolkit/compare/@mmd-toolkit/eslint-plugin@0.5.1...@mmd-toolkit/eslint-plugin@0.5.2)

- [`6180e67`](https://github.com/andreww2012/eslint-config-un/commit/6180e6729d1d3b41c8ebf1e3d6f82d4c7f04141b) - testingLibrary: updated [`eslint-plugin-testing-library` from v7.16.3 to v7.16.4](https://github.com/testing-library/eslint-plugin-testing-library/compare/v7.16.3...v7.16.4)

- [`070b143`](https://github.com/andreww2012/eslint-config-un/commit/070b1439a84e2ec04596459168d1e4f1682d7fbc) - remotion: updated [`@remotion/eslint-plugin` from v4.0.551 to v4.0.553](https://github.com/remotion-dev/remotion/compare/v4.0.551...v4.0.553)

- [`1b49656`](https://github.com/andreww2012/eslint-config-un/commit/1b496566a4b55c16b9ee9f071a9c2c47c0f8794b) - zod:
  
  - updated [`eslint-plugin-zod` from v5.6.2 to v5.6.4](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.6.2...eslint-plugin-zod@5.6.4)
  - updated [`eslint-plugin-zod-mini` from v2.5.2 to v2.5.4](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.5.2...eslint-plugin-zod-mini@2.5.4)
  - updated [`eslint-plugin-zod-core` from v2.3.2 to v2.3.4](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.3.2...eslint-plugin-zod-core@2.3.4)

- [#135](https://github.com/andreww2012/eslint-config-un/pull/135) [`8dd6d58`](https://github.com/andreww2012/eslint-config-un/commit/8dd6d589278eeba5b15be4af97343818a1948ce8) - lockfile:
  
  - `yarn.lock` is now parsed as plain text, so:
    - Yarn 1 lockfiles no longer fail with a parsing error;
    - comments in Yarn 2+ lockfiles are no longer reported by [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment);
    - `eslint-disable` comments no longer work inside it
  - `bun.lockb` no longer causes a parsing error when ignored with [`parsing.plain.ignores`](https://eslint-config-un.dev/reference/root-options#parsing)
  - updated [`eslint-parser-plain` from v0.1.1 to v0.1.2](https://github.com/so1ve/eslint-parser-plain/compare/v0.1.1...v0.1.2)

- [`59563a6`](https://github.com/andreww2012/eslint-config-un/commit/59563a6990dde04293845dcac8e14d5d1f02df7f) - svelte: the rules that only target Svelte 5, like [`svelte/no-inspect`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-inspect), are now off if the detected or specified `svelteVersion` is older. [`svelte/no-at-const-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-const-tags) is now only on for Svelte 5.56+, where `{@const}` is legacy syntax

- [`50f452d`](https://github.com/andreww2012/eslint-config-un/commit/50f452db7bb49ff8e457b49741fc92efb01ac15d) - lockfile: `vlt` is now detected as the package manager in use, so [`lockfile/tracked`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/tracked.md) rule is enabled for the projects using it

- [`2e3c14a`](https://github.com/andreww2012/eslint-config-un/commit/2e3c14adf1db6ad250584a2109759e371a5ebf31) - jestDom: updated [`eslint-plugin-jest-dom` from v5.12.5 to v5.12.8](https://github.com/testing-library/eslint-plugin-jest-dom/compare/v5.12.5...v5.12.8)

- [`2f408b6`](https://github.com/andreww2012/eslint-config-un/commit/2f408b6ebec867bde8632bc25a6f3f34196d6cc1) - turbo: updated [`eslint-plugin-turbo` from v2.11.17 to v2.11.19](https://github.com/vercel/turborepo/compare/v2.11.17...v2.11.19)

- [`b7683a1`](https://github.com/andreww2012/eslint-config-un/commit/b7683a118eec9cd18b3005ef8d115079117b24df) - formatJs: updated [`eslint-plugin-formatjs` from v8.6.1 to v8.6.2](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.6.1...eslint-plugin-formatjs@8.6.2)

- [`d4d1eff`](https://github.com/andreww2012/eslint-config-un/commit/d4d1effc83ecf056ec0b1e7a57e40ca9a8bd3ffb) - The types of the options of some rules are now more precise. For example, [`jest/no-hooks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-hooks.md) only accepts the names of the existing hooks, `imports` of [`ember/no-deprecated-imports`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-deprecated-imports.md) only accepts the modules the rule knows, and `maxProps` of [`vue/max-props`](https://eslint.vuejs.org/rules/max-props.html) is required

- [`24446cd`](https://github.com/andreww2012/eslint-config-un/commit/24446cd44ff8ea0396cf91e6af8acb6d7d01772f) - safeql: updated [`@ts-safeql/eslint-plugin` from v6.1.0 to v6.2.3](https://github.com/ts-safeql/safeql/compare/@ts-safeql/eslint-plugin@6.1.0...@ts-safeql/eslint-plugin@6.2.3)

- [`388dae3`](https://github.com/andreww2012/eslint-config-un/commit/388dae393dd3133631511845bdd085527bba6ae8) - tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.7.29 to v0.7.34](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.7.29...@tsrx/eslint-plugin@0.7.34)

- [`2520ea6`](https://github.com/andreww2012/eslint-config-un/commit/2520ea68eebdd320ba0e31800ebb19cdce903fc2) - stylistic: updated [`@stylistic/eslint-plugin` from v6.1.1 to v6.1.2](https://github.com/eslint-stylistic/eslint-stylistic/compare/v6.1.1...v6.1.2)

- [`a8a779c`](https://github.com/andreww2012/eslint-config-un/commit/a8a779c85c38985cf99fc952b630ff5197b72896) - perfectionist: updated [`eslint-plugin-perfectionist` from v5.14.0 to v5.15.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.14.0...v5.15.0)

- [`17a797e`](https://github.com/andreww2012/eslint-config-un/commit/17a797ed363f149b7a38adff26982cea3764581b) - markdown: updated [`shiki` from v4.8.2 to v4.8.3](https://github.com/shikijs/shiki/compare/v4.8.2...v4.8.3)

- [`5d756b6`](https://github.com/andreww2012/eslint-config-un/commit/5d756b67bd38c5a38dee6d789db0c3b5266e1d6d) - Improved the detection of editors, which [`environment`](https://eslint-config-un.dev/reference/root-options#environment) option and [`isInEditor()`](https://eslint-config-un.dev/reference/main-entrypoint#isineditor) use: Zed, TextMate and some others are now detected, and the built-in terminals of JetBrains IDEs, Zed, Vim and Emacs no longer count as an editor

## 1.0.0

The first stable release.
This entry lists all the changes since v0.10.0 in one place, without the changes made and undone between the prereleases.

The docs now live at <https://eslint-config-un.dev>.
See the [versioning policy](https://eslint-config-un.dev/help/versioning) for what counts as a breaking change from now on.

### Breaking changes

#### Requirements and installation

- The package is now ESM only
- The supported Node.js versions are now `^22.23.1 || ^24.18.0 || >=26.4.0` (were `^20.10 || >=21.1.0`)
- The supported ESLint versions are now `^10.17.0` (were `^9.15.0`)
- Many plugins are no longer dependencies of this package, but its optional peer dependencies, so you install the ones your enabled Configs need yourself. A message lists the missing or outdated ones with the command to install them. Among the plugins of the existing Configs, these moved: [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin), [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next), [`@vitest/eslint-plugin`](https://npmx.dev/@vitest/eslint-plugin), [`eslint-plugin-astro`](https://npmx.dev/eslint-plugin-astro), [`eslint-plugin-case-police`](https://npmx.dev/eslint-plugin-case-police), [`eslint-plugin-de-morgan`](https://npmx.dev/eslint-plugin-de-morgan), [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x), [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest), [`eslint-plugin-jest-extended`](https://npmx.dev/eslint-plugin-jest-extended), [`eslint-plugin-perfectionist`](https://npmx.dev/eslint-plugin-perfectionist), [`eslint-plugin-pinia`](https://npmx.dev/eslint-plugin-pinia), [`eslint-plugin-prefer-arrow-functions`](https://npmx.dev/eslint-plugin-prefer-arrow-functions), [`eslint-plugin-qwik`](https://npmx.dev/eslint-plugin-qwik), [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react), [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks), [`eslint-plugin-react-refresh`](https://npmx.dev/eslint-plugin-react-refresh), [`eslint-plugin-solid`](https://npmx.dev/eslint-plugin-solid), [`eslint-plugin-sonarjs`](https://npmx.dev/eslint-plugin-sonarjs), [`eslint-plugin-svelte`](https://npmx.dev/eslint-plugin-svelte), [`eslint-plugin-tailwindcss`](https://npmx.dev/eslint-plugin-tailwindcss), [`eslint-plugin-unused-imports`](https://npmx.dev/eslint-plugin-unused-imports), [`eslint-plugin-vue`](https://npmx.dev/eslint-plugin-vue), [`eslint-plugin-vuejs-accessibility`](https://npmx.dev/eslint-plugin-vuejs-accessibility) and the parsers they need. The `angular` Config now uses only the rules of the installed [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin) and [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template) packages
- A package that enables a Config (like `vue` for the `vue` Config) now counts as installed only if a `package.json` (or `deno.json`) of your project declares it, under any name, or a declared package depends on it. So the result no longer depends on the package manager or the `node_modules` layout. See [`packageAliases`](https://eslint-config-un.dev/reference/root-options#packagealiases) for packages declared under another name

#### Root options

- `pluginRenames` was replaced by `plugins.<prefix>.prefix`, and the `settings` options of all the Configs by `plugins.<prefix>.settings` (the ones of the `import` plugin are now in camel case and without the `import-x/` prefix). The new [`plugins`](https://eslint-config-un.dev/reference/root-options#plugins) root option also lets you replace a plugin (`plugins.<prefix>.plugin`) or the implementation of some of its rules (`plugins.<prefix>.replacements`)
- `errorsInsteadOfWarnings` was replaced by [`forceSeverity`](https://eslint-config-un.dev/reference/root-options#forceseverity), which sets the severity of all the enabled rules (also available per Config), and [`noWarnings`](https://eslint-config-un.dev/reference/root-options#nowarnings), which turns all our warnings into errors and forbids the warning severity at the type level
- `overrideIgnores` was replaced by `ignores: {files: [...], override: true}`
- `disablePrettierIncompatibleRules`, which was `true` by default and applied `eslint-config-prettier`, was replaced by the [`noPrettierIncompatibleRules`](https://eslint-config-un.dev/configs/no-prettier-incompatible-rules) Config. It is enabled only when `prettier` or `oxfmt` is installed, so without them the rules conflicting with these formatters now stay on
- `gitignore` now uses [`gitignore-reader-x`](https://npmx.dev/gitignore-reader-x) instead of `eslint-config-flat-gitignore`, and its object form takes the options of the new package. The ignores now match what git ignores and come from every source git reads: nested and parent `.gitignore` files, `.git/info/exclude`, and so on. A `.gitignore` file in the working directory is no longer required
- The default global ignores (`DEFAULT_GLOBAL_IGNORES`) no longer include `**/dist`, but include `**/__snapshots__` and `**/.yarn/{plugins,releases,sdks}`
- The options of a Config are now merged with their default values shallowly instead of deeply
- The rules whose autofix we disable now keep their names, instead of being replaced by `disable-autofix/<rule name>`, so update these names in your `eslint-disable` comments. To disable the autofix of a rule yourself, use [`autofixDisabledGloballyFor`](https://eslint-config-un.dev/reference/root-options#autofixdisabledgloballyfor) or set `disableAutofix: true` in the object form of a rule entry

#### Plugin prefixes

The default prefixes of these plugins were changed, so update the rule names in your options and `eslint-disable` comments.
With [`plugins.<prefix>.prefix`](https://eslint-config-un.dev/concepts/plugins#plugin-prefixes) you can rename a plugin back and keep the comments, but the options still take the new names.

- `@angular-eslint` → `angular`, `@angular-eslint/template` → `angular-template`
- `@eslint-community/eslint-comments` → `eslint-comments`
- `@eslint-react` → `eslint-react`. The plugin itself merged its `@eslint-react/{dom,hooks-extra,naming-convention,web-api}` sub-plugins into the main one, and moved the `@eslint-react/debug` rules to [`eslint-plugin-react-debug`](https://npmx.dev/eslint-plugin-react-debug) (`react-debug` prefix)
- `@html-eslint` → `html`. `eslint-plugin-html`, which had the `html` prefix, was replaced by the built-in `html-scripts` plugin
- `@next/next` → `nextjs`
- `@stylistic` → `stylistic`
- `@typescript-eslint` → `ts`
- `sonarjs` → `sonar`
- `yml` → `yaml`

#### Configs

- `jsInline` was renamed to [`htmlScripts`](https://eslint-config-un.dev/configs/html-scripts), and `eslint-plugin-html` was replaced by the built-in `html-scripts` plugin. Its `html-processor` plugin settings were replaced by the `indent`, `reportBadIndent`, `scriptTags` and `xmlExtensions` options. Each `<script>` tag is now linted as a virtual JS file matched by `GLOB_HTML_SCRIPTS` (not by the HTML file globs), by every Config linting JS files except `node`, `format` and `checkFile`. Classic scripts (the ones without `type="module"`) are parsed as scripts sharing their global variables
- `json` (powered by `eslint-plugin-jsonc`) was renamed to [`jsonc`](https://eslint-config-un.dev/configs/jsonc). It is now enabled by default, unless the new [`json`](https://eslint-config-un.dev/configs/json) Config (powered by `@eslint/json`, disabled by default) is enabled, and it uses the [plugin languages](https://ota-meshi.github.io/eslint-plugin-jsonc/user-guide/#languages) instead of `jsonc-eslint-parser`
- Now disabled by default:
  - `sonar`, which is enabled by `defaultConfigsStatus: 'misc-enabled'`, because its plugin depends on `typescript`, which enabled the `ts` Config in the projects not using TypeScript
  - `unusedImports`
  - `tailwind`, replaced by the new [`betterTailwind`](https://eslint-config-un.dev/configs/better-tailwind) Config, which is enabled when `tailwindcss` is installed
- Now enabled by default: `packageJson` and `jsonc` (see above)
- `jsxA11y` now uses [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x) instead of `eslint-plugin-jsx-a11y`, as it has far fewer dependencies
- `react`: `eslint-plugin-react-compiler` and the ⚙️ `react/compiler` Sub-config were replaced by the [React Compiler rules of `eslint-plugin-react-hooks`](https://react.dev/blog/2025/10/01/react-19-2#eslint-plugin-react-hooks). The `typeAwareRules` option of ⚙️ `react/reactX` was replaced by the ⚙️ `react/typeAwareRules` Sub-config, applied to the same files as ⚙️ `ts/typeAware`
- `js`: [`stylistic/quotes`](https://eslint.style/rules/quotes) and [`stylistic/padding-line-between-statements`](https://eslint.style/rules/padding-line-between-statements) moved to the new `stylistic` Config, which also enables [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment)
- `ts`:
  - The `noTypeAssertion` Sub-config was removed along with `eslint-plugin-no-type-assertion`. Our own [`un/no-type-assertion`](https://eslint-config-un.dev/reference/built-in-rules#unno-type-assertion) rule (off by default) replaces it, which ignores non-null assertions, allows `satisfies T as T` and Vue's `as PropType<T>`, and has `allowedTypes` and `allowWidening` options
  - The `disableNoUnsafeRules` option was replaced by the ⚙️ `ts/disableNoUnsafe` Sub-config
  - `PascalCase` is now enforced for enums, enum members, interfaces and types
- `markdown`: the `lintCodeBlocks`, `codeBlocksIgnoredLanguages`, `codeBlocksImpliedStrictMode` and `overridesCodeBlocks` options were replaced by the ⚙️ `markdown/codeBlocks` Sub-config. `language` is now `gfm` (GitHub Flavored Markdown) by default
- `vue`, `svelte`: the `enforceTypescriptInScriptSection` option was replaced by the ⚙️ `vue/enforceTypescriptInScriptSection` and ⚙️ `svelte/enforceTypescriptInScriptSection` Sub-configs
- `vue`: `reportUnusedDisableDirectives` now takes a severity instead of a boolean, and the `svelte` Config got the same option. Both default to the severity set by the `linterOptionsReportUnusedDisableDirectives` root option, so [`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html) and [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive) now report unused disable directives as warnings instead of errors
- `vue`: `nuxtOrVueProjectDir` was renamed to `vueOrNuxtProjectDir`, and `nuxtMajorVersion` no longer takes `false` (disable the ⚙️ `vue/nuxt` Sub-config instead)
- `css`: the object form of `customSyntax` now replaces the syntax we set (for Tailwind CSS) instead of being merged with it. Use the function form, which receives our syntax, to extend it. `customSyntax` and `tolerantMode` now configure the `css` entry of the [`parsing`](https://eslint-config-un.dev/reference/root-options#parsing) root option, and the Tailwind CSS syntax is applied to every file parsed as CSS when `tailwindcss` is installed
- `jsonc`, `toml`, `yaml`: `doNotMergeFilesWithDefault` and `doNotIgnoreFilesByDefault` (the last two Configs) were removed in favor of the function form of `files` and `ignores`, which receives the default patterns and replaces them
- `yaml`: `parseOptions` was renamed to `parserOptions`
- `jsonSchemaValidator`: the `options` option was removed, set the options of [`json-schema-validator/no-invalid`](https://ota-meshi.github.io/eslint-plugin-json-schema-validator/rules/no-invalid.html) in `overrides` instead
- `casePolice`: the `disableAutofix` option was removed. The autofix of [`case-police/string-check`](https://github.com/made-in-common/case-police/blob/HEAD/README.md) is still disabled by default, and can be turned back on with [`autofixDisabledGloballyFor`](https://eslint-config-un.dev/reference/root-options#autofixdisabledgloballyfor)
- `sonar`: `testsRules` is now `false` by default, as some of the rules it enables report worse than the plugins of the testing libraries. `sonar/test-check-exception` is now enabled only with `testsRules: true`
- `import`: [`import/no-cycle`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-cycle.md) is now off, as it is one of the slowest rules. [knip's `cycles` check](https://knip.dev/reference/issue-types) can replace it
- `unicorn`: [`unicorn/prefer-top-level-await`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-top-level-await.md) is now off, and on only in the `cli` Config

### New Configs

- ✅ Enabled by default: [`arrowReturnStyle`](https://eslint-config-un.dev/configs/arrow-return-style) ([`eslint-plugin-arrow-return-style-x`](https://npmx.dev/eslint-plugin-arrow-return-style-x)), [`fileProgress`](https://eslint-config-un.dev/configs/file-progress) ([`eslint-plugin-file-progress`](https://npmx.dev/eslint-plugin-file-progress)), [`markdownPreferences`](https://eslint-config-un.dev/configs/markdown-preferences) ([`eslint-plugin-markdown-preferences`](https://npmx.dev/eslint-plugin-markdown-preferences)), [`math`](https://eslint-config-un.dev/configs/math) ([`eslint-plugin-math`](https://npmx.dev/eslint-plugin-math)), [`mdx`](https://eslint-config-un.dev/configs/mdx) ([`eslint-plugin-mdx`](https://npmx.dev/eslint-plugin-mdx)), [`moduleInterop`](https://eslint-config-un.dev/configs/module-interop) ([`eslint-plugin-module-interop`](https://npmx.dev/eslint-plugin-module-interop)), [`noSecrets`](https://eslint-config-un.dev/configs/no-secrets) ([`eslint-plugin-no-secrets`](https://npmx.dev/eslint-plugin-no-secrets)), [`noUnsanitized`](https://eslint-config-un.dev/configs/no-unsanitized) ([`eslint-plugin-no-unsanitized`](https://npmx.dev/eslint-plugin-no-unsanitized)), [`stylistic`](https://eslint-config-un.dev/configs/stylistic) ([`@stylistic/eslint-plugin`](https://npmx.dev/@stylistic/eslint-plugin)), [`tests`](https://eslint-config-un.dev/configs/tests), [`un`](https://eslint-config-un.dev/configs/un) (built-in), [`unnecessaryAbstractions`](https://eslint-config-un.dev/configs/unnecessary-abstractions) ([`eslint-plugin-unnecessary-abstractions`](https://npmx.dev/eslint-plugin-unnecessary-abstractions))
- ❓ Enabled when a package is installed, or another condition is met:
  - [`ava`](https://eslint-config-un.dev/configs/ava) ([`eslint-plugin-ava`](https://npmx.dev/eslint-plugin-ava)): `ava` is installed
  - [`awsCdk`](https://eslint-config-un.dev/configs/aws-cdk) ([`eslint-plugin-awscdk`](https://npmx.dev/eslint-plugin-awscdk)): `aws-cdk-lib` is installed
  - [`betterTailwind`](https://eslint-config-un.dev/configs/better-tailwind) ([`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss)): `tailwindcss` is installed
  - [`civet`](https://eslint-config-un.dev/configs/civet) ([`eslint-plugin-civet`](https://npmx.dev/eslint-plugin-civet)): `@danielx/civet` is installed
  - [`clsx`](https://eslint-config-un.dev/configs/clsx) ([`eslint-plugin-clsx`](https://npmx.dev/eslint-plugin-clsx)): `clsx` is installed
  - [`cypress`](https://eslint-config-un.dev/configs/cypress) ([`eslint-plugin-cypress`](https://npmx.dev/eslint-plugin-cypress)): `cypress` is installed
  - [`docusaurus`](https://eslint-config-un.dev/configs/docusaurus) ([`@docusaurus/eslint-plugin`](https://npmx.dev/@docusaurus/eslint-plugin)): `@docusaurus/core` is installed
  - [`drizzle`](https://eslint-config-un.dev/configs/drizzle) ([`eslint-plugin-drizzle`](https://npmx.dev/eslint-plugin-drizzle)): `drizzle-orm` is installed
  - [`effector`](https://eslint-config-un.dev/configs/effector) ([`eslint-plugin-effector`](https://npmx.dev/eslint-plugin-effector)): `effector` is installed
  - [`ember`](https://eslint-config-un.dev/configs/ember) ([`eslint-plugin-ember`](https://npmx.dev/eslint-plugin-ember)): `ember-source` is installed
  - [`expo`](https://eslint-config-un.dev/configs/expo) ([`eslint-plugin-expo`](https://npmx.dev/eslint-plugin-expo)): `expo` is installed
  - [`fioriTools`](https://eslint-config-un.dev/configs/fiori-tools) ([`@sap-ux/eslint-plugin-fiori-tools`](https://npmx.dev/@sap-ux/eslint-plugin-fiori-tools)): `@sap/ux-ui5-tooling` is installed
  - [`formatJs`](https://eslint-config-un.dev/configs/format-js) ([`eslint-plugin-formatjs`](https://npmx.dev/eslint-plugin-formatjs)): `@formatjs/icu-messageformat-parser` is installed
  - [`githubActions`](https://eslint-config-un.dev/configs/github-actions) ([`eslint-plugin-github-action`](https://npmx.dev/eslint-plugin-github-action)): `.github/workflows` directory exists
  - [`graphql`](https://eslint-config-un.dev/configs/graphql) ([`@graphql-eslint/eslint-plugin`](https://npmx.dev/@graphql-eslint/eslint-plugin)): `graphql` matching `>=16` is installed
  - [`i18next`](https://eslint-config-un.dev/configs/i18next) ([`eslint-plugin-i18next`](https://npmx.dev/eslint-plugin-i18next)): `i18next`, `react-i18next`, `next-i18next`, `remix-i18next` or `i18next-vue` is installed
  - [`jestDom`](https://eslint-config-un.dev/configs/jest-dom) ([`eslint-plugin-jest-dom`](https://npmx.dev/eslint-plugin-jest-dom)): `@testing-library/jest-dom` is installed
  - [`lit`](https://eslint-config-un.dev/configs/lit) ([`eslint-plugin-lit`](https://npmx.dev/eslint-plugin-lit)): `lit` is installed
  - [`mermaid`](https://eslint-config-un.dev/configs/mermaid) ([`@mmd-toolkit/eslint-plugin`](https://npmx.dev/@mmd-toolkit/eslint-plugin)): `mermaid` is installed
  - [`mobx`](https://eslint-config-un.dev/configs/mobx) ([`eslint-plugin-mobx`](https://npmx.dev/eslint-plugin-mobx)): `mobx` is installed
  - [`mocha`](https://eslint-config-un.dev/configs/mocha) ([`eslint-plugin-mocha`](https://npmx.dev/eslint-plugin-mocha)): `mocha` is installed
  - [`nestJs`](https://eslint-config-un.dev/configs/nest-js) ([`@darraghor/eslint-plugin-nestjs-typed`](https://npmx.dev/@darraghor/eslint-plugin-nestjs-typed)): `@nestjs/core` is installed
  - [`ngrx`](https://eslint-config-un.dev/configs/ngrx) ([`@ngrx/eslint-plugin`](https://npmx.dev/@ngrx/eslint-plugin)): `@ngrx/store` is installed
  - [`noPrettierIncompatibleRules`](https://eslint-config-un.dev/configs/no-prettier-incompatible-rules): `prettier` or `oxfmt` is installed
  - [`nx`](https://eslint-config-un.dev/configs/nx) ([`@nx/eslint-plugin`](https://npmx.dev/@nx/eslint-plugin)): `nx` is installed
  - [`pandacss`](https://eslint-config-un.dev/configs/pandacss) ([`@pandacss/eslint-plugin`](https://npmx.dev/@pandacss/eslint-plugin)): `@pandacss/dev` is installed
  - [`playwright`](https://eslint-config-un.dev/configs/playwright) ([`eslint-plugin-playwright`](https://npmx.dev/eslint-plugin-playwright)): `@playwright/test` is installed
  - [`postgresql`](https://eslint-config-un.dev/configs/postgresql) ([`eslint-plugin-postgresql`](https://npmx.dev/eslint-plugin-postgresql)): `pg`, `postgres`, `@neondatabase/serverless`, `pg-promise`, `@electric-sql/pglite` or `@vercel/postgres` is installed
  - [`qunit`](https://eslint-config-un.dev/configs/qunit) ([`eslint-plugin-qunit`](https://npmx.dev/eslint-plugin-qunit)): `qunit` is installed
  - [`reactNative`](https://eslint-config-un.dev/configs/react-native) ([`@react-native/eslint-plugin`](https://npmx.dev/@react-native/eslint-plugin)): `react-native` is installed
  - [`remeda`](https://eslint-config-un.dev/configs/remeda) ([`eslint-plugin-remeda`](https://npmx.dev/eslint-plugin-remeda)): `remeda` is installed
  - [`remotion`](https://eslint-config-un.dev/configs/remotion) ([`@remotion/eslint-plugin`](https://npmx.dev/@remotion/eslint-plugin)): `remotion` is installed
  - [`rxAngular`](https://eslint-config-un.dev/configs/rx-angular) ([`@rx-angular/eslint-plugin`](https://npmx.dev/@rx-angular/eslint-plugin)): `@rx-angular/cdk`, `@rx-angular/state` or `@rx-angular/template` is installed
  - [`rxjs`](https://eslint-config-un.dev/configs/rxjs) ([`@smarttools/eslint-plugin-rxjs`](https://npmx.dev/@smarttools/eslint-plugin-rxjs)): `rxjs` is installed
  - [`safeql`](https://eslint-config-un.dev/configs/safeql) ([`@ts-safeql/eslint-plugin`](https://npmx.dev/@ts-safeql/eslint-plugin)): `@ts-safeql/sql-tag` is installed
  - [`soml`](https://eslint-config-un.dev/configs/soml) ([`eslint-soml`](https://npmx.dev/eslint-soml)): `soml-lang` is installed
  - [`storybook`](https://eslint-config-un.dev/configs/storybook) ([`eslint-plugin-storybook`](https://npmx.dev/eslint-plugin-storybook)): `storybook` is installed
  - [`tanstackQuery`](https://eslint-config-un.dev/configs/tanstack-query) ([`@tanstack/eslint-plugin-query`](https://npmx.dev/@tanstack/eslint-plugin-query)): `@tanstack/query-core` is installed
  - [`tanstackRouter`](https://eslint-config-un.dev/configs/tanstack-router) ([`@tanstack/eslint-plugin-router`](https://npmx.dev/@tanstack/eslint-plugin-router)): `@tanstack/react-router` or `@tanstack/solid-router` is installed
  - [`tanstackStart`](https://eslint-config-un.dev/configs/tanstack-start) ([`@tanstack/eslint-plugin-start`](https://npmx.dev/@tanstack/eslint-plugin-start)): `@tanstack/react-start` or `@tanstack/solid-start` is installed
  - [`testingLibrary`](https://eslint-config-un.dev/configs/testing-library) ([`eslint-plugin-testing-library`](https://npmx.dev/eslint-plugin-testing-library)): `@testing-library/dom` is installed
  - [`tsrx`](https://eslint-config-un.dev/configs/tsrx) ([`@tsrx/eslint-plugin`](https://npmx.dev/@tsrx/eslint-plugin)): `@tsrx/core` or `ripple` is installed
  - [`turbo`](https://eslint-config-un.dev/configs/turbo) ([`eslint-plugin-turbo`](https://npmx.dev/eslint-plugin-turbo)): `turbo` is installed
  - [`unhead`](https://eslint-config-un.dev/configs/unhead) ([`@unhead/eslint-plugin`](https://npmx.dev/@unhead/eslint-plugin)): `unhead` matching `>=3.4.3` is installed
  - [`unocss`](https://eslint-config-un.dev/configs/unocss) ([`@unocss/eslint-plugin`](https://npmx.dev/@unocss/eslint-plugin)): `unocss` is installed
  - [`valibot`](https://eslint-config-un.dev/configs/valibot) ([`eslint-plugin-valibot`](https://npmx.dev/eslint-plugin-valibot)): `valibot` matching `^1` is installed
  - [`vanillaExtract`](https://eslint-config-un.dev/configs/vanilla-extract) ([`@antebudimir/eslint-plugin-vanilla-extract`](https://npmx.dev/@antebudimir/eslint-plugin-vanilla-extract)): `@vanilla-extract/css` is installed
  - [`youDontNeedLodashUnderscore`](https://eslint-config-un.dev/configs/you-dont-need-lodash-underscore) ([`eslint-plugin-you-dont-need-lodash-underscore`](https://npmx.dev/eslint-plugin-you-dont-need-lodash-underscore)): `lodash`, `lodash-es` or a `lodash.*` package is installed
  - [`zodOpenapi`](https://eslint-config-un.dev/configs/zod-openapi) ([`eslint-plugin-zod-openapi`](https://npmx.dev/eslint-plugin-zod-openapi)): `zod-openapi` is installed
  - [`zod`](https://eslint-config-un.dev/configs/zod) ([`eslint-plugin-zod`](https://npmx.dev/eslint-plugin-zod)): `zod` matching `^3||^4` is installed
- ❌ Disabled by default, but enabled by `defaultConfigsStatus: 'misc-enabled'`: [`e18e`](https://eslint-config-un.dev/configs/e18e) ([`@e18e/eslint-plugin`](https://npmx.dev/@e18e/eslint-plugin)), [`lockfile`](https://eslint-config-un.dev/configs/lockfile) ([`eslint-plugin-lockfile`](https://npmx.dev/eslint-plugin-lockfile))
- ❌ Disabled by default: [`antfu`](https://eslint-config-un.dev/configs/antfu) ([`eslint-plugin-antfu`](https://npmx.dev/eslint-plugin-antfu)), [`barrelFiles`](https://eslint-config-un.dev/configs/barrel-files) ([`eslint-plugin-barrel-files`](https://npmx.dev/eslint-plugin-barrel-files)), [`boundaries`](https://eslint-config-un.dev/configs/boundaries) ([`eslint-plugin-boundaries`](https://npmx.dev/eslint-plugin-boundaries)), [`checkFile`](https://eslint-config-un.dev/configs/check-file) ([`eslint-plugin-check-file`](https://npmx.dev/eslint-plugin-check-file)), [`command`](https://eslint-config-un.dev/configs/command) ([`eslint-plugin-command`](https://npmx.dev/eslint-plugin-command)), [`compat`](https://eslint-config-un.dev/configs/compat) ([`eslint-plugin-compat`](https://npmx.dev/eslint-plugin-compat)), [`cspell`](https://eslint-config-un.dev/configs/cspell) ([`@cspell/eslint-plugin`](https://npmx.dev/@cspell/eslint-plugin)), [`depend`](https://eslint-config-un.dev/configs/depend) ([`eslint-plugin-depend`](https://npmx.dev/eslint-plugin-depend)), [`erasableSyntaxOnly`](https://eslint-config-un.dev/configs/erasable-syntax-only) ([`eslint-plugin-erasable-syntax-only`](https://npmx.dev/eslint-plugin-erasable-syntax-only)), [`eslintPlugin`](https://eslint-config-un.dev/configs/eslint-plugin) ([`eslint-plugin-eslint-plugin`](https://npmx.dev/eslint-plugin-eslint-plugin)), [`expectType`](https://eslint-config-un.dev/configs/expect-type) ([`eslint-plugin-expect-type`](https://npmx.dev/eslint-plugin-expect-type)), [`format`](https://eslint-config-un.dev/configs/format) (built-in), [`functional`](https://eslint-config-un.dev/configs/functional) ([`eslint-plugin-functional`](https://npmx.dev/eslint-plugin-functional)), [`header`](https://eslint-config-un.dev/configs/header) ([`eslint-plugin-header`](https://npmx.dev/eslint-plugin-header)), [`headers`](https://eslint-config-un.dev/configs/headers) ([`eslint-plugin-headers`](https://npmx.dev/eslint-plugin-headers)), [`importIntegrity`](https://eslint-config-un.dev/configs/import-integrity) ([`import-integrity-lint`](https://npmx.dev/import-integrity-lint)), [`importZod`](https://eslint-config-un.dev/configs/import-zod) ([`eslint-plugin-import-zod`](https://npmx.dev/eslint-plugin-import-zod)), [`markdownLinks`](https://eslint-config-un.dev/configs/markdown-links) ([`eslint-plugin-markdown-links`](https://npmx.dev/eslint-plugin-markdown-links)), [`noOnlyTests`](https://eslint-config-un.dev/configs/no-only-tests) ([`eslint-plugin-no-only-tests`](https://npmx.dev/eslint-plugin-no-only-tests)), [`noRelativeImportPaths`](https://eslint-config-un.dev/configs/no-relative-import-paths) ([`eslint-plugin-no-relative-import-paths`](https://npmx.dev/eslint-plugin-no-relative-import-paths)), [`noStylisticRules`](https://eslint-config-un.dev/configs/no-stylistic-rules), [`reactDoctor`](https://eslint-config-un.dev/configs/react-doctor) ([`eslint-plugin-react-doctor`](https://npmx.dev/eslint-plugin-react-doctor)), [`sql`](https://eslint-config-un.dev/configs/sql) ([`eslint-plugin-sql`](https://npmx.dev/eslint-plugin-sql)), [`treeShaking`](https://eslint-config-un.dev/configs/tree-shaking) ([`eslint-plugin-tree-shaking`](https://npmx.dev/eslint-plugin-tree-shaking)), [`tsdoc`](https://eslint-config-un.dev/configs/tsdoc) ([`eslint-plugin-tsdoc`](https://npmx.dev/eslint-plugin-tsdoc)), [`webComponents`](https://eslint-config-un.dev/configs/web-components) ([`eslint-plugin-wc`](https://npmx.dev/eslint-plugin-wc))

### New features

- [oxlint](https://oxc.rs/docs/guide/usage/linter) support: `oxlintConfig` takes the same options as `eslintConfig` and generates an oxlint config running the same rules, see [the guide](https://eslint-config-un.dev/guides/oxlint)
- New root options:
  - [`defaultConfigsStatus`](https://eslint-config-un.dev/reference/root-options#defaultconfigsstatus): `'all-disabled'` disables all the Configs that are not enabled explicitly, and `'misc-enabled'` enables a group of Configs disabled by default: `e18e`, `jsonSchemaValidator`, `lockfile`, `nodeDependencies`, `security`, `sonar`, `toml` and `yaml`
  - [`files`](https://eslint-config-un.dev/reference/root-options#files): the files not matched by any of the enabled Configs that ESLint should still lint
  - [`parsing`](https://eslint-config-un.dev/reference/root-options#parsing): the single place that controls how non-JS languages are parsed
  - [`plugins`](https://eslint-config-un.dev/reference/root-options#plugins): the prefix, the implementation, the settings of a plugin, and replacements of its rules. The new `defineRuleReplacements` helper types the options of a rule after its new implementation
  - [`extraPlugins`](https://eslint-config-un.dev/reference/root-options#extraplugins): additional ESLint plugins, to use in `overrides`
  - [`typeInfoRules`](https://eslint-config-un.dev/reference/root-options#typeinforules): how the rules requiring type information are handled, which files get no type information, and the `typescript-eslint` parser options like `allowDefaultProject`. By default, such rules now go into a separate flat config entry with the `typescript-eslint` parser. Its experimental settings get type information from a native TypeScript compiler (`backend`) and make the ESLint cache safe with type-aware rules (`typeAwareCache`)
  - [`autofixDisabledGloballyFor`](https://eslint-config-un.dev/reference/root-options#autofixdisabledgloballyfor): disables the autofix of any rule. The rule keeps its name, unless it is one of ESLint's own rules, which get the `disable-autofix/` prefix. The autofix is now disabled by default for the rules whose fixes can change how the code works. See also [the guide](https://eslint-config-un.dev/guides/disabling-autofix) for disabling autofix in some files only
  - [`markdownCodeBlocksRules`](https://eslint-config-un.dev/reference/root-options#markdowncodeblocksrules): which rules are disabled or kept in the code blocks of Markdown and MDX files
  - [`useImportIntegrity`](https://eslint-config-un.dev/reference/root-options#useimportintegrity): replaces some slow `import` rules with the implementations from [`import-integrity-lint`](https://npmx.dev/import-integrity-lint)
  - [`baselineAvailability`](https://eslint-config-un.dev/reference/root-options#baselineavailability): the [Baseline](https://web.dev/baseline) availability for every `use-baseline` rule, like [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md) and [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline)
  - `linterOptionsNoInlineConfig`, `linterOptionsReportUnusedDisableDirectives` and `linterOptionsReportUnusedInlineConfigs`, which set the `linterOptions` of ESLint more conveniently
  - [`dirname`](https://eslint-config-un.dev/reference/root-options#dirname): the root directory of your project, for when ESLint may run from another directory
  - [`environment`](https://eslint-config-un.dev/reference/root-options#environment) (and the `ESLINT_CONFIG_UN_ENVIRONMENT` environment variable): overrides the detected environment, which is CI, an editor or the default one
  - [`offlineMode`](https://eslint-config-un.dev/reference/root-options#offlinemode) (and the `ESLINT_CONFIG_UN_OFFLINE_MODE` environment variable): disables the rules making network requests
  - [`cacheConfigs`](https://eslint-config-un.dev/reference/root-options#cacheconfigs): caches the resolved config, enabled by default in editors
  - [`packageAliases`](https://eslint-config-un.dev/reference/root-options#packagealiases): the names under which you declare the packages we look for
- Configs:
  - A Config can now be set to an array of option objects to apply it several times, or to a string as a shorthand for its `files`: `{configs: {node: 'backend/**'}}`
  - `files` and `ignores` of a Config now also take a function, which receives the default patterns
  - A rule in `overrides` can now be an object with its own `files` and `ignores`, or with `disableAutofix: true` to disable its autofix in these files only
  - The `ts` and `vue` extension rules now inherit the options and severity of the corresponding base rules, unless `inheritBaseRuleSeverityAndOptionsForExtensionRules` is `false`
  - Many options that take a list of names now also accept the object notation, where `true` adds an entry and `false` removes it from the default list
- New entry points: `eslint-config-un/snippets`, with helpers for the `no-restricted-*` rules, and `eslint-config-un/globs`, with the globs we use for `files` and `ignores`
- New exports: `globals` (the [`globals`](https://npmx.dev/globals) package), `isInCi` and `defineRuleReplacements`
- The package now ships the `migrate-to-eslint-config-un` [agent skill](https://eslint-config-un.dev/getting-started/migration#let-an-agent-do-it), which takes a coding agent through moving a project to this config in reviewable steps
- When a required package can't be resolved, the error now says why it is needed, like the Config that uses the plugin

### Other changes

- A Config now always keeps its internal ignores, which keep it away from the files it can't handle, even when you pass your own `ignores`
- The [upm](https://upm.sh) package manager is now supported

### Changes in Configs

- **angular**: added the ⚙️ `angular/template/html` Sub-config, which uses [`@html-eslint/eslint-plugin-angular-template`](https://npmx.dev/@html-eslint/eslint-plugin-angular-template) and is enabled for Angular 18 and newer
- **astro**: client-side `<script>` blocks are now linted as browser code without type information, instead of being skipped
- **cli**: the Config now also applies to `**/cli.*` files. Disabled [`no-await-in-loop`](https://eslint.org/docs/latest/rules/no-await-in-loop) and [`node/hashbang`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/hashbang.md), and enabled [`unicorn/prefer-top-level-await`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-top-level-await.md)
- **cloudfrontFunctions**: `cloudfront` imports and the runtime features like `**` and `globalThis` are no longer reported, and the rules suggesting syntax CloudFront doesn't support are disabled. Node.js globals missing in CloudFront are now reported by [`no-undef`](https://eslint.org/docs/latest/rules/no-undef)
- **css**:
  - Added the ⚙️ `css/scss` Sub-config, which lints `.scss` files with the same rules, using [`@humanwhocodes/scsstree`](https://npmx.dev/@humanwhocodes/scsstree)
  - Tailwind CSS v3 or v4 syntax is chosen depending on the installed version. [`tailwind-csstree`](https://npmx.dev/tailwind-csstree) is now an optional peer dependency
  - Added the `allowedFeatures` option for [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md)
  - With the `unocss` Config enabled, the `@apply`, `@screen` and `@unocss` at-rules are no longer reported as unknown
- **eslintComments**: added the `requireDescriptions` option, which enables [`eslint-comments/require-description`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html)
- **html**:
  - Added the `parserOptions` option
  - [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text) no longer reports spaces inside `<textarea>`
- **import**:
  - Added the `extraneousDependenciesCheck` option, which controls [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md), including its `packageDir` option for monorepos
  - With `mode: 'lib'`, the test files and config files can now import `devDependencies`
  - Added the ⚙️ `import/allowDefaultExport` Sub-config, which controls the files allowed to have default exports
  - [`import/default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/default.md) and [`import/namespace`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/namespace.md) are now off when the `ts` Config is enabled, like [`import/named`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/named.md) already was
  - [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) no longer reports the virtual modules of Astro (`astro:*`), Bun (`bun`, `bun:*`) and SvelteKit (`$app/*`, `$env/*`, `$service-worker`) when the tool is detected
  - `import/*` rules no longer report "Parse errors in imported module" for TS modules in strict `node_modules` layouts, like the ones of Yarn PnP
  - The per-extension values of the object form of `requireModuleExtensions` now apply
- **jest**: `asyncMatchers: []` now means that no matchers are async in [`jest/valid-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect.md), instead of falling back to the defaults
- **js**:
  - Added the `allowedConsoleMethods` option, and set [`no-console`](https://eslint.org/docs/latest/rules/no-console) to error
  - Added the `arrowFunctionBodyStyle` option, which controls [`arrow-body-style`](https://eslint.org/docs/latest/rules/arrow-body-style)
  - [`strict`](https://eslint.org/docs/latest/rules/strict) is now off in CommonJS files, and in `.js` files when the closest `package.json` has no `"type": "module"`, so its autofix no longer removes `'use strict'`
  - The core rules misfiring on TypeScript syntax or duplicating the TypeScript compiler, like [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars) and [`no-undef`](https://eslint.org/docs/latest/rules/no-undef), are now disabled in TypeScript files even when the `ts` Config doesn't lint them
- **jsdoc**: added the `customTags` option, and the `extraMultilineCommentsStartingWithToIgnore` option for [`jsdoc/no-bad-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-bad-blocks.md), which ignores `__PURE__`, `__NO_SIDE_EFFECTS__`, `vite-ignore` and Solid's `@once` and `@refresh` comments by default
- **jsonSchemaValidator**: JSON, YAML and TOML files are now linted by the separate ⚙️ `jsonSchemaValidator/json`, `jsonSchemaValidator/yaml` and `jsonSchemaValidator/toml` Sub-configs
- **jsxA11y**:
  - `tabbableRoles: false` now disables [`jsx-a11y/interactive-supports-focus`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/interactive-supports-focus.md), as documented
  - `ambiguousWordsForAnchorText: {words: []}` now disables [`jsx-a11y/anchor-ambiguous-text`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/anchor-ambiguous-text.md)
- **markdown**:
  - Many more rules are now disabled in code blocks (around 1,700): the ones guarding runtime behavior, strict types or the conventions of a codebase, and every rule that throws without type information. Code blocks are now linted only if a parser is set up for their language, and nested Markdown code blocks are linted too. See [Markdown code blocks](https://eslint-config-un.dev/guides/markdown-code-blocks)
  - Added the ⚙️ `markdown/sentencesPerLine` Sub-config (disabled by default), which uses [`eslint-plugin-sentences-per-line`](https://npmx.dev/eslint-plugin-sentences-per-line)
  - Added the ⚙️ `markdown/changesets` Sub-config, enabled if `@changesets/cli` is installed, which turns off the rules misjudging the changesets in `.changeset/**/*.md` files
  - GitHub alerts (like `> [!NOTE]`) are no longer reported by [`markdown/no-missing-label-refs`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-label-refs.md)
  - Unused `eslint-disable` directives in the text of Markdown files are no longer reported, so `--fix` no longer removes the directives that code blocks need
  - Code blocks can be formatted with the new ⚙️ `format/fencedCodeBlocks` Sub-config
- **nodeDependencies**:
  - Added the `enforceAbsoluteVersion` option
  - [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html) is now an error instead of a warning, and no longer checks transitive dependencies (`deep: false`)
- **packageJson**:
  - More collections are sorted by default: `resolutions`, `dependenciesMeta`, `pnpm.allowedDeprecatedVersions`, `pnpm.overrides`, `pnpm.packageExtensions`, `pnpm.patchedDependencies` and `pnpm.peerDependencyRules.allowedVersions`
  - Added the `propertiesAllowedToBeEmpty` option for [`package-json/no-empty-fields`](https://eslint-plugin-package-json.dev/rules/no-empty-fields), `['browserslist']` by default
  - Added the `publishable` option, which turns on the rules for publishable `package.json` files
- **perfectionist**: added a Sub-config for each rule of the plugin
- **react**, **svelte**, **vue**: `<image>` is no longer disallowed by [`react/forbid-elements`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-elements.md), [`svelte/no-restricted-html-elements`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-restricted-html-elements) and [`vue/no-restricted-html-elements`](https://eslint.vuejs.org/rules/no-restricted-html-elements.html), as it is a valid SVG element
- **react**:
  - Added the ⚙️ `react/html` Sub-config, which uses [`@html-eslint/eslint-plugin-react`](https://npmx.dev/@html-eslint/eslint-plugin-react)
  - Added the ⚙️ `react/youMightNotNeedAnEffect` Sub-config, which uses [`eslint-plugin-react-you-might-not-need-an-effect`](https://npmx.dev/eslint-plugin-react-you-might-not-need-an-effect)
  - [`react/jsx-no-bind`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-bind.md) now allows functions in JSX props, like it already allowed arrow functions
  - `reactVersion` now also accepts strings, like `'19.2'`
- **regexp**: set `unicodeEscape` and `hexadecimalEscape` of [`regexp/letter-case`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/letter-case.html) to `uppercase`, to avoid conflicts with [`unicorn/escape-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/escape-case.md)
- **security**: disabled [`security/detect-unsafe-regex`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-unsafe-regex.md), as it reports too many false positives. The `regexp` Config covers it better
- **svelte**:
  - Added the ⚙️ `svelte/html` Sub-config, which uses [`@html-eslint/eslint-plugin-svelte`](https://npmx.dev/@html-eslint/eslint-plugin-svelte)
  - Added the ⚙️ `svelte/kitAppTemplate` Sub-config, which turns off [`html/require-title`](https://html-eslint.org/docs/rules/require-title) in the SvelteKit app template
  - The rules now also apply to runes modules (`.svelte.js` and `.svelte.ts` files), and Svelte components and runes modules get browser globals
  - [`svelte/block-lang`](https://sveltejs.github.io/eslint-plugin-svelte/rules/block-lang) now allows the `<style>` languages of all the common CSS preprocessors, not only `lang="scss"`
  - `svelteVersion` now also accepts strings
- **ts**:
  - Added the ⚙️ `ts/sortTsconfigKeys` Sub-config, which sorts the top-level and `compilerOptions` keys of tsconfig files
  - Disabled [`ts/switch-exhaustiveness-check`](https://typescript-eslint.io/rules/switch-exhaustiveness-check), because often not all the union members can be listed. Put `<expression> satisfies never` in the `default` clause instead
  - [`ts/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises) no longer reports [`node:test`](https://nodejs.org/api/test.html) calls like `describe(...)`
  - [`no-implicit-coercion`](https://eslint.org/docs/latest/rules/no-implicit-coercion) no longer sets `disallowTemplateShorthand: true` in TypeScript files
  - [`no-class-assign`](https://eslint.org/docs/latest/rules/no-class-assign) and [`no-with`](https://eslint.org/docs/latest/rules/no-with) are now off in TypeScript files, as the compiler reports the same
  - `typescriptVersion` now also accepts strings
- **unicorn**:
  - The rules targeting specific languages are now in the ⚙️ `unicorn/css`, `unicorn/html`, `unicorn/json` and `unicorn/markdown` Sub-configs, enabled along with the Configs of these languages
  - The new [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md), [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md) and [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md) rules use the implementations of our own `un` rules of the same names, which don't ask to copy the new arrays that nothing else uses
  - Added options for some of the rules, like `domDataAttributesStyle`, `enforcePrefixForBooleanNames`, `enforceTextEncodingCaseAndNotation` and `maxNestedCalls`
  - Set `checkArrowFunctionBody: false` for [`unicorn/no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md)
- **vitest**:
  - Added the `useGlobalApis` option, which controls whether Vitest globals must be imported. By default they must, like Vitest requires unless its [`globals`](https://vitest.dev/config/globals) option is on
  - Added the `additionalAssertions`, `additionalSuiteFunctions` and `additionalTestFunctions` options for custom test helpers
  - Added the ⚙️ `vitest/typescript` Sub-config, and the `paddingAround` option, which enables the `vitest/padding-around-*` rules by default
  - Disabled [`vitest/prefer-describe-function-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-describe-function-title.md), and the autofix of [`vitest/no-focused-tests`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-focused-tests.md)
- **vue**:
  - Added the ⚙️ `vue/scopedCss` Sub-config, which uses [`eslint-plugin-vue-scoped-css`](https://npmx.dev/eslint-plugin-vue-scoped-css)
  - The Nuxt rules moved to the ⚙️ `vue/nuxt` Sub-config, with its own `files` and `ignores` and the ⚙️ `vue/nuxt/nuxtConfig` Sub-config for Nuxt config files. It supports Nuxt 4, takes the Nuxt directories from your Nuxt config (including its layers), knows the [Nuxt auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) after `nuxt prepare` (see the new `buildDir` option), and allows `export default` where Nuxt needs it
  - Added the `enforcePropsDestructuring` option, which controls [`vue/define-props-destructuring`](https://eslint.vuejs.org/rules/define-props-destructuring.html) (it still forbids destructuring by default)
  - Added the `knownDirectiveNames` option for [`vue/no-undef-directives`](https://eslint.vuejs.org/rules/no-undef-directives.html)
  - Set `ignoreIncludesComment: true` and `ignoreStringEscape: true` for [`vue/no-useless-v-bind`](https://eslint.vuejs.org/rules/no-useless-v-bind.html), and `ignoreVBindObject: true` for [`vue/attributes-order`](https://eslint.vuejs.org/rules/attributes-order.html)
  - [`vue/html-self-closing`](https://eslint.vuejs.org/rules/html-self-closing.html) now disallows self-closing void elements, like `<br />`, unless `prettier` or `oxfmt` is installed
  - Enabled [`vue/v-if-else-key`](https://eslint.vuejs.org/rules/v-if-else-key.html), [`vue/no-implicit-coercion`](https://eslint.vuejs.org/rules/no-implicit-coercion.html), [`vuejs-accessibility/no-aria-hidden-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-aria-hidden-on-focusable.html) and [`vuejs-accessibility/no-role-presentation-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-role-presentation-on-focusable.html)
  - [`vuejs-accessibility/label-has-for`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/label-has-for.html) no longer requires a label pointing to its control with `for` to also wrap it
- **yaml**: `aube-lock.yaml` lockfiles are no longer linted

### Dependencies

Only the plugins and parsers of the Configs that existed in v0.10.0 are listed.
🟢 means that a rule is now enabled, 🟡 enabled as a warning, and ❓ enabled under a condition.

- `@angular-eslint/{eslint-plugin,eslint-plugin-template,template-parser}`: [19.4.0 → 22.9.0](https://github.com/angular-eslint/angular-eslint/compare/v19.4.0...v22.9.0)
  - 🟢 enabled [`angular/computed-must-return`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/computed-must-return.md), [`angular/inject-at-top`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/inject-at-top.md), [`angular/no-global-document`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-global-document.md), [`angular/no-implicit-take-until-destroyed`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-implicit-take-until-destroyed.md), [`angular/no-uncalled-signals`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-uncalled-signals.md), [`angular/prefer-host-metadata-property`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-host-metadata-property.md), [`angular/prefer-inject`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-inject.md), [`angular/reactive-context-must-read-signal`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/reactive-context-must-read-signal.md), [`angular/sort-keys-in-type-decorator`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/sort-keys-in-type-decorator.md), [`angular-template/no-empty-control-flow`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-empty-control-flow.md), [`angular-template/no-multi-token-class-key`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-multi-token-class-key.md), [`angular-template/no-nested-tags`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-nested-tags.md), [`angular-template/no-outerhtml`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-outerhtml.md), [`angular-template/prefer-at-else`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-at-else.md), [`angular-template/prefer-at-empty`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-at-empty.md), [`angular-template/prefer-class-binding`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-class-binding.md), [`angular-template/prefer-let-for-async-pipe`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-let-for-async-pipe.md), [`angular-template/prefer-style-binding`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-style-binding.md), [`angular-template/require-switch-default`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/require-switch-default.md)
  - 🟡 enabled as warnings [`angular/no-developer-preview`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-developer-preview.md), [`angular/no-experimental`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-experimental.md)
  - ❓ enabled conditionally [`angular/prefer-signal-model`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-signal-model.md) (for Angular 19+) and [`angular/prefer-service-decorator`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-service-decorator.md) (for Angular 22+)
  - disabled [`angular/no-conflicting-lifecycle`](https://github.com/angular-eslint/angular-eslint/blob/v21.4.0/packages/eslint-plugin/docs/rules/no-conflicting-lifecycle.md), because it was deprecated
- `@eslint-community/eslint-plugin-eslint-comments`: [4.5.0 → 4.8.1](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.5.0...v4.8.1)
- `@eslint-react/eslint-plugin`: [1.49.0 → 5.30.10](https://github.com/Rel1cx/eslint-react/compare/v1.49.0...v5.30.10)
  - [**BREAKING**] the plugin merged its sub-plugins and renamed, merged or removed many rules, so `@eslint-react/dom/no-render` is now [`eslint-react/dom-no-render`](https://eslint-react.xyz/docs/rules/dom-no-render), for example (see the [v2 migration guide](https://github.com/Rel1cx/eslint-react/releases/tag/v2.0.0) and the release notes of the next majors). Its debug rules moved to `eslint-plugin-react-debug`
  - the removed rules that `eslint-plugin-react` also has are now taken from it, so 🟢 enabled [`react/forward-ref-uses-ref`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forward-ref-uses-ref.md), [`react/hook-use-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/hook-use-state.md), [`react/jsx-no-duplicate-props`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-duplicate-props.md), [`react/jsx-no-undef`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-undef.md), [`react/jsx-uses-react`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-uses-react.md), [`react/jsx-uses-vars`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-uses-vars.md), [`react/no-redundant-should-component-update`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-redundant-should-component-update.md), [`react/no-string-refs`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-string-refs.md), and 🟡 enabled as warnings [`react/jsx-boolean-value`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-boolean-value.md), [`react/jsx-filename-extension`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-filename-extension.md), [`react/jsx-fragments`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-fragments.md), [`react/jsx-pascal-case`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-pascal-case.md)
  - 🟢 enabled [`eslint-react/error-boundaries`](https://eslint-react.xyz/docs/rules/error-boundaries), [`eslint-react/exhaustive-deps`](https://eslint-react.xyz/docs/rules/exhaustive-deps), [`eslint-react/globals`](https://eslint-react.xyz/docs/rules/globals), [`eslint-react/immutability`](https://eslint-react.xyz/docs/rules/immutability), [`eslint-react/jsx-no-children-prop-with-children`](https://eslint-react.xyz/docs/rules/jsx-no-children-prop-with-children), [`eslint-react/jsx-no-leaked-dollar`](https://eslint-react.xyz/docs/rules/jsx-no-leaked-dollar), [`eslint-react/jsx-no-leaked-semicolon`](https://eslint-react.xyz/docs/rules/jsx-no-leaked-semicolon), [`eslint-react/naming-convention-ref-name`](https://eslint-react.xyz/docs/rules/naming-convention-ref-name), [`eslint-react/purity`](https://eslint-react.xyz/docs/rules/purity), [`eslint-react/refs`](https://eslint-react.xyz/docs/rules/refs), [`eslint-react/rsc-function-definition`](https://eslint-react.xyz/docs/rules/rsc-function-definition), [`eslint-react/rules-of-hooks`](https://eslint-react.xyz/docs/rules/rules-of-hooks), [`eslint-react/set-state-in-render`](https://eslint-react.xyz/docs/rules/set-state-in-render), [`eslint-react/static-components`](https://eslint-react.xyz/docs/rules/static-components), [`eslint-react/unsupported-syntax`](https://eslint-react.xyz/docs/rules/unsupported-syntax), [`eslint-react/use-memo`](https://eslint-react.xyz/docs/rules/use-memo), [`eslint-react/web-api-no-leaked-fetch`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-fetch), [`eslint-react/web-api-no-leaked-intersection-observer`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-intersection-observer), and [`eslint-react/no-implicit-children`](https://eslint-react.xyz/docs/rules/no-implicit-children), [`eslint-react/no-implicit-ref`](https://eslint-react.xyz/docs/rules/no-implicit-ref) when the `ts` Config is enabled
  - 🟡 enabled as warnings [`eslint-react/naming-convention-id-name`](https://eslint-react.xyz/docs/rules/naming-convention-id-name), [`eslint-react/no-unused-props`](https://eslint-react.xyz/docs/rules/no-unused-props)
  - disabled `@eslint-react/hooks-extra/no-direct-set-state-in-use-layout-effect`, `@eslint-react/hooks-extra/no-unnecessary-use-callback`, `@eslint-react/hooks-extra/no-unnecessary-use-memo`, `@eslint-react/no-default-props`, `@eslint-react/no-prop-types`, because the plugin removed them
- `@eslint/css`: [0.7.0 → 2.0.1](https://github.com/eslint/css/compare/css-v0.7.0...css-v2.0.1)
  - 🟢 enabled [`css/no-duplicate-keyframe-selectors`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-duplicate-keyframe-selectors.md), [`css/no-invalid-at-rule-placement`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-at-rule-placement.md), [`css/no-invalid-named-grid-areas`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-named-grid-areas.md), [`css/no-unmatchable-selectors`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-unmatchable-selectors.md), [`css/relative-font-units`](https://github.com/eslint/css/blob/HEAD/docs/rules/relative-font-units.md)
  - 🟡 enabled as warnings [`css/font-family-fallbacks`](https://github.com/eslint/css/blob/HEAD/docs/rules/font-family-fallbacks.md), [`css/no-important`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-important.md)
  - set `allowUnknownVariables: true` for [`css/no-invalid-properties`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-properties.md)
- `@eslint/markdown`: [6.4.0 → 9.1.0](https://github.com/eslint/markdown/compare/v6.4.0...v9.1.0)
  - 🟢 enabled [`markdown/no-duplicate-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-duplicate-definitions.md), [`markdown/no-empty-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-empty-definitions.md), [`markdown/no-empty-images`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-empty-images.md), [`markdown/no-missing-link-fragments`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-link-fragments.md), [`markdown/no-multiple-h1`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-multiple-h1.md), [`markdown/no-reference-like-urls`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-reference-like-urls.md), [`markdown/no-reversed-media-syntax`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-reversed-media-syntax.md), [`markdown/no-space-in-emphasis`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-space-in-emphasis.md), [`markdown/no-unused-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-unused-definitions.md), [`markdown/require-alt-text`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/require-alt-text.md), [`markdown/no-missing-atx-heading-space`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-atx-heading-space.md) (with `checkClosedHeadings: true`) and [`markdown/table-column-count`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/table-column-count.md) (with `checkMissingCells: true`)
- `@html-eslint/eslint-plugin`: [0.40.2 → 0.70.0](https://github.com/yeonjuan/html-eslint/compare/v0.40.2...v0.70.0)
  - 🟢 enabled [`html/class-spacing`](https://html-eslint.org/docs/rules/class-spacing), [`html/css-no-empty-blocks`](https://html-eslint.org/docs/rules/css-no-empty-blocks), [`html/no-aria-hidden-on-focusable`](https://html-eslint.org/docs/rules/no-aria-hidden-on-focusable), [`html/no-duplicate-in-head`](https://html-eslint.org/docs/rules/no-duplicate-in-head), [`html/no-empty-headings`](https://html-eslint.org/docs/rules/no-empty-headings), [`html/no-extra-spacing-tags`](https://html-eslint.org/docs/rules/no-extra-spacing-tags), [`html/no-ineffective-attrs`](https://html-eslint.org/docs/rules/no-ineffective-attrs), [`html/no-invalid-attr-value`](https://html-eslint.org/docs/rules/no-invalid-attr-value), [`html/no-invalid-entity`](https://html-eslint.org/docs/rules/no-invalid-entity), [`html/no-obsolete-attrs`](https://html-eslint.org/docs/rules/no-obsolete-attrs), [`html/no-redundant-role`](https://html-eslint.org/docs/rules/no-redundant-role), [`html/no-whitespace-only-children`](https://html-eslint.org/docs/rules/no-whitespace-only-children), [`html/require-content`](https://html-eslint.org/docs/rules/require-content), [`html/require-details-summary`](https://html-eslint.org/docs/rules/require-details-summary), [`html/svg-require-viewbox`](https://html-eslint.org/docs/rules/svg-require-viewbox), [`html/head-order`](https://html-eslint.org/docs/rules/head-order) (with `enforceMetaOrder: true`) and [`html/no-restricted-tags`](https://html-eslint.org/docs/rules/no-restricted-tags), which disallows the deprecated and non-standard HTML tags by default
  - set `enforceTemplatedAttrValue: true` for [`html/quotes`](https://html-eslint.org/docs/rules/quotes) and `skipComments: true` for [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text)
- `@html-eslint/parser`: [0.40.0 → 0.70.0](https://github.com/yeonjuan/html-eslint/compare/v0.40.0...v0.70.0)
- `@next/eslint-plugin-next`: [15.3.2 → 16.5.3](https://github.com/vercel/next.js/compare/v15.3.2...v16.5.3)
  - 🟢 enabled [`nextjs/no-location-assign-relative-destination`](https://nextjs.org/docs/messages/no-location-assign-relative-destination)
- `@stylistic/eslint-plugin`: [4.2.0 → 6.1.1](https://github.com/eslint-stylistic/eslint-stylistic/compare/v4.2.0...v6.1.1)
  - [`stylistic/padding-line-between-statements`](https://eslint.style/rules/padding-line-between-statements) now allows blank lines between regular and side-effect imports (`import 'some-module'`)
- `@vitest/eslint-plugin`: [1.1.44 → 1.6.28](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.44...v1.6.28)
  - 🟢 enabled [`vitest/consistent-vitest-vi`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-vitest-vi.md), [`vitest/hoisted-apis-on-top`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/hoisted-apis-on-top.md), [`vitest/no-unneeded-async-expect-function`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-unneeded-async-expect-function.md), [`vitest/prefer-expect-type-of`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-expect-type-of.md), [`vitest/prefer-mock-return-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md), [`vitest/prefer-to-have-been-called-times`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-to-have-been-called-times.md), [`vitest/prefer-import-in-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-import-in-mock.md) (with its autofix off) and [`vitest/unbound-method`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/unbound-method.md) in the ⚙️ `typescript` Sub-config
  - 🟡 enabled as warnings [`vitest/require-awaited-expect-poll`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-awaited-expect-poll.md), [`vitest/warn-todo`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/warn-todo.md)
  - ❓ enabled conditionally [`vitest/prefer-called-exactly-once-with`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-exactly-once-with.md) (for Vitest 3+)
  - added options that choose between the new rules: `enforceEachOrFor` ([`vitest/consistent-each-for`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-each-for.md), `each` by default) and `enforceToBeCalledStyle` ([`vitest/prefer-called-once`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-once.md) by default or [`vitest/prefer-called-times`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-times.md))
  - set `expectAssertions: true` for [`vitest/no-conditional-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-conditional-expect.md)
- `astro-eslint-parser`: [1.2.2 → 3.2.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v1.2.2...v3.2.0)
- `eslint` (peer dependency): [9.26.0 → 10.17.0](https://github.com/eslint/eslint/compare/v9.26.0...v10.17.0)
  - 🟢 enabled [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars)
- `eslint-import-resolver-typescript`: [4.3.4 → 4.4.6](https://github.com/import-js/eslint-import-resolver-typescript/compare/v4.3.4...v4.4.6)
- `eslint-plugin-astro`: [1.3.1 → 3.2.3](https://github.com/ota-meshi/eslint-plugin-astro/compare/v1.3.1...v3.2.3)
  - 🟢 enabled [`astro/no-prerender-export-outside-pages`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-prerender-export-outside-pages), [`astro/no-unsafe-inline-scripts`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-unsafe-inline-scripts)
  - disabled [`astro/valid-compile`](https://ota-meshi.github.io/eslint-plugin-astro/rules/valid-compile), because it was deprecated
- `eslint-plugin-case-police`: [2.0.0 → 2.2.1](https://github.com/made-in-common/case-police/compare/v2.0.0...v2.2.1)
- `eslint-plugin-css`: [0.11.0 → 0.12.0](https://github.com/ota-meshi/eslint-plugin-css/compare/v0.11.0...v0.12.0)
- `eslint-plugin-de-morgan`: [1.2.1 → 2.3.0](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v1.2.1...v2.3.0)
- `eslint-plugin-es-x`: [8.6.2 → 10.1.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v8.6.2...v10.1.0)
  - ❓ enabled 41 [new rules](https://eslint-config-un.dev/plugins/es) for newer ECMAScript features, like [`es/no-temporal`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-temporal.html) and [`es/no-using-declarations`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-using-declarations.html), if the targeted ECMAScript version lacks the feature
- `eslint-plugin-import-x`: [4.11.1 → 4.20.4](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.11.1...v4.20.4)
- `eslint-plugin-jest`: [28.11.0 → 29.18.3](https://github.com/jest-community/eslint-plugin-jest/compare/v28.11.0...v29.18.3)
  - 🟢 enabled [`jest/no-unneeded-async-expect-function`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-unneeded-async-expect-function.md), [`jest/prefer-mock-return-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md), [`jest/valid-mock-module-path`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-mock-module-path.md), and [`jest/no-error-equal`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-error-equal.md), [`jest/no-unnecessary-assertion`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-unnecessary-assertion.md), [`jest/valid-expect-with-promise`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect-with-promise.md) in the ⚙️ `typescript` Sub-config
  - 🟡 enabled as a warning [`jest/prefer-ending-with-an-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-ending-with-an-expect.md)
- `eslint-plugin-jest-extended`: [3.0.0 → 3.0.1](https://github.com/jest-community/eslint-plugin-jest-extended/compare/v3.0.0...v3.0.1)
- `eslint-plugin-jsdoc`: [50.6.14 → 65.9.3](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.14...v65.9.3)
  - 🟢 enabled [`jsdoc/escape-inline-tags`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/escape-inline-tags.md), [`jsdoc/no-unnecessary-type-assertion`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-unnecessary-type-assertion.md), [`jsdoc/ts-method-signature-style`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-method-signature-style.md), [`jsdoc/ts-no-empty-object-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-no-empty-object-type.md), [`jsdoc/ts-no-unnecessary-template-expression`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-no-unnecessary-template-expression.md), [`jsdoc/ts-prefer-function-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-prefer-function-type.md) and [`jsdoc/type-formatting`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/type-formatting.md) (controlled by the new `formatTypeValues` option)
  - 🟡 enabled as warnings [`jsdoc/require-next-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-next-type.md), [`jsdoc/require-throws-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws-type.md), [`jsdoc/require-yields-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields-type.md)
  - added the `normalizeSeeLinks` option, which enables [`jsdoc/normalize-see-links`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/normalize-see-links.md)
  - set `allowIndentedSections: true` for [`jsdoc/check-indentation`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-indentation.md)
- `eslint-plugin-json-schema-validator`: [5.4.0 → 6.3.2](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.4.0...v6.3.2)
- `eslint-plugin-n`: [17.18.0 → 18.6.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.18.0...v18.6.0)
  - 🟢 enabled [`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md), [`node/prefer-process-get-builtin-module`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-process-get-builtin-module.md), [`node/prefer-global/crypto`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-global/crypto.md), [`node/prefer-global/timers`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-global/timers.md), with the new `preferGlobal.crypto` and `preferGlobal.timers` options for the last two
- `eslint-plugin-node-dependencies`: [1.0.1 → 2.4.0](https://github.com/ota-meshi/eslint-plugin-node-dependencies/compare/v1.0.1...v2.4.0)
- `eslint-plugin-package-json`: [0.31.0 → 1.15.1](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v0.31.0...v1.15.1)
  - 🟢 enabled 37 [`package-json/valid-*` rules](https://eslint-config-un.dev/plugins/package-json), one per property, [`package-json/bin-name-casing`](https://eslint-plugin-package-json.dev/rules/bin-name-casing), [`package-json/consistent-property-aliases`](https://eslint-plugin-package-json.dev/rules/consistent-property-aliases), [`package-json/exports-subpaths-style`](https://eslint-plugin-package-json.dev/rules/exports-subpaths-style), [`package-json/no-local-dependencies`](https://eslint-plugin-package-json.dev/rules/no-local-dependencies), [`package-json/no-nonportable-scripts`](https://eslint-plugin-package-json.dev/rules/no-nonportable-scripts), [`package-json/no-redundant-publishConfig`](https://eslint-plugin-package-json.dev/rules/no-redundant-publishConfig), [`package-json/require-override-restrictions`](https://eslint-plugin-package-json.dev/rules/require-override-restrictions), [`package-json/require-package-json-export`](https://eslint-plugin-package-json.dev/rules/require-package-json-export), [`package-json/scripts-name-casing`](https://eslint-plugin-package-json.dev/rules/scripts-name-casing), [`package-json/specify-peers-locally`](https://eslint-plugin-package-json.dev/rules/specify-peers-locally), [`package-json/valid-peerDependenciesMeta-relationship`](https://eslint-plugin-package-json.dev/rules/valid-peerDependenciesMeta-relationship), and [`package-json/restrict-dist-tags`](https://eslint-plugin-package-json.dev/rules/restrict-dist-tags), which allows no dist-tags by default (`allowedDistTags` option)
  - ❓ enabled conditionally [`package-json/consistent-package-manager-declaration`](https://eslint-plugin-package-json.dev/rules/consistent-package-manager-declaration) (requires `devEngines` if the package manager supports `devEngines.packageManager`, see the `packageManagerDeclaration` option) and [`package-json/require-attribution`](https://eslint-plugin-package-json.dev/rules/require-attribution), [`package-json/require-exports`](https://eslint-plugin-package-json.dev/rules/require-properties/require-exports), [`package-json/require-license`](https://eslint-plugin-package-json.dev/rules/require-properties/require-license), [`package-json/require-repository`](https://eslint-plugin-package-json.dev/rules/require-properties/require-repository), [`package-json/require-sideEffects`](https://eslint-plugin-package-json.dev/rules/require-properties/require-sideEffects), [`package-json/require-type`](https://eslint-plugin-package-json.dev/rules/require-properties/require-type) (if the `publishable` option is set)
  - added the `banTopLevelProperties` option, which enables [`package-json/restrict-top-level-properties`](https://eslint-plugin-package-json.dev/rules/restrict-top-level-properties)
  - disabled `package-json/valid-package-definition`, which the plugin replaced with the `valid-*` rules, and `package-json/valid-local-dependency`, which it removed
- `eslint-plugin-perfectionist`: [4.12.3 → 5.14.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.12.3...v5.14.0)
  - [**BREAKING**] see the [v5 release notes](https://github.com/azat-io/eslint-plugin-perfectionist/releases/tag/v5.0.0)
  - added the ⚙️ `sortArrays`, `sortConstructorParameters`, `sortExportAttributes` and `sortImportAttributes` Sub-configs for the new rules, all disabled by default
- `eslint-plugin-pinia`: [0.4.1 → 0.4.2](https://github.com/lisilinhart/eslint-plugin-pinia/compare/v0.4.1...v0.4.2)
- `eslint-plugin-pnpm`: [0.3.1 → 1.10.0](https://github.com/made-in-common/pnpm-workspace-utils/compare/v0.3.1...v1.10.0)
  - 🟢 enabled `pnpm/yaml-no-anonymous-catalog`, `pnpm/yaml-valid-packages` in the ⚙️ `pnpmWorkspace` Sub-config
  - added the `enforcePnpmWorkspaceSettings` option to the ⚙️ `pnpmWorkspace` Sub-config, which enables `pnpm/yaml-enforce-settings`
- `eslint-plugin-prefer-arrow-functions`: [3.6.2 → 4.0.0](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/compare/3.6.2...4.0.0)
- `eslint-plugin-promise`: [7.2.1 → 7.3.0](https://github.com/eslint-community/eslint-plugin-promise/compare/v7.2.1...v7.3.0)
- `eslint-plugin-qwik`: 1.13.0 → 1.20.5
  - 🟢 enabled `qwik/no-async-prevent-default`
- `eslint-plugin-react-hooks`: 5.2.0 → 7.1.1
  - 🟢 enabled the React Compiler rules `react-hooks/capitalized-calls`, [`react-hooks/config`](https://react.dev/reference/eslint-plugin-react-hooks/lints/config), [`react-hooks/error-boundaries`](https://react.dev/reference/eslint-plugin-react-hooks/lints/error-boundaries), `react-hooks/exhaustive-effect-dependencies`, `react-hooks/fbt`, [`react-hooks/gating`](https://react.dev/reference/eslint-plugin-react-hooks/lints/gating), [`react-hooks/globals`](https://react.dev/reference/eslint-plugin-react-hooks/lints/globals), [`react-hooks/immutability`](https://react.dev/reference/eslint-plugin-react-hooks/lints/immutability), [`react-hooks/incompatible-library`](https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library), `react-hooks/invariant`, `react-hooks/memo-dependencies`, `react-hooks/memoized-effect-dependencies`, `react-hooks/no-deriving-state-in-effects`, [`react-hooks/preserve-manual-memoization`](https://react.dev/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization), [`react-hooks/purity`](https://react.dev/reference/eslint-plugin-react-hooks/lints/purity), [`react-hooks/refs`](https://react.dev/reference/eslint-plugin-react-hooks/lints/refs), `react-hooks/rule-suppression`, [`react-hooks/set-state-in-effect`](https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect), [`react-hooks/set-state-in-render`](https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-render), [`react-hooks/static-components`](https://react.dev/reference/eslint-plugin-react-hooks/lints/static-components), `react-hooks/syntax`, `react-hooks/void-use-memo`
  - 🟡 enabled as warnings the React Compiler rules [`react-hooks/unsupported-syntax`](https://react.dev/reference/eslint-plugin-react-hooks/lints/unsupported-syntax), [`react-hooks/use-memo`](https://react.dev/reference/eslint-plugin-react-hooks/lints/use-memo)
  - added the `enableReactCompilerRules` option to the ⚙️ `hooks` Sub-config, which turns off all React Compiler rules if set to `false`
- `eslint-plugin-react-refresh`: [0.4.20 → 0.5.8](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.4.20...v0.5.8)
- `eslint-plugin-regexp`: [2.7.0 → 3.3.3](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v2.7.0...v3.3.3)
- `eslint-plugin-security`: [3.0.1 → 4.2.1](https://github.com/eslint-community/eslint-plugin-security/compare/v3.0.1...eslint-plugin-security-v4.2.1)
  - 🟢 enabled [`security/detect-invisible-characters`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-invisible-characters.md)
- `eslint-plugin-solid`: 0.14.5 → 0.20.1
  - 🟢 enabled [`solid/no-boolean-enumerated-attribute`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-boolean-enumerated-attribute.md), [`solid/valid-use-server`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/valid-use-server.md), [`solid/validate-jsx-nesting`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/validate-jsx-nesting.md), and [`solid/no-unassigned-vars`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unassigned-vars.md), which replaces the core [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars) in Solid files and takes its severity from the `js` Config
  - ❓ enabled conditionally [`solid/action-yield-after-await`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/action-yield-after-await.md), [`solid/no-accessor-as-prop`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-accessor-as-prop.md), [`solid/no-browser-globals-in-server-function`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-browser-globals-in-server-function.md), [`solid/no-invalid-server-capture`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-invalid-server-capture.md), [`solid/no-module-scope-reactive-primitive`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-module-scope-reactive-primitive.md), [`solid/no-restated-default-options`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-restated-default-options.md), [`solid/no-single-arg-create-effect`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-single-arg-create-effect.md), [`solid/no-store-mutation-outside-setter`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-store-mutation-outside-setter.md), [`solid/no-unused-signal`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unused-signal.md), [`solid/no-write-in-pure-computation`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-write-in-pure-computation.md), [`solid/prefer-onSettled-for-side-effects`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-onSettled-for-side-effects.md), [`solid/prefer-structured-class`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-structured-class.md), [`solid/removed-api`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/removed-api.md), [`solid/require-async-server-function`](https://github.com/solidjs/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/require-async-server-function.md) (for Solid 2+)
  - added support for the plugin's `version` and `moduleSources` settings (`plugins.solid.settings`)
- `eslint-plugin-sonarjs`: 3.0.2 → 4.2.3
  - 🟢 enabled `sonar/avoid-mutating-nested-properties-of-shallow-clones`, `sonar/dompurify-unsafe-config`, `sonar/dynamically-constructed-templates`, `sonar/hardcoded-secret-signatures`, `sonar/memoize-cache-key`, `sonar/no-debounce-throttle-in-render`, `sonar/no-default-utility-imports`, `sonar/no-floating-point-equality`, `sonar/no-mutate-reactive-state-in-updated-hook`, `sonar/no-session-cookies-on-static-assets`, `sonar/no-vue-class-component`, `sonar/no-vue-mixins`, `sonar/prefer-native-axios-alternative`, `sonar/prefer-native-jquery-alternative`, `sonar/prefer-native-lodash-alternative`, `sonar/review-blockchain-mnemonic`, `sonar/super-linear-regex`
  - 🟡 enabled as a warning `sonar/links-identical-texts-different-targets`
  - ❓ enabled conditionally `sonar/assertions-in-test-cases`, `sonar/async-test-assertions`, `sonar/composite-assertions`, `sonar/explicit-test-skip`, `sonar/hooks-before-test-cases`, `sonar/no-debug-commands-in-ui-tests`, `sonar/no-duplicate-parameterized-test-case`, `sonar/no-duplicate-test-title`, `sonar/no-empty-parameterized-test-dataset`, `sonar/no-empty-test-title`, `sonar/no-fixed-wait-in-tests`, `sonar/no-forced-browser-interaction`, `sonar/no-incompatible-assertion-types`, `sonar/no-interpolation-in-inline-snapshots`, `sonar/no-mixed-completion-style`, `sonar/no-trivial-assertions`, `sonar/parameterized-tests`, `sonar/prefer-cypress-should`, `sonar/prefer-specific-assertions`, `sonar/synchronous-exception-assertions`, `sonar/synchronous-suite-callback` (if the `testsRules` option is set)
  - disabled `sonar/confidential-information-logging`, `sonar/frame-ancestors`, `sonar/hidden-files`, `sonar/no-intrusive-permissions`, `sonar/no-ip-forward`, `sonar/no-mixed-content`, `sonar/no-unsafe-unzip`, `sonar/os-command`, because they were deprecated
- `eslint-plugin-svelte`: [3.5.1 → 3.24.1](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.5.1...eslint-plugin-svelte@3.24.1)
  - 🟢 enabled [`svelte/no-add-event-listener`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-add-event-listener), [`svelte/no-at-const-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-const-tags), [`svelte/no-bind-value-on-checkable-inputs`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-bind-value-on-checkable-inputs), [`svelte/no-conflicting-module-names`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-conflicting-module-names), [`svelte/no-navigation-without-resolve`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-resolve), [`svelte/no-nested-style-tag`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-nested-style-tag), [`svelte/no-top-level-browser-globals`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-top-level-browser-globals), [`svelte/prefer-attribute-interpolation`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-attribute-interpolation), [`svelte/prefer-derived-over-derived-by`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-derived-over-derived-by), [`svelte/prefer-svelte-reactivity`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-svelte-reactivity), [`svelte/prefer-writable-derived`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-writable-derived)
  - ❓ enabled conditionally [`svelte/require-event-prefix`](https://sveltejs.github.io/eslint-plugin-svelte/rules/require-event-prefix) (for Svelte 5+)
  - disabled [`svelte/no-navigation-without-base`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-base), because it was deprecated in favor of [`svelte/no-navigation-without-resolve`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-resolve)
- `eslint-plugin-tailwindcss`: [3.18.0 → 4.4.0](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v3.18.0...v4.4.0)
  - [**BREAKING**] the plugin now only supports Tailwind CSS v4
  - 🟢 enabled [`tailwindcss/important-modifier-suffix`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/important-modifier-suffix.md)
  - 🟡 enabled as a warning [`tailwindcss/enforces-canonical-classname`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/enforces-canonical-classname.md)
  - disabled `tailwindcss/migration-from-tailwind-2`, because the plugin removed it
- `eslint-plugin-toml`: [0.12.0 → 1.5.1](https://github.com/ota-meshi/eslint-plugin-toml/compare/v0.12.0...v1.5.1)
  - [**BREAKING**] the plugin now provides the `toml` language, which replaces `toml-eslint-parser`, so set `language: 'toml/toml'` instead of the parser in your own flat configs. TOML 1.1.0 is now the default version
  - 🟢 enabled [`toml/inline-table-curly-newline`](https://ota-meshi.github.io/eslint-plugin-toml/rules/inline-table-curly-newline.html), [`toml/inline-table-key-value-newline`](https://ota-meshi.github.io/eslint-plugin-toml/rules/inline-table-key-value-newline.html)
- `eslint-plugin-unicorn`: [59.0.1 → 81.0.2](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v59.0.1...v81.0.2)
  - [**BREAKING**] the plugin renamed `unicorn/prefer-dom-node-dataset` to [`unicorn/dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/dom-node-dataset.md), `unicorn/prefer-json-parse-buffer` to [`unicorn/consistent-json-file-read`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-json-file-read.md), `unicorn/prevent-abbreviations` to [`unicorn/name-replacements`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/name-replacements.md) and `unicorn/no-array-for-each` to [`unicorn/no-for-each`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-for-each.md)
  - 🟢 enabled [`unicorn/better-dom-traversing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/better-dom-traversing.md), [`unicorn/class-reference-in-static-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/class-reference-in-static-methods.md), [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md), [`unicorn/consistent-compound-words`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-compound-words.md), [`unicorn/consistent-conditional-object-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-conditional-object-spread.md), [`unicorn/consistent-export-decorator-position`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-export-decorator-position.md), [`unicorn/consistent-optional-chaining`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-optional-chaining.md), [`unicorn/consistent-template-literal-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-template-literal-escape.md), [`unicorn/consistent-tuple-labels`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-tuple-labels.md), [`unicorn/default-export-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/default-export-style.md), [`unicorn/explicit-timer-delay`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/explicit-timer-delay.md), [`unicorn/no-accidental-bitwise-operator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-accidental-bitwise-operator.md), [`unicorn/no-adjacent-block-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-adjacent-block-comments.md), [`unicorn/no-array-concat-in-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-concat-in-loop.md), [`unicorn/no-array-fill-with-reference-type`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-fill-with-reference-type.md), [`unicorn/no-array-from-fill`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-from-fill.md), [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md), [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md), [`unicorn/no-array-sort-for-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort-for-min-max.md), [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md), [`unicorn/no-async-iterator-callback`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-async-iterator-callback.md), [`unicorn/no-blob-to-file`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-blob-to-file.md), [`unicorn/no-boolean-sort-comparator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-boolean-sort-comparator.md), [`unicorn/no-break-in-nested-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-break-in-nested-loop.md), [`unicorn/no-canvas-to-image`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-canvas-to-image.md), [`unicorn/no-caught-error-message-rewrite`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-caught-error-message-rewrite.md), [`unicorn/no-chained-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-chained-comparison.md), [`unicorn/no-collection-bracket-access`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-collection-bracket-access.md), [`unicorn/no-conflicting-constraints`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-conflicting-constraints.md), [`unicorn/no-confusing-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-confusing-array-splice.md), [`unicorn/no-confusing-array-with`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-confusing-array-with.md), [`unicorn/no-constant-zero-expression`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-constant-zero-expression.md), [`unicorn/no-declarations-before-early-exit`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-declarations-before-early-exit.md), [`unicorn/no-double-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-double-comparison.md), [`unicorn/no-duplicate-if-branches`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-if-branches.md), [`unicorn/no-duplicate-logical-operands`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-logical-operands.md), [`unicorn/no-duplicate-loops`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-loops.md), [`unicorn/no-duplicate-set-values`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-set-values.md), [`unicorn/no-error-property-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-error-property-assignment.md), [`unicorn/no-exports-in-scripts`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-exports-in-scripts.md), [`unicorn/no-immediate-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-immediate-mutation.md), [`unicorn/no-impossible-length-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-impossible-length-comparison.md), [`unicorn/no-incomplete-accessor-override`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incomplete-accessor-override.md), [`unicorn/no-incorrect-query-selector`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incorrect-query-selector.md), [`unicorn/no-incorrect-template-string-interpolation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incorrect-template-string-interpolation.md), [`unicorn/no-ineffective-csp-directives`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-ineffective-csp-directives.md), [`unicorn/no-invalid-argument-count`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-argument-count.md), [`unicorn/no-invalid-boolean-attribute-value`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-boolean-attribute-value.md), [`unicorn/no-invalid-character-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-character-comparison.md), [`unicorn/no-invalid-dom-token`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-dom-token.md), [`unicorn/no-invalid-file-input-accept`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-file-input-accept.md), [`unicorn/no-invalid-integrity`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-integrity.md), [`unicorn/no-invalid-intl-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-intl-options.md), [`unicorn/no-invalid-property-descriptor`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-property-descriptor.md), [`unicorn/no-invalid-response-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-response-options.md), [`unicorn/no-invalid-style-set-property`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-style-set-property.md), [`unicorn/no-invalid-temporal-arithmetic`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-temporal-arithmetic.md), [`unicorn/no-invalid-url-protocol-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-url-protocol-comparison.md), [`unicorn/no-invalid-well-known-symbol-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-well-known-symbol-methods.md), [`unicorn/no-late-current-target-access`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-late-current-target-access.md), [`unicorn/no-late-event-control`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-late-event-control.md), [`unicorn/no-loop-iterable-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-loop-iterable-mutation.md), [`unicorn/no-magic-escape-sequences`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-magic-escape-sequences.md), [`unicorn/no-mismatched-map-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-mismatched-map-key.md), [`unicorn/no-misrefactored-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-misrefactored-assignment.md), [`unicorn/no-multiple-promise-resolver-calls`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-multiple-promise-resolver-calls.md), [`unicorn/no-negated-array-predicate`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-negated-array-predicate.md), [`unicorn/no-negated-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-negated-comparison.md), [`unicorn/no-non-function-verb-prefix`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-non-function-verb-prefix.md), [`unicorn/no-nonstandard-builtin-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-nonstandard-builtin-properties.md), [`unicorn/no-object-methods-with-collections`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-object-methods-with-collections.md), [`unicorn/no-optional-chaining-on-undeclared-variable`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-optional-chaining-on-undeclared-variable.md), [`unicorn/no-prevent-default-in-passive-listener`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-prevent-default-in-passive-listener.md), [`unicorn/no-redundant-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-redundant-comparison.md), [`unicorn/no-repeated-call-wrappers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-repeated-call-wrappers.md), [`unicorn/no-return-array-push`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-return-array-push.md), [`unicorn/no-selector-as-dom-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-selector-as-dom-name.md), [`unicorn/no-shorthand-property-overrides`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-shorthand-property-overrides.md), [`unicorn/no-subtraction-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-subtraction-comparison.md), [`unicorn/no-top-level-side-effects`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-side-effects.md), [`unicorn/no-transition-all`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-transition-all.md), [`unicorn/no-uncalled-method`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-uncalled-method.md), [`unicorn/no-undeclared-class-members`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-undeclared-class-members.md), [`unicorn/no-unnecessary-array-flat-map`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-flat-map.md), [`unicorn/no-unnecessary-boolean-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-boolean-comparison.md), [`unicorn/no-unnecessary-default-arguments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-default-arguments.md), [`unicorn/no-unnecessary-fetch-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-fetch-options.md), [`unicorn/no-unnecessary-global-this`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-global-this.md), [`unicorn/no-unnecessary-nested-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-nested-ternary.md), [`unicorn/no-unnecessary-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-parameters.md), [`unicorn/no-unnecessary-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-splice.md), [`unicorn/no-unnecessary-string-trim`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-string-trim.md), [`unicorn/no-unsafe-buffer-conversion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-buffer-conversion.md), [`unicorn/no-unsafe-json-serialization`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-json-serialization.md), [`unicorn/no-unsafe-promise-all-settled-values`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-promise-all-settled-values.md), [`unicorn/no-unsafe-property-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-property-key.md), [`unicorn/no-unsafe-sqlite-interpolation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-sqlite-interpolation.md), [`unicorn/no-unsafe-string-replacement`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-string-replacement.md), [`unicorn/no-unused-builtin-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-builtin-method-return.md), [`unicorn/no-unused-iterator-helper`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-iterator-helper.md), [`unicorn/no-url-in-search-params`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-url-in-search-params.md), [`unicorn/no-useless-boolean-cast`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-boolean-cast.md), [`unicorn/no-useless-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-coercion.md), [`unicorn/no-useless-collection-argument`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-collection-argument.md), [`unicorn/no-useless-compound-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-compound-assignment.md), [`unicorn/no-useless-concat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-concat.md), [`unicorn/no-useless-continue`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-continue.md), [`unicorn/no-useless-delete-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-delete-check.md), [`unicorn/no-useless-else`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-else.md), [`unicorn/no-useless-error-capture-stack-trace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-error-capture-stack-trace.md), [`unicorn/no-useless-iterator-to-array`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-iterator-to-array.md), [`unicorn/no-useless-logical-operand`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-logical-operand.md), [`unicorn/no-useless-override`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-override.md), [`unicorn/no-useless-re-export`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-re-export.md), [`unicorn/no-useless-recursion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-recursion.md), [`unicorn/no-useless-set-construction`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-set-construction.md), [`unicorn/no-useless-template-literals`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-template-literals.md), [`unicorn/no-using-resource-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-using-resource-escape.md), [`unicorn/no-xor-as-exponentiation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-xor-as-exponentiation.md), [`unicorn/prefer-abort-signal-any`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-abort-signal-any.md), [`unicorn/prefer-abort-signal-timeout`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-abort-signal-timeout.md), [`unicorn/prefer-add-event-listener-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-add-event-listener-options.md), [`unicorn/prefer-aggregate-error`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-aggregate-error.md), [`unicorn/prefer-array-from-async`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-async.md), [`unicorn/prefer-array-from-map`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-map.md), [`unicorn/prefer-array-from-range`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-range.md), [`unicorn/prefer-array-iterable-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-iterable-methods.md), [`unicorn/prefer-array-last-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-last-methods.md), [`unicorn/prefer-array-slice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-slice.md), [`unicorn/prefer-bigint-literals`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-bigint-literals.md), [`unicorn/prefer-block-statement-over-iife`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-block-statement-over-iife.md), [`unicorn/prefer-boolean-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-boolean-return.md), [`unicorn/prefer-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-class-fields.md), [`unicorn/prefer-classlist-toggle`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-classlist-toggle.md), [`unicorn/prefer-combined-guards`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-combined-guards.md), [`unicorn/prefer-continue`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-continue.md), [`unicorn/prefer-direct-iteration`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-direct-iteration.md), [`unicorn/prefer-dom-node-replace-children`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dom-node-replace-children.md), [`unicorn/prefer-early-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-early-return.md), [`unicorn/prefer-escaped-irregular-whitespace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-escaped-irregular-whitespace.md), [`unicorn/prefer-flat-math-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-flat-math-min-max.md), [`unicorn/prefer-get-or-insert-computed`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-get-or-insert-computed.md), [`unicorn/prefer-has-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-has-check.md), [`unicorn/prefer-hoisting-branch-code`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-hoisting-branch-code.md), [`unicorn/prefer-identifier-import-export-specifiers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-identifier-import-export-specifiers.md), [`unicorn/prefer-includes-over-repeated-comparisons`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-includes-over-repeated-comparisons.md), [`unicorn/prefer-iterable-in-constructor`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterable-in-constructor.md), [`unicorn/prefer-iterator-helpers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-helpers.md), [`unicorn/prefer-iterator-to-array-at-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-to-array-at-end.md), [`unicorn/prefer-literal-ascii`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-literal-ascii.md), [`unicorn/prefer-location-assign`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-location-assign.md), [`unicorn/prefer-map-from-entries`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-map-from-entries.md), [`unicorn/prefer-map-get`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-map-get.md), [`unicorn/prefer-math-abs`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-abs.md), [`unicorn/prefer-math-constants`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-constants.md), [`unicorn/prefer-minimal-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-minimal-ternary.md), [`unicorn/prefer-named-character-references`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-named-character-references.md), [`unicorn/prefer-number-is-safe-integer`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-is-safe-integer.md), [`unicorn/prefer-object-define-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-define-properties.md), [`unicorn/prefer-object-destructuring-defaults`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-destructuring-defaults.md), [`unicorn/prefer-object-iterable-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-iterable-methods.md), [`unicorn/prefer-observer-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-observer-apis.md), [`unicorn/prefer-options-parameter`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-options-parameter.md), [`unicorn/prefer-path2d`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-path2d.md), [`unicorn/prefer-private-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-private-class-fields.md), [`unicorn/prefer-promise-static-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-static-methods.md), [`unicorn/prefer-promise-with-resolvers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-with-resolvers.md), [`unicorn/prefer-queue-microtask`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-queue-microtask.md), [`unicorn/prefer-response-static-json`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-response-static-json.md), [`unicorn/prefer-scoped-selector`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-scoped-selector.md), [`unicorn/prefer-set-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-set-methods.md), [`unicorn/prefer-short-arrow-method`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-short-arrow-method.md), [`unicorn/prefer-short-escape-sequences`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-short-escape-sequences.md), [`unicorn/prefer-simple-condition-first`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simple-condition-first.md), [`unicorn/prefer-simple-sort-comparator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simple-sort-comparator.md), [`unicorn/prefer-simplified-conditions`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simplified-conditions.md), [`unicorn/prefer-single-array-predicate`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-array-predicate.md), [`unicorn/prefer-single-object-destructuring`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-object-destructuring.md), [`unicorn/prefer-single-replace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-replace.md), [`unicorn/prefer-smaller-scope`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-smaller-scope.md), [`unicorn/prefer-split-limit`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-split-limit.md), [`unicorn/prefer-string-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-coercion.md), [`unicorn/prefer-string-match-all`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-match-all.md), [`unicorn/prefer-string-pad-start-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-pad-start-end.md), [`unicorn/prefer-string-repeat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-repeat.md), [`unicorn/prefer-temporal-conversion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-temporal-conversion.md), [`unicorn/prefer-then-catch`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-then-catch.md), [`unicorn/prefer-unary-minus`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-unary-minus.md), [`unicorn/prefer-unicode-code-point-escapes`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-unicode-code-point-escapes.md), [`unicorn/prefer-url-can-parse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-can-parse.md), [`unicorn/prefer-url-href`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-href.md), [`unicorn/prefer-url-search-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-search-parameters.md), [`unicorn/prefer-while-loop-condition`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-while-loop-condition.md), [`unicorn/require-css-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-css-escape.md), [`unicorn/require-frontmatter-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-frontmatter-fields.md), [`unicorn/require-module-attributes`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-module-attributes.md), [`unicorn/require-module-specifiers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-module-specifiers.md), [`unicorn/require-passive-events`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-passive-events.md), [`unicorn/require-proxy-trap-boolean-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-proxy-trap-boolean-return.md), [`unicorn/require-spread-parentheses`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-spread-parentheses.md), [`unicorn/require-text-decoder-streaming`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-text-decoder-streaming.md), [`unicorn/switch-case-break-position`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/switch-case-break-position.md)
  - 🟢 enabled [`unicorn/no-empty-link-text`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-empty-link-text.md), [`unicorn/no-javascript-url`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-javascript-url.md), [`unicorn/no-leading-empty-lines`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-leading-empty-lines.md), [`unicorn/no-loss-of-precision`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-loss-of-precision.md) only in the new language Sub-configs
  - disabled the deprecated `unicorn/no-hex-escape`, which [`unicorn/prefer-literal-ascii`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-literal-ascii.md) and [`unicorn/prefer-unicode-code-point-escapes`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-unicode-code-point-escapes.md) replace
- `eslint-plugin-unused-imports`: [4.1.4 → 4.4.1](https://github.com/sweepline/eslint-plugin-unused-imports/compare/v4.1.4...v4.4.1)
- `eslint-plugin-vue`: [10.1.0 → 10.14.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.1.0...v10.14.0)
  - 🟢 enabled [`vue/no-content-outside-block`](https://eslint.vuejs.org/rules/no-content-outside-block.html), [`vue/no-define-model-default`](https://eslint.vuejs.org/rules/no-define-model-default.html), [`vue/no-deprecated-html-elements`](https://eslint.vuejs.org/rules/no-deprecated-html-elements.html), [`vue/no-duplicate-class-names`](https://eslint.vuejs.org/rules/no-duplicate-class-names.html), [`vue/no-negated-condition`](https://eslint.vuejs.org/rules/no-negated-condition.html), [`vue/no-negated-v-if-condition`](https://eslint.vuejs.org/rules/no-negated-v-if-condition.html), [`vue/no-props-shadow`](https://eslint.vuejs.org/rules/no-props-shadow.html), [`vue/no-shadow-native-events`](https://eslint.vuejs.org/rules/no-shadow-native-events.html), [`vue/no-undef-directives`](https://eslint.vuejs.org/rules/no-undef-directives.html), [`vue/prefer-single-event-payload`](https://eslint.vuejs.org/rules/prefer-single-event-payload.html), [`vue/prefer-v-model`](https://eslint.vuejs.org/rules/prefer-v-model.html)
  - 🟡 enabled as a warning [`vue/no-dollar-el`](https://eslint.vuejs.org/rules/no-dollar-el.html)
  - most of the HTML tags disallowed by default are now reported by [`vue/no-deprecated-html-elements`](https://eslint.vuejs.org/rules/no-deprecated-html-elements.html) instead of [`vue/no-restricted-html-elements`](https://eslint.vuejs.org/rules/no-restricted-html-elements.html), and the `disallowedHtmlTags` option affects both rules
  - set `["inline", "inline-function"]` for [`vue/v-on-handler-style`](https://eslint.vuejs.org/rules/v-on-handler-style.html), so it disallows `$event` in inline handlers and allows inline functions with parameters
- `eslint-plugin-vuejs-accessibility`: [2.4.1 → 2.6.3](https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility/compare/v2.4.1...v2.6.3)
- `eslint-plugin-yml`: [1.18.0 → 3.10.1](https://github.com/ota-meshi/eslint-plugin-yml/compare/v1.18.0...v3.10.1)
  - [**BREAKING**] the plugin now provides the `yaml` language, which replaces `yaml-eslint-parser`, so set `language: 'yaml/yaml'` instead of the parser in your own flat configs
  - 🟢 enabled [`yaml/no-trailing-spaces`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-trailing-spaces.html)
- `svelte-eslint-parser`: [1.1.3 → 1.13.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.1.3...v1.13.0)
- `typescript-eslint`: [8.32.0 → 8.77.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.32.0...v8.77.0)
  - 🟢 enabled [`ts/no-generated-empty-object-type`](https://typescript-eslint.io/rules/no-generated-empty-object-type), [`ts/no-unsafe-class-instance-assignment`](https://typescript-eslint.io/rules/no-unsafe-class-instance-assignment), [`ts/no-unsafe-enum-assignment`](https://typescript-eslint.io/rules/no-unsafe-enum-assignment), [`ts/no-unused-destructure-type-properties`](https://typescript-eslint.io/rules/no-unused-destructure-type-properties), [`ts/no-unused-private-class-members`](https://typescript-eslint.io/rules/no-unused-private-class-members), [`ts/no-useless-default-assignment`](https://typescript-eslint.io/rules/no-useless-default-assignment), [`ts/strict-void-return`](https://typescript-eslint.io/rules/strict-void-return)
  - 🟡 enabled as a warning [`ts/no-unsafe-operand`](https://typescript-eslint.io/rules/no-unsafe-operand), which the ⚙️ `disableNoUnsafe` Sub-config also turns off
  - disabled [`ts/no-loop-func`](https://typescript-eslint.io/rules/no-loop-func), because it was deprecated
  - set `checkUnknown: true` for [`ts/no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string)
  - added the `extraVariableTypesToRemove` option, which sets the unused variables that the autofix of [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars) removes (`{imports: true}` by default)
- `vue-eslint-parser`: [10.1.3 → 10.5.1](https://github.com/vuejs/vue-eslint-parser/compare/v10.1.3...v10.5.1)

## 0.10.0

- New config: `svelte` via [`eslint-plugin-svelte`](https://npmx.dev/eslint-plugin-svelte), enabled automatically if `svelte` package is installed.
- New config: `es` via [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x), **<u>disabled</u>** by default.
- New config: `cloudfrontFunctions` for [Amazon CloudFront Functions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-functions.html), **<u>disabled</u>** by default.
- New config: `solid` via [`eslint-plugin-solid`](https://npmx.dev/eslint-plugin-solid), enabled automatically if `solid-js` package is installed.
- New config: `nodeDependencies` via [`eslint-plugin-node-dependencies`](https://npmx.dev/eslint-plugin-node-dependencies), **<u>disabled</u>** by default.
- New config: `jsInline` via [`eslint-plugin-html`](https://npmx.dev/eslint-plugin-html), enabled by default.
- New config: `html` via [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin), enabled by default unless `angular` config is enabled.
- [**BREAKING**] Minimum supported ESLint version is now `^9.15.0` as support for `meta.defaultOptions` is necessary for some rules to work.
- [**BREAKING**] Set the minimum supported Node.js version to 20.
- ESLint plugins are now loaded on demand, i.e. only if they are actually used anywhere in the config. You can opt out of this behavior by setting `loadPluginsOnDemand` option to `false`.
- Added an option to `import` config to specify `eslint-plugin-import-x` plugin settings.
- [**BREAKING**] Passing empty array to `files` will now disable the config.
- Set a new option `allowRethrowing: true` for [`@typescript-eslint/only-throw-error`](https://typescript-eslint.io/rules/only-throw-error) rule.
- Enabled [`vue/no-custom-modifiers-on-v-model`](https://eslint.vuejs.org/rules/no-custom-modifiers-on-v-model.html) and [`vue/no-multiple-template-root`](https://eslint.vuejs.org/rules/no-multiple-template-root.html) rules for Vue 2 codebases.
- Introduced a new root option `mode` with possible values of `app` and `lib`. It currently only controls whether you're allowed to import from `devDependencies` or not.
- [**BREAKING**] Importing from `peerDependencies` is now allowed by default (rule: [`no-extraneous-dependencies`]). Also disabled this rule in `cli` config.
- Added the ability to change plugin prefixes.
- `extraConfigs` now always get a name in the form of `eslint-config-un/extra-config/<provided name or "unnamed<config index>">`.
- Set a new option `reportGlobalThis: true` for [`no-shadow-restricted-names`](https://eslint.org/docs/latest/rules/no-shadow-restricted-names) rule.

### Dependencies

- `typescript-eslint`: [8.31.1 → 8.32.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.31.1...v8.32.0)
  - 🟢 (enabled) [`no-unnecessary-type-conversion`](https://typescript-eslint.io/rules/no-unnecessary-type-conversion).
- `angular-eslint`: [19.3.0 → 19.4.0](https://github.com/angular-eslint/angular-eslint/compare/v19.3.0...v19.4.0)
  - 🟢 (enabled) [`prefer-template-literal`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-template-literal.md)
  - 🟢 [`prefer-output-emitter-ref`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-output-emitter-ref.md)
- `eslint-plugin-vue`: [10.0.1 → 10.1.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.0.1...v10.1.0)
  - 🟢 (enabled) [`define-props-destructuring`](https://eslint.vuejs.org/rules/define-props-destructuring.html). Enforced **no props destructuring** by default.
- `eslint-plugin-unicorn`: [59.0.0 → 59.0.1](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v59.0.0...v59.0.1)
- `@eslint-react/eslint-plugin`: [1.48.5 → 1.49.0](https://github.com/Rel1cx/eslint-react/compare/v1.48.5...v1.49.0)
  - 🟢 (enabled) [`jsx-key-before-spread`](https://eslint-react.xyz/docs/rules/jsx-key-before-spread)
- `@next/eslint-plugin-next`: [15.3.1 → 15.3.2](https://github.com/vercel/next.js/compare/v15.3.1...v15.3.2)
- `@vitest/eslint-plugin`: [1.1.43 → 1.1.44](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.43...v1.1.44)
- `eslint-config-prettier`: [10.1.2 → 10.1.5](https://github.com/prettier/eslint-config-prettier/compare/v10.1.2...v10.1.5)
- `eslint-plugin-import-x`: [4.11.0 → 4.11.1](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.11.0...v4.11.1)
- `eslint-plugin-jsdoc`: [50.6.11 → 50.6.14](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.11...v50.6.14)

## 0.9.0

- New config: `nextJs` via [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next), enabled automatically if `next` package is installed.
- New config: `casePolice` via [`eslint-plugin-case-police`](https://npmx.dev/eslint-plugin-case-police), **<u>disabled</u>** by default.
- New config: `astro` via [`eslint-plugin-astro`](https://npmx.dev/eslint-plugin-astro), enabled automatically if `astro` package is installed.
- `packageJson` config: added `requireFields` option to require the specified fields to be present in the package.json file.

### Dependencies

- `eslint-plugin-unicorn`: [58.0.0 → 59.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v58.0.0...v59.0.0)
  - 🟢 (enabled) [`prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) enabled in `node` config if detected supported Node.js version is a subset of `>=20.11` version range.
  - 🟢 [`no-unnecessary-array-flat-depth`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-flat-depth.md)
  - 🟢 [`no-unnecessary-array-splice-count`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-splice-count.md)
  - [**BREAKING**] `no-array-push-push` renamed to [`prefer-single-call`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-call.md)
  - [**BREAKING**] `no-length-as-slice-end` renamed to [`no-unnecessary-slice-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-slice-end.md)
- `@eslint-react/eslint-plugin`: [1.48.4 → 1.48.5](https://github.com/Rel1cx/eslint-react/compare/v1.48.4...v1.48.5)
- `typescript-eslint`: [8.31.0 → 8.31.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.31.0...v8.31.1)
  - [**BREAKING**] [`no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition) autofix was previously disabled, but it's now downgraded to a suggestion, as a result it have lost the `disable-autofix` prefix.
- `eslint-plugin-import-x`: [4.10.6 → 4.11.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.10.6...v4.11.0)
- `eslint-plugin-jsdoc`: [50.6.9 → 50.6.11](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.9...v50.6.11)
- `eslint-plugin-package-json`: [0.29.1 → 0.31.0](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.29.1...v0.31.0)
  - 🔴 (off) [`restrict-dependency-ranges`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-dependency-ranges.md)
  - 🔴 [`require-description`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-description.md)
- `eslint-plugin-perfectionist`: [4.10.1 → 4.12.3](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.10.1...v4.12.3)
- `eslint-plugin-vue`: [10.0.0 → 10.0.1](https://github.com/vuejs/eslint-plugin-vue/compare/v10.0.0...v10.0.1)
- `eslint-plugin-yml`: [1.17.0 → 1.18.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v1.17.0...v1.18.0)
- `eslint-plugin-n`: [17.16.1 → 17.18.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.1...v17.18.0)

## 0.8.2

- Prevented a crash when Tailwind v4 is installed by completely disabling `tailwind` config and `eslint-plugin-tailwindcss` plugin, which tries to import `tailwindcss/resolveConfig` which doesn't exist anymore in v4.

## 0.8.1

- Fixed incorrect `@eslint-react/dom` rule name generation.

## 0.8.0

- New config: `react` via [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin), [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react), [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks), [`eslint-plugin-react-refresh`](https://npmx.dev/eslint-plugin-react-refresh) and [`eslint-plugin-react-compiler`](https://npmx.dev/eslint-plugin-react-compiler), enabled automatically if `react` package is installed.
- New config: `jsx-a11y` via [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y), enabled by default.
- New config: `pnpm` via [`eslint-plugin-pnpm`](https://npmx.dev/eslint-plugin-pnpm), enabled automatically if `pnpm` is detected as a used package manager by [`package-manager-detector`](https://npmx.dev/package-manager-detector).
- Set new options `ignoreOverrideMethods: true` and `ignoreClassesWithImplements: 'all'` to the base [`class-methods-use-this` rule](https://eslint.org/docs/latest/rules/class-methods-use-this).
- `overrides` can now accept a function that receives the severity and options possibly set by our config.

### Dependencies

- `typescript-eslint`: [8.26.1 → 8.31.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.26.1...v8.31.0)
  - [**BREAKING**] Re-enabled autofix for [`no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion) since [literal const assertions are now allowed by default](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/#checkliteralconstassertions).
- `angular-eslint`: [19.2.1 → 19.3.0](https://github.com/angular-eslint/angular-eslint/compare/v19.2.1...v19.3.0)
  - 🟢 (enabled) [`prefer-contextual-for-variables`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-contextual-for-variables.md)
- `@eslint-community/eslint-plugin-eslint-comments`: [4.4.1 → 4.5.0](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.4.1...v4.5.0)
- `@eslint/css`: [0.5.0 → 0.7.0](https://github.com/eslint/css/compare/css-v0.5.0...css-v0.7.0)
  - [**BREAKING**] Includes the same breaking changes as outlined in release notes for [v0.6.0](https://github.com/eslint/css/releases/tag/css-v0.6.0) and [v0.7.0](https://github.com/eslint/css/releases/tag/css-v0.7.0).
- `@eslint/markdown`: [6.3.0 → 6.4.0](https://github.com/eslint/markdown/compare/v6.3.0...v6.4.0)
  - Enabled parsing of Front Matter in YAML format by default.
- `@vitest/eslint-plugin`: [1.1.37 → 1.1.43](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.37...v1.1.43)
  - 🟢 (enabled) [`prefer-describe-function-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-describe-function-title.md)
- `eslint-config-prettier`: [10.1.1 → 10.1.2](https://github.com/prettier/eslint-config-prettier/compare/v10.1.1...v10.1.2)
- `eslint-import-resolver-typescript`: [3.9.1 → 4.3.4](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.9.1...v4.3.4)
- `eslint-plugin-import-x`: [4.8.0 → 4.10.6](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.8.0...v4.10.6)
- `eslint-plugin-jsdoc`: [50.6.6 → 50.6.9](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.6...v50.6.9)
- `eslint-plugin-json-schema-validator`: [5.3.1 → 5.4.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.3.1...v5.4.0)
- `eslint-plugin-jsonc`: [2.19.1 → 2.20.0](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v2.19.1...v2.20.0)
- `eslint-plugin-n:` [17.16.2 → 17.17.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.2...v17.17.0)
- `eslint-plugin-package-json`: [0.26.3 → 0.29.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.3...v0.29.1)
  - 🔴 (off) [`require-engines`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-engines.md)
  - 🔴 [`require-types`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-types.md)
- `eslint-plugin-unicorn`: [57.0.0 → 58.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v57.0.0...v58.0.0)
- `eslint-plugin-qwik`: [1.12.1 → 1.13.0](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik%401.12.1...eslint-plugin-qwik%401.13.0)
- `eslint-plugin-react-compiler`: 19.0.0-beta-ebf51a3-20250411 → 19.1.0-rc.1
- `eslint-plugin-react-refresh`: [0.4.19 → 0.4.23](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.4.19...v0.4.23)
- `vue-eslint-parser`: [10.1.1 → 10.1.3](https://github.com/vuejs/vue-eslint-parser/compare/v10.1.1...v10.1.3)

## 0.7.0

- New config: `angular` via [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin) and [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template), enabled automatically if `@angular/core` package is installed and is within the supported version range (from 13 to 19).
- New config: `css` via [`@eslint/css`](https://npmx.dev/@eslint/css), enabled by default unless `stylelint` package is installed.
- Set `allowWithDecorator: true` for [`@typescript-eslint/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class) rule, mostly to avoid unfixable reports in Angular projects.
- If TypeScript config (`ts`) is enabled, [`import/no-deprecated`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-deprecated.md) is now disabled because [the corresponding `@typescript-eslint` rule](https://typescript-eslint.io/rules/no-deprecated) works better (in particular, it accounts for function overloads).
- Override `@typescript-eslint/eslint-plugin` peer dependency of `eslint-plugin-jest` and `eslint-plugin-unused-imports` to avoid loading a wrong version of it.
- "Disable autofix" rules are now generated for all the vanilla ESLint rules.
- [**BREAKING**] "Disable autofix" rules are no longer generated for rules that do not provide fixes.
- Set [`sonarjs/no-clear-text-protocols`](https://sonarsource.github.io/rspec/#/rspec/S5332/javascript) rule severity to `warning` because it might produce many false positives.
- [**BREAKING**] `ts` config: added `configTypeAware` sub-config to replace `filesTypeAware`, `ignoresTypeAware` and `overridesTypeAware` options. Unless explicitly specified, it will use the same `ignores` as the parent config.
- [**BREAKING**] `ts` config: added `configNoTypeAssertion` sub-config to replace `noTypeAssertion` option.
- [**BREAKING**] Enabled [`@typescript-eslint/consistent-return`](https://typescript-eslint.io/rules/consistent-return) rule in `ts` config and disabled the same base rule [`consistent-return`](https://eslint.org/docs/latest/rules/consistent-return).
- [**BREAKING**] Removed `autofixToRemoveUnusedImports` option from `js` config in favor of a separate `unusedImports` config.
- [**BREAKING**] `vue` config: added `configA11y` sub-config to replace `a11y` and `overridesA11y` options.
- [**BREAKING**] `vue` config: added `configPinia` sub-config to replace `pinia` option.
- [**BREAKING**] In pursuit of consistent naming of sub-configs, renamed the following options:
  - `typescript` to `configTypescript` in `jsdoc` config
  - `jsonConfig` to `configJson` in `jsonc` config
  - `jsoncConfig` to `configJsonc` in `jsonc` config
  - `json5Config` to `configJson5` in `jsonc` config
  - `jestExtended` to `configJestExtended` in `jest` config
  - `typescript` to `configTypescript` in `jest` config

### Dependencies

- `typescript-eslint`: [8.26.0 → 8.26.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.26.0...v8.26.1)
- `@angular-eslint/*`: [19.2.0 → 19.2.1](https://github.com/angular-eslint/angular-eslint/compare/v19.2.0...v19.2.1)
- `@vitest/eslint-plugin`: [1.1.36 → 1.1.37](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.36...v1.1.37)
- `eslint-plugin-de-morgan`: [1.2.0 → 1.2.1](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v1.2.0...v1.2.1)
- `eslint-plugin-jsdoc`: [50.6.3 → 50.6.6](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.3...v50.6.6)
- `eslint-plugin-perfectionist`: [4.9.0 → 4.10.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.9.0...v4.10.1)
- `eslint-import-resolver-typescript`: [3.7.0 → 3.9.1](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.7.0...v3.9.1)
- `eslint-plugin-import-x`: [4.6.1 → 4.8.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.6.1...v4.8.0)

## 0.6.2

- Revert `eslint-import-resolver-typescript` to v3.7.0 due to [this issue](https://github.com/import-js/eslint-import-resolver-typescript/issues/364).
- Set newly added `ignoreOverloadsWithDifferentJSDoc: true` for [`@typescript-eslint/unified-signatures`](https://typescript-eslint.io/rules/unified-signatures) rule.

### Dependencies

- \[Downgrade] `@stylistic/eslint-plugin`: [3.8.3 → 3.7.0](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.8.3..v3.7.0)
- `typescript-eslint`: [8.25.0 → 8.26.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.25.0...v8.26.0)
- `@eslint/markdown`: [6.2.2 → 6.3.0](https://github.com/eslint/markdown/compare/v6.2.2...v6.3.0)
- `eslint-config-prettier`: [10.0.2 → 10.1.1](https://github.com/prettier/eslint-config-prettier/compare/v10.0.2...v10.1.1)
- `eslint-plugin-n:` [17.16.1 → 17.16.2](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.1...v17.16.2)
- `eslint-plugin-package-json`: [0.26.1 → 0.26.3](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.1...v0.26.3)
- `eslint-plugin-vue`: [9.32.0 → 10.0.0](https://github.com/vuejs/eslint-plugin-vue/compare/v9.32.0...v10.0.0)
  - 🟢 (enabled) [`no-import-compiler-macros`](https://eslint.vuejs.org/rules/no-import-compiler-macros.html)
- `vue-eslint-parser`: [9.4.3 → 10.1.1](https://github.com/vuejs/vue-eslint-parser/compare/v9.4.3...v10.1.1)

## 0.6.1

- Specify `project: '*/tsconfig*.json'` by default in `eslint-import-resolver-typescript` resolver for `import` config to avoid resolution issues in repositories with multiple tsconfigs ([upstream issue](https://github.com/import-js/eslint-import-resolver-typescript/issues/364)). Added an option to override the resolver settings.
- Set `overrides['eslint-processor-vue-blocks']['@vue/compiler-sfc']` to v3 in `package.json` to potentially avoid "Preprocessing error: Cannot read properties of undefined (reading 'styles')" error during Vue files linting, caused by `@vue/compiler-sfc` resolved to a different major version.

### Dependencies

- `@stylistic/eslint-plugin`: [4.1.0 → 4.2.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v4.1.0...v4.2.0)
- `eslint-plugin-package-json`: [0.26.0 → 0.26.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.0...v0.26.1)
- `eslint-plugin-n`: [17.15.1 → 17.16.1](https://github.com/eslint-community/eslint-plugin-n/compare/v17.15.1...v17.16.1)

## 0.6.0

- New config: `qwik` via [`eslint-plugin-qwik`](https://npmx.dev/eslint-plugin-qwik), enabled automatically if `@builder.io/qwik` or `@qwik.dev/core` package is installed.
- New config: `jsonSchemaValidator` via [`eslint-plugin-json-schema-validator`](https://npmx.dev/eslint-plugin-json-schema-validator), **<u>disabled</u>** by default.
- [**BREAKING**] Disabled `vitest/prefer-to-be-{falsy,truthy}` rules since their fixes don't result in the equivalent code and therefore cannot be suitable for most projects.
- [**BREAKING**] Set [`enforceForIfStatements: false`](https://eslint.org/docs/latest/rules/logical-assignment-operators#enforceforifstatements) for `logical-assignment-operators` since code enforced by this option might be harder to read and understand.
- Added a fully typed `node` config option to specify `eslint-plugin-n` plugin settings.
- For `jest` and `vitest` configs, an option `testDefinitionKeyword` now accepts a string that is used to set [all the properties of the object](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/consistent-test-it.md#options).
- For Vue files virtual files for `<style>` blocks are now created via [`eslint-processor-vue-blocks`](https://npmx.dev/eslint-processor-vue-blocks). Added an option to disable or customize this behavior.
- `<config>.overrides` type now includes `disable-autofix/*` rules.

### Dependencies

- `typescript-eslint`: 8.24.1 → 8.25.0
- `@stylistic/eslint-plugin`: 4.0.1 → 4.1.0
- `@vitest/eslint-plugin`: 1.1.31 → 1.1.36
- `eslint-config-prettier`: 10.0.1 → 10.0.2
- `eslint-plugin-de-morgan`: 1.1.0 → 1.2.0
- `yaml-eslint-parser`: 1.2.3 → 1.3.0

## 0.5.0

- [**BREAKING**] All used ESLint plugins are now loaded unconditionally, allowing the use of any of their rules without requiring that the corresponding config is enabled.
- Abandon [`eslint-plugin-disable-autofix`](https://npmx.dev/eslint-plugin-disable-autofix) in favor of manually adding the same functionality.
- [**BREAKING**] Disabled autofix for [`no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion) due to [this bug](https://github.com/typescript-eslint/typescript-eslint/issues/8721).
- New config: `deMorgan` via [`eslint-plugin-de-morgan`](https://npmx.dev/eslint-plugin-de-morgan), **<u>disabled</u>** by default.

### Dependencies

- `eslint-plugin-unicorn`: 56.0.1 → 57.0.0
  - [**BREAKING**] Claims to support only `eslint`>=9.20.0, but we haven't enforced this version range in `peerDependencies` in case it works fine with the older versions.
  - ESM only now.
  - ❌ (deprecated) `no-instanceof-builtins`
  - 🟡 (warns) [`consistent-assert`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-assert.md)
  - 🟢 (enabled) [`consistent-date-clone`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-date-clone.md)
  - 🟢 [`no-accessor-recursion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-accessor-recursion.md)
  - 🟢 [`no-instanceof-builtins`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-instanceof-builtins.md)
  - 🟢 [`no-named-default`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-named-default.md)
- `@vitest/eslint-plugin`: 1.1.28 → 1.1.31
- `eslint-import-resolver-typescript`: [3.7.0 → 3.8.3](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.7.0...v3.8.3)
- `eslint-plugin-perfectionist`: 4.8.0 → 4.9.0
- `eslint-plugin-sonarjs`: 3.0.1 → 3.0.2
- `eslint-plugin-yml`: 1.16.0 → 1.17.0
- `@stylistic/eslint-plugin`: 3.1.0 → 4.0.1
  - ESM only now.
- `typescript-eslint`: 8.24.0 → 8.24.1
- `eslint-config-flat-gitignore`: [2.0.0 → 2.1.0](https://github.com/antfu/eslint-config-flat-gitignore/compare/v2.0.0...v2.1.0)

## 0.4.2

- New config: `cli` to disable a few rules for files in `bin`, `scripts` and `cli` directories, enabled by default.
- `jest`/`vitest`: by default include nested `__test(s)__` directories and `[-_].spec.*` files.
- `sonar`: change `prefer-single-boolean-return` default severity to `warn`.

### Dependencies

- `typescript-eslint`: 8.20.0 → 8.24.0
  - [`no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition): change `allowConstantLoopConditions` from `true` to [`only-allowed-literals`](https://typescript-eslint.io/rules/no-unnecessary-condition/#only-allowed-literals)
- `@eslint/markdown`: 6.2.1 → 6.2.2
- `@stylistic/eslint-plugin`: 2.13.0 → 3.1.0
- `@vitest/eslint-plugin`: 1.1.25 → 1.1.28
  - 🟡 (warns) [`require-mock-type-parameters`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-mock-type-parameters.md)
  - 🔴 (off) [`prefer-strict-boolean-matchers`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-strict-boolean-matchers.md)
- `eslint-config-flat-gitignore`: 1.0.0 → 2.0.0
- `eslint-merge-processors`: 1.0.0 → 2.0.0
- `eslint-plugin-jsdoc`: 50.6.2 → 50.6.3
- `eslint-plugin-jsonc`: 2.18.2 → 2.19.1
- `eslint-plugin-package-json`: 0.20.0 → 0.26.0
  - 🟢 (enabled) [`no-empty-fields`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md)
  - 🟢 [`require-version`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-version.md)
  - 🟢 [`require-name`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-name.md)
  - 🔴 (off) [`require-author`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-author.md)
  - 🔴 (off) [`require-keywords`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-keywords.md)
  - 🔴 (off) [`require-files`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-files.md)
- `eslint-plugin-perfectionist`: 4.6.0 → 4.8.0

## 0.4.1

- In `typescript` config, setting `filesTypeAware: false` now fully disables the config for running type-aware rules. Same if an empty array is provided.
- Added the ability to disable running type-aware rules (or even any TypeScript rules) on the files specified in `enforceTypescriptInScriptSection` option.
- Exposed `isInEditor` utility from `is-in-editor` package that checks if the current process is running within a well known editor.

### Dependencies

- `@stylistic/eslint-plugin`: 2.12.1 → 2.13.0
- `typescript-eslint`: 8.19.1 → 8.20.0
  - Enabled a new [`no-misused-spread`](https://typescript-eslint.io/rules/no-misused-spread) rule.
- `eslint-config-prettier`: 9.1.0 → 10.0.1
  - In v10, `@stylistic/eslint-plugin` is supported, which disables some of `@stylistic/*` rules.
- `eslint-plugin-jest`: 28.10.0 → 28.11.0
- `eslint-plugin-jest-extended`: 2.4.0 → 3.0.0
- `eslint-plugin-jsdoc`: 50.6.1 → 50.6.2
- `eslint-plugin-package-json`: 0.19.0 → 0.20.0
  - Enabled a new [`no-redundant-files`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-redundant-files.md) rule.
- `eslint-plugin-prefer-arrow-functions`: 3.6.0 → 3.6.2
- `eslint-plugin-tailwindcss`: 3.17.5 → 3.18.0

## 0.4.0

- New config: `perfectionist` via [`eslint-plugin-perfectionist`](https://npmx.dev/eslint-plugin-perfectionist), **<u>disabled</u>** by default.
- All dependency versions are now pinned (removed `^`).

### Dependencies

- `eslint-plugin-sonarjs`: 1.0.4 → 3.0.1
  - [**BREAKING**] Significantly changed `sonar` config: added a lot of new rules, some were disabled, some were enabled.
- `eslint-plugin-prefer-arrow-functions`: 3.4.1 → 3.6.0
- `@vitest/eslint-plugin`: 1.1.24 → 1.1.25

## 0.3.1

- New config: `jsdoc` via [`eslint-plugin-jsdoc`](https://npmx.dev/eslint-plugin-jsdoc), enabled by default.
- Changed the severity of all the `eslint-plugin-vue`'s recommended rules to `error` (which turned out to be `warn` by default).
- Disabled `import/no-default-export` rule for files starting with a dot and Storybook files (files inside `.storybook` directory and story files).

### Dependencies

- `typescript-eslint`: 8.18.1 → 8.19.1
- `@vitest/eslint-plugin`: 1.1.20 → 1.1.24
- `eslint-plugin-package-json`: 0.18.0 → 0.19.0

## 0.3.0

- [**BREAKING**] [`prefer-inline` option of `import/no-duplicates` rule](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-duplicates.md#inline-type-imports) is now set to `true`. Added an new option `noDuplicatesOptions` in `import` config to override this behavior.
- [**BREAKING**] Removed `overridesPinia` option from `vue` config in favor of adding the ability to pass more usual config options in `pinia` option.
- New config: `jest` via [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest), enabled automatically if `jest` package is installed.
- New config: `jest-extended` via [`eslint-plugin-jest-extended`](https://npmx.dev/eslint-plugin-jest-extended), enabled automatically if **both** `jest` and `jest-extended` packages are installed.
- New config: `vitest` via [`@vitest/eslint-plugin`](https://npmx.dev/@vitest/eslint-plugin), enabled automatically if `vitest` package is installed.

### Dependencies

- `eslint-plugin-import-x`: 4.4.2 → 4.6.1 & `eslint-import-resolver-typescript`: 3.6.3 → 3.7.0
  - Start using [new `eslint-plugin-import-x` resolver interface](https://github.com/un-ts/eslint-plugin-import-x/releases/tag/v4.6.0).
- `typescript-eslint`: 8.14.0 → 8.18.1
  - Fixes an ESLint 9.15 compatibility issue.
  - Enabled a new [`related-getter-setter-pairs`](https://typescript-eslint.io/rules/related-getter-setter-pairs) rule.
  - A new [`no-unsafe-type-assertion`](https://typescript-eslint.io/rules/no-unsafe-type-assertion) rule **was not enabled** by default.
- `eslint-plugin-jsonc`: 2.18.1 → 2.18.2
  - Fixes an ESLint 9.15 compatibility issue.
- `eslint-plugin-unicorn`: 56.0.0 → 56.0.1
  - Fixes an ESLint 9.15 compatibility issue.
- `@stylistic/eslint-plugin`: 2.10.1 → 2.12.1
- `eslint-plugin-jest`: 28.9.0 → 28.10.0
- `eslint-plugin-n`: 17.13.2 → 17.15.1
- `eslint-plugin-package-json`: 0.15.6 → 0.18.0
  - `overrides` collection is now sorted by default.
- `eslint-plugin-promise`: 7.1.0 → 7.2.1
  - [**BREAKING**] Replace `allowThen: true` with the new [`allowThenStrict: true`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/catch-or-return.md#allowthenstrict) in `catch-or-return` rule.
  - [**BREAKING**] Enabled a new [`prefer-catch`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/prefer-catch.md) rule.
- `eslint-plugin-toml`: 0.11.1 → 0.12.0
- `eslint-plugin-vue`: 9.31.0 → 9.32.0
  - [**BREAKING**] Enabled a new [`slot-name-casing`](https://eslint.vuejs.org/rules/slot-name-casing.html) rule, which enforces `camelCase` for slot names.
- `eslint-plugin-yml`: 1.15.0 → 1.16.0

## 0.2.4

- Fixed a wrong type of `config` `eslint-plugin-tailwindcss` plugin setting.

## 0.2.3

- Added an option to specify `eslint-plugin-tailwindcss` plugin settings.
- Allow default export in Nuxt's `app/router.options.ts` file.

## 0.2.2

- Fixed an issue resulting in files with any extensions being linted in Nuxt custom project directory.

## 0.2.1

- Fixed an issue resulting in `markdown` processor being applied to all files, effectively ignoring other processors like `vue`.

## 0.2.0

- New config: `markdown` via [`@eslint/markdown`](https://npmx.dev/@eslint/markdown), enabled by default.
- New config: `cssInJs` via [`eslint-plugin-css`](https://npmx.dev/eslint-plugin-css), enabled by default.
- Added a boolean option `overrideIgnores` to completely override global `ignores` provided by our config.
- Added a `node` config option to configure [`prefer-global`](https://github.com/eslint-community/eslint-plugin-n/tree/master/docs/rules/prefer-global) rule for each feature.
- Fixed an issue in `vue` config where Nuxt's `app.vue` and `error.vue` files in a custom project directory were not recognized.
- Dependencies:
  - `eslint-plugin-vue`@9.31.0
    - Enabled a new [`vue/prefer-use-template-ref`](https://eslint.vuejs.org/rules/prefer-use-template-ref.html) rule if vue>=3.5 is installed.

## 0.1.6

- Fixed an issue in `vue` config where recommended rules were not picked up.
- `yaml`: do not enforce casing by default.

## 0.1.5

- New config: `packageJson` via [`eslint-plugin-package-json`](https://npmx.dev/eslint-plugin-package-json).
- Dependencies:
  - `eslint-plugin-import-x`@4.4.0
    - Enable `checkTypeImports` option for [`import/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/extensions.md) rule.

## 0.1.4

- New config: `json` (for linting .json, .jsonc, .json5 files) via [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc).
- Support for merging default files with user-specified files via `doNotMergeFilesWithDefault` option for `yaml`, `toml` and `json` configs.
- Dependencies:
  - `typescript-eslint`@8.10.0
    - Support for TypeScript 5.6.

## 0.1.3

- New config: `eslintComments` via [`@eslint-community/eslint-plugin-eslint-comments`](https://npmx.dev/@eslint-community/eslint-plugin-eslint-comments).
- New config: `toml` via [`eslint-plugin-toml`](https://npmx.dev/eslint-plugin-toml).
- Dependencies:
  - `eslint-plugin-unicorn`@56.0.0
    - Enable [`unicorn/consistent-existence-index-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-existence-index-check.md) and [`unicorn/prefer-math-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-min-max.md) rules.
  - `eslint-plugin-vue`@9.29.0
    - Enable [`vue/no-deprecated-delete-set`](https://eslint.vuejs.org/rules/no-deprecated-delete-set.html) rule for Vue 3.

## 0.1.2

- Dependencies:
  - `typescript-eslint`@8.8.0
    - Set `checkTypePredicates: true` for [`@typescript-eslint/no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition/#checktypepredicates) rule.

## 0.1.1

- Vue: trailing slash in user-supplied paths (for example, in `nuxtOrVueProjectDir`) is now optional.
- Vue: fixed problems related to the rules applied to wrong files.

## 0.1.0

### Breaking changes

- Force no empty lines between import statements by default.

### Other changes

- New configs: `yaml` and `prefer-arrow-functions` (both disabled by default).
- New option to add an auto fix to remove unused imports (enabled by default).
- Ability to set the same severity for all rules of a config.
- Added an option to control `reportUnusedDisableDirectives` param of `vue/comment-directive` rule.
- Dependencies:
  - `eslint-plugin-vue`@9.28.0
    - Enabled a new [`vue/require-default-export`](https://eslint.vuejs.org/rules/require-default-export.html) rule.
    - Added unplugin-vue-router's [`definePage`](https://uvr.esm.is/guide/extending-routes.html#definepage) and nuxt's [`definePageMeta`](https://nuxt.com/docs/api/utils/define-page-meta) and [`defineRouteRules`](https://nuxt.com/docs/api/utils/define-route-rules) macros to `vue/define-macros-order`.
  - `typescript-eslint`@8.7.0
    - Enabled a new [`@typescript-eslint/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated) rule.
- Internal code refactoring.

## 0.0.7

- Update dependencies. Highlights:
  - Enable new rule: [`promise/spec-only`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/spec-only.md).
- Ensure type safety of `overrides` option.
- Set `allowChildren: true` for `vuejs-accessibility/label-has-for`.

## 0.0.6

- Update dependencies. Highlights:
  - Update `typescript-eslint` to v8.0.0.
- Disable `unicorn/no-magic-array-flat-depth` rule. Disallow `Infinity` literal.

## 0.0.5

- Update dependencies. Highlights:
  - Update `eslint-plugin-unicorn` to v55.0.0 and enable the new `unicorn/no-length-as-slice-end` rule.
  - `eslint-plugin-promise` to v7.0.0 and change the minimum node version to 18.18.0.
- Add an option to disable all the TypeScript type-aware `no-unsafe-*` rules.
- Make `FlatConfigEntry` type work with ESLint types for v8.

## 0.0.4

- Add types to all the rules via `eslint-typegen`.
- Update dependencies.

## 0.0.3

- Automatically add files from `.gitignore` to the list of ignored files.
- Allow to specify `.vue` files authored in TypeScript and JavaScript to apply different rules.
- Allow to specify pinia stores suffix.
- Added `router-link`, `router-view` and Nuxt-specific components to the list of known Vue components.
- Disabled `vue/no-boolean-default` rule.
- Make sure `prefer-const` rule does not report if any of the destructured variables is reassigned.
- Update dependencies.

## 0.0.2

Initial release.

[`no-extraneous-dependencies`]: https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md
