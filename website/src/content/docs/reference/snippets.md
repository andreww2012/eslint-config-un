---
title: Snippets
description: The helpers of the eslint-config-un/snippets entrypoint, which build rule options that are tedious to write by hand.
---

<!-- cspell:ignore luxon mobily radashi toolbelt -->

The `eslint-config-un/snippets` entrypoint exports helpers that build rule options which are tedious to write by hand.

```ts
import {
  createNoRestrictedGlobalsRule,
  createNoRestrictedPropertiesRule,
  createNoRestrictedSyntaxRule,
  forbid$slotsInsideVueTemplates,
  forbidImportingFromUtilityLibraries,
} from 'eslint-config-un/snippets';
```

## `forbidImportingFromUtilityLibraries`

Builds the options for the [`no-restricted-imports`](https://eslint.org/docs/latest/rules/no-restricted-imports) rule that forbid importing from most of the popular utility packages, such as [`lodash`](https://npmx.dev/lodash) and its modern alternatives, or [`type-fest`](https://npmx.dev/type-fest).

This is useful when you want all utilities to come from one place: a file, or a few files, that re-export them from different packages, maybe renamed or changed in some way.

```ts
import {eslintConfig} from 'eslint-config-un';
import {forbidImportingFromUtilityLibraries} from 'eslint-config-un/snippets';

export default eslintConfig({
  configs: {
    js: {
      overrides: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              forbidImportingFromUtilityLibraries({
                // Allow `date-fns` again, forbid `my-utils` too
                packageNames: {'date-fns': false, 'my-utils': true},
                message: 'Import utilities from `src/utils` instead',
              }),
            ],
          },
        ],
      },
    },
  },
});
```

You can pass an optional `packageNames` object.
It is merged with the default value, which lets you allow some packages again or forbid more.
Importing from sub-paths (`<package>/something`) is forbidden too.

Packages forbidden by default:
[`@antfu/utils`](https://npmx.dev/@antfu/utils), [`@mobily/ts-belt`](https://npmx.dev/@mobily/ts-belt), [`date-fns`](https://npmx.dev/date-fns), [`dayjs`](https://npmx.dev/dayjs), [`es-toolkit`](https://npmx.dev/es-toolkit), [`fp-ts`](https://npmx.dev/fp-ts), [`lodash-es`](https://npmx.dev/lodash-es), [`lodash`](https://npmx.dev/lodash), [`luxon`](https://npmx.dev/luxon), `node:util`, [`radashi`](https://npmx.dev/radashi), [`rambda`](https://npmx.dev/rambda), [`ramda`](https://npmx.dev/ramda), [`remeda`](https://npmx.dev/remeda), [`string-ts`](https://npmx.dev/string-ts), [`ts-essentials`](https://npmx.dev/ts-essentials), [`ts-toolbelt`](https://npmx.dev/ts-toolbelt), [`type-fest`](https://npmx.dev/type-fest), [`underscore`](https://npmx.dev/underscore), [`utilery`](https://npmx.dev/utilery).

## `forbid$slotsInsideVueTemplates`

Builds a selector for the [`vue/no-restricted-syntax`](https://eslint.vuejs.org/rules/no-restricted-syntax.html) rule that forbids [`$slots`](https://vuejs.org/api/component-instance.html#slots) inside Vue templates.

The alternative is a variable holding the result of the [`defineSlots` macro](https://vuejs.org/api/sfc-script-setup.html#defineslots), which is only available in `<script setup lang="ts">`: `const slots = defineSlots<{...}>()`.

```ts
import {eslintConfig} from 'eslint-config-un';
import {forbid$slotsInsideVueTemplates} from 'eslint-config-un/snippets';

export default eslintConfig({
  configs: {
    vue: {
      overrides: {
        'vue/no-restricted-syntax': ['error', forbid$slotsInsideVueTemplates()],
      },
    },
  },
});
```

It takes an optional message to show instead of the default one.

## `createNoRestricted*Rule`

Three helpers re-exported from the [`eslint-no-restricted` package](https://npmx.dev/eslint-no-restricted).
Each of them builds an ESLint plugin with a separate rule for every restriction you pass.

Unlike with the `no-restricted-*` rules, every restriction can then be configured on its own: turned off in some files, given another severity, disabled with a comment.

| Helper                             | What a restriction is                                                              |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `createNoRestrictedSyntaxRule`     | An [ESQuery selector](https://eslint.org/docs/latest/extend/selectors): `selector` |
| `createNoRestrictedGlobalsRule`    | The name of a global variable: `globalName`                                        |
| `createNoRestrictedPropertiesRule` | A property of one object or of any object: `property`                              |

Every restriction also takes the `name` of its rule and the `message` to report.
Pass the plugin to the [`extraPlugins`](/guides/custom-flat-configs#your-own-plugins) root option to use it:

```ts
import {eslintConfig} from 'eslint-config-un';
import {createNoRestrictedSyntaxRule} from 'eslint-config-un/snippets';

const restrictedSyntax = createNoRestrictedSyntaxRule(
  {
    name: 'no-enums',
    selector: 'TSEnumDeclaration',
    message: 'Use a union of string literals instead of an enum',
  },
  {
    name: 'no-labels',
    selector: 'LabeledStatement',
    message: 'Labels make the control flow hard to follow',
  },
);

export default eslintConfig({
  extraPlugins: {
    'restricted-syntax': restrictedSyntax,
  },

  extraConfigs: [
    {
      rules: {
        'restricted-syntax/no-enums': 'error',
        // Each restriction has a severity of its own
        'restricted-syntax/no-labels': 'warn',
      },
    },
  ],
});
```

See [the package documentation](https://github.com/bradzacher/eslint-no-restricted/blob/HEAD/README.md) for more.
