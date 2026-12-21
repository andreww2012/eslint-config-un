---
title: Replacing rule implementations
description: How to run another implementation of a rule under its original name, and which rules are replaced out of the box.
---

Any rule of a built-in plugin, except the rules of ESLint itself, can run another implementation under its own name.

Why this is useful:

- Our Configs keep configuring the rule as usual.
- You keep using the same name in `overrides` and in `eslint-disable` comments.
- You can fix or improve a rule without waiting for the plugin.

Some rules have [built-in replacements](#built-in-replacements), and a few of those are on by default.

## Replacing a rule

Use `plugins.<canonical prefix>.replacements`, keyed by the rule names without the prefix:

```ts
/* eslint-disable import/export, import/first -- Hidden files of the type checker */
// @filename: rules/prefer-at.ts
declare const rule: import('eslint').Rule.RuleModule;
export default rule;
// @filename: eslint.config.ts
import type {Rule} from 'eslint';
// ---cut---
import {eslintConfig} from 'eslint-config-un';
// ---cut-start---
declare const myRule: Rule.RuleModule;
declare const myPlugin: {
  rules: {'no-null': Rule.RuleModule; 'no-nested-ternary': Rule.RuleModule};
};
// ---cut-end---

export default eslintConfig({
  // ---cut-start---
  extraPlugins: {'my-plugin': myPlugin},
  // ---cut-end---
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

A replacement can be:

| Value                       | Meaning                                                           |
| --------------------------- | ----------------------------------------------------------------- |
| `false` or `true`           | Turns the built-in replacement of the rule off or on              |
| A rule name                 | The full name of another known rule, with the canonical prefix    |
| A rule object               | Your own implementation                                           |
| A function returning a rule | Called only if the plugin is used. May be async, for lazy loading |
| An object with `rule`       | Any of the above, plus `traits` and `dropOptionsSetByConfigs`     |

## Wrapping the original rule

A function that declares a parameter gets the plugin's own rule, so it can wrap it.

TypeScript can't type that parameter inside `eslintConfig(...)`, so build such an object with `defineRuleReplacements` first:

```ts
import {defineRuleReplacements, eslintConfig} from 'eslint-config-un';

const unicornReplacements = defineRuleReplacements('unicorn', {
  'no-null': (original) => ({...original, meta: {...original.meta, fixable: undefined}}),
});

export default eslintConfig({plugins: {unicorn: {replacements: unicornReplacements}}});
```

## Things to know

- A rule given by name is always the rule of its own plugin, even when that rule is replaced itself.
  Its plugin is loaded when the plugin of the replaced rule is.
- The types of the rule options in `overrides`, `overridesAny` and `extraConfigs` follow the replacement.
  A rule that declares no options accepts any options, and ignores them.
- `dropOptionsSetByConfigs: true` drops the options our Configs set for the rule.
  Use it when the replacement takes different options.
  The options you set in `overrides` and `overridesAny` are always kept.
- The replacements that are on by default are not applied to a plugin you provide via [`plugins.<pluginName>.plugin`](/concepts/plugins#replacing-a-plugin), but your own entries and `useImportIntegrity` are.
  The option types don't know about that and assume the built-in replacements are applied.
- The autofix settings you set yourself, like [`autofixDisabledGloballyFor`](/guides/disabling-autofix#globally) and `disableAutofix`, apply to whichever implementation runs under the rule name.

### Rule traits

Our Configs decide what to do with a rule by its traits: whether it is stylistic, requires type information, makes network requests and so on.

- A rule given by the name of a built-in plugin rule takes the traits of that rule.
- Any other rule keeps the traits of the rule it replaces, except for one: an autofix disabled by default.
  That trait belongs to the implementation, so only a function wrapping the original rule keeps it.
- `traits` in the object form changes them in every case.

## Built-in replacements

These replacements are on by default:

| Rule                                                                                                                         | Replaced by                                                           | How it differs                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md) | [`un/no-array-reverse`](/reference/built-in-rules#unno-array-reverse) | Doesn't ask to copy new arrays that nothing else uses, like the result of `.filter()`, and reports such copies instead. The `unneededCopies` option controls that, `'require'` works like the original rule                |
| [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md)       | [`un/no-array-sort`](/reference/built-in-rules#unno-array-sort)       | Same as above                                                                                                                                                                                                              |
| [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md)   | [`un/no-array-splice`](/reference/built-in-rules#unno-array-splice)   | Reports assigning the result of `.toSpliced()` back to the variable holding the only reference to its array, instead of reporting `.splice()`. The `unneededCopies: 'require'` option makes it work like the original rule |

The `un/*` rules stay available under their own names too, off by default.

These replacements are off by default, and the [`useImportIntegrity`](#faster-import-rules) root option turns them on:

| Rule                                                                                                                        | Replaced by                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [`import/no-cycle`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-cycle.md)                       | [`import-integrity/no-cycle`](https://nebrius.github.io/import-integrity-lint/rules/no-cycle)                           |
| [`import/no-named-as-default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-named-as-default.md) | [`import-integrity/no-named-as-default`](https://nebrius.github.io/import-integrity-lint/rules/no-named-as-default)     |
| [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md)             | [`import-integrity/no-unresolved-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-unresolved-imports) |

## Faster import rules

The [`useImportIntegrity`](/reference/root-options#useimportintegrity) root option turns on the built-in replacements of the three `import` rules above.
The implementations come from [`import-integrity-lint`](https://npmx.dev/import-integrity-lint) and are faster.

```ts
export default eslintConfig({
  useImportIntegrity: true,
});
```

To replace only some of them:

```ts
export default eslintConfig({
  useImportIntegrity: {
    replaceRules: {'no-cycle': true, 'no-unresolved': false},
  },
});
```

Things to know:

- The rule names stay the same.
- The options of the replaced rules are silently ignored, because the new implementations do not support them.
- `plugins.import.replacements` wins over this option.
- The plugin's settings are set through `plugins.import-integrity.settings`, see [Plugin settings](/concepts/plugins#plugin-settings).
