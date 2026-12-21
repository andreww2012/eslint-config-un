### SvelteKit

Generate the types of your project before linting, as `svelte-kit sync` does.
Without them, [type-aware rules](/guides/type-aware-linting) see much of your code as `any`.

The [`svelte/kitAppTemplate`](/configs/svelte#kitapptemplate) Sub-config turns off the rules that wrongly report the SvelteKit app template, `src/app.html`.
It is enabled when [`@sveltejs/kit`](https://npmx.dev/@sveltejs/kit) is installed and the [`html`](/configs/html) Config is enabled.

### Formatters

If you format Svelte files with oxfmt, set the `isPrettierPluginSvelteUsed` option to `true`, and turn on the `svelte` group of [`noPrettierIncompatibleRules`](/configs/no-prettier-incompatible-rules).
oxfmt formats Svelte files only when its `svelte` option is on, and its config cannot be read to detect that.
See [Prettier and oxfmt](/guides/prettier-and-oxfmt#svelte-files-and-oxfmt).

### Unused `eslint-disable` comments in templates

ESLint does not see the directives inside the template itself, so [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive) reports the unused ones.
It inherits the severity from the [`linterOptionsReportUnusedDisableDirectives`](/guides/severity#unused-disable-directives) root option.
The `reportUnusedDisableDirectives` option of this Config wins over the inherited value.
