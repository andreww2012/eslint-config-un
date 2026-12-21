<p align="center">
  <img src="./assets/eslint-config-un.svg" width="110px" alt="eslint-config-un logo" />
</p>

# eslint-config-un [![npm](https://img.shields.io/npm/v/eslint-config-un)](https://npmx.dev/eslint-config-un)

An ESLint config that supports 100+ plugins.
Every rule of every supported plugin already has a severity, and many of them have options set too.
You can change any of that without rewriting the defaults by hand.

**[Documentation](https://eslint-config-un.dev)** · [All configs](https://eslint-config-un.dev/configs) · [Root options](https://eslint-config-un.dev/reference/root-options) · [Changelog](./CHANGELOG.md)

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
- **Supports [oxlint](https://oxc.rs/docs/guide/usage/linter)**: the same options give an [oxlint config](https://eslint-config-un.dev/guides/oxlint) with the same rules;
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
  Configs come with [options of their own](https://eslint-config-un.dev/concepts/configs#custom-options) which are often simpler and can cover several rules at once: one `jest` option sets up all the `jest/padding-around-*` rules.
- **A rule whose autofix you don't trust has to be turned off entirely.**
  ESLint has [no way to turn off the autofix of a single rule](https://github.com/eslint/rfcs/pull/125), so this config [does it for you](https://eslint-config-un.dev/guides/disabling-autofix), either for a rule as a whole or per file.
  Autofixes that are known to be unsafe are [already disabled](https://eslint-config-un.dev/guides/disabling-autofix#autofixes-disabled-by-default) by default, and you can turn them back on.
- **Limiting a rule to certain files means writing another config block.**
  Every [rule entry](https://eslint-config-un.dev/concepts/rules#the-object-form) accepts its own `files` and `ignores`.
- **Rules requiring type information need a config and a parser of their own.**
  Every such rule is [moved into a separate config](https://eslint-config-un.dev/guides/type-aware-linting) for TypeScript files, with the parser set up.

## Installation

Minimum supported versions:

- Node.js: `^22.23.1 || ^24.18.0 || >=26.4.0`
- ESLint (peer dependency): `^10`

```sh
pnpm add -D eslint-config-un eslint@latest
npm i -D eslint-config-un eslint@latest
yarn add -D eslint-config-un eslint@latest
```

Then, in your `eslint.config.ts`:

```ts
import {eslintConfig} from 'eslint-config-un';

export default eslintConfig({
  // ... optional configuration ...
});
```

Commonly used plugins are direct dependencies of this package, so you don't need to install them separately.
Many others are optional peer dependencies: run ESLint to see which ones your project needs.
See [Installation](https://eslint-config-un.dev/getting-started/installation) for the details.

## Documentation

Everything else lives at [eslint-config-un.dev](https://eslint-config-un.dev):

- [Your first config](https://eslint-config-un.dev/getting-started/first-config): a short tour of the most used options;
- [Core concepts](https://eslint-config-un.dev/concepts/configs): Configs, Sub-configs, rule overrides and plugins;
- [All configs](https://eslint-config-un.dev/configs): every Config and Sub-config with its options and defaults;
- [Root options](https://eslint-config-un.dev/reference/root-options): everything `eslintConfig()` accepts;
- [FAQ](https://eslint-config-un.dev/help/faq) and [troubleshooting](https://eslint-config-un.dev/help/troubleshooting);
- [Versioning policy](https://eslint-config-un.dev/help/versioning): what counts as a breaking change.

## Migrating an existing project

Follow the [migration guide](https://eslint-config-un.dev/getting-started/migration), or let your coding agent do it.
The package ships an agent skill, `migrate-to-eslint-config-un`, that takes a project through the migration in reviewable steps.
See [how to install it](https://eslint-config-un.dev/getting-started/migration#let-an-agent-do-it).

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

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

<!-- eslint-enable markdown-preferences/padding-line-between-blocks, markdown/require-alt-text -- Auto-generated -->

<!-- cspell:enable -->

[Angular]: ./assets/devicon-angular.svg
[CSS]: ./assets/devicon-css3.svg
[ReactJS]: ./assets/devicon-react.svg
[TailwindCSS]: ./assets/devicon-tailwindcss.svg
[TypeScript]: ./assets/devicon-typescript.svg
[VueJS]: ./assets/devicon-vuejs.svg
