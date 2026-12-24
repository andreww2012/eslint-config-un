# `eslint-config-un`

Before your first response, you MUST read [the project guidelines](./.agents/guidelines.md) in full.
Follow them in everything you do, even when you are only answering a question.

## About

`eslint-config-un` is an ESLint configuration generator, wrapping 100+ ESLint plugins.
For usage examples, concepts and API documentation, see the `website` directory and `README.md`.

## Documentation

The pages of the Configs, the plugins, the root options and the other reference pages are generated from the JSDoc and the metadata in `src`, so fix a wrong description there.

Put the code a sample needs but readers don't into its hidden part (twoslash's cut notations), and opt a block out only with `no-twoslash` in its meta.

## Instructions

Only ever run the full test suite if you've made the core logic changes and it has a high chance of affecting majority of test files.
Running it fully takes a lot of resources (time especially and memory too) to complete.
When you add or remove Configs or rules within them, it's a good idea to update the cascade order test snapshot.

To run the `t` package.json script, use `pnpm run t run <paths>`, because `pnpm t` is short for `pnpm test`.

In tests, import from `src` through the `#src` aliases instead of relative paths.

Don't typecheck with TypeScript 6, which only exists for ESLint to work.
Use TypeScript 7 only.
After changing types, typecheck from a clean build (an incremental one can miss errors in tests) and run the type tests through Vitest too.

Until typescript-eslint's native backends reach parity with the native TypeScript backend, run ESLint how CI does, i.e. with `CI=true`.

Avoid mentioning this package's name in internal comments.

Editors show the text of `@default` as code or Markdown, so write anything in it that is not code as a `//` comment.
Write a conditional default as `@default <value> // if <condition>`, and a default without a literal value as `@default // <description>`.
For a non-boolean, put the fallback value in its own `@default` tag right before the conditional one.
Never wrap these comments, since hovers join the lines.

Never statically import at runtime any Config file matching `src/configs/**/*.ts` or the plugin metadata files (`src/plugins/*.ts` except `shared.ts`).

Keep each call chain on a Config builder (`.addRule(...)`, `.markCategory(...)` and so on) under 250 calls, because a longer one overflows the parser's call stack when the file is linted on its own (for example, that crashes ESLint).

Keep typechecking fast.

Never reference Sub-configs with the `config` prefix: use `css/scss` or `scss` in docs, never `configScss`.

Wrap type intersections in `Prettify`, but only where it actually flattens in the editor hover (for example, inline as a property or parameter type, it won't if any operand is a union; as the whole body of a type alias, it still does).

If you need a union type of literals and all its values available in runtime, don't use an array as the source of truth: use the type instead.
Declare the corresponding array using `allUnionMembers` helper.

In the public options API, never use a lone `true` or `false` in a union - use `boolean` instead.

Check new or changed links with lychee as [CI](./.github/workflows/ci.yml) does (local report: `.lychee.report.md`).
If lychee reports a redirect to the same URL with `www.` or a trailing slash, adjust its config instead of the URL.

Reference rules by their "full name": `<default un plugin prefix>/<rule-name>`, i.e. `unicorn/prefer-dispose`, not just `prefer-dispose`.
When referencing rule names in the docs or in your output, always wrap each in a link to the rule's docs page if it's available and possible to do.

Scope commit messages and changesets by the Configs whose output actually changes.
For example, marking rules as stylistic only changes what `noStylisticRules` disables, so scope it to `noStylisticRules`, not to the Configs of the rules' plugins.

In changesets, describe only what changes in this package, like its output, options or API.
Don't describe behavior changes inside a dependency, like a rule that now reports more cases.
Don't add a changeset for changes that don't affect the output, options or API, like performance or other internal improvements.

Explain terms out of the current domain - always assume they might not be known by the reader.

GitHub Actions dependencies are locked with [`gh actions-lock`](https://github.com/github/gh-actions-lock).
After adding or updating any `uses:` in workflows or actions, run it to update the lockfile.

<!-- eslint-disable-next-line markdown-preferences/no-heading-trailing-punctuation -- The heading introduces a list -->
## When you're asked to...

- Add or modify config tests, follow [this skill](./.agents/skills/eslint-config-un-config-tests/SKILL.md).
- Add support for a new plugin or add a new Config, follow [this skill](./.agents/skills/eslint-config-un-new-eslint-plugin/SKILL.md).
- Update dependencies, follow [this skill](./.agents/skills/eslint-config-un-update-dependencies/SKILL.md).