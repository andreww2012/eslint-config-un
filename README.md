<p align="center">
  <img src="./assets/eslint-config-un.svg" width="110px" alt="eslint-config-un logo" />
</p>

# eslint-config-un [![npm](https://img.shields.io/npm/v/eslint-config-un)](https://npmx.dev/eslint-config-un)

An ESLint config that supports 100+ plugins.
Every rule of every supported plugin already has a severity, and many of them have options set too.
You can change any of that without rewriting the defaults by hand.

## Features

- **100+ plugins supported**:
  [![JavaScript](./assets/devicon-javascript.svg) Vanilla JS rules](https://eslint.org/docs/latest/rules),
  [![TypeScript] typescript-eslint](https://typescript-eslint.io/rules),
  [🦄unicorn](https://npmx.dev/eslint-plugin-unicorn),
  [⭐regexp](https://npmx.dev/eslint-plugin-regexp),
  [![NodeJS](./assets/devicon-nodejs.svg) node](https://github.com/eslint-community/eslint-plugin-n),
  [![VueJS] vue](https://eslint.vuejs.org),
  [![Angular] angular](https://npmx.dev/angular-eslint),
  [![ReactJS] react](https://github.com/jsx-eslint/eslint-plugin-react) and 5 sister plugins,
  [![SolidJS](./assets/devicon-solidjs.svg) solid](https://npmx.dev/eslint-plugin-solid),
  [![tailwindcss][TailwindCSS] tailwind](https://github.com/schoero/eslint-plugin-better-tailwindcss),
  [![CSS] css](https://github.com/eslint/css),
  [![YAML](./assets/devicon-yaml.svg) yaml](https://github.com/ota-meshi/eslint-plugin-yml)
  and many more.
  The most commonly used ones are direct dependencies of this package, while the rest are optional peer dependencies;
- **Zero configuration by default**: exporting `eslintConfig()` from your `eslint.config.ts` is enough to get started.
  Configs for the frameworks and tools you use are enabled automatically; you only need to install the respective plugins;
- **Strictly typed**: every option and every rule name is covered by TypeScript types;
- **Well documented**: every config and all of its options are documented with JSDoc, available right in your editor;
- **Respects your `.gitignore`**: files listed in `.gitignore`, including nested ones, are excluded from linting by default;
- **Works great with Prettier and oxfmt**: conflicting rules are automatically disabled if you use any of them;
- **Supports [oxlint]**: the same options give an [oxlint config][Usage with oxlint] with the same rules;
- **Rename plugin prefixes** if you want to; many of them are shortened by default;
- **Bring your own plugins** and their rules will also be typed as much as possible.

## Problems it solves

- **Changing one option of a rule usually means repeating all the others.**
  Here you get the severity and the options this config has already set, so you only write what you want to change:

  <!-- eslint-skip -->

  ```ts
  overrides: {
    'import/order': (severity, options) => [severity, {...options?.[0], 'newlines-between': 'always'}],
  },
  ```

- **Rule options are not always convenient to write.**
  Configs come with [options of their own](#custom-options) which are often simpler and can cover several rules at once: one `jest` option sets up all the `jest/padding-around-*` rules.
- **A rule whose autofix you don't trust has to be turned off entirely.**
  ESLint has [no way to turn off the autofix of a single rule](https://github.com/eslint/rfcs/pull/125), so this config [does it for you][Disabling rule autofix], either for a rule as a whole or per file.
  Autofixes that are known to be unsafe are [already disabled](#autofixdisabledgloballyfor) by default, and you can turn them back on.
- **Limiting a rule to certain files means writing another config block.**
  Every [rule entry](#rule-entry-unruleentry-interface) accepts its own `files` and `ignores`.
- **Rules requiring type information need a config and a parser of their own.**
  Every such rule is [moved into a separate config][`typeInfoRules`] for TypeScript files, with the parser set up.

## Installation

Minimum supported versions:

- Node.js: `^22.23.1 || ^24.18.0 || >=26.4.0`
- ESLint (peer dependency): `^10`

```sh
npm i -D eslint-config-un eslint@latest
pnpm i -D eslint-config-un eslint@latest
yarn add -D eslint-config-un eslint@latest
```

Commonly used plugins are direct dependencies of this package, so you don't need to install them separately.
We aim to update these dependencies within a month of their release.

Many plugins (usually the framework or library specific ones) are optional peer dependencies, which means you have to install them yourself once a config that needs them is enabled.
Run ESLint with this config to see which plugins are missing, and repeat until it gets past the loading stage and starts linting.

You can always replace a plugin's implementation with the [`plugins.<pluginName>.plugin` option][plugins option] or with your package manager's overrides.

### Usage

In your `eslint.config.ts`:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  // ... optional configuration ...
});
```

> [!NOTE]
> We strongly recommend a TypeScript config file.
> If you stay with JavaScript, add the [`@ts-check` directive](https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html#ts-check) at the start of the file instead.

To run the same rules with oxlint, see [oxlint][Usage with oxlint].

<!-- eslint-disable-next-line markdown-preferences/heading-casing -- Intentional -->
## Configs and Sub-configs

eslint-config-un is built around Configs and Sub-configs (both are called Configs in this section).
They are similar to ESLint flat config objects, but with a few useful extensions.
Every Config is *usually* tied to one or more ESLint plugins, and produces one or more ESLint flat config items.

You can enable any Config by setting it to `true` or an object with the Config's options.
A Config can also be set to a string, which is a shorthand for its `files` with only this pattern: `node: 'backend/**'` is the same as `node: {files: ['backend/**']}`.
Passing `false` disables the Config.
Passing an empty array to `files` disables the Config, but not its Sub-configs.

A Sub-config is a Config located within another Config's options.
If the parent Config is disabled by passing `false`, all its Sub-configs are disabled too.

Once every flat config is built, eslint-config-un **loads only the plugins that are actually used**, unless the [`loadPluginsOnDemand`] option is set to `false`.

### Config (`UnConfig`) interface

A Config has the following interface (the real types are simplified here for readability):

```ts
type Severity = 0 | 1 | 2 | 'off' | 'warn' | 'error';

type RuleOptions = {/* ... pre-generated options of all rules, each being an array */};

type UnRuleEntry<RuleName extends string> =
  | Severity
  | [Severity, ...RuleOptions[RuleName]]
  | {
      severity: Severity;
      options?: RuleOptions[RuleName];
      disableAutofix?: boolean;
      files?: string[];
      ignores?: string[];
    };

type UnConfig =
  | boolean
  | string // Same as `{files: [string]}`
  | {
      files?: string[] | ((params: {filesDefault: string[]}) => string[] | undefined);
      ignores?:
        | string[]
        | ((params: {ignoresDefault: string[]; ignoresImplicit: string[]}) => string[] | undefined);

      [OverridesType in ('overrides' | 'overridesAny')]?: {
        [RuleName in string]:
          | UnRuleEntry<RuleName>
          | ((
              // The severity and options eslint-config-un has set for this rule.
              // The severity is 0 if the rule is not configured by this config at all
              unRuleSeverity: 0 | 1 | 2,
              unRuleOptions?: RuleOptions[RuleName],
            ) => UnRuleEntry<RuleName>);
      };

      forceSeverity?: 2 | 'error' | 1 | 'warn';
      [`config${string}`]: UnConfig; // These are Sub-configs
      [customOptions: string]: unknown; // Custom options, individual for each Config
    };
```

#### `files` and `ignores`

They mean exactly the same as the matching ESLint flat config item properties, except for how an empty array `[]` is treated:

- An empty array for `files` **disables the Config**, but leaves its Sub-configs alone.
- An empty array for `ignores` drops the default ignore list.

Both options also accept a **function**.
It is called with the patterns the option would have resolved to if it were not passed, and the patterns it returns **completely replace** them, unless it returns `undefined`.
This is handy for configs like `import/allowDefaultExport`, where you usually want to add your own patterns to the list of files `export default` is allowed in, rather than replace it.

#### `overrides` and `overridesAny`

These are similar to ESLint's `rules`, with one important addition: instead of a rule entry you can pass a function, which is called with the severity and options eslint-config-un has set for that rule.
This lets you **change a single option** or the severity without repeating the rest.

- `overridesAny` accepts *any* rule name, while `overrides` only accepts the rules tied to this config.
  The difference is purely a TypeScript one: at runtime both accept any rule.
- `overridesAny` is applied **after** `overrides`.

#### Sub-configs

Sub-configs are the same as Configs, but live in another Config's options.
Every Sub-config is an option whose name starts with `config`, such as `configPinia` in the `vue` config.

#### `forceSeverity`

Sets the severity of every rule this Config configures, including the rules it turns off.
Rules set through `overrides` or `overridesAny` keep the severity you gave them.

#### Custom options

Custom options differ from Config to Config and are documented with JSDoc.

### Rule entry (`UnRuleEntry`) interface

#### `severity` and `options`

Normal ESLint severity and rule options.

#### `disableAutofix`

Applies a copy of the rule with the `disable-autofix/` prefix and all autofixes disabled.

#### `files` and `ignores`

Limit the files this one rule applies to.
They only work if:

- at least one of `files` or `ignores` is provided and is not empty;
- `files` of the current Config is not an empty array.

When both conditions hold, a separate flat config item is created with:

- `name`: the current Config's name plus a `/@rule/<rule name with its prefix>` suffix;
- `files`: the ones given here, [intersected with the Config's `files`](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-with-an-and-operation) if the Config has any;
- `ignores`: the Config's ones plus the ones given here.

## List of configs

In the following tables, Sub-configs have `/` in their names.
Configs mentioning `misc-enabled` in the second column are disabled by default and can all be enabled at once by setting the [`defaultConfigsStatus`](#defaultconfigsstatus) option to that value.

> [!NOTE]
> Many configs are enabled automatically when your project uses a certain package.
> [Read more about how that is checked below](#how-exactly-does-eslint-config-un-know-if-some-package-is-installed).

### Most popular and well known

| Un config name                                      | Enabled by default?<br>(optional condition) | Primary plugin(s) (`default-prefix`)                                                                                     | Description/Notes                                                                                  |
| --------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| ![JavaScript](./assets/devicon-javascript.svg) `js` | ✅                                          | [Vanilla ESLint rules](https://eslint.org/docs/latest/rules)                                                             | -                                                                                                  |
| ![TypeScript] `ts`                                  | ✅ (`typescript` is installed)              | [`typescript-eslint`](https://npmx.dev/typescript-eslint) (`ts`)                                                         | Only rules **not** requiring type information                                                      |
| ![TypeScript] `ts/typeAware`                        | ✅                                          | ^                                                                                                                        | Only rules requiring type information                                                              |
| ![TypeScript] `ts/disableNoUnsafe`                  | ❌                                          | ^                                                                                                                        | Disables all the `no-unsafe-*` rules                                                               |
| ![TypeScript] `ts/sortTsconfigKeys`                 | ❌                                          | -                                                                                                                        | Sorts top-level and `compilerOptions` keys in tsconfig files                                       |
| 🦄 `unicorn`                                        | ✅                                          | [`eslint-plugin-unicorn`](https://npmx.dev/eslint-plugin-unicorn) (`unicorn`)                                            | -                                                                                                  |
| 🦄 `unicorn/anyLanguage`                            | ✅                                          | ^                                                                                                                        | Rules the plugin declares as supporting any file type; applied to all files                        |
| 🦄 `unicorn/css`                                    | ✅ (`css` config is enabled)                | ^                                                                                                                        | Applies the CSS-supporting rules to `.css` files                                                   |
| 🦄 `unicorn/html`                                   | ✅ (`html` config is enabled)               | ^                                                                                                                        | Applies the HTML-supporting rules to `.htm(l)` files                                               |
| 🦄 `unicorn/json`                                   | ✅ (`json` or `jsonc` config is enabled)    | ^                                                                                                                        | Applies the JSON-supporting rules to `.json`, `.jsonc` and `.json5` files                          |
| 🦄 `unicorn/markdown`                               | ✅ (any of `markdown*` configs are enabled) | ^                                                                                                                        | Applies the Markdown-supporting rules to `.md` and `.mdx` files                                    |
| 🦄 `unicorn/soml`                                   | ✅ (`soml` config is enabled)               | ^                                                                                                                        | Applies the [SOML](https://soml.sh)-supporting rules to `.soml` files                              |
| 🦄 `unicorn/toml`                                   | ✅ (`toml` config is enabled)               | ^                                                                                                                        | Applies the TOML-supporting rules to `.toml` files                                                 |
| 🦄 `unicorn/yaml`                                   | ✅ (`yaml` config is enabled)               | ^                                                                                                                        | Applies the YAML-supporting rules to `.y(a)ml` files                                               |
| ⭐ `regexp`                                         | ✅                                          | [`eslint-plugin-regexp`](https://npmx.dev/eslint-plugin-regexp) (`regexp`)                                               | -                                                                                                  |
| `promise`                                           | ✅                                          | [`eslint-plugin-promise`](https://npmx.dev/eslint-plugin-promise) (`promise`)                                            | -                                                                                                  |
| `import`                                            | ✅                                          | [`eslint-plugin-import-x`] (`import`)                                                                                    | -                                                                                                  |
| `import/allowDefaultExport`                         | ✅                                          | -                                                                                                                        | Since v1.0.0<br>Config that allows default exports in config files, dotfiles and Storybook stories |
| `sonar`                                             | ✅ (if `misc-enabled`)                      | [`eslint-plugin-sonarjs`](https://npmx.dev/eslint-plugin-sonarjs) (`sonar`)                                              | -                                                                                                  |
| `eslintComments`                                    | ✅                                          | [`@eslint-community/eslint-plugin-eslint-comments`][@eslint-community/eslint-plugin-eslint-comments] (`eslint-comments`) | Since v0.1.3                                                                                       |
| `jsdoc`                                             | ✅                                          | [`eslint-plugin-jsdoc`](https://npmx.dev/eslint-plugin-jsdoc) (`jsdoc`)                                                  | Since v0.3.1                                                                                       |
| `jsdoc/typescript`                                  | ✅ (`ts` config is enabled)                 | -                                                                                                                        | Config for enabling and disabling certain rules for TypeScript files                               |
| `tsdoc`                                             | ❌                                          | [`eslint-plugin-tsdoc`](https://npmx.dev/eslint-plugin-tsdoc) (`tsdoc`)                                                  | -                                                                                                  |
| `stylistic`                                         | ✅                                          | [`@stylistic/eslint-plugin`](https://npmx.dev/@stylistic/eslint-plugin) (`stylistic`)                                    | Since v1.0.0<br>Only a small number of rules are enabled by default                                |
| `stylistic/spacedComment`                           | ✅                                          | ^                                                                                                                        | Enforces spaces at the start and the end of comments                                               |

### Web frameworks & related

| Un config name                                           | Enabled by default?<br>(optional condition)              | Primary plugin(s) (`default-prefix`)                                                                                                                                       | Description/Notes                                                                                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![VueJS] `vue`                                           | ✅ (`vue` is installed)                                  | [`eslint-plugin-vue`](https://npmx.dev/eslint-plugin-vue) (`vue`)                                                                                                          | -                                                                                                                                                     |
| ![VueJS] `vue/a11y`                                      | ✅                                                       | [`eslint-plugin-vuejs-accessibility`](https://npmx.dev/eslint-plugin-vuejs-accessibility) (`vuejs-accessibility`)                                                          | -                                                                                                                                                     |
| ![Nuxt](./assets/devicon-nuxt.svg) `vue/nuxt`            | ✅ (`nuxt` is installed)                                 | [`@nuxt/eslint-plugin`](https://npmx.dev/@nuxt/eslint-plugin) (`nuxt`)                                                                                                     | Since v1.0.0                                                                                                                                          |
| ![Nuxt](./assets/devicon-nuxt.svg) `vue/nuxt/nuxtConfig` | ✅                                                       | [`@nuxt/eslint-plugin`](https://npmx.dev/@nuxt/eslint-plugin) (`nuxt`)                                                                                                     | Rules related to Nuxt config file<br>Since v1.0.0                                                                                                     |
| ![Pinia](./assets/logos-pinia.svg) `vue/pinia`           | ✅ (`pinia` is installed)                                | [`eslint-plugin-pinia`](https://npmx.dev/eslint-plugin-pinia) (`pinia`)                                                                                                    | -                                                                                                                                                     |
| ![VueJS] `vue/i18n`                                      | ✅ (`vue-i18n` is installed)                             | [`@intlify/eslint-plugin-vue-i18n`](https://npmx.dev/@intlify/eslint-plugin-vue-i18n) (`vue-i18n`)                                                                         | Since v1.0.0<br>`vue-i18n` specific rules                                                                                                             |
| ![VueJS] `vue/scopedCss`                                 | ✅                                                       | [`eslint-plugin-vue-scoped-css`](https://npmx.dev/eslint-plugin-vue-scoped-css) (`vue-scoped-css`)                                                                         | Since v1.0.0                                                                                                                                          |
| ![VueJS] `vue/enforceTypescriptInScriptSection`          | ✅ (`ts` config is enabled)                              | [`eslint-plugin-vue`](https://npmx.dev/eslint-plugin-vue) (`vue`)                                                                                                          | Since v1.0.0<br>Enforces `lang="ts"` in `<script>` sections via [`vue/block-lang`](https://eslint.vuejs.org/rules/block-lang.html)                    |
| ![Angular] `angular`                                     | ✅ (`@angular/core` is installed)                        | [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin) (`angular`)                                                                              | Since v0.7.0                                                                                                                                          |
| ![Angular] `angular/template`                            | ✅                                                       | [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template) (`angular-template`)                                                   | -                                                                                                                                                     |
| ![Angular] `angular/template/html`                       | ✅ (Angular version >=18)                                | [`@html-eslint/eslint-plugin-angular-template`](https://npmx.dev/@html-eslint/eslint-plugin-angular-template) (`html-angular`)                                             | Since v1.0.0                                                                                                                                          |
| `ngrx`                                                   | ✅ (`@ngrx/store` is installed)                          | [`@ngrx/eslint-plugin`](https://npmx.dev/@ngrx/eslint-plugin) (`ngrx`)                                                                                                     | Since v1.0.0                                                                                                                                          |
| `rxAngular`                                              | ✅ (`@rx-angular/{cdk,state,template}` is installed)     | [`@rx-angular/eslint-plugin`](https://npmx.dev/@rx-angular/eslint-plugin) (`rx-angular`)                                                                                   | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `react`                                       | ✅ (`react` is installed)                                | [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react) (`react`)                                                                                                    | Since v0.8.0                                                                                                                                          |
| ![ReactJS] `react/reactX`                                | ✅                                                       | [`@eslint-react/eslint-plugin`][@eslint-react/eslint-plugin] (`eslint-react`)                                                                                              | -                                                                                                                                                     |
| ![ReactJS] `react/reactX/typeAwareRules`                 | ✅ (`ts` config is enabled)                              | [`@eslint-react/eslint-plugin`][@eslint-react/eslint-plugin] (`eslint-react`)                                                                                              | Since v1.0.0<br>Type-aware rules from `@eslint-react/eslint-plugin`                                                                                   |
| ![ReactJS] `react/hooks`                                 | ✅                                                       | [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks) (`react-hooks`)<br>[`@eslint-react/eslint-plugin`][@eslint-react/eslint-plugin] (`eslint-react`) | Includes rules with `@eslint-react/hooks-extra` prefix from `@eslint-react/eslint-plugin`                                                             |
| ![ReactJS] `react/dom`                                   | ✅ (`react-dom` is installed)                            | [`@eslint-react/eslint-plugin`][@eslint-react/eslint-plugin] (`eslint-react`)<br>[`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react)                             | Includes rules with `@eslint-react/dom` prefix from `@eslint-react/eslint-plugin` and DOM related rules from `eslint-plugin-react`                    |
| ![ReactJS] `react/refresh`                               | ✅                                                       | [`eslint-plugin-react-refresh`](https://npmx.dev/eslint-plugin-react-refresh) (`react-refresh`)                                                                            | -                                                                                                                                                     |
| ![ReactJS] `react/youMightNotNeedAnEffect`               | ✅                                                       | [`eslint-plugin-react-you-might-not-need-an-effect`](https://npmx.dev/eslint-plugin-react-you-might-not-need-an-effect) (`react-you-might-not-need-an-effect`)             | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `react/html`                                  | ✅                                                       | [`@html-eslint/eslint-plugin-react`](https://npmx.dev/@html-eslint/eslint-plugin-react) (`html-react`)                                                                     | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `react/allowDefaultExportsInJsxFiles`         | ✅                                                       | -                                                                                                                                                                          | Config that allows default exports in all JSX files                                                                                                   |
| ![ReactJS] `reactDoctor`                                 | ❌                                                       | [`eslint-plugin-react-doctor`](https://npmx.dev/eslint-plugin-react-doctor) (`react-doctor`)                                                                               | Since v1.0.0<br>Has copies of about 100 rules of the `jsxA11y` and `react` configs, so with them on, some problems are reported twice                 |
| ![ReactJS] `reactDoctor/nextJs`                          | ✅ (`next` is installed)                                 | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `reactDoctor/reactNative`                     | ✅ (`react-native` or `expo` is installed)               | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `reactDoctor/tanstackStart`                   | ✅ (`@tanstack/react-start` is installed)                | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `reactDoctor/tanstackQuery`                   | ✅ (`@tanstack/query-core` is installed)                 | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![ReactJS] `reactDoctor/preact`                          | ✅ (`preact` is installed)                               | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![NextJS](./assets/devicon-nextjs.svg) `nextJs`          | ✅ (`next` is installed)                                 | [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next) (`nextjs`)                                                                                         | Since v0.9.0                                                                                                                                          |
| ![ReactJS] `reactNative`                                 | ✅ (`react-native` is installed)                         | [`@react-native/eslint-plugin`](https://npmx.dev/@react-native/eslint-plugin) (`react-native`)                                                                             | Since v1.0.0                                                                                                                                          |
| `expo`                                                   | ✅ (`expo` is installed)                                 | [`eslint-plugin-expo`](https://npmx.dev/eslint-plugin-expo) (`expo`)                                                                                                       | Since v1.0.0                                                                                                                                          |
| `remotion`                                               | ✅ (`remotion` is installed)                             | [`@remotion/eslint-plugin`](https://npmx.dev/@remotion/eslint-plugin) (`remotion`)                                                                                         | Since v1.0.0                                                                                                                                          |
| ![SolidJS](./assets/devicon-solidjs.svg) `solid`         | ✅ (`solid-js` is installed)                             | [`eslint-plugin-solid`](https://npmx.dev/eslint-plugin-solid) (`solid`)                                                                                                    | Since v0.10.0                                                                                                                                         |
| ![Qwik](./assets/devicon-qwik.svg) `qwik`                | ✅ (`@builder.io/qwik` or `@qwik.dev/core` is installed) | [`eslint-plugin-qwik`](https://npmx.dev/eslint-plugin-qwik) (`qwik`)                                                                                                       | Since v0.6.0                                                                                                                                          |
| `tsrx`                                                   | ✅ (`@tsrx/core` or `ripple` is installed)               | [`@tsrx/eslint-plugin`](https://npmx.dev/@tsrx/eslint-plugin) (`tsrx`)                                                                                                     | Since v1.0.0                                                                                                                                          |
| ![Astro] `astro`                                         | ✅ (`astro` is installed)                                | [`eslint-plugin-astro`](https://npmx.dev/eslint-plugin-astro) (`astro`)                                                                                                    | Since v0.9.0<br>Without A11Y rules                                                                                                                    |
| ![Astro] `astro/jsxA11y`                                 | ✅ (`eslint-plugin-jsx-a11y(-x)` can be loaded)          | ^                                                                                                                                                                          | Only A11Y rules from `eslint-plugin-astro`                                                                                                            |
| ![Svelte] `svelte`                                       | ✅ (`svelte` is installed)                               | [`eslint-plugin-svelte`](https://npmx.dev/eslint-plugin-svelte) (`svelte`)                                                                                                 | Since v0.10.0                                                                                                                                         |
| ![Svelte] `svelte/enforceTypescriptInScriptSection`      | ✅ (`ts` config is enabled)                              | ^                                                                                                                                                                          | Since v1.0.0<br>Enforces `lang="ts"` in `<script>` blocks via [`svelte/block-lang`](https://sveltejs.github.io/eslint-plugin-svelte/rules/block-lang) |
| ![Svelte] `svelte/html`                                  | ✅                                                       | [`@html-eslint/eslint-plugin-svelte`](https://npmx.dev/@html-eslint/eslint-plugin-svelte) (`html-svelte`)                                                                  | Since v1.0.0                                                                                                                                          |
| ![Svelte] `svelte/kitAppTemplate`                        | ✅ (`@sveltejs/kit` is installed, `html` is enabled)     | -                                                                                                                                                                          | Since v1.0.0<br>Disables the rules that wrongly report the SvelteKit app template, `src/app.html`                                                     |
| ![Ember] `ember`                                         | ✅ (`ember-source` is installed)                         | [`eslint-plugin-ember`](https://npmx.dev/eslint-plugin-ember) (`ember`)                                                                                                    | Since v1.0.0                                                                                                                                          |
| ![Ember] `ember/testFiles`                               | ✅                                                       | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![Ember] `ember/testFiles/noOnlyTests`                   | ✅                                                       | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                                             | Since v1.0.0                                                                                                                                          |
| ![Lit](./assets/logos-lit-icon.svg) `lit`                | ✅ (`lit` is installed)                                  | [`eslint-plugin-lit`](https://npmx.dev/eslint-plugin-lit) (`lit`)                                                                                                          | Since v1.0.0                                                                                                                                          |
| ![Lit](./assets/logos-lit-icon.svg) `lit/a11y`           | ✅                                                       | [`eslint-plugin-lit-a11y`](https://npmx.dev/eslint-plugin-lit-a11y) (`lit-a11y`)                                                                                           | Since v1.0.0                                                                                                                                          |
| `fioriTools`                                             | ✅ (`@sap/ux-ui5-tooling` is installed)                  | [`@sap-ux/eslint-plugin-fiori-tools`](https://npmx.dev/@sap-ux/eslint-plugin-fiori-tools) (`fiori-tools`)                                                                  | Since v1.0.0<br>JS/TS code in the `webapp` folder of [SAP Fiori](https://www.sap.com/design-system/fiori-design-web) apps                             |
| `fioriTools/tests`                                       | ✅                                                       | ^                                                                                                                                                                          | Since v1.0.0                                                                                                                                          |
| `fioriTools/manifestAndAnnotations`                      | ✅                                                       | ^                                                                                                                                                                          | Since v1.0.0<br>Lints `webapp/manifest.json` (together with JSON configs), `.cds`, `.change`, `.properties` and `.xml` files                          |
| ![TailwindCSS] `betterTailwind`                          | ✅ (`tailwindcss` is installed)                          | [`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss) (`better-tailwindcss`)                                                             | Since v1.0.0<br>Supports Tailwind v4 and v3                                                                                                           |
| ![TailwindCSS] `betterTailwind/css`                      | ✅ (parent config's `files` is not set)                  | ^                                                                                                                                                                          | Since v1.0.0<br>Lints Tailwind classes in CSS files                                                                                                   |
| ![TailwindCSS] `tailwind`                                | ❌                                                       | [`eslint-plugin-tailwindcss`](https://npmx.dev/eslint-plugin-tailwindcss) (`tailwindcss`)                                                                                  | Only supports Tailwind v4                                                                                                                             |
| ![NestJS](./assets/devicon-nestjs.svg) `nestJs`          | ✅ (`@nestjs/core` is installed)                         | [`@darraghor/eslint-plugin-nestjs-typed`](https://npmx.dev/@darraghor/eslint-plugin-nestjs-typed) (`nestjs`)                                                               | Since v1.0.0                                                                                                                                          |

### Runtimes & related

| Un config name                                                                   | Enabled by default?<br>(optional condition) | Primary plugin(s) (`default-prefix`)                                                                        | Description/Notes                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![NodeJS](./assets/devicon-nodejs.svg) `node`                                    | ✅                                          | [`eslint-plugin-n`](https://npmx.dev/eslint-plugin-n) (`node`)                                              | Applies to all files, [see the notes](#nodejs)                                                                                                                                             |
| ![npm] `packageJson`                                                             | ✅                                          | [`eslint-plugin-package-json`](https://npmx.dev/eslint-plugin-package-json) (`package-json`)                | Since v0.1.5<br>📚 Supports multiple configs                                                                                                                                               |
| ![npm] `nodeDependencies`                                                        | ✅ (if `misc-enabled`)                      | [`eslint-plugin-node-dependencies`](https://npmx.dev/eslint-plugin-node-dependencies) (`node-dependencies`) | Since v0.10.0                                                                                                                                                                              |
| ![npm] `depend`                                                                  | ❌                                          | [`eslint-plugin-depend`](https://npmx.dev/eslint-plugin-depend) (`depend`)                                  | Since v1.0.0                                                                                                                                                                               |
| ![pnpm] `pnpm`                                                                   | ✅ (pnpm is detected as a package manager)  | [`eslint-plugin-pnpm`](https://npmx.dev/eslint-plugin-pnpm) (`pnpm`)                                        | Since v0.8.0<br>Does nothing itself, split into Sub-configs                                                                                                                                |
| ![pnpm] `pnpm/packageJson`                                                       | ✅                                          | ^                                                                                                           | Plugin rules related to `package.json` files                                                                                                                                               |
| ![pnpm] `pnpm/pnpmWorkspace`                                                     | ✅                                          | ^                                                                                                           | Plugin rules related to `pnpm-workspace.yaml` file                                                                                                                                         |
| ![AWS](./assets/devicon-amazonwebservices-wordmark.svg) `cloudfrontFunctions`    | ❌                                          | -                                                                                                           | Since v0.10.0<br>For linting [Amazon CloudFront Functions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-functions.html) written for JavaScript Runtime v2 |
| ![AWS](./assets/devicon-amazonwebservices-wordmark.svg) `cloudfrontFunctions/v1` | ❌                                          | -                                                                                                           | Same, but for JavaScript Runtime v1 functions                                                                                                                                              |

### Languages

| Un config name                                               | Enabled by default?<br>(optional condition) | Primary plugin(s) (`default-prefix`)                                                                                    | Description/Notes                                                                                                            |
| ------------------------------------------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| ![Markdown] `markdown`                                       | ✅                                          | [`@eslint/markdown`](https://npmx.dev/@eslint/markdown) (`markdown`)                                                    | Since v0.2.0<br>Configured to also lint fenced code blocks inside .md files                                                  |
| ![Markdown] `markdown/changesets`                            | ✅ (`@changesets/cli` is installed)         | ^                                                                                                                       | Since v1.0.0<br>Turns off the rules that misjudge [changesets](https://github.com/changesets/changesets)                     |
| ![Markdown] `markdown/codeBlocks`                            | ✅                                          | ^                                                                                                                       | Since v1.0.0<br>Lints fenced code blocks inside Markdown files                                                               |
| ![Markdown] `markdown/sentencesPerLine`                      | ❌                                          | [`eslint-plugin-sentences-per-line`](https://npmx.dev/eslint-plugin-sentences-per-line) (`sentences-per-line`)          | Since v1.0.0                                                                                                                 |
| ![Markdown] `markdownPreferences`                            | ✅                                          | [`eslint-plugin-markdown-preferences`](https://npmx.dev/eslint-plugin-markdown-preferences) (`markdown-preferences`)    | Since v1.0.0                                                                                                                 |
| ![Markdown] `markdownLinks`                                  | ❌                                          | [`eslint-plugin-markdown-links`](https://npmx.dev/eslint-plugin-markdown-links) (`markdown-links`)                      | Since v1.0.0                                                                                                                 |
| ![MDX] `mdx`                                                 | ✅                                          | [`eslint-plugin-mdx`](https://npmx.dev/eslint-plugin-mdx) (`mdx`)                                                       | Since v1.0.0<br>Configured to also lint fenced code blocks inside .mdx files                                                 |
| ![MDX] `mdx/codeBlocks`                                      | ✅                                          | ^                                                                                                                       | Since v1.0.0<br>Lints fenced code blocks inside MDX files                                                                    |
| ![CSS] `css`                                                 | ✅ (unless `stylelint` is installed)        | [`@eslint/css`](https://npmx.dev/@eslint/css) (`css`)                                                                   | Since v0.7.0                                                                                                                 |
| ![CSS] `css/scss`                                            | ✅ (a Sass compiler is installed)           | ^                                                                                                                       | Lints `.scss` files using [`@humanwhocodes/scsstree`](https://npmx.dev/@humanwhocodes/scsstree), an optional peer dependency |
| ![CSS] `css/unicorn`                                         | ✅                                          | [`eslint-cssicorn`](https://npmx.dev/eslint-cssicorn) (`cssicorn`)                                                      | CSS rules from the author of `eslint-plugin-unicorn`; some of them were moved there from it                                  |
| ![CSS] `cssInJs`                                             | ✅                                          | [`eslint-plugin-css`](https://npmx.dev/eslint-plugin-css) (`css-in-js`)                                                 | Since v0.2.0<br>Lints inlined CSS                                                                                            |
| `jsxA11y`                                                    | ✅                                          | [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x) (`jsx-a11y`)                                    | Since v1.0.0<br>Since v0.8.0 and until v1.0.0, [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y) was used  |
| ![YAML](./assets/devicon-yaml.svg) `yaml`                    | ✅ (if `misc-enabled`)                      | [`eslint-plugin-yml`](https://npmx.dev/eslint-plugin-yml) (`yaml`)                                                      | Since v0.1.0                                                                                                                 |
| ![JSON](./assets/devicon-json.svg) `json`                    | ❌                                          | [`@eslint/json`](https://npmx.dev/@eslint/json) (`json`)                                                                | Since v1.0.0<br>Lints JSON, JSONC and JSON5 via the official plugin                                                          |
| `json/jsonc`                                                 | ✅                                          | ^                                                                                                                       | Lints `.jsonc` files; enabled by default when `json` is enabled                                                              |
| `json/json5`                                                 | ✅                                          | ^                                                                                                                       | Lints `.json5` files; enabled by default when `json` is enabled                                                              |
| ![JSON](./assets/devicon-json.svg) `jsonc`                   | ✅ (if `misc-enabled`)                      | [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc) (`jsonc`)                                                 | Since v0.1.4<br>Supports JSON, JSON5, JSONC                                                                                  |
| `jsonc/json`                                                 | ❌                                          | ^                                                                                                                       | Config exclusively for `.json` files, does nothing by default                                                                |
| `jsonc/jsonc`                                                | ❌                                          | ^                                                                                                                       | Config exclusively for `.jsonc` files, does nothing by default                                                               |
| `jsonc/json5`                                                | ❌                                          | ^                                                                                                                       | Config exclusively for `.json5` files, does nothing by default                                                               |
| `jsonSchemaValidator`                                        | ✅ (if `misc-enabled`)                      | [`eslint-plugin-json-schema-validator`](https://npmx.dev/eslint-plugin-json-schema-validator) (`json-schema-validator`) | Since v0.6.0                                                                                                                 |
| `jsonSchemaValidator/{json,yaml,toml}`                       | ✅                                          | ^                                                                                                                       | Since v1.0.0                                                                                                                 |
| ![TOML](./assets/tabler-toml.svg) `toml`                     | ✅ (if `misc-enabled`)                      | [`eslint-plugin-toml`](https://npmx.dev/eslint-plugin-toml) (`toml`)                                                    | Since v0.1.3                                                                                                                 |
| `soml`                                                       | ✅ (`soml-lang` is installed)               | [`eslint-soml`](https://npmx.dev/eslint-soml) (`soml`)                                                                  | Since v1.0.0<br>Lints [SOML](https://github.com/soml-lang/soml) files                                                        |
| `mermaid`                                                    | ✅ (`mermaid` is installed)                 | [`@mmd-toolkit/eslint-plugin`](https://npmx.dev/@mmd-toolkit/eslint-plugin) (`mermaid`)                                 | Since v1.0.0<br>Lints [Mermaid](https://mermaid.js.org) diagrams, including Markdown and MDX code blocks                     |
| `postgresql`                                                 | ✅ (a PostgreSQL client is installed)       | [`eslint-plugin-postgresql`](https://npmx.dev/eslint-plugin-postgresql) (`postgresql`)                                  | Since v1.0.0<br>Lints [PostgreSQL](https://www.postgresql.org) `.sql` files, including Markdown and MDX code blocks          |
| `postgresql/embeddedSql`                                     | ❌                                          | ^                                                                                                                       | Since v1.0.0<br>Lints SQL in tagged template literals in JS/TS files                                                         |
| ![HTML](./assets/devicon-html5.svg) `html`                   | ✅ (unless `angular` config is enabled)     | [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin) (`html`)                                    | Since v0.10.0                                                                                                                |
| ![GraphQL](./assets/logos-graphql.svg) `graphql`             | ✅ (`graphql@>=16` is installed)            | [`@graphql-eslint/eslint-plugin`](https://npmx.dev/@graphql-eslint/eslint-plugin) (`graphql`)                           | Since v1.0.0                                                                                                                 |
| ![GraphQL](./assets/logos-graphql.svg) `graphql/jsProcessor` | ✅                                          | ^                                                                                                                       | Since v1.0.0<br>Runs the GraphQL processor on JS/TS files                                                                    |
| `civet`                                                      | ✅ (`@danielx/civet` is installed)          | [`eslint-plugin-civet`](https://npmx.dev/eslint-plugin-civet) (`civet`)                                                 | Since v1.0.0<br>Lints `.civet` files by compiling them to TypeScript/JavaScript first                                        |

<!-- eslint-disable-next-line markdown-preferences/heading-casing -- Intentional -->
### JS/TS - miscellaneous

| Un config name                 | Enabled by default?<br>(optional condition) | Primary plugin(s) (`default-prefix`)                                                                                             | Description/Notes                                                                                                                                                                                                                       |
| ------------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `security`                     | ✅ (if `misc-enabled`)                      | [`eslint-plugin-security`](https://npmx.dev/eslint-plugin-security) (`security`)                                                 | -                                                                                                                                                                                                                                       |
| `unusedImports`                | ❌                                          | [`eslint-plugin-unused-imports`](https://npmx.dev/eslint-plugin-unused-imports) (`unused-imports`)                               | Since v0.7.0                                                                                                                                                                                                                            |
| `unusedImports/noUnusedVars`   | ❌                                          | ^                                                                                                                                | Disables [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars), [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars) and `sonar/no-unused-vars` rules in favor of `unused-imports/no-unused-vars` |
| `preferArrowFunctions`         | ❌                                          | [`eslint-plugin-prefer-arrow-functions`](https://npmx.dev/eslint-plugin-prefer-arrow-functions) (`prefer-arrow-functions`)       | Since v0.1.0                                                                                                                                                                                                                            |
| `perfectionist`                | ❌                                          | [`eslint-plugin-perfectionist`](https://npmx.dev/eslint-plugin-perfectionist) (`perfectionist`)                                  | Since v0.4.0<br>Supports sub-configs for each rule from the plugin since v1.0.0                                                                                                                                                         |
| `perfectionist/sort*`          | ❌                                          | ^                                                                                                                                | Since v1.0.0<br>One sub-config per `sort-*` rule (e.g. `sortObjects`), all off by default. See [Perfectionist](#perfectionist)                                                                                                          |
| `deMorgan`                     | ❌                                          | [`eslint-plugin-de-morgan`](https://npmx.dev/eslint-plugin-de-morgan) (`de-morgan`)                                              | Since v0.5.0                                                                                                                                                                                                                            |
| `es`                           | ❌                                          | [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x) (`es`)                                                               | Since v0.10.0                                                                                                                                                                                                                           |
| `htmlScripts`                  | ✅                                          | Built-in `eslint-plugin-un-html-scripts` (`html-scripts`)                                                                        | Since v0.10.0<br>For linting inlined JS in HTML files. See [HTML](#html)                                                                                                                                                                |
| `math`                         | ✅                                          | [`eslint-plugin-math`](https://npmx.dev/eslint-plugin-math) (`math`)                                                             | Since v1.0.0                                                                                                                                                                                                                            |
| `erasableSyntaxOnly`           | ❌                                          | [`eslint-plugin-erasable-syntax-only`](https://npmx.dev/eslint-plugin-erasable-syntax-only) (`erasable-syntax-only`)             | Since v1.0.0                                                                                                                                                                                                                            |
| `unnecessaryAbstractions`      | ✅                                          | [`eslint-plugin-unnecessary-abstractions`](https://npmx.dev/eslint-plugin-unnecessary-abstractions) (`unnecessary-abstractions`) | Since v1.0.0                                                                                                                                                                                                                            |
| `importIntegrity`              | ❌                                          | [`import-integrity-lint`](https://npmx.dev/import-integrity-lint) (`import-integrity`)                                           | Since v1.0.0<br>Faster `eslint-plugin-import(-x)` semi-alternative                                                                                                                                                                      |
| `moduleInterop`                | ✅                                          | [`eslint-plugin-module-interop`](https://npmx.dev/eslint-plugin-module-interop) (`module-interop`)                               | Since v1.0.0                                                                                                                                                                                                                            |
| `treeShaking`                  | ❌                                          | [`eslint-plugin-tree-shaking`](https://npmx.dev/eslint-plugin-tree-shaking) (`tree-shaking`)                                     | Since v1.0.0                                                                                                                                                                                                                            |
| `e18e`                         | ✅ (if `misc-enabled`)                      | [`@e18e/eslint-plugin`](https://npmx.dev/@e18e/eslint-plugin) (`e18e`)                                                           | Since v1.0.0                                                                                                                                                                                                                            |
| `e18e/modernization`           | ✅                                          | ^                                                                                                                                |                                                                                                                                                                                                                                         |
| `e18e/moduleReplacements`      | ✅                                          | ^                                                                                                                                |                                                                                                                                                                                                                                         |
| `e18e/performanceImprovements` | ✅                                          | ^                                                                                                                                |                                                                                                                                                                                                                                         |
| `barrelFiles`                  | ❌                                          | [`eslint-plugin-barrel-files`](https://npmx.dev/eslint-plugin-barrel-files) (`barrel-files`)                                     | Since v1.0.0                                                                                                                                                                                                                            |
| `arrowReturnStyle`             | ✅                                          | [`eslint-plugin-arrow-return-style-x`][eslint-plugin-arrow-return-style-x] (`arrow-return-style`)                                | Since v1.0.0                                                                                                                                                                                                                            |

### Libraries

| Un config name                                                                      | Enabled by default?<br>(optional condition)                            | Primary plugin(s) (`default-prefix`)                                                                                                                  | Description/Notes                                                                                       |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `jest`                                                                              | ✅ (`jest` is installed)                                               | [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest) (`jest`)                                                                                  | Since v0.3.0                                                                                            |
| `jest/jestExtended`                                                                 | ✅ (`jest-extended` is installed)                                      | [`eslint-plugin-jest-extended`](https://npmx.dev/eslint-plugin-jest-extended) (`jest-extended`)                                                       | -                                                                                                       |
| `jest/typescript`                                                                   | ✅ (`ts` config is enabled)                                            | [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest) (`jest`)                                                                                  | Only TypeScript-specific rules from `eslint-plugin-jest`                                                |
| `jest/noOnlyTests`                                                                  | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| `vitest`                                                                            | ✅ (`vitest` is installed)                                             | [`@vitest/eslint-plugin`](https://npmx.dev/@vitest/eslint-plugin) (`vitest`)                                                                          | Since v0.3.0                                                                                            |
| `vitest/noOnlyTests`                                                                | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| `jestDom`                                                                           | ✅ (`@testing-library/jest-dom` is installed)                          | [`eslint-plugin-jest-dom`](https://npmx.dev/eslint-plugin-jest-dom) (`jest-dom`)                                                                      | Since v1.0.0                                                                                            |
| `ava`                                                                               | ✅ (`ava` is installed)                                                | [`eslint-plugin-ava`](https://npmx.dev/eslint-plugin-ava) (`ava`)                                                                                     | Since v1.0.0                                                                                            |
| `ava/packageJson`                                                                   | ✅                                                                     | ^                                                                                                                                                     | Since v1.0.0<br>Rules for `package.json` files                                                          |
| `ava/noOnlyTests`                                                                   | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| `awsCdk`                                                                            | ✅ (`aws-cdk-lib` is installed)                                        | [`eslint-plugin-awscdk`](https://npmx.dev/eslint-plugin-awscdk) (`awscdk`)                                                                            | Since v1.0.0                                                                                            |
| `qunit`                                                                             | ✅ (`qunit` is installed)                                              | [`eslint-plugin-qunit`](https://npmx.dev/eslint-plugin-qunit) (`qunit`)                                                                               | Since v1.0.0                                                                                            |
| `qunit/noOnlyTests`                                                                 | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary`                                                 | ✅ (`@testing-library/dom` is installed)                               | [`eslint-plugin-testing-library`](https://npmx.dev/eslint-plugin-testing-library) (`testing-library`)                                                 | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/angular`                                         | ✅ (`angular` config is enabled)                                       | ^                                                                                                                                                     | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/marko`                                           | ✅ (`marko` is installed)                                              | ^                                                                                                                                                     | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/react`                                           | ✅ (`react` config is enabled)                                         | ^                                                                                                                                                     | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/svelte`                                          | ✅ (`svelte` config is enabled)                                        | ^                                                                                                                                                     | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/vue`                                             | ✅ (`vue` config is enabled)                                           | ^                                                                                                                                                     | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/noOnlyTests`                                     | ✅                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![Testing Library] `testingLibrary/*/noOnlyTests`                                   | ✅                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| `noOnlyTests`                                                                       | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![TanStack] `tanstackQuery`                                                         | ✅ (`@tanstack/query-core` is installed)                               | [`@tanstack/eslint-plugin-query`](https://npmx.dev/@tanstack/eslint-plugin-query) (`tanstack-query`)                                                  | Since v1.0.0                                                                                            |
| ![TanStack] `tanstackRouter`                                                        | ✅ (`@tanstack/react-router` or `@tanstack/solid-router` is installed) | [`@tanstack/eslint-plugin-router`](https://npmx.dev/@tanstack/eslint-plugin-router) (`tanstack-router`)                                               | Since v1.0.0                                                                                            |
| ![TanStack] `tanstackStart`                                                         | ✅ (`@tanstack/react-start` or `@tanstack/solid-start` is installed)   | [`@tanstack/eslint-plugin-start`](https://npmx.dev/@tanstack/eslint-plugin-start) (`tanstack-start`)                                                  | Since v1.0.0                                                                                            |
| ![Storybook](./assets/logos-storybook-icon.svg) `storybook`                         | ✅ (`storybook` is installed)                                          | [`eslint-plugin-storybook`](https://npmx.dev/eslint-plugin-storybook) (`storybook`)                                                                   | Since v1.0.0                                                                                            |
| ![Cypress](./assets/vscode-icons-file-type-light-cypress.svg) `cypress`             | ✅ (`cypress` is installed)                                            | [`eslint-plugin-cypress`](https://npmx.dev/eslint-plugin-cypress) (`cypress`)                                                                         | Since v1.0.0                                                                                            |
| ![Cypress](./assets/vscode-icons-file-type-light-cypress.svg) `cypress/noOnlyTests` | ✅                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![Mocha](./assets/devicon-mocha.svg) `mocha`                                        | ✅ (`mocha` is installed)                                              | [`eslint-plugin-mocha`](https://npmx.dev/eslint-plugin-mocha) (`mocha`)                                                                               | Since v1.0.0                                                                                            |
| ![Mocha](./assets/devicon-mocha.svg) `mocha/noOnlyTests`                            | ✅                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![Turborepo](./assets/material-icon-theme-turborepo.svg) `turbo`                    | ✅ (`turbo` is installed)                                              | [`eslint-plugin-turbo`](https://npmx.dev/eslint-plugin-turbo) (`turbo`)                                                                               | Since v1.0.0                                                                                            |
| ![Playwright](./assets/devicon-playwright.svg) `playwright`                         | ✅ (`@playwright/test` is installed)                                   | [`eslint-plugin-playwright`](https://npmx.dev/eslint-plugin-playwright) (`playwright`)                                                                | Since v1.0.0                                                                                            |
| ![Playwright](./assets/devicon-playwright.svg) `playwright/noOnlyTests`             | ❌                                                                     | [`eslint-plugin-no-only-tests`][eslint-plugin-no-only-tests] (`no-only-tests`)                                                                        | Since v1.0.0                                                                                            |
| ![Lodash](./assets/devicon-plain-lodash.svg) `youDontNeedLodashUnderscore`          | ✅ (`lodash`, `lodash-es` or `lodash.*` is installed)                  | [`eslint-plugin-you-dont-need-lodash-underscore`](https://npmx.dev/eslint-plugin-you-dont-need-lodash-underscore) (`you-dont-need-lodash-underscore`) | Since v1.0.0                                                                                            |
| ![RxJS](./assets/devicon-rxjs.svg) `rxjs`                                           | ✅ (`rxjs` is installed)                                               | [`@smarttools/eslint-plugin-rxjs`](https://npmx.dev/@smarttools/eslint-plugin-rxjs) (`rxjs`)                                                          | Since v1.0.0                                                                                            |
| ![Nx](./assets/vscode-icons-file-type-light-nx.svg) `nx`                            | ✅ (`nx` is installed)                                                 | [`@nx/eslint-plugin`](https://npmx.dev/@nx/eslint-plugin) (`nx`)                                                                                      | Since v1.0.0                                                                                            |
| ![Zod] `importZod`                                                                  | ❌                                                                     | [`eslint-plugin-import-zod`](https://npmx.dev/eslint-plugin-import-zod) (`import-zod`)                                                                | Enforces namespace imports for `zod`. You should probably use the `zod` config instead.<br>Since v1.0.0 |
| ![UnoCSS](./assets/logos-unocss.svg) `unocss`                                       | ✅ (`unocss` is installed)                                             | [`@unocss/eslint-plugin`](https://npmx.dev/@unocss/eslint-plugin) (`unocss`)                                                                          | Since v1.0.0                                                                                            |
| `vanillaExtract`                                                                    | ✅ (`@vanilla-extract/css` is installed)                               | [`@antebudimir/eslint-plugin-vanilla-extract`](https://npmx.dev/@antebudimir/eslint-plugin-vanilla-extract) (`vanilla-extract`)                       | Since v1.0.0                                                                                            |
| `pandacss`                                                                          | ✅ (`@pandacss/dev` is installed)                                      | [`@pandacss/eslint-plugin`](https://npmx.dev/@pandacss/eslint-plugin) (`pandacss`)                                                                    | Since v1.0.0<br>Requires a [Panda CSS](https://panda-css.com) config file to exist                      |
| ![Zod] `zod`                                                                        | ✅ (`zod@^3\|\|^4` is installed)                                       | [`eslint-plugin-zod`](https://npmx.dev/eslint-plugin-zod) (`zod`)                                                                                     | Since v1.0.0                                                                                            |
| ![Zod] `zod/mini`                                                                   | ✅                                                                     | [`eslint-plugin-zod-mini`](https://npmx.dev/eslint-plugin-zod-mini) (`zod-mini`)                                                                      | Since v1.0.0<br>Rules for [`zod/mini`](https://zod.dev/packages/mini)                                   |
| ![Zod] `zod/core`                                                                   | ✅                                                                     | [`eslint-plugin-zod-core`](https://npmx.dev/eslint-plugin-zod-core) (`zod-core`)                                                                      | Since v1.0.0<br>Rules for [`zod/v4/core`](https://zod.dev/packages/core)                                |
| ![Zod] `zodOpenapi`                                                                 | ✅ (`zod-openapi` is installed)                                        | [`eslint-plugin-zod-openapi`](https://npmx.dev/eslint-plugin-zod-openapi) (`zod-openapi`)                                                             | Since v1.0.0<br>Rules for [`zod-openapi`](https://npmx.dev/zod-openapi)                                 |
| `valibot`                                                                           | ✅ (`valibot@^1` is installed)                                         | [`eslint-plugin-valibot`](https://npmx.dev/eslint-plugin-valibot) (`valibot`)                                                                         | Since v1.0.0                                                                                            |
| ![FormatJS](./assets/logos-formatjs.svg) `formatJs`                                 | ✅ (`@formatjs/icu-messageformat-parser` is installed)                 | [`eslint-plugin-formatjs`](https://npmx.dev/eslint-plugin-formatjs) (`formatjs`)                                                                      | Since v1.0.0                                                                                            |
| `i18next`                                                                           | ✅ (`i18next` or its React/Next.js/Remix/Vue binding is installed)     | [`eslint-plugin-i18next`](https://npmx.dev/eslint-plugin-i18next) (`i18next`)                                                                         | Since v1.0.0                                                                                            |
| `i18next/vue`                                                                       | ✅ (`vue` config is enabled)                                           | ^                                                                                                                                                     | Since v1.0.0<br>Rule options adjusted for Vue templates                                                 |
| ![Docusaurus](./assets/vscode-icons-file-type-docusaurus.svg) `docusaurus`          | ✅ (`@docusaurus/core` is installed)                                   | [`@docusaurus/eslint-plugin`](https://npmx.dev/@docusaurus/eslint-plugin) (`docusaurus`)                                                              | Since v1.0.0                                                                                            |
| `drizzle`                                                                           | ✅ (`drizzle-orm` is installed)                                        | [`eslint-plugin-drizzle`](https://npmx.dev/eslint-plugin-drizzle) (`drizzle`)                                                                         | Since v1.0.0                                                                                            |
| `mobx`                                                                              | ✅ (`mobx` is installed)                                               | [`eslint-plugin-mobx`](https://npmx.dev/eslint-plugin-mobx) (`mobx`)                                                                                  | Since v1.0.0                                                                                            |
| `effector`                                                                          | ✅ (`effector` is installed)                                           | [`eslint-plugin-effector`](https://npmx.dev/eslint-plugin-effector) (`effector`)                                                                      | Since v1.0.0                                                                                            |
| `remeda`                                                                            | ✅ (`remeda` is installed)                                             | [`eslint-plugin-remeda`](https://npmx.dev/eslint-plugin-remeda) (`remeda`)                                                                            | Since v1.0.0                                                                                            |
| `clsx`                                                                              | ✅ (`clsx` is installed)                                               | [`eslint-plugin-clsx`](https://npmx.dev/eslint-plugin-clsx) (`clsx`)                                                                                  | Since v1.0.0                                                                                            |
| `unhead`                                                                            | ✅ (`unhead@>=3.4.3` is installed)                                     | [`@unhead/eslint-plugin`](https://npmx.dev/@unhead/eslint-plugin) (`unhead`)                                                                          | Since v1.0.0                                                                                            |

### Miscellaneous

| Un config name                                                  | Enabled by default?<br>(optional condition) | Primary plugin(s) (`default-prefix`)                                                                                             | Description/Notes                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `casePolice`                                                    | ❌                                          | [`eslint-plugin-case-police`](https://npmx.dev/eslint-plugin-case-police) (`case-police`)                                        | Since v0.9.0                                                                                                         |
| `noPrettierIncompatibleRules`                                   | ✅ (`prettier` or `oxfmt` is installed)     | -                                                                                                                                | Since v1.0.0<br>Disables rules that are unnecessary or conflict with Prettier<br>Replaces `eslint-config-prettier`   |
| `noStylisticRules`                                              | ❌                                          | -                                                                                                                                | Since v1.0.0<br>Disables most of the stylistic rules<br>Useful when adopting eslint-config-un in an existing project |
| `noRelativeImportPaths`                                         | ❌                                          | [`eslint-plugin-no-relative-import-paths`](https://npmx.dev/eslint-plugin-no-relative-import-paths) (`no-relative-import-paths`) | Since v1.0.0                                                                                                         |
| `noUnsanitized`                                                 | ✅                                          | [`eslint-plugin-no-unsanitized`](https://npmx.dev/eslint-plugin-no-unsanitized) (`no-unsanitized`)                               | Since v1.0.0                                                                                                         |
| ![CSpell](./assets/vscode-icons-file-type-cspell.svg) `cspell`  | ❌                                          | [`@cspell/eslint-plugin`](https://npmx.dev/@cspell/eslint-plugin) (`cspell`)                                                     | Since v1.0.0                                                                                                         |
| ![ESLint](./assets/devicon-eslint.svg) `eslintPlugin`           | ❌                                          | [`eslint-plugin-eslint-plugin`](https://npmx.dev/eslint-plugin-eslint-plugin) (`eslint-plugin`)                                  | Since v1.0.0<br>For linting ESLint plugins                                                                           |
| ![ESLint](./assets/devicon-eslint.svg) `eslintPlugin/ruleTests` | ❌                                          | ^                                                                                                                                | Since v1.0.0<br>Rules for ESLint rule test files                                                                     |
| `fileProgress`                                                  | ✅                                          | [`eslint-plugin-file-progress`][eslint-plugin-file-progress] (`file-progress`)                                                   | Since v1.0.0<br>An ESLint plugin that prints file progress                                                           |
| `compat`                                                        | ❌                                          | [`eslint-plugin-compat`](https://npmx.dev/eslint-plugin-compat) (`compat`)                                                       | Since v1.0.0                                                                                                         |
| `webComponents`                                                 | ❌                                          | [`eslint-plugin-wc`](https://npmx.dev/eslint-plugin-wc) (`wc`)                                                                   | Since v1.0.0                                                                                                         |
| `header`                                                        | ❌                                          | [`eslint-plugin-header`](https://npmx.dev/eslint-plugin-header) (`header`)                                                       | Since v1.0.0                                                                                                         |
| `headers`                                                       | ❌                                          | [`eslint-plugin-headers`](https://npmx.dev/eslint-plugin-headers) (`headers`)                                                    | Since v1.0.0                                                                                                         |
| `checkFile`                                                     | ❌                                          | [`eslint-plugin-check-file`](https://npmx.dev/eslint-plugin-check-file) (`check-file`)                                           | Since v1.0.0                                                                                                         |
| `checkFile/enableCheckFileProcessor`                            | ❌                                          | ^                                                                                                                                | Since v1.0.0<br>Applies the `check-file` processor to the specified files                                            |
| `boundaries`                                                    | ❌                                          | [`eslint-plugin-boundaries`](https://npmx.dev/eslint-plugin-boundaries) (`boundaries`)                                           | Since v1.0.0                                                                                                         |
| `noSecrets`                                                     | ✅                                          | [`eslint-plugin-no-secrets`](https://npmx.dev/eslint-plugin-no-secrets) (`no-secrets`)                                           | Since v1.0.0                                                                                                         |
| `noSecrets/json`                                                | ✅                                          | ^                                                                                                                                | Applied only to `.json` files by default                                                                             |
| `expectType`                                                    | ❌                                          | [`eslint-plugin-expect-type`](https://npmx.dev/eslint-plugin-expect-type) (`expect-type`)                                        | Since v1.0.0                                                                                                         |
| `command`                                                       | ❌                                          | [`eslint-plugin-command`](https://npmx.dev/eslint-plugin-command) (`command`)                                                    | Since v1.0.0                                                                                                         |
| `antfu`                                                         | ❌                                          | [`eslint-plugin-antfu`](https://npmx.dev/eslint-plugin-antfu) (`antfu`)                                                          | Since v1.0.0<br>[Anthony Fu](https://antfu.me)'s personal collection of rules                                        |
| `sql`                                                           | ❌                                          | [`eslint-plugin-sql`](https://npmx.dev/eslint-plugin-sql) (`sql`)                                                                | Since v1.0.0                                                                                                         |
| `safeql`                                                        | ✅ (`@ts-safeql/sql-tag` is installed)      | [`@ts-safeql/eslint-plugin`](https://npmx.dev/@ts-safeql/eslint-plugin) (`safeql`)                                               | Since v1.0.0<br>Validates raw PostgreSQL queries and infers the TypeScript types of their results                    |
| `format`                                                        | ❌                                          | Built-in `eslint-plugin-un-format` (`format`)                                                                                    | Since v1.0.0<br>📚 Supports multiple configs                                                                         |
| `format/fencedCodeBlocks`                                       | ❌                                          | ^                                                                                                                                | Since v1.0.0<br>Formats fenced code blocks inside Markdown and MDX files                                             |
| `lockfile`                                                      | ✅ (if `misc-enabled`)                      | [`eslint-plugin-lockfile`](https://npmx.dev/eslint-plugin-lockfile) (`lockfile`)                                                 | Since v1.0.0                                                                                                         |
| `lockfile/packageJson`                                          | ✅                                          | ^                                                                                                                                | Since v1.0.0<br>Rules for `package.json` files                                                                       |
| ![GitHub](./assets/devicon-github.svg) `githubActions`          | ✅ (`.github/workflows` directory exists)   | [`eslint-plugin-github-action`](https://npmx.dev/eslint-plugin-github-action) (`github-actions`)                                 | Since v1.0.0                                                                                                         |
| `functional`                                                    | ❌                                          | [`eslint-plugin-functional`](https://npmx.dev/eslint-plugin-functional) (`functional`)                                           | Since v1.0.0<br>Rules enforcing functional programming patterns                                                      |
| `un`                                                            | ✅                                          | Built-in `eslint-plugin-un` (`un`)                                                                                               | Since v1.0.0<br>Rules of our own, not present in any other plugin                                                    |
| `cli`                                                           | ✅                                          | -                                                                                                                                | Since v0.4.2<br>Allows `process.exit()` and `console` methods in `bin`, `scripts` and `cli` directories              |
| `tests`                                                         | ✅                                          | -                                                                                                                                | Since v1.0.0<br>Disables mostly performance rules for the well-known test file patterns                              |

## How to use

### Rules configuration (`configs` and `extraConfigs` option)

An example:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    // This is a Config
    node: {
      // By default `node` rules are applied to all files, so let's narrow the file list down
      files: ['backend/**'],
    },
    vue: {
      // We're not ready to lint *.vue files yet, but the Sub-config below stays on
      files: [],
      // This is a Sub-config
      configPinia: {
        ignores: ['./path/to/pinia/store/with-many-errors.ts'],
      },
    },
    // This config is disabled by default, but passing an options object enables it
    perfectionist: {
      files: ['src/big-list-of-something.ts'],
      overrides: {
        'perfectionist/sort-objects': 2,
      },
    },
    // This config is enabled by default, but we don't write JSDoc, so we don't need it
    jsdoc: false,
    // This one is the opposite: disabled by default, but we want it
    security: true,
  },
});
```

#### Providing user-defined flat configs

Pass your own flat configs in the `extraConfigs` option.
They are placed after all of eslint-config-un's configs, except the last two: the one that disables the rules incompatible with Prettier, and the one that disables the stylistic rules.
This way you always have the final say, and those two can still do their job.

An example:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {/* ... */},

  extraConfigs: [
    {
      files: ['src/big-list-of-something.ts'],
      rules: {
        'perfectionist/sort-objects': 2,
        'perfectionist/sort-object-types': 2,
      },
    },

    // More flat configs ...
  ],
});
```

### Plugin prefixes (`plugins.<pluginName>.prefix` option)

ESLint plugins are registered under a prefix of your choosing, such as `unicorn` or `vue`.
A rule name is then the prefix plus the rule's own name, for example `unicorn/no-useless-undefined`.

eslint-config-un lets you change the prefix of any registered plugin.
Some plugins are also registered under a different prefix than their own documentation suggests.
To rename those back, or to rename any other plugin, set `plugins.<canonical prefix>.prefix` to the prefix you want.

#### Default renames

<!-- DEFAULT-RENAMES-TABLE:START - generated, do not edit manually -->

| Plugin                                                                                                        | Suggested prefix                    | Our prefix           | Reason                                                                                                     |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------- |
| [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin)                             | `@angular-eslint`                   | `angular`            | More concise and convenient to use; `@` feels redundant                                                    |
| [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template)           | `@angular-eslint/template`          | `angular-template`   | Similar reason ^                                                                                           |
| [`@cspell/eslint-plugin`](https://npmx.dev/@cspell/eslint-plugin)                                             | `@cspell`                           | `cspell`             | Similar reason ^                                                                                           |
| [`@darraghor/eslint-plugin-nestjs-typed`](https://npmx.dev/@darraghor/eslint-plugin-nestjs-typed)             | `@darraghor/nestjs-typed`           | `nestjs`             | Similar reason ^                                                                                           |
| [`@docusaurus/eslint-plugin`](https://npmx.dev/@docusaurus/eslint-plugin)                                     | `@docusaurus`                       | `docusaurus`         | Similar reason ^                                                                                           |
| [`@eslint-community/eslint-plugin-eslint-comments`][@eslint-community/eslint-plugin-eslint-comments]          | `@eslint-community/eslint-comments` | `eslint-comments`    | Similar reason ^                                                                                           |
| [`@graphql-eslint/eslint-plugin`](https://npmx.dev/@graphql-eslint/eslint-plugin)                             | `@graphql-eslint`                   | `graphql`            | Similar reason ^                                                                                           |
| [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin)                                   | `@html-eslint`                      | `html`               | Similar reason ^                                                                                           |
| [`@html-eslint/eslint-plugin-angular-template`](https://npmx.dev/@html-eslint/eslint-plugin-angular-template) | `@html-eslint/angular-template`     | `html-angular`       | Similar reason ^                                                                                           |
| [`@html-eslint/eslint-plugin-react`](https://npmx.dev/@html-eslint/eslint-plugin-react)                       | `@html-eslint/react`                | `html-react`         | Similar reason ^                                                                                           |
| [`@html-eslint/eslint-plugin-svelte`](https://npmx.dev/@html-eslint/eslint-plugin-svelte)                     | `@html-eslint/svelte`               | `html-svelte`        | Similar reason ^                                                                                           |
| [`@intlify/eslint-plugin-vue-i18n`](https://npmx.dev/@intlify/eslint-plugin-vue-i18n)                         | `@intlify/vue-i18n`                 | `vue-i18n`           | Similar reason ^                                                                                           |
| [`@ngrx/eslint-plugin`](https://npmx.dev/@ngrx/eslint-plugin)                                                 | `@ngrx`                             | `ngrx`               | Similar reason ^                                                                                           |
| [`@nx/eslint-plugin`](https://npmx.dev/@nx/eslint-plugin)                                                     | `@nx`                               | `nx`                 | Similar reason ^                                                                                           |
| [`@pandacss/eslint-plugin`](https://npmx.dev/@pandacss/eslint-plugin)                                         | `@pandacss`                         | `pandacss`           | Similar reason ^                                                                                           |
| [`@react-native/eslint-plugin`](https://npmx.dev/@react-native/eslint-plugin)                                 | `@react-native`                     | `react-native`       | Similar reason ^                                                                                           |
| [`@remotion/eslint-plugin`](https://npmx.dev/@remotion/eslint-plugin)                                         | `@remotion`                         | `remotion`           | Similar reason ^                                                                                           |
| [`@rx-angular/eslint-plugin`](https://npmx.dev/@rx-angular/eslint-plugin)                                     | `@rx-angular`                       | `rx-angular`         | Similar reason ^                                                                                           |
| [`@smarttools/eslint-plugin-rxjs`](https://npmx.dev/@smarttools/eslint-plugin-rxjs)                           | `@smarttools/rxjs`                  | `rxjs`               | Similar reason ^                                                                                           |
| [`@stylistic/eslint-plugin`](https://npmx.dev/@stylistic/eslint-plugin)                                       | `@stylistic`                        | `stylistic`          | Similar reason ^                                                                                           |
| [`@tanstack/eslint-plugin-query`](https://npmx.dev/@tanstack/eslint-plugin-query)                             | `@tanstack/query`                   | `tanstack-query`     | Similar reason ^                                                                                           |
| [`@tanstack/eslint-plugin-router`](https://npmx.dev/@tanstack/eslint-plugin-router)                           | `@tanstack/router`                  | `tanstack-router`    | Similar reason ^                                                                                           |
| [`@tanstack/eslint-plugin-start`](https://npmx.dev/@tanstack/eslint-plugin-start)                             | `@tanstack/start`                   | `tanstack-start`     | Similar reason ^                                                                                           |
| [`@ts-safeql/eslint-plugin`](https://npmx.dev/@ts-safeql/eslint-plugin)                                       | `@ts-safeql`                        | `safeql`             | Similar reason ^                                                                                           |
| [`@unhead/eslint-plugin`](https://npmx.dev/@unhead/eslint-plugin)                                             | `@unhead`                           | `unhead`             | Similar reason ^                                                                                           |
| [`@unocss/eslint-plugin`](https://npmx.dev/@unocss/eslint-plugin)                                             | `@unocss`                           | `unocss`             | Similar reason ^                                                                                           |
| [`typescript-eslint`](https://npmx.dev/typescript-eslint)                                                     | `@typescript-eslint`                | `ts`                 | Similar reason ^                                                                                           |
| [`eslint-plugin-arrow-return-style-x`][eslint-plugin-arrow-return-style-x]                                    | `arrow-return-style-x`              | `arrow-return-style` | A fork meant to replace the original plugin, so it keeps the original prefix                               |
| [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x)                                                   | `es-x`                              | `es`                 | Similar reason ^                                                                                           |
| [`eslint-plugin-import-x`][eslint-plugin-import-x]                                                            | `import-x`                          | `import`             | Similar reason ^                                                                                           |
| [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x)                                       | `jsx-a11y-x`                        | `jsx-a11y`           | Similar reason ^                                                                                           |
| [`eslint-plugin-n`](https://npmx.dev/eslint-plugin-n)                                                         | `n`                                 | `node`               | Similar reason ^                                                                                           |
| [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next)                                       | `@next/next`                        | `nextjs`             | `@next/next` is redundant; consistent with the framework name                                              |
| [`eslint-plugin-css`](https://npmx.dev/eslint-plugin-css)                                                     | `css`                               | `css-in-js`          | Conflicts with [`@eslint/css`](https://npmx.dev/@eslint/css), and our prefix describes the plugin better   |
| [`@mmd-toolkit/eslint-plugin`](https://npmx.dev/@mmd-toolkit/eslint-plugin)                                   | `@mmd-toolkit`                      | `mermaid`            | Consistent with the language name; `@mmd-toolkit` is the name of the project                               |
| [`eslint-plugin-yml`](https://npmx.dev/eslint-plugin-yml)                                                     | `yml`                               | `yaml`               | Consistent with the official language name (and `eslint-plugin-yaml` is far less popular)                  |
| [`eslint-plugin-github-action`](https://npmx.dev/eslint-plugin-github-action)                                 | `github-action`                     | `github-actions`     | Consistent with the platform name (and `eslint-plugin-github-actions` looks unmaintained)                  |
| [`eslint-plugin-sonarjs`](https://npmx.dev/eslint-plugin-sonarjs)                                             | `sonarjs`                           | `sonar`              | More concise and convenient to use                                                                         |
| [`@eslint-react/eslint-plugin`][@eslint-react/eslint-plugin]                                                  | `@eslint-react`                     | `eslint-react`       | More concise and convenient to use; `@` feels redundant; `react` is already taken by `eslint-plugin-react` |
| [`@sap-ux/eslint-plugin-fiori-tools`](https://npmx.dev/@sap-ux/eslint-plugin-fiori-tools)                     | `@sap-ux/fiori-tools`               | `fiori-tools`        | More concise and convenient to use; `@sap-ux` is only the npm scope of the plugin                          |

<!-- DEFAULT-RENAMES-TABLE:END -->

> [!NOTE]
> Inside `overrides`, `overridesAny` and `extraConfigs` you still write rules with the original prefix, even after a rename.
> eslint-config-un renames them for you.

> [!WARNING]
> Rules inside `eslint-disable-*` comments are not renamed for you: after a rename you have to update those comments yourself.

### Replacing rule implementations (`plugins.<pluginName>.replacements` option)

Any rule of a built-in plugin, except the rules of ESLint itself, can run another implementation under its own name.
Our Configs keep configuring it as usual, and you keep using the same name in `overrides` and in `eslint-disable` comments.

Some rules have [built-in replacements](#built-in-replacements), and a few of those are on by default.
To change that, or to replace a rule yourself, use `plugins.<canonical prefix>.replacements`, keyed by the rule names without the prefix:

```ts
import {defineRuleReplacements, eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  plugins: {
    unicorn: {
      replacements: {
        // Turns a built-in replacement off
        'no-array-sort': false,
        // The name of any other known rule, written with the canonical prefix
        'no-null': 'my-plugin/no-null',
        // A rule object
        'no-for-loop': myRule,
        // A function returning a rule, called only if the plugin is used
        'prefer-at': () => import('./rules/prefer-at.js').then((module) => module.default),
        // The object form adds some settings to any of the above
        'no-nested-ternary': {
          rule: 'my-plugin/no-nested-ternary',
          traits: {stylistic: true},
          dropOptionsSetByConfigs: true,
        },
      },
    },
    // `false` turns off every built-in replacement of the plugin
    import: {replacements: false},
  },
});
```

A function that declares a parameter gets the plugin's own rule, so it can wrap it.
TypeScript can't type that parameter inside `eslintConfig(...)`, so build such an object with `defineRuleReplacements` first:

```ts
const unicornReplacements = defineRuleReplacements('unicorn', {
  'no-null': (original) => ({...original, meta: {...original.meta, fixable: undefined}}),
});

export default eslintConfig({plugins: {unicorn: {replacements: unicornReplacements}}});
```

Some things to know:

- A rule given by name is always the rule of its own plugin, even when that rule is replaced itself.
  Its plugin is loaded when the plugin of the replaced rule is.
- The types of the rule options in `overrides`, `overridesAny` and `extraConfigs` follow the replacement.
  A rule that declares no options accepts any options, and ignores them.
- `dropOptionsSetByConfigs: true` drops the options our Configs set for the rule, for when the replacement takes different options.
  The options you set in `overrides` and `overridesAny` are always kept.
- Our Configs decide what to do with a rule by its traits: whether it is stylistic, requires type information, makes network requests and so on.
  A rule given by the name of a built-in plugin rule takes the traits of that rule.
  Any other rule keeps the traits of the rule it replaces, except for one: an autofix disabled by default.
  That trait belongs to the implementation, so only a function wrapping the original rule keeps it.
  `traits` changes them in every case.
- The replacements that are on by default are not applied to a plugin you provide via [`plugins.<pluginName>.plugin`][plugins option], but your own entries and `useImportIntegrity` are.
  The option types don't know about that and assume the built-in replacements are applied.
- The autofix settings you set yourself, like [`autofixDisabledGloballyFor`](#autofixdisabledgloballyfor) and `disableAutofix`, apply to whichever implementation runs under the rule name.

#### Built-in replacements

| Rule                                                                                                                         | Replaced by                                                                                                             | On by default                                       | How it differs                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md) | `un/no-array-reverse`                                                                                                   | Yes                                                 | Doesn't ask to copy new arrays that nothing else uses, like the result of `.filter()`, and reports such copies instead. The `unneededCopies` option controls that, `'require'` works like the original rule                |
| [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md)       | `un/no-array-sort`                                                                                                      | Yes                                                 | Same as above                                                                                                                                                                                                              |
| [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md)   | `un/no-array-splice`                                                                                                    | Yes                                                 | Reports assigning the result of `.toSpliced()` back to the variable holding the only reference to its array, instead of reporting `.splice()`. The `unneededCopies: 'require'` option makes it work like the original rule |
| [`import/no-cycle`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-cycle.md)                        | [`import-integrity/no-cycle`](https://nebrius.github.io/import-integrity-lint/rules/no-cycle)                           | No, see [`useImportIntegrity`](#useimportintegrity) | Faster, but doesn't support the options of the original rule, which are ignored                                                                                                                                            |
| [`import/no-named-as-default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-named-as-default.md)  | [`import-integrity/no-named-as-default`](https://nebrius.github.io/import-integrity-lint/rules/no-named-as-default)     | No                                                  | Same as above                                                                                                                                                                                                              |
| [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md)              | [`import-integrity/no-unresolved-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-unresolved-imports) | No                                                  | Same as above                                                                                                                                                                                                              |

The `un/*` rules stay available under their own names too, off by default.

The documentation link of a replaced rule leads here.

### Disabling rule autofix

ESLint still [has no way to disable autofix for a single rule](https://github.com/eslint/rfcs/pull/125).
This config fills that gap: you can turn a rule's autofix off globally, or only for some files.
In the second case the rule is renamed to `disable-autofix/<rule name>`, which is the price of doing it per file.

#### Globally disabling rule autofix

You can disable autofix for any fixable rule globally using the `autofixDisabledGloballyFor` root option:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  autofixDisabledGloballyFor: {
    rules: {
      'ts/array-type': true,
    },
  },
});
```

Some rules already have their autofix disabled globally by default.
The full list is in the JSDoc of this option.

You can also disable the autofixes of every rule of a plugin at once, and then bring some of them back:

<!-- eslint-skip -->

```ts
autofixDisabledGloballyFor: {
  plugins: {
    ts: true,
  },
  rules: {
    'ts/array-type': false,
  },
},
```

#### Disabling rule autofix per-file

To disable the autofix only for certain files, use the object notation of the rule entry:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    unicorn: {
      overrides: {
        'unicorn/better-regex': {
          severity: 2,
          disableAutofix: true,
        },
      },
    },
  },
});
```

Under the hood this creates a plugin with the `disable-autofix` prefix and copies the rule into it.
The copy is named `disable-autofix/<rule name>` and replaces the `<rule name>` entry in the resulting config.

## Configs notes

### TypeScript

Rules [requiring type information](https://typescript-eslint.io/rules?=typeInformation) are *enabled* by default, and typed linting [is not free](https://typescript-eslint.io/getting-started/typed-linting#performance), so decide for yourself whether to keep them.
Such rules come not only from `typescript-eslint` but from many other plugins too, and they are all controlled by one root option, [`typeInfoRules`].
Set it to `disabled` to opt out of typed linting, or use its `ignores`/`allowDefaultProject` for TypeScript files that are not part of any `tsconfig.json` and would otherwise make [the project service](https://typescript-eslint.io/packages/parser#projectservice) throw.

Things that are easy to miss:

- turning these rules off does not make linting faster on its own, because as long as the `ts` config is enabled, the project service is still set up, and that is what takes the time (`ts: {parserOptions: {projectService: false}}` turns it off);
- the `ts` config's `typeAware` sub-config only covers *its own* type-aware rules; the rules from the other plugins follow `typeInfoRules`;
- the ESLint config file itself (`eslint.config.ts`) and the configs of other tools are often not part of any `tsconfig.json`, so add them to one, or list them in `typeInfoRules.allowDefaultProject`;
- the project service only reads files named `tsconfig.json` and the projects they reference, so a `tsconfig.test.json` covering the `test` directory has to be referenced from a `tsconfig.json`, or be renamed to `test/tsconfig.json`.

### Node.js

The `node` config applies to *all* files, so all your code is treated as Node.js code.
In frontend code, or any other code that does not run in Node.js, this produces false positives, so narrow the config down with `files`/`ignores`, or turn it off:

<!-- eslint-skip -->

```ts
node: {files: ['server/**', 'scripts/**']},
```

#### Specifying the supported Node.js version

Several rules of the `node` config report based on the range of Node.js versions your code has to support: [`no-deprecated-api`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-deprecated-api.md), [`no-unsupported-features/*`](https://github.com/eslint-community/eslint-plugin-n/tree/HEAD/docs/rules/no-unsupported-features) and [`prefer-node-protocol`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-node-protocol.md).
If that range is not set anywhere, the plugin falls back to `>=16.0.0`, so everything added to Node.js after v16 is reported as unsupported.

The recommended way to specify it is the `engines.node` field of your `package.json`:

```json
{
  "engines": {
    "node": "^22.12.0 || >=24"
  }
}
```

Other rules read this field too, for example [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html).
It is also the *only* place we look at when deciding whether to turn off rules that need a certain Node.js version: [`unicorn/prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) (`>=20.11`) and, if you turn it on, [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md) (`>=24`).
For those we read the `package.json` closest to [the current working directory], not the one closest to each linted file, as the plugin does.

If adding that field is not an option, set the version through the [`plugins.node.settings`][plugins option] root option, which the version-gated rules above do **not** read:

<!-- eslint-skip -->

```ts
plugins: {
  node: {
    settings: {version: '^22.12.0 || >=24'},
  },
},
```

The plugin itself looks for the version in this order: the rule's own `version` option → `settings.n` → `settings.node` → `engines.node` → `devEngines.runtime` (the entry with `name: "node"`) → `>=16.0.0`.

### Import

#### Checking the declared dependencies in a monorepo

[`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md), configured by the `extraneousDependenciesCheck` option, only reads the `package.json` closest to the linted file.
In a monorepo this means the dev tooling installed at the root is reported as undeclared inside workspace packages.

The `packageDir` sub-option lists the directories to read `package.json` from instead.
Relative paths are resolved against [the current working directory], so prefer absolute ones:

```ts
import path from 'node:path';
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  configs: {
    import: {
      extraneousDependenciesCheck: {
        packageDir: [
          import.meta.dirname,
          ...['api', 'ui'].map((name) => path.join(import.meta.dirname, 'packages', name)),
        ],
      },
    },
  },
});
```

The dependencies of all the listed `package.json` files are merged into a single list, so one package importing another's dependency won't be reported.
To avoid that, set the rule per package with [`extraConfigs`][extraConfigs option] instead, each entry scoped by `files` and listing only the root and that package in `packageDir`.

### Frontend frameworks

We detect the version of the frontend framework you use (Angular, Vue, Svelte and so on) and enable the rules that fit that version.
You can always set the version yourself through the config's own option.
See the JSDoc of each config for the details.

Generate the types of your framework before linting, like `nuxt prepare`, `astro sync` or `svelte-kit sync` do.
Without them, type-aware rules see much of your code as `any`.

#### Vue

TypeScript rules are enabled in `.vue` files when the `vue` config's `enforceTypescriptInScriptSection` sub-config is on, which happens *automatically* when the `ts` config is enabled.
If some of your `.vue` files are written in TypeScript and others in JavaScript, use that sub-config's `files` and `ignores` to say which are which.
It is not currently possible to pick rules based on the `lang` attribute of the `<script>` block itself.

Our `un/vue-no-trailing-element-whitespace` and `un/vue-no-leading-text-whitespace` rules check the whitespace at the edges of template elements.
They are off by default, as Prettier and oxfmt add such whitespace unless `htmlWhitespaceSensitivity` is `strict`.
Turn them on in `overrides`.

#### Angular

We support Angular versions 13 to 22, all at once.
Install `@angular-eslint/eslint-plugin` and `@angular-eslint/eslint-plugin-template` of the same major version as your Angular.
A higher version will most likely work too, which lets you run rules from newer `@angular-eslint/eslint-plugin*` releases on an older Angular codebase.

#### React

We lint React code with rules from several plugins.
Two of them, `@eslint-react/eslint-plugin` and `eslint-plugin-react`, implement a number of the same rules, and the `react` config's `pluginX` option decides which implementation wins.
`prefer`, the default, takes the `@eslint-react` one; `avoid` takes the `eslint-plugin-react` one; `only` and `never` drop one of the two plugins entirely.
The JSDoc of that option lists every rule the two plugins both implement.

### HTML

The `htmlScripts` config lints each `<script>` tag of `.htm(l)` files as a *virtual* file named after the HTML file: `index.html/0_script-0.js` for a classic script (one without `type="module"`), or `index.html/1_script-1.mjs` for a module one.
`GLOB_HTML_SCRIPTS` from the [`globs` entrypoint](#globs-entrypoint) matches all of them, which is handy in [`extraConfigs`][extraConfigs option].

Every config that lints `.js` files lints them too, except `node` (they run in browsers), `format` (it formats them only as a part of the HTML file) and `checkFile`.
To parse them with another parser, set it in `parserOptions.parser`, because replacing `parser` itself breaks the sharing of global variables between classic scripts, which the `html-scripts/scope-sharing` rule reports.

To skip scripts, for example ones with template syntax, put `<!-- eslint-disable-next-script -->` before one, or `<!-- eslint-disable -->` and `<!-- eslint-enable -->` around several.

<!-- eslint-disable-next-line markdown-preferences/heading-casing -- Intentional -->
### Markdown/MDX

When the `markdown`/`mdx` config is enabled (the default), the rules from the other configs are also applied to the code blocks (\```lang ... \```) inside Markdown files.
This works because [`@eslint/markdown`](https://npmx.dev/@eslint/markdown) and [`eslint-mdx`](https://npmx.dev/eslint-mdx) create a virtual file for every code block, with the extension taken from the language after the ``` fence.

Not every rule makes sense there: some are too strict for code that is never executed, and some report problems you cannot fix in a snippet at all, like a missing import.
The rules that throw without type information are disabled there as well, because code blocks never have it.
That is why a number of rules are disabled in code blocks by default; the full list shows up as autocompletion for the [`markdownCodeBlocksRules.doNotDisable`](#markdowncodeblocksrulesdonotdisable) option.
Use the [`markdownCodeBlocksRules`](#markdowncodeblocksrules) option to decide which rules are disabled and which are not.

Linting of code blocks lives in a sub-config of the `markdown`/`mdx` configs, `codeBlocks`.
Set it to `false` to stop linting code blocks entirely, narrow its `files`/`ignores` to pick which *Markdown*/*MDX* files have their blocks linted, or use its `overrides`/`overridesAny` to change the rules for code blocks only.

#### Disabling a rule in a code block

A code block is not linted as a part of the Markdown file.
The processor cuts it out and gives it to ESLint as a separate *virtual* file, named `<Markdown file>/<number>_<name>`, where the name defaults to `<number>.<extension>` (`README.md/0_0.js`, `docs.mdx/1_0.js`).
The extension comes from the language of the block (`javascript` becomes `js`, and so on), and blocks without a language, as well as skipped ones, are not counted.
This is why an `eslint-disable` comment placed in the Markdown text does not reach the code inside a block.

What works instead:

- **An HTML comment right before the block** (in MDX, `{/* eslint-disable eqeqeq */}`, because HTML comments are not valid there).
  It is not rendered, and the processor moves it inside the virtual file:

  ````text
  <!-- eslint-disable eqeqeq -->

  ```js
  if (a == b) {}
  ```
  ````

  Only comments starting with `eslint` or `global ` are picked up, and they apply to the next block only.
  Anything between such a comment and the block cancels it, except blank lines and other comments of the same kind.
  `eslint-disable-next-line` points at the first line of the block, because the comment is inserted above the code.
- **An ordinary comment inside the block**: works as in any other file, but your readers see it too.
- **`<!-- eslint-skip -->` right before the block** (`{/* eslint-skip */}` in MDX): the whole next block is not linted at all.
- **The config file**, if the rule should be off in many blocks: [`markdownCodeBlocksRules.additionalDisabledRules`](#markdowncodeblocksrulesadditionaldisabledrules) for every block of every file, `overrides` of the `codeBlocks` sub-config for every block of the files that config is applied to, or an [`extraConfigs`][extraConfigs option] entry with `files` matching the virtual paths, like `['**/*.md/**/*.ts']` or `['docs/**/*.md/**']`.

Block numbers change as soon as you add or remove a block, so avoid matching them.
Name the block instead: both `@eslint/markdown` and `eslint-mdx` read the name from the opening fence.

````text
```ts filename="example.ts"
const example = 1;
```
````

Such a block becomes `README.md/3_example.ts`, so `['**/*.md/**/*_example.ts']` matches it.

Reports you may see:

- *Parsing error* in a block whose language needs its own parser, like Vue, Svelte or GraphQL.
  Blocks are ordinary files for ESLint, so such a language needs a parser set up for its extension, and the `files` patterns do not have to mention Markdown: `**/*.vue` covers `README.md/0_0.vue` as well.
  Such blocks are only linted if a parser is set up for their extension, by an enabled Config or the [`parsing`](#parsing) root option (`parsing: {graphql: true}`), so this error means that the parser fails on the block itself; leave it out of linting with the [`ignores`][ignores option] root option (`ignores: ['**/*.md/**/*.graphql']`).
- *Unused eslint-disable directive* on the comment before a block.
  In Markdown files, the directive is unused in the block, for example because the rule is already disabled in code blocks by default.
  The `codeBlocks` sub-config turns off these reports for the Markdown text itself.
  In MDX files, the comment is also reported for the MDX text, where it is almost always unused, and the autofix removes it even if the block needs it.
  Turn this off with `linterOptionsReportUnusedDisableDirectives: {ignores: ['**/*.mdx']}`.
- [`eslint-comments/disable-enable-pair`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/disable-enable-pair.html) in MDX files, because they are parsed as code.
  Add `{/* eslint-enable eqeqeq */}` after the block.

### Tailwind CSS

Two plugins work with Tailwind:

| Package name                                                                            | Default plugin prefix | Supported Tailwind versions (declared in `peerDependencies`) |
| --------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------ |
| [`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss) | `better-tailwindcss`  | `^3.3.0 \|\| ^4.1.17`                                        |
| [`eslint-plugin-tailwindcss`](https://npmx.dev/eslint-plugin-tailwindcss)               | `tailwindcss`         | `^4.0.0`                                                     |

We recommend the first one: it covers both Tailwind v3 and v4, has more rules, and at the time of writing it is maintained more actively.
Its prefix is long, so if it bothers you, rename it to `tailwindcss` or `tailwind` with the [`plugins.<pluginName>.prefix` option][plugins option].

### Perfectionist

Even when the `perfectionist` config is enabled, all of its rules and Sub-configs (there is one Sub-config per rule) are *off* by default.
To turn them all on, either set every Sub-config to `true`, or use this shorthand in the `perfectionist` config:

<!-- eslint-skip -->

```ts
perfectionist: {
  forceSeverity: 'error',
},
```

### Disabling rules incompatible with Prettier or oxfmt

The `noPrettierIncompatibleRules` config (enabled by default when `prettier` or `oxfmt` is installed) disables rules that are unnecessary or might conflict with [Prettier](https://prettier.io).
Since [oxfmt](https://oxc.rs/docs/guide/usage/formatter) follows Prettier's output, the same rules conflict with it too.
It replaces [`eslint-config-prettier`](https://npmx.dev/eslint-config-prettier), which we used before.
The rule list is kept in this package, checked against what Prettier does today, and respects [plugin prefix renames].

Rules are grouped by the language Prettier formats.
Groups for the languages Prettier can only format through an extra plugin are applied **only if one of these packages is installed**:

| Group    | Applied when                                             |
| -------- | -------------------------------------------------------- |
| `svelte` | `prettier-plugin-svelte` is installed                    |
| `astro`  | `prettier-plugin-astro` or `oxfmt` v0.83.0+ is installed |
| `toml`   | `prettier-plugin-toml` or `oxfmt` is installed           |

All other groups (`js`, `vue`, `json`, `yaml`, `markdown`, `html`) are always applied.
The `languages` option forces any group on or off.
oxfmt formats Svelte files only when its `svelte` option is on, and its config cannot be read to detect that.
If you use it, set `languages.svelte` to `true`, as well as the `svelte.isPrettierPluginSvelteUsed` option (the `svelte` config warns about it).

<!-- eslint-skip -->

```ts
noPrettierIncompatibleRules: {
  languages: {toml: true, markdown: false},
  overrides: {
    'stylistic/indent': 'error', // keep this rule on despite Prettier
    curly: 'off', // turn off one of the Prettier-related rules we leave enabled
  },
  overridesAny: {'some-plugin/some-rule': 'off'},
},
```

## Usage with oxlint

[oxlint] can run the rules of this config too.
`oxlintConfig` takes the same options as `eslintConfig` and generates an oxlint config that applies the same rules, with the same severities and options, to the same files.
oxlint runs most of them with the same ESLint plugins, not with its own rules.
Only the rules requiring type information run as the own type-aware rules of oxlint.

> [!WARNING]
> This relies on the [JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins) of oxlint, which are in alpha and not covered by semver.

### Setup

Install [`oxlint`](https://npmx.dev/oxlint), which is an optional peer dependency, and add an `oxlint.config.ts`:

```ts
import {oxlintConfig} from 'eslint-config-un';

export default oxlintConfig({
  // ... the same options as for `eslintConfig` ...
});
```

To lint with both tools, pass the same options to both functions.

To run the rules requiring type information too, also install [`oxlint-tsgolint`](https://npmx.dev/oxlint-tsgolint), the type-aware linter oxlint runs them with.
Without it, they are left out with a warning.

Each time oxlint starts, the config is generated again.
oxlint can only load a plugin from a file, so a small module for each plugin is written to `node_modules/.cache/eslint-config-un/oxlint-plugins`.
These modules hand oxlint the plugins as eslint-config-un sets them up, with the [prefixes][plugin prefix renames], the [replacements][Replacing rule implementations] and the [disabled autofixes][Disabling rule autofix] applied.

### What is left out

oxlint can't run everything ESLint runs, so the following is left out of the generated config automatically:

- **Files other than JavaScript and TypeScript.**
  oxlint only lints `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts` and `.tsx` files, and the script parts of `.vue`, `.svelte` and `.astro` files.
  So the Configs for JSON, YAML, TOML, Markdown, CSS, HTML, SQL and other languages have no effect, and neither has the code that processors extract, like the code blocks of Markdown files.
- **The files ESLint does not lint.**
  ESLint only lints the files a Config is on for, while oxlint lints every file it can parse.
  So the TypeScript, JSX, Vue, Svelte and Astro files that no Config names are added to the `ignorePatterns`.
- **The templates of components.**
  oxlint gives the rules only the script parts of Vue, Svelte and Astro files, without the parsers of these frameworks.
  The rules of the Configs for these frameworks run on the script parts too.
  A rule that reports the missing framework parser before linting anything is left out of the file.
  The rules of `eslint-plugin-vue` linting the templates do that, so they report nothing.
- **Most rules requiring type information.**
  The ones of the `ts` Config run as the type-aware rules of oxlint, which follow [`typeInfoRules`] like ESLint does.
  oxlint gives no other rule type information, so the rest of the rules that don't work without it are left out.
  The rules that only work better with it are kept, see below how they report differently.
  In the files ESLint parses with `typescript-eslint`, these rules get its parser services as they are without type information.
- **The rules requiring type information whose autofix is disabled**, if oxlint fixes them, as it can't disable the autofix of its own rules.
  This includes the rules of the `ts` Config whose autofix is [disabled by default][Disabling rule autofix], which are left out without a warning.
- **The rule entries giving the rules of oxlint options it does not accept, or options JSON can't hold**, with a warning, as oxlint refuses the whole config for them.
  In the files of such a rule entry, the rule keeps the severity and options its earlier rule entries give.
- **The rules that don't work in oxlint**, listed below.
  Most of them are only turned off in Vue, Svelte and Astro files, where oxlint gives the rules only the script part, so they would report, for example, the variables only the template uses.
  The ones not seeing what the parsers of these frameworks define, like the compiler macros, are also turned off in the other files these parsers parse, like the Svelte runes modules (`*.svelte.ts`).
  The ones reporting more without type information are only turned off in the files ESLint lints with it, where they would report what it rules out.

<!-- OXLINT-DISABLED-RULES-TABLE:START - generated, do not edit manually -->

| Rule                                                                                                                                                                           | Turned off                                              | Reason                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [`react/jsx-props-no-multi-spaces`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-props-no-multi-spaces.md)                                       | Everywhere                                              | Throws on the `null` oxlint gives for missing type arguments, where it expects `undefined`                                        |
| [`unicorn/no-static-only-class`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-static-only-class.md)                                           | Everywhere                                              | Never reports, as it only takes `undefined` for a missing accessibility modifier, which is `null` in the AST of oxlint            |
| [`unicorn/prefer-private-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-private-class-fields.md)                             | Everywhere                                              | Never reports, as it only takes `undefined` for a missing accessibility modifier, which is `null` in the AST of oxlint            |
| [`vitest/require-mock-type-parameters`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-mock-type-parameters.md)                               | Everywhere                                              | Never reports, as it only takes `undefined` for a missing type argument, which is `null` in the AST of oxlint                     |
| `e18e/prefer-array-at`                                                                                                                                                         | In the files ESLint lints with type information         | Without type information, it also reports array-likes like `NodeList`                                                             |
| `e18e/prefer-array-to-reversed`                                                                                                                                                | In the files ESLint lints with type information         | Without type information, it also reports copies of sets and strings                                                              |
| `e18e/prefer-array-to-sorted`                                                                                                                                                  | In the files ESLint lints with type information         | Without type information, it also reports copies of sets and iterators                                                            |
| [`eslint-react/jsx-no-key-after-spread`](https://eslint-react.xyz/docs/rules/jsx-no-key-after-spread)                                                                          | In the files ESLint lints with type information         | Without the compiler options, it takes the JSX runtime to be the automatic one                                                    |
| `un/no-array-reverse`                                                                                                                                                          | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| `un/no-array-sort`                                                                                                                                                             | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| `un/no-array-splice`                                                                                                                                                           | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/better-dom-traversing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/better-dom-traversing.md)                                         | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/consistent-existence-index-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-existence-index-check.md)                   | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/dom-node-dataset.md)                                                   | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/no-chained-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-chained-comparison.md)                                         | In the files ESLint lints with type information         | Without type information, it also reports comparing a comparison with a boolean variable                                          |
| [`unicorn/no-mismatched-map-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-mismatched-map-key.md)                                         | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/no-unsafe-property-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-property-key.md)                                       | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/no-unsafe-string-replacement`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-string-replacement.md)                           | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/prefer-array-last-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-last-methods.md)                                 | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/prefer-at`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-at.md)                                                                 | In the files ESLint lints with type information         | Without type information, it also reports array-likes like `NodeList`                                                             |
| [`unicorn/prefer-default-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-default-parameters.md)                                 | In the files ESLint lints with type information         | Without type information, it also reports the fallbacks for `null` and other falsy values, which a default value does not replace |
| [`unicorn/prefer-includes-over-repeated-comparisons`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-includes-over-repeated-comparisons.md) | In the files ESLint lints with type information         | Without type information, it also reports the comparisons of a value of a union type, which `includes()` does not narrow          |
| [`unicorn/prefer-math-trunc`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-trunc.md)                                                 | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/prefer-minimal-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-minimal-ternary.md)                                       | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/prefer-string-raw`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-raw.md)                                                 | In the files ESLint lints with type information         | Without type information, it also reports the strings whose literal types are needed, which `String.raw` loses                    |
| [`unicorn/prefer-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-ternary.md)                                                       | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/prefer-then-catch`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-then-catch.md)                                                 | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`unicorn/require-number-to-fixed-digits-argument`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-number-to-fixed-digits-argument.md)     | In the files ESLint lints with type information         | Without type information, it also reports the cases the types of the values rule out                                              |
| [`no-undef`](https://eslint.org/docs/latest/rules/no-undef)                                                                                                                    | In Vue, Svelte and Astro files and Svelte runes modules | Does not see the compiler macros and the stores the framework parsers define                                                      |
| `sonar/no-reference-error`                                                                                                                                                     | In Vue, Svelte and Astro files and Svelte runes modules | Does not see the compiler macros and the stores the framework parsers define                                                      |
| [`indent`](https://eslint.org/docs/latest/rules/indent)                                                                                                                        | In Vue, Svelte and Astro files                          | Reports the indentation of the whole script part                                                                                  |
| [`jest/require-hook`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/require-hook.md)                                                               | In Vue, Svelte and Astro files                          | Reports the calls at the top level of the script part, where the Svelte parser does not put them                                  |
| [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars)                                                                                                | In Vue, Svelte and Astro files                          | Does not see the assignments in the template                                                                                      |
| [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars)                                                                                                        | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`no-useless-assignment`](https://eslint.org/docs/latest/rules/no-useless-assignment)                                                                                          | In Vue, Svelte and Astro files                          | Does not see the values the template uses                                                                                         |
| [`pandacss/extraction-diagnostics`](https://github.com/chakra-ui/panda/blob/HEAD/packages/eslint-plugin/README.md#rules)                                                       | In Vue, Svelte and Astro files                          | Parses the text it gets as a whole component, which is only the script part in oxlint                                             |
| [`playwright/require-hook`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-hook.md)                                                         | In Vue, Svelte and Astro files                          | Reports the calls at the top level of the script part, where the Svelte parser does not put them                                  |
| [`prefer-arrow-functions/prefer-arrow-functions`](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/blob/HEAD/README.md)                                      | In Vue, Svelte and Astro files                          | Does not see the template using the functions                                                                                     |
| `sonar/file-header`                                                                                                                                                            | In Vue, Svelte and Astro files                          | Reads the header at the start of the script part                                                                                  |
| `sonar/unused-import`                                                                                                                                                          | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`stylistic/indent`](https://eslint.style/rules/indent)                                                                                                                        | In Vue, Svelte and Astro files                          | Reports the indentation of the whole script part                                                                                  |
| [`svelte/indent`](https://sveltejs.github.io/eslint-plugin-svelte/rules/indent)                                                                                                | In Vue, Svelte and Astro files                          | Reports the indentation of the whole script part                                                                                  |
| [`svelte/no-top-level-browser-globals`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-top-level-browser-globals)                                                    | In Vue, Svelte and Astro files                          | Reports the scripts inside the template, which are not a part of the component                                                    |
| [`svelte/prefer-const`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-const)                                                                                    | In Vue, Svelte and Astro files                          | Does not see the assignments in the template                                                                                      |
| [`tree-shaking/no-side-effects-in-initialization`](https://github.com/lukastaegert/eslint-plugin-tree-shaking/blob/HEAD/docs/rules/no-side-effects-in-initialization.md)       | In Vue, Svelte and Astro files                          | Does not see the compiler macros and the stores the framework parsers define                                                      |
| [`ts/consistent-type-imports`](https://typescript-eslint.io/rules/consistent-type-imports)                                                                                     | In Vue, Svelte and Astro files                          | Does not see the imports the template uses as values                                                                              |
| [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars)                                                                                                       | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`tsrx/no-unused-vars`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md)                                                                           | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`unicorn/no-empty-file`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-empty-file.md)                                                         | In Vue, Svelte and Astro files                          | Reports a component whose script part is empty                                                                                    |
| [`unused-imports/no-unused-imports`](https://github.com/sweepline/eslint-plugin-unused-imports/blob/HEAD/docs/rules/no-unused-imports.md)                                      | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`unused-imports/no-unused-vars`](https://github.com/sweepline/eslint-plugin-unused-imports/blob/HEAD/docs/rules/no-unused-vars.md)                                            | In Vue, Svelte and Astro files                          | Does not see the variables the template uses                                                                                      |
| [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md)                                                               | In Vue, Svelte and Astro files                          | Reports the calls at the top level of the script part, where the Svelte parser does not put them                                  |
| [`vue/no-multi-spaces`](https://eslint.vuejs.org/rules/no-multi-spaces.html)                                                                                                   | In Vue, Svelte and Astro files                          | Asks for the Vue parser in Vue files                                                                                              |

<!-- OXLINT-DISABLED-RULES-TABLE:END -->

### Differences from ESLint

- **Some rule names are different.**
  oxlint reserves the names of its own plugins, so the plugins with such prefixes get `-js` appended: `import-js`, `jest-js`, `jsdoc-js`, `jsx-a11y-js`, `nextjs-js`, `node-js`, `promise-js`, `react-js`, `react-hooks-js`, `unicorn-js`, `vitest-js` and `vue-js`.
  The rules of ESLint itself, which have no prefix, get the `eslint-js` one.
  The same goes for a prefix you set with [`plugins.<pluginName>.prefix`][plugins option] if oxlint reserves it.
  You see these names in what oxlint reports, while in `overrides` and other options you write the usual ones.
- **`eslint-disable*` comments work with both names**, so the ones you have keep working.
  For example, [`no-console`](https://eslint.org/docs/latest/rules/no-console) and [`eslint-js/no-console`](https://eslint.org/docs/latest/rules/no-console) turn off the same rule.
  oxlint matches its own rules by the rule name alone, so [`ts/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises) turns off [`typescript/no-floating-promises`](https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-floating-promises) too.
  Use the usual names, as ESLint doesn't know the other ones.
  Unlike ESLint, oxlint doesn't report the rules it doesn't know in these comments.
  The comments configuring rules, like `/* eslint no-console: "off" */`, only work for turning a rule off: a severity or options given this way are ignored, and so are these comments for the rules oxlint runs as its own.
  These comments also work with `linterOptionsNoInlineConfig`, which has no effect in oxlint.
  A comment disabling every rule to the end of the file also hides the reports about itself, like the ones of [`eslint-comments/no-unlimited-disable`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-unlimited-disable.html).
- **Unused `eslint-disable*` comments are only reported if [`linterOptionsReportUnusedDisableDirectives`](#linteroptionsnoinlineconfigreportunuseddisabledirectivesreportunusedinlineconfigs) is set**, while ESLint reports them by default, and as errors with [`noWarnings`](#nowarnings).
  Only a value for every file is applied, and one for some files is ignored.
  oxlint also reports the comments naming the rules it doesn't run, and the ones naming the rules of the plugins above by their usual names.
- **Settings apply to every file**, as oxlint only has settings for the whole config, so the settings of all the flat config entries are merged.
- **Whether a file is a module or a script depends on its extension and its code.**
  oxlint parses `.cjs` and `.cts` files as scripts, and so it does `.js` and `.ts` files without `import` or `export`, while ESLint parses every file as a module.
  The top-level declarations of a script are globals, so [`no-redeclare`](https://eslint.org/docs/latest/rules/no-redeclare) and [`ts/no-redeclare`](https://typescript-eslint.io/rules/no-redeclare) get `builtinGlobals: false`.
  Without it, they would report every `const crypto = require('node:crypto')`.
- **In component files, the problems with the whole file are reported at the start of the script part**, not at the start of the file.
- **In Svelte files, the scripts inside the template are linted too**, like one in `<svelte:head>`, while ESLint only lints the scripts of the component.
- **In Astro files, the component and its client scripts get the same rules and globals.**
  ESLint lints these scripts as TypeScript files of their own, like `page.astro/1_0.ts`, and only when the `ts` Config is on, while oxlint always lints them as a part of the component.
  So what a Config ignoring these scripts turns on is left out of the whole Astro file, like the rules of the `node` Config, which would report their browser code.
  The browser globals these scripts get are known in the whole file too.
  The rules that TypeScript files get and Astro files don't are not run on these scripts.
- **The missing optional parts of the syntax tree are `null`**, like the type arguments of a call without them, while they are `undefined` in the parser of `typescript-eslint`.
  The rules telling these two apart report differently, and the ones known to never report because of that are listed above.
- **The rule options JSON can't hold**, like regular expressions, are given to the rules directly instead of through oxlint, as ESLint processes them.
  For a rule with such options, the oxlint config only holds the index of the options of each of its rule entries, like `["error", {"inProcessOptions": 0}]`.
  The rule entries giving options ESLint does not accept either, like functions, are left out with a warning, so the rule keeps what its earlier rule entries give.
- **A fix that needs the TypeScript nodes is not offered**, as oxlint doesn't have them, while the problem is still reported.
- **The rules requiring type information that run as the rules of oxlint have the names it gives them**, like [`typescript/no-floating-promises`](https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-floating-promises), and some of their messages and positions are different.
  So an `eslint-disable-next-line` comment may be on a line that oxlint does not report.
  They are written separately from the rules of `typescript-eslint`, so they also differ a bit in what they report.
  For example, [`ts/no-unsafe-member-access`](https://typescript-eslint.io/rules/no-unsafe-member-access) also reports the tag of a JSX element like `<Context.Provider>` if `Context` is `any`.
  The ones known to report or fix what they should not are left out, see [the list above](#what-is-left-out).
- **These rules don't run in Vue, Svelte and Astro files**, as oxlint only type-checks TypeScript files.
- **oxlint finds the `tsconfig.json` of each file itself, and type-checks the files that no `tsconfig.json` includes too**, so the `allowDefaultProject` and `parserOptions` of [`typeInfoRules`] and of the `ts` Config have no effect.
- **The rules that work without type information but use it when it's there report differently.**
  ESLint gives type information to the TypeScript files the `ts` Config sets up, even with [`typeInfoRules: 'disabled'`][`typeInfoRules`], while in oxlint only its own rules get it.
  Some of these rules use it to report more, so they report less in oxlint.
  For example, [`node/no-unsupported-features/es-syntax`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unsupported-features/es-syntax.md) only knows that a variable holds an array from its type.
  Others use it to rule out false reports, so without it they would report what ESLint does not.
  The ones known to do that are turned off in those files, see [the list above](#what-is-left-out).
  These rules are the ones whose `requiresTypeInfo` is `'optional'` in the metadata of their plugins, in `src/plugins` of the repository.
- **The rules get no TypeScript nodes** in the parser services of `typescript-eslint`, as oxlint doesn't have them, so the few rules reading these nodes without type information may report less.
- **Some file patterns can't be converted for oxlint**, which supports fewer of them: the extglobs other than `?(...)` and `@(...)`, the negated `ignores` of Configs, and some combinations of the `files` of a [rule entry](#files-and-ignores-1) with the ones of its Config.
  Such patterns are left out with a warning.
- **oxlint always skips the files ignored by Git**, even with [`gitignore: false`](#gitignore).
- **Several oxlint configs in one run**, like nested `oxlint.config.ts` files, share the plugins, as oxlint loads each plugin only once.
  The plugins must be set up the same way in all of them.
- **The plugins you add are not checked**, unlike the built-in ones.
  When a rule of a plugin from [`extraPlugins`](#extraplugins) or `plugins.<pluginName>.plugin` throws in oxlint, oxlint drops what all the plugins report for that file.
- **These options have no effect:** [`cacheConfigs`], [`loadPluginsOnDemand`], [`markdownCodeBlocksRules`](#markdowncodeblocksrules), [`parsing`](#parsing), `linterOptionsReportUnusedInlineConfigs` and `linterOptionsNoInlineConfig`, which warns when turned on.

## Root options

### `configs`

**Type**: `Record<string, boolean | string | object | [object, ...object[]]>`

Enables, disables and configures the individual Configs.
See [Rules configuration](#rules-configuration-configs-and-extraconfigs-option).

### `extraConfigs`

**Type**: `object[]`

Your own flat configs, with a richer `rules` option than ESLint's.
See [Providing user-defined flat configs][extraConfigs option].

### `files`

**Type**: `(string | string[])[]`

A list of global `files` patterns.
When it is not empty, a dedicated flat config entry is created with only these `files` (no rules and no other keys except `name`), which tells ESLint that the matched files are meant to be linted.
Use it to avoid the `File ignored because no matching configuration was supplied` error for files whose extension none of the enabled configs target.

### `parsing`

**Type**: `Record<string, boolean | object | object[]>`

The single place where every non-JS language is taught how to be parsed.

Every key produces one flat config entry per language dialect the enabled Configs asked for, so `markdown` may emit both a `gfm` and a `commonmark` entry.
The array form merges into those same entries, unless one of its elements specifies `files`; then each element gets an entry of its own.

Each key accepts:

- `false`: never parse anything as this language.
  The Configs whose rules target it stop matching any file;
- `true`: set the language up even when no enabled Config targets it, using the language's own default `files`;
- an entry object, or an array of them.

For the object and array forms:

- `files` defaults to the union of the `files` of every enabled Config whose rules are written for this language.
  For a Config that asks for the language but does not lint only its files, the language's own defaults are used instead: `parsing.tsrx` stays on `.tsrx` and `.ripple`, even though the `tsrx` Config also lints `.js` and `.ts`;
- `ignores` are added to the `ignores` of every Config that lints files of this language;
- `dialect` collapses every dialect the enabled Configs asked for into the one you name;
- `languageOptions` is merged with what the Configs contributed for this option, `parser` included: passing your own replaces the parser the dialect would have picked, and that parser is then neither loaded nor assigned.
  Both win over the defaults of the language itself, such as the Tailwind CSS syntax used for `.css` files when `tailwindcss` is installed.

### `ignores`

**Type**: `string[] | {files: string[]; override?: boolean}`

A list of globally ignored files.
It is merged with our own ignore patterns (also exported as [`DEFAULT_GLOBAL_IGNORES`](#default_global_ignores)), unless you use the object notation and set `override` to `true`.

### `extraPlugins`

**Type**: `Record<string, MaybeFn<MaybePromise<EslintPlugin | TSESLint.FlatConfig.Plugin>>>`

Additional ESLint plugins of your own.
Their prefixes, and where possible their rule names, show up in the `rules` types of the configs.
Like the built-in plugins, they are loaded only if they are used.

Their prefixes must not clash with the built-in ones (like `ts` or `unicorn`), nor with the prefixes you set through [`plugins.<pluginName>.prefix`][plugins option].

### `linterOptions{NoInlineConfig,ReportUnusedDisableDirectives,ReportUnusedInlineConfigs}`

**Type**:

```ts
interface RootOptions {
  linterOptionsNoInlineConfig?: ValueOrEslintConfigWithValue<boolean>;
  linterOptionsReportUnusedDisableDirectives?: ValueOrEslintConfigWithValue<EslintSeverity>;
  linterOptionsReportUnusedInlineConfigs?: ValueOrEslintConfigWithValue<EslintSeverity>;
}

type ValueOrEslintConfigWithValue<Value> =
  | Value
  | MaybeReadonlyArray<{
      ignores?: string[] | undefined;
      files?: string[] | undefined;
      value?: Value | undefined;
    }>;
```

Sets [`linterOptions.{noInlineConfig,reportUnusedDisableDirectives,reportUnusedInlineConfigs}`](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-objects:~:text=linterOptions) globally or for certain files only.

An entry with `ignores` and no `value` reads as "turn this option off for these paths", so `{ignores: ['**/*.mdx']}` is enough to silence the option in MDX files.

`reportUnusedDisableDirectives` does not apply to the text of Markdown files whose code blocks are linted.
For the reason, see [Disabling a rule in a code block](#disabling-a-rule-in-a-code-block).

`reportUnusedDisableDirectives` is also inherited by the rules doing the same job where ESLint does not see the directives itself: [`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html) and [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive).
They can only take a single severity, so only the entries applying to every file are taken into account; `off` makes them stop reporting unused directives without turning the rules themselves off, as they are what makes the directives work in the first place.
The `vue` and `svelte` configs each have a `reportUnusedDisableDirectives` option taking the same severities, which wins over the inherited one.

### `defaultConfigsStatus`

**Type**: `'all-disabled' | 'misc-enabled'`

Enables or disables many configs at once:

- `all-disabled`: treat every top-level config as disabled unless you enable it explicitly;
- `misc-enabled`: enable the configs marked `misc-enabled` in the tables above, all of which are otherwise off by default.

### `mode`

**Type**: `'app' | 'lib'`

The kind of project you are linting: an application (`app`, the default) or a library (`lib`).
It affects a handful of rules, listed in the JSDoc of this option.

### `forceSeverity`

**Type**: `Exclude<EslintSeverity, 0 | 'off'>`

Sets the severity of every rule eslint-config-un configures, including the rules it turns off.
Rules you set yourself through `overrides`, `overridesAny` or [`extraConfigs`](#extraconfigs) keep the severity you gave them.
The same option is available per config.

### `noWarnings`

**Type**: `boolean`

"Zero warnings tolerance" mode.
Disabled by default.
When enabled:

- the `warning` severity (`1`/`'warn'`) is **removed from the types** of every option that takes a severity: [`forceSeverity`](#forceseverity) (both root and per-config), the `vue` and `svelte` configs' `reportUnusedDisableDirectives`, `overrides`/`overridesAny`, `extraConfigs` rules and the `linterOptions*` options.
  Using it there is a type error;
- every `warning` severity eslint-config-un would otherwise set by default is **rewritten to `error` at runtime**, including the implicit [`linterOptions.reportUnusedDisableDirectives`](#linteroptionsnoinlineconfigreportunuseddisabledirectivesreportunusedinlineconfigs) default (which ESLint sets to `'warn'`).

### `plugins`

**Type**: `Partial<Record<Exclude<PluginPrefix, ''>, {prefix?: string; plugin?: EslintPlugin | TSESLint.FlatConfig.Plugin; replacements?: boolean | object; settings?: object}>>`

Per-plugin options, keyed by the "canonical" plugin prefix.

`prefix` changes the prefix the plugin is registered under, see [Plugin prefixes][plugin prefix renames].

`plugin` replaces the plugin implementation.
This is useful when you lint the repository of one of the built-in plugins with this config and want to use its development version.

`replacements` replaces the implementations of single rules, see [Replacing rule implementations].

`settings` are the plugin's [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings).
They are available only for the plugins that accept settings, and are typed per plugin.
They are applied only when at least one Config using that plugin is enabled, and each Config decides which `settings` property they end up under (the `eslint-plugin-clsx` settings, for instance, go to `settings.clsxOptions`), so check the option's JSDoc.
Some Configs also merge their own values in: `react`, for example, adds the detected React version.

For example: `{plugins: {'eslint-react': {prefix: 'react-x'}, regexp: {settings: {allowedCharacterRanges: 'all'}}}}`.

### `loadPluginsOnDemand`

**Type**: `boolean | {alwaysLoad: LoadablePluginPrefix[]}`

Controls whether ESLint plugins are loaded only when they are actually used (`true` by default).

The object notation lets you name the plugins that must always be loaded.
That is useful when you enable some of a plugin's rules only through [configuration comments](https://eslint.org/docs/latest/use/configure/rules#use-configuration-comments).

### `autofixDisabledGloballyFor`

**Type**: `boolean | {plugins?: Partial<Record<PluginPrefix, boolean>>; rules?: Partial<Record<FixableRuleNames, boolean>>}`

See [Globally disabling rule autofix](#globally-disabling-rule-autofix).

### `markdownCodeBlocksRules`

**Type**: `object` (see properties below)

eslint-config-un disables a number of rules in all embedded code blocks (also called "fenced code blocks") inside Markdown and MDX files.
This option lets you change which rules those are.

#### `markdownCodeBlocksRules.additionalDisabledRules`

**Type**: `Partial<Record<Exclude<UnExtraPluginsRules<ExtraPlugins> | UnAllRuleNames, CodeBlocksDisabledRules>, boolean>>`

More rules to disable in embedded code blocks.

#### `markdownCodeBlocksRules.doNotDisable`

**Type**: `Partial<Record<CodeBlocksDisabledRules, boolean>>`

Rules that should stay enabled in embedded code blocks even though we disable them by default.

### `useImportIntegrity`

**Type**: `boolean | {replaceRules?: Partial<Record<ImportPluginReplaceableRules, boolean>>}`

Replaces the implementation of a few [`eslint-plugin-import-x`] rules with the faster ones from [`import-integrity-lint`](https://npmx.dev/import-integrity-lint).
Disabled by default.
The rule names stay the same, the JSDoc lists which rules can be replaced, and the options of the replaced rules are silently ignored, because the new implementations do not support them.

This option only turns on the [built-in replacements](#built-in-replacements) of these rules.
[`plugins.import.replacements`][Replacing rule implementations] wins over it.

The plugin's settings are set through [`plugins.import-integrity.settings`][plugins option].

### `typeInfoRules`

**Type**: `'standalone' | 'splitOnly' | 'asIs' | 'disabled' | { mode?, ignores?: string[], experimental?: { backend?: 'tsgo' | 'tsrs', runExternalCode?: boolean, typeAwareCache?: boolean } } & ({ allowDefaultProject?: string[] } | { parserOptions? })`

Controls how the rules that we know require type information are handled.
By default, every such rule that *throws* without type information is *automatically **moved*** into a separate ESLint config limited to the files that have it: TypeScript files, plus the Astro, Svelte and Vue files the `ts` config sets up type information for.
The rules that only work partially without type information stay where they are, so they still run on the other files, like plain JavaScript ones.

The mode (the string value, or the `mode` property) chooses the strategy:

- `standalone`: the split happens, and the parser, including [`projectService`](https://typescript-eslint.io/packages/parser#projectservice), is configured in the generated config.
  That config only covers TypeScript files, and also gets copies of the rules that only work partially, so that they get type information there.
  This is the default when the `ts` config is **disabled** but `typescript` is installed.
- `splitOnly`: the split happens, but no parser is configured, because the project service is expected to come from the `parsing` root option, which the `ts` config sets up.
  This is the default when that config is **enabled**, which is the most common case, or when `typescript` is not installed, since the parser cannot load without it.
- `asIs`: no split happens, and the rules stay in their original configs.
  Making type information available to them is up to you.
- `disabled`: no split happens, and every rule that *throws* without type information is turned off everywhere.
  Rules that only work partially without type information stay enabled.

> [!NOTE]
> The following configs are never split, so for them every mode except `disabled` behaves like `asIs`:
>
> - `ts/type-aware/*`, `vitest/ts` and `jest/ts`, because they set up type-aware linting themselves;
> - `unicorn/css`, because CSS files never have type information.

The object notation additionally accepts:

- `ignores`: glob patterns excluded from type-aware linting, added to the `ignores` of every generated config and of the never-split configs above.
  Useful for TypeScript files that are not part of any `tsconfig.json`.
- `allowDefaultProject` or `parserOptions` (you cannot pass both): the default parser options for the type-aware linting we set up, which means the `standalone` split configs and, as a default, the `ts` type-aware config.
  `allowDefaultProject` is a shortcut for [`parserOptions.projectService.allowDefaultProject`](https://typescript-eslint.io/packages/parser#allowdefaultproject).
  The `ts` config has options with the same names, and those win for the `ts` type-aware config (`allowDefaultProject` > `parserOptions` > global).

  > [!NOTE]
  > These two only take effect where a type-aware parser is actually set up: the `standalone` split configs (so only when the resolved `mode` is `standalone`), and the parser of the `ts` type-aware config whenever that config is enabled, no matter the `mode`.
  > In `asIs` and `disabled` modes they therefore matter only if the `ts` type-aware config is enabled, and in `disabled` that pairing contradicts itself, since it both turns off the throwing rules and sets up type information for them.

- `experimental`: the settings of the features that are not stable yet.

  > [!WARNING]
  > These settings may change or be removed at any time.

  - `backend`: set it to `'tsgo'` or `'tsrs'` to get type information from a native implementation of the TypeScript compiler, through one of the [experimental backends](https://typescript-eslint.io/packages/parser#experimental-native-backends) of `typescript-eslint`.
    `tsgo` is the compiler of TypeScript 7, written in Go, and it needs `typescript` 7.1 installed under the `@typescript/native` name, for example as `"@typescript/native": "npm:typescript@^7.1.2"`.
    `tsrs` is [a port](https://github.com/oxc-project/tsrs) of that compiler to Rust, and it needs the `tsrs` package installed.
    Both also need `typescript` 6.0 installed under its own name.

    How much faster linting gets, if at all, depends on the project and on how many files are linted.
    More memory may be used, and a few rules may report differently.

    The classic backend is still used for the files not written in JavaScript or TypeScript (like Vue or Svelte ones, even with `runExternalCode`), for the files that are not part of any `tsconfig.json`, and where type information comes from [`project`](https://typescript-eslint.io/packages/parser#project) or [`programs`](https://typescript-eslint.io/packages/parser#programs) instead of the project service.
    It is also used, with a warning, if the backend cannot be loaded.
    A type-aware rule that fails with the backend, or uses a part of the TypeScript API missing from it, is skipped, with a warning, in the files where that happens.

  - `runExternalCode`: set it to `true` to let the `backend` run the external programs that a `tsconfig.json` asks for, like its `contentMappers`, which turn the files in other languages into TypeScript code.
    With it, JavaScript and TypeScript files get the types of the files in other languages that they import.
    Those files themselves, like Vue ones, are still linted with the classic backend, which has no content mappers.
    `typescript-eslint` [can't lint them with the `backend` yet](https://github.com/typescript-eslint/typescript-eslint/issues/13375).

  - `typeAwareCache`: set it to `true` to make the cache of ESLint ([`--cache`](https://eslint.org/docs/latest/use/command-line-interface#--cache)) safe to use with the rules that require type information.
    ESLint reuses the cached result of a file if the file and its config have not changed, while a report of such a rule may also depend on other files, so the cache [goes stale](https://github.com/typescript-eslint/typescript-eslint/issues/11677).
    With this option, the cached result of a file with type information is only reused if none of these have changed either: the files it imports (directly or not), the files of the same project with global declarations or module augmentations, the files of the installed packages that the project gets types from, and the TypeScript configs.
    It patches the internals of ESLint, so an ESLint update may turn it off, which is reported with a warning.

See the JSDoc of this option for more details.

> [!NOTE]
> In the config generated for oxlint, the mode and `ignores` apply to the type-aware rules of oxlint the same way, while `allowDefaultProject` and `parserOptions` have no effect, see [Usage with oxlint].

### `baselineAvailability`

**Type**: `'widely' | 'newly' | number`

The level of [Baseline](https://web.dev/baseline) availability every `use-baseline` rule allows the features to have: `widely` (the default), `newly` or a year in which the features became newly available at the latest.
It is passed as the `available` option to [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md), [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline), [`html-angular/use-baseline`](https://html-eslint.org/docs/angular-template/rules/use-baseline), [`html-react/use-baseline`](https://html-eslint.org/docs/react/rules/use-baseline) and [`html-svelte/use-baseline`](https://html-eslint.org/docs/svelte/rules/use-baseline).

### `packageAliases`

**Type**: `Partial<Record<(typeof PACKAGES_TO_GET_INFO_FOR)[number], string>>`

eslint-config-un checks whether certain packages are installed, and which version they are, to decide which configs, sub-configs and rules are enabled by default.
The full list of those packages is the `PACKAGES_TO_GET_INFO_FOR` constant in the source code, and it includes `vue`, `typescript` and `prettier`, among others.

A package declared under a different name, for example with an [npm alias](https://docs.npmjs.com/cli/v11/using-npm/package-spec#aliases) like `"vue3": "npm:vue@^3.5.0"`, is found automatically, unless the project also declares it under its canonical name.
Use this option to say which name to look for instead, for example `vue3` when the project has both `vue` and `vue3`.
Keys are the canonical package names, values are the names the packages are installed under.

> [!NOTE]
> This option is not applicable to ESLint plugins: they are loaded by their canonical names.
> Use [`plugins.<pluginName>.plugin`][plugins option] to provide a plugin installed under an alias.

### `gitignore`

**Type**: `boolean | ReadGitignoreOptions`

By default, the files git ignores are added to the global [`ignores`][ignores option] list.
The rules are read for [the current working directory] from every source git reads them from: `.gitignore` files in it, its subdirectories and its parents up to the repository root, `.git/info/exclude`, submodules and nested repositories.
Set this option to `false` to turn that off.
You can also pass an object, which is handed to [`gitignore-reader-x`](https://npmx.dev/gitignore-reader-x), the package that does the actual work.

### `environment`

**Type**: `'ci' | 'editor' | 'default' | ((detected: 'ci' | 'editor' | 'default') => 'ci' | 'editor' | 'default' | null | undefined)`

Says where ESLint is being run: in CI, inside an editor, or in neither of those (`default`).

By default, the environment is detected by the [`ci-info`](https://npmx.dev/ci-info) and [`is-in-editor`](https://npmx.dev/is-in-editor) packages.
The function form receives the environment resolved so far (the value of the environment variable below if it is valid, the detected one otherwise) and can return a nullish value to keep it.

The environment can also be set through the [`ESLINT_CONFIG_UN_ENVIRONMENT`](#eslint_config_un_environment) environment variable, but the value passed to this option wins.

> [!WARNING]
> Use with care and keep the [differences between runs][] as small as you can.

### `offlineMode`

**Type**: `boolean`

Turns on "offline mode", which is handy for switching off, temporarily or not, the rules that make network requests, such as [`markdown-links/no-dead-urls`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-dead-urls.html).

It can also be enabled by setting the [`ESLINT_CONFIG_UN_OFFLINE_MODE`](#eslint_config_un_offline_mode) environment variable to a non-empty string, but the value passed to this option wins.

> [!WARNING]
> Use with care and keep the [differences between runs][] as small as you can.

### `cacheConfigs`

**Type**: `boolean`

Enables flat config caching.
It is on by default when the resolved [`environment`][environment option] is `editor`.
It can also be enabled by setting the [`ESLINT_CONFIG_UN_CACHE_CONFIGS`](#eslint_config_un_cache_configs) environment variable to a non-empty string, but the value passed to this option wins.

There are two layers of caching:

- In memory: the cache is kept in a global variable.
  When that variable survives between runs of the editor's ESLint process, as it does at least in VS Code, it is used instead of the file system cache.
  This layer is **very fast**.
- In the file system: the cache is written to `node_modules/.cache/eslint-config-un/config.json`.
  Here caching can fail if the config contains values that cannot be serialized, such as functions.

Either way, the cache is considered fresh for one hour, unless one of these changes:

- the current git revision (`git rev-parse HEAD`), or the ignore patterns coming from your `.gitignore` files;
- the contents of `package.json` or of the lockfile, or the package manager itself;
- the contents of the ESLint config file;
- the options passed to `eslintConfig()`, with functions compared by their code;
- the Node.js version;
- the resolved [`environment`][environment option] or [`offlineMode`];
- the Nuxt auto-imports data, if your project has any.

## Environment variables

All environment variables that affect eslint-config-un start with `ESLINT_CONFIG_UN_`.
Boolean ones are read through the `Boolean` constructor, so any non-empty value counts as `true`, `'0'` included.

### `ESLINT_CONFIG_UN_CACHE_CONFIGS`

See the [`cacheConfigs` option][`cacheConfigs`].

### `ESLINT_CONFIG_UN_DISABLE_WARNINGS`

Do not print any warnings to the console.

### `ESLINT_CONFIG_UN_ENVIRONMENT`

See the [`environment` option][environment option].
Unlike the boolean environment variables, this one only accepts the exact values that option accepts; any other non-empty value is ignored, with a warning.

### `ESLINT_CONFIG_UN_OFFLINE_MODE`

See the [`offlineMode`] option.

## Other exports

### Main entrypoint

#### `eslintConfig`

The function that builds the config.
See [Usage](#usage).

#### `defineRuleReplacements`

Returns the rule replacements of a plugin as they are, typed.
See [Replacing rule implementations].

#### `globals`

The default export of the [`globals` package](https://npmx.dev/globals), re-exported.
That package is a direct dependency of eslint-config-un, so you don't have to install it yourself.

#### `isInCi`

A boolean constant telling whether the current process is *likely* running in CI.
The answer comes from the [`ci-info` package](https://npmx.dev/ci-info).

Use it to turn rules or features on and off in CI.

> [!WARNING]
> Use with care and keep the [differences between runs][] as small as you can.

#### `isInEditor`

A function telling whether the current process is *likely* running inside an editor.
The answer comes from the [`is-in-editor` package](https://npmx.dev/is-in-editor).

Use it to turn rules or features on and off in an editor, usually to make linting faster there.

> [!WARNING]
> Use with care and keep the [differences between runs][] as small as you can.

#### `DEFAULT_GLOBAL_IGNORES`

The default list of global `ignores` patterns set by eslint-config-un.
See also the [`ignores` option][ignores option].

#### `RuleOptions`

The options type for the rules of all built-in plugins, generated by the [`eslint-typegen` package](https://npmx.dev/eslint-typegen).

### `snippets` entrypoint

#### Rule options generators

Generators for a few rule options that are tedious to write by hand:

- `forbidImportingFromUtilityLibraries` for [`no-restricted-imports`](https://eslint.org/docs/latest/rules/no-restricted-imports);
- `forbid$slotsInsideVueTemplates` for [`vue/no-restricted-syntax`](https://eslint.vuejs.org/rules/no-restricted-syntax.html).

See the JSDoc of each of them for the details.

#### `createNoRestricted*Rule`

Three helpers re-exported from the [`eslint-no-restricted` package](https://npmx.dev/eslint-no-restricted), each building an ESLint plugin with a separate rule for every restriction you pass.
Unlike with the `no-restricted-*` rules, every restriction can then be configured on its own.
Pass the plugin to the [`extraPlugins` option](#extraplugins) to use it.
See [the package documentation](https://github.com/bradzacher/eslint-no-restricted/blob/HEAD/README.md) for more.

### `globs` entrypoint

Various globs you may find useful when writing the `files` or `ignores` options.

## FAQ

### How do I add my own flat configs?

Pass them in the `extraConfigs` option.
See [Providing user-defined flat configs][extraConfigs option] for where they are placed.
Their `rules` option is richer than ESLint's, as it accepts everything `overrides` does.

You can also `await` the `eslintConfig()` call and then put your own flat configs wherever you like.
The [flat config composer from the `eslint-flat-config-utils` package](https://npmx.dev/eslint-flat-config-utils) is a good tool for that.

### Do I have to install any of the used plugins?

Some plugins are direct dependencies of this package, but most are optional peer dependencies that you install yourself.
eslint-config-un refuses to run when a config needs a plugin that is not installed.
Run ESLint with this config once to get the list of the packages you need to add.

### How do I know how eslint-config-un configures rules?

There is too much of it to write down, so have a look at the source code instead.
Every config lives in the `src/configs` directory.

### How exactly does eslint-config-un know if some package is installed?

A package counts as installed if it's declared, under any name, in one of these `package.json` (or `deno.json`) files and can be resolved from there: the one closest to [the current working directory], the ones above it and, in a monorepo root, the ones of the workspace packages.
A few packages also count if a declared package depends on them, like `@tanstack/query-core`, which comes with `@tanstack/react-query` (you can see the full list in the source, look for `PACKAGES_INSTALLED_THROUGH`).

> [!IMPORTANT]
> Nuxt and Astro starters don't declare `typescript`, so the `ts` config stays disabled and `.ts` files fail with `Parsing error: Unexpected token :`.
> Add `typescript` to `devDependencies` to fix that.

### How do I see which configs are enabled, which rules have their autofix disabled, and so on?

Run ESLint with the `DEBUG=eslint-config-un` environment variable set to turn on debug output.
The messages are printed by the [`obug` package](https://npmx.dev/obug), an alternative to [`debug`](https://npmx.dev/debug) with a compatible API, so see its documentation for what else you can pass there.

You can also inspect the final config with [`@eslint/config-inspector`](https://npmx.dev/@eslint/config-inspector).

## Migrating existing codebase to eslint-config-un

### Prerequisites

Make sure your Node.js and ESLint versions meet the [minimum requirements](#installation).
Don't migrate to ESLint 10 and to eslint-config-un at the same time: do the ESLint upgrade first.

### Migration guide

We recommend doing every step and sub-step below in a separate commit, on a separate git branch.
Split a step into several commits where that helps.
Before each commit, run your tests, your formatter and any other linters and tools you have, to make sure nothing is broken.

1. Dependencies:
   1. Remove **every** ESLint-related *dev* dependency: plugins, parsers, `eslint` itself, anything else.
      This makes sure eslint-config-un resolves the plugin versions it expects, and saves you from other problems that are hard to debug.
   2. Install `eslint-config-un` following [the installation instructions](#installation).
2. If your config file is a `.js` one, we strongly recommend moving to `.ts`, or at least adding the `@ts-check` directive to the JavaScript file.
   For a TypeScript config file, install [`jiti`](https://npmx.dev/jiti) so that ESLint can read it.
3. Port your existing config to the closest eslint-config-un equivalent, guided by the JSDoc of the configs and their options.
   1. Run ESLint for the first time, without `--fix`.
      It may print a list of packages to install.
      Check whether you actually need those plugins: install the ones you need, and disable the configs that ask for packages you don't want.
   2. Rules in existing [ESLint configuration comments](https://eslint.org/docs/latest/use/configure/rules#use-configuration-comments) may now have a different plugin prefix, most often `ts` instead of `@typescript-eslint`.
      Either rename them in the comments, or change the prefixes back with the [`plugins.<pluginName>.prefix` option][plugin prefix renames].
      Look for `Definition for rule '<rule name>' was not found` errors.
4. Do the following two steps in any order:
   1. Enable the stylistic rules only, and fix them automatically if you want to, by running ESLint with `--fix --fix-type problem,suggestion,layout`.
      The second flag leaves out the `directive` fix type, which is what stops ESLint from deleting `eslint-disable` comments it considers unused:

      <!-- eslint-skip -->

      ```ts
      // ...
      configs: {
        // ...
        noStylisticRules: {
          enableRules: {
            rules: true,
            disableAllOtherRules: true,
          },
        },
        // ...
      },
      // ...
      ```

      **Note:** not every stylistic rule is fixable, and not every autofix is safe to apply blindly, which is why we already disable the autofix of a number of rules by default.

      Review the applied fixes carefully, and don't forget the reports that need a manual fix.
      It may help to do this in two passes: the automatic fixes first, the manual ones after.
   2. Set `configs.noStylisticRules` to `true` to turn the purely stylistic rules off, and run ESLint with the new config.
      Don't use `--fix` here, because it makes it harder to see what changed, and some autofixes are not safe to apply blindly.
      Go through the whole report and:
      - decide which rules to disable, enable or reconfigure;
      - decide which `eslint-disable` comments are no longer needed and can go;
      - if some files are not part of any tsconfig but should still be covered by type-aware rules, list them in `ts.allowDefaultProject`.
        The other way around, list the files that should be left out of type-aware linting in `ts.configTypeAware.ignores`, or set `ts.configTypeAware` to `false` to turn type-aware linting off entirely;
      - add `<!-- eslint-skip -->` before the fenced code blocks in Markdown files that fail to parse;
      - deal with anything else that comes up.
5. Remove the `noStylisticRules` config and run ESLint once more, the way you normally would, to confirm everything works as intended.

## Troubleshooting & caveats

### The set of enabled rules can differ between runs

The config is built every time ESLint starts, and some of the things it is built from are outside of your config file:

- The [`environment`][environment option] (CI, an editor or neither): you can switch rules on and off depending on it, and we use it for a few defaults of our own.
- The [`offlineMode`] option: the rules that make network requests are turned off.
- The installed packages: a config needs its packages installed, and the detected framework version decides which of its rules are on.
  An install without dev dependencies changes the result, since a [declared](#how-exactly-does-eslint-config-un-know-if-some-package-is-installed) package that isn't installed doesn't count.
- The [`cacheConfigs`] option, on by default in editors: an earlier config is reused for up to an hour, and not every input is part of the cache key.

`eslint-disable` comments suffer from this the most.
A comment for a rule that is off in the current run is reported as *Unused eslint-disable directive*, and `--fix` deletes it.
Many editors run `--fix` on save, so the report the comment was written for comes back in the next run where the rule is on.
If the plugin is not loaded at all (see [`loadPluginsOnDemand`]), you get an error instead: *Definition for rule ... was not found*.

Keep these differences as small as you can.
Where you do want them, turn the report off in the runs with fewer rules, and add `--fix-type problem,suggestion,layout` to your `--fix` commands so they don't delete such comments (editors rarely let you choose the fix types):

```ts
import {eslintConfig, isInEditor} from 'eslint-config-un';

export default eslintConfig({
  linterOptionsReportUnusedDisableDirectives: isInEditor() ? 0 : 2,
});
```

### I'm getting `The inferred type of 'default' cannot be named without a reference to './node_modules/eslint-config-un/dist/eslint.mjs'. This is likely not portable. A type annotation is necessary` kind of error when exporting the value returned by `eslintConfig()` in ESLint config file

It means TypeScript compiles that file with the [`declaration: true` flag](https://www.typescriptlang.org/tsconfig#declaration), but cannot reach a file it needs to infer the type of the returned value.

Here are the possible fixes.

#### Do not set `declaration: true` for ESLint config file

Your ESLint config file may be included in the TypeScript project by mistake.
It may also be included in a [`composite`](https://www.typescriptlang.org/tsconfig#composite) project, which implies `declaration: true`.
In that case, exclude the config file from the composite project if you can, and use one of the other fixes if you can't.

#### Wrap the returned value in `defineConfig` from `eslint/config`

Example:

```ts
import {defineConfig} from 'eslint/config';
import {eslintConfig} from 'eslint-config-un';

export default defineConfig(await eslintConfig(/* ... */));
```

#### Mark the export with `@internal` JSDoc annotation and set `stripInternal: true` in tsconfig

The heading describes the whole fix.
See [the TypeScript docs](https://www.typescriptlang.org/tsconfig#stripInternal) for the details.

### Some files are linted with a different config

ESLint [looks up the config file](https://eslint.org/docs/latest/use/configure/configuration-files#configuration-file-resolution) from the directory of each linted file, so a nested `eslint.config.*` file, like the one of an example project or a fixture, is used for its directory instead of yours.
Ignore such directories in your config, and lint them in a separate run with their own config file if needed, or remove the nested config files.

### Some dependencies are inlined into the package code

If you don't want to wait for us to update a dependency, or need a different version of one for any other reason, your package manager's overrides will do the job for every dependency except these three, whose code is inlined into the published package:

| Package name                                                                                         | Reason                                                                                                                   |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`eslint-plugin-file-progress`][eslint-plugin-file-progress]                                         | Patched by us so that it doesn't leave the terminal cursor hidden or erase the end of ESLint's output                    |
| [`eslint-plugin-arrow-return-style-x`][eslint-plugin-arrow-return-style-x]                           | Its `@typescript-eslint/utils` dependency is overridden to a version that works with ESLint 10                           |
| [`@eslint-community/eslint-plugin-eslint-comments`][@eslint-community/eslint-plugin-eslint-comments] | [Crashes](https://github.com/eslint-community/eslint-plugin-eslint-comments/issues/322) under Yarn Plug'n'Play otherwise |

## Versioning policy

`eslint-config-un` wraps 100+ ESLint plugins and updates them continuously.
To keep major bumps meaningful and rare, we follow standard SemVer with the clarifications below.

**Breaking changes (major bump):**

- Incompatible changes to the options object accepted by `eslintConfig()`: removing or renaming an option, narrowing its type, changing its default value, or adding a required option
- Removing or renaming a named export or an entry point (`.`, `./snippets`, `./globs`)
- Changing the default prefix of any built-in plugin (for example, `yml` to `yaml`)
- Raising the minimum ESLint or Node.js version
- A config that was enabled by default becoming disabled by default
- A plugin moving from a direct dependency to an optional peer dependency
- Removing or renaming a rule of the built-in `eslint-plugin-un`, `eslint-plugin-un-format` or `eslint-plugin-un-html-scripts`, or changing its default options or schema in an incompatible way

**Not breaking:**

- Changes in lint output, meaning more or fewer errors and warnings, because this package continuously updates 100+ plugins, many of them optional peer dependencies whose installed version you control
- Third-party plugin updates absorbed in the same release: added rules, removed rules, schema changes and so on
- Changes to the shape of the generated ESLint flat config, such as entry names or the order of rules and configs, which are internal details
- Additive API changes: a widened type, a new optional option, a new named export, a new `eslint-plugin-un` rule
- Changes to the exported `RuleOptions` type, which is best-effort and informational rather than a stable contract

There is no fixed release cadence for major versions: one goes out when enough breaking changes have accumulated.
Non-breaking improvements ship continuously as minor and patch releases of the current stable major.

## Contributors

<!-- eslint-disable markdown-preferences/padding-line-between-blocks, markdown/require-alt-text -- Auto-generated -->
<!-- cspell:disable -->

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/andreww2012"><img src="https://avatars.githubusercontent.com/u/6554045?v=4?s=70" width="70px;" alt="Andrew Kazakov"/><br /><sub><b>Andrew Kazakov</b></sub></a><br /><a href="https://github.com/andreww2012/eslint-config-un/commits?author=andreww2012" title="Code">💻</a> <a href="https://github.com/andreww2012/eslint-config-un/commits?author=andreww2012" title="Documentation">📖</a> <a href="#example-andreww2012" title="Examples">💡</a> <a href="#ideas-andreww2012" title="Ideas, Planning, & Feedback">🤔</a> <a href="https://github.com/andreww2012/eslint-config-un/issues?q=author%3Aandreww2012" title="Bug reports">🐛</a> <a href="#infra-andreww2012" title="Infrastructure (Hosting, Build-Tools, etc)">🚇</a> <a href="#maintenance-andreww2012" title="Maintenance">🚧</a> <a href="#tool-andreww2012" title="Tools">🔧</a> <a href="https://github.com/andreww2012/eslint-config-un/commits?author=andreww2012" title="Tests">⚠️</a></td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td align="center" size="13px" colspan="7">
        <img src="https://raw.githubusercontent.com/all-contributors/all-contributors-cli/1b8533af435da9854653492b1327a23a4dbd0a10/assets/logo-small.svg">
          <a href="https://all-contributors.js.org/docs/en/bot/usage">Add your contributions</a>
        </img>
      </td>
    </tr>
  </tfoot>
</table>

[Replacing rule implementations]: #replacing-rule-implementations-pluginspluginnamereplacements-option
[Disabling rule autofix]: #disabling-rule-autofix

[@eslint-community/eslint-plugin-eslint-comments]: https://npmx.dev/@eslint-community/eslint-plugin-eslint-comments

[`offlineMode`]: #offlinemode
[`cacheConfigs`]: #cacheconfigs
[`loadPluginsOnDemand`]: #loadpluginsondemand
[`typeInfoRules`]: #typeinforules
[Usage with oxlint]: #usage-with-oxlint

[the current working directory]: https://nodejs.org/api/process.html#processcwd

[eslint-plugin-arrow-return-style-x]: https://npmx.dev/eslint-plugin-arrow-return-style-x

[plugin prefix renames]: #plugin-prefixes-pluginspluginnameprefix-option
[plugins option]: #plugins

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

<!-- eslint-enable markdown-preferences/padding-line-between-blocks, markdown/require-alt-text -- Auto-generated -->

<!-- cspell:enable -->

[TanStack]: ./assets/tanstack.png
[Astro]: ./assets/devicon-astro.svg
[@eslint-react/eslint-plugin]: https://npmx.dev/@eslint-react/eslint-plugin
[Angular]: ./assets/devicon-angular.svg
[CSS]: ./assets/devicon-css3.svg
[Ember]: ./assets/devicon-ember.svg
[Markdown]: ./assets/mdi-language-markdown.svg
[MDX]: ./assets/vscode-icons-file-type-mdx.svg
[ReactJS]: ./assets/devicon-react.svg
[Svelte]: ./assets/devicon-svelte.svg
[TailwindCSS]: ./assets/devicon-tailwindcss.svg
[Testing Library]: ./assets/logos-testing-library.svg
[TypeScript]: ./assets/devicon-typescript.svg
[VueJS]: ./assets/devicon-vuejs.svg
[`eslint-plugin-import-x`]: https://npmx.dev/eslint-plugin-import-x
[eslint-plugin-import-x]: https://npmx.dev/eslint-plugin-import-x
[eslint-plugin-no-only-tests]: https://npmx.dev/eslint-plugin-no-only-tests
[differences between runs]: #the-set-of-enabled-rules-can-differ-between-runs
[environment option]: #environment
[extraConfigs option]: #providing-user-defined-flat-configs
[ignores option]: #ignores
[eslint-plugin-file-progress]: https://npmx.dev/eslint-plugin-file-progress
[npm]: ./assets/devicon-npm.svg
[pnpm]: ./assets/devicon-pnpm.svg
[Zod]: ./assets/logos-zod.svg
[oxlint]: https://oxc.rs/docs/guide/usage/linter
