---
title: Config options
description: The options every Config and Sub-config accepts, and the shape of a rule entry.
---

Every Config and Sub-config accepts the same set of common options, plus [custom options](/concepts/configs#custom-options) of its own.
This page is the reference for the common part.
For an introduction, read [Configs and Sub-configs](/concepts/configs) and [Configuring rules](/concepts/rules).

## The Config type

The real types are simplified here for readability:

```ts
type UnConfig =
  | boolean
  | string // Same as `{files: [string]}`
  | {
      files?: string[] | ((params: {filesDefault: string[]}) => string[] | undefined);
      ignores?:
        | string[]
        | ((params: {ignoresDefault: string[]; ignoresImplicit: string[]}) => string[] | undefined);

      overrides?: Record<string, UnRuleEntry | UnRuleEntryFunction>;
      overridesAny?: Record<string, UnRuleEntry | UnRuleEntryFunction>;

      forceSeverity?: 2 | 'error' | 1 | 'warn';

      // Sub-configs: options whose names start with `config`
      [subConfig: `config${string}`]: UnConfig;

      // Custom options, individual for each Config
      [customOption: string]: unknown;
    };
```

### `files`

**Type**: `string[] | ((params: {filesDefault: string[]}) => string[] | undefined)`

The files the Config applies to.
Means the same as the [`files` property](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-and-ignores) of an ESLint flat config item, with two additions:

- An empty array **disables the Config**, but leaves its Sub-configs alone.
- A function is called with the default patterns.
  The patterns it returns completely replace them, unless it returns `undefined`.

### `ignores`

**Type**: `string[] | ((params: {ignoresDefault: string[]; ignoresImplicit: string[]}) => string[] | undefined)`

The files the Config skips.
Means the same as the `ignores` property of an ESLint flat config item, with two additions:

- An empty array drops the default ignore list.
- A function is called with the patterns the option would have resolved to:
  - `ignoresDefault`: the Config's own defaults;
  - `ignoresImplicit`: the globs of the file types the Config is not meant to lint.

  The patterns it returns completely replace both, unless it returns `undefined`.
  The function is called for every ESLint config the Config generates.

### `overrides`

**Type**: `Record<RuleName, UnRuleEntry | UnRuleEntryFunction>`

Changes the rules tied to this Config.
Only the rule names of the Config's plugins are accepted by the types.

### `overridesAny`

**Type**: `Record<RuleName, UnRuleEntry | UnRuleEntryFunction>`

Same as `overrides`, but accepts any rule name, including the rules of your [own plugins](/guides/custom-flat-configs#your-own-plugins).
Applied **after** `overrides`.

The difference between the two is purely a TypeScript one: at runtime both accept any rule.

### `forceSeverity`

**Type**: `2 | 'error' | 1 | 'warn'`

Sets the severity of every rule this Config configures, including the rules it turns off.
Rules set through `overrides` or `overridesAny` keep the severity you gave them.
Wins over the [`forceSeverity` root option](/reference/root-options#forceseverity).

When [`noWarnings`](/reference/root-options#nowarnings) is on, `1` and `'warn'` are not accepted.

### Sub-configs

Every option whose name starts with `config` is a Sub-config.
It accepts the same values as a Config.
See [Sub-configs](/concepts/configs#sub-configs).

## The rule entry type

A rule entry is what you write as a value in `overrides`, `overridesAny` and in the `rules` of [`extraConfigs`](/guides/custom-flat-configs):

```ts
type Severity = 0 | 1 | 2 | 'off' | 'warn' | 'error';

interface RuleOptions {
  /* ... pre-generated options of all rules, each being an array */
}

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

type UnRuleEntryFunction<RuleName extends string> = (
  // The severity and options eslint-config-un has set for this rule.
  // The severity is 0 if the rule is not configured by this Config at all
  unRuleSeverity: 0 | 1 | 2,
  unRuleOptions?: RuleOptions[RuleName],
) => UnRuleEntry<RuleName>;
```

### `severity` and `options`

Normal ESLint severity and rule options.

### `disableAutofix`

**Type**: `boolean`

Applies a copy of the rule with the `disable-autofix/` prefix and all autofixes disabled.
Available for fixable rules only.
See [Disabling rule autofix](/guides/disabling-autofix#per-config).

### `files` and `ignores`

**Type**: `string[]`

Limit the files this one rule applies to.
They only work if:

- at least one of `files` or `ignores` is provided and is not empty;
- `files` of the current Config is not an empty array.

When both conditions hold, a separate flat config item is created with:

- `name`: the current Config's name plus a `/@rule/<rule name with its prefix>` suffix;
- `files`: the ones given here, [intersected with the Config's `files`](https://eslint.org/docs/latest/use/configure/configuration-files#specify-files-with-an-and-operation) if the Config has any;
- `ignores`: the Config's ones plus the ones given here.

### The function form

A function gets the severity and the options `eslint-config-un` has set for the rule, and returns a rule entry.
The severity is always a number, and it is `0` if the rule is not configured by this Config at all.
