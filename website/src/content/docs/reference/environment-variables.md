---
title: Environment variables
description: The environment variables that change how eslint-config-un behaves.
---

All environment variables that affect `eslint-config-un` start with `ESLINT_CONFIG_UN_`.

Boolean ones are read through the `Boolean` constructor, so any non-empty value counts as `true`, `'0'` included.

| Variable                                                                  | Kind    | Same as the root option                                |
| ------------------------------------------------------------------------- | ------- | ------------------------------------------------------ |
| [`ESLINT_CONFIG_UN_CACHE_CONFIGS`](#eslint_config_un_cache_configs)       | Boolean | [`cacheConfigs`](/reference/root-options#cacheconfigs) |
| [`ESLINT_CONFIG_UN_DISABLE_WARNINGS`](#eslint_config_un_disable_warnings) | Boolean | -                                                      |
| [`ESLINT_CONFIG_UN_ENVIRONMENT`](#eslint_config_un_environment)           | String  | [`environment`](/reference/root-options#environment)   |
| [`ESLINT_CONFIG_UN_OFFLINE_MODE`](#eslint_config_un_offline_mode)         | Boolean | [`offlineMode`](/reference/root-options#offlinemode)   |

When both a variable and its root option are set, the option wins.

## `ESLINT_CONFIG_UN_CACHE_CONFIGS`

Enables [config caching](/guides/environments#config-caching).

## `ESLINT_CONFIG_UN_DISABLE_WARNINGS`

Do not print any warnings to the console.

## `ESLINT_CONFIG_UN_ENVIRONMENT`

Says where ESLint is being run: `ci`, `editor` or `default`.
See [The environment](/guides/environments#the-environment).

Unlike the boolean environment variables, this one only accepts the exact values the `environment` option accepts.
Any other non-empty value is ignored, with a warning.

## `ESLINT_CONFIG_UN_OFFLINE_MODE`

Turns on [offline mode](/guides/environments#offline-mode), which disables the rules that make network requests.

## `DEBUG`

Not a variable of our own, but worth knowing: set `DEBUG=eslint-config-un` to turn on the debug output.
See [Inspecting the final config](/guides/inspecting#debug-output).
