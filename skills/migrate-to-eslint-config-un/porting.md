# Porting an old ESLint config

How each part of an old config maps to `eslint-config-un`.
Read the JSDoc of an option before you use it: the type declarations of the installed package are the reference.

## Where things go

| In the old config                                                             | In `eslint-config-un`                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A plugin and its recommended preset                                           | The Config of that plugin in `configs`. Most are on by default or turn on when their package is installed |
| A plugin the project does not want                                            | `configs.<name>: false`                                                                                   |
| A rule entry                                                                  | `overrides` of the Config that owns the plugin                                                            |
| A rule of a plugin without a Config, or a rule that belongs to another Config | `overridesAny` of a fitting Config, or an entry in `extraConfigs`                                         |
| One option of a rule changed, the rest inherited                              | The function form: `(severity, options) => [severity, {...options?.[0], changed: true}]`                  |
| A rule limited to some files                                                  | The object form of the rule entry, with `files` and `ignores`                                             |
| A whole preset limited to some files                                          | `files` and `ignores` of the Config                                                                       |
| `ignores`, `.eslintignore`                                                    | The `ignores` root option. Files ignored by git are ignored already                                       |
| `settings` of a plugin                                                        | `plugins.<prefix>.settings`                                                                               |
| A local plugin, or a plugin `eslint-config-un` does not know                  | `extraPlugins`, with its rules set in `extraConfigs`                                                      |
| `languageOptions.globals`                                                     | An `extraConfigs` entry, with `globals` imported from `eslint-config-un`                                  |
| `parserOptions.project`, `projectService`                                     | Options of the `ts` Config, and the `typeInfoRules` root option                                           |
| `linterOptions`                                                               | The `linterOptions*` root options                                                                         |
| `eslint-config-prettier`                                                      | Nothing: the conflicting rules are turned off when `prettier` or `oxfmt` is installed                     |
| A Markdown processor for code blocks                                          | Nothing: code blocks are linted by default                                                                |
| A config object that fits nowhere above                                       | An entry in `extraConfigs`                                                                                |

## Prefer the Config's own options

Many Configs have options that set up one or several rules for you.
Before you port the options of a rule, read the JSDoc of the Config that owns it and use its option when one covers the same decision.

## Finding the Config of a plugin

A Config is usually named after the plugin's prefix in camelCase: `unicorn`, `jsxA11y`, `testingLibrary`.
The keys of the `configs` option type list all of them, and so does <https://eslint-config-un.dev/configs>.

## Plugin prefixes

`eslint-config-un` registers some plugins under another prefix than their documentation uses.
Write the new prefix in the config and in every `eslint-disable` comment.

The renames you will meet most often:

| Old prefix                          | New prefix         |
| ----------------------------------- | ------------------ |
| `@typescript-eslint`                | `ts`               |
| `import-x`                          | `import`           |
| `n`                                 | `node`             |
| `@stylistic`                        | `stylistic`        |
| `@eslint-community/eslint-comments` | `eslint-comments`  |
| `yml`                               | `yaml`             |
| `sonarjs`                           | `sonar`            |
| `@next/next`                        | `nextjs`           |
| `@eslint-react`                     | `eslint-react`     |
| `@angular-eslint`                   | `angular`          |
| `@angular-eslint/template`          | `angular-template` |

The full list is at <https://eslint-config-un.dev/reference/plugin-prefixes>.

If the project has too many `eslint-disable` comments to rename, a prefix can be changed back with `plugins.<new prefix>.prefix`.
Ask the user before you choose this way, since it differs from the defaults every other project uses.
