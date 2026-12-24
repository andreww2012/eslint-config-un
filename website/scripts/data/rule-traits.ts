import type {RuleTrait, RuleTraits} from '../../../src/plugins/shared';
import type {PluginFeatureIcon, RuleFeature} from '../../src/data/plugin-features';

type TraitValueKey<Trait extends RuleTrait> = `${Exclude<
  RuleTraits[Trait],
  readonly unknown[] | undefined
>}`;

interface RuleTraitDescription<ValueKey extends string> {
  title: string;

  feature: RuleFeature;

  description: string;

  /**
   * The reasons of the other traits are notes for the maintainers
   */
  areReasonsShown?: true;

  valueLabels?: Readonly<Record<ValueKey, string>>;

  valuePlaces?: Readonly<Record<ValueKey, string>>;

  valueReasons?: Readonly<Record<ValueKey, string>>;
}

type RuleTraitDescriptions = {
  readonly [Trait in RuleTrait]: RuleTraitDescription<
    TraitValueKey<Trait> | (Trait extends 'disableInCodeBlocks' ? 'true' : never)
  >;
};

/**
 * The ones with the same icon are shown in this order
 */
export const RULE_TRAIT_DESCRIPTIONS: RuleTraitDescriptions = {
  autofixDisabled: {
    title: 'Autofix disabled',
    feature: 'autofixDisabled',
    description:
      'These rules report problems as usual, but their autofix is [disabled by default](/guides/disabling-autofix#autofixes-disabled-by-default), because it is known to be unsafe.',
    areReasonsShown: true,
  },
  stylistic: {
    title: 'Stylistic',
    feature: 'stylistic',
    description:
      'Fixing what these rules report never changes how the code works.\nThe [`noStylisticRules`](/configs/no-stylistic-rules) Config turns them off.',
  },
  requiresTypeInfo: {
    title: 'Using type information',
    feature: 'typeInfo',
    description:
      'These rules use the types TypeScript finds in your code, see [Type-aware linting](/guides/type-aware-linting).',
    valueLabels: {
      true: 'Requires type information',
      optional: 'Optionally uses type information',
    },
  },
  prettierIncompatible: {
    title: 'Incompatible with Prettier',
    feature: 'other',
    description:
      'These rules are unnecessary or might conflict with [Prettier and oxfmt](/guides/prettier-and-oxfmt).\nThe [`noPrettierIncompatibleRules`](/configs/no-prettier-incompatible-rules) Config turns them off.',
  },
  disableInCodeBlocks: {
    title: 'Disabled in code blocks',
    feature: 'codeBlocks',
    description:
      'These rules are [turned off in the code blocks](/guides/markdown-code-blocks#rules-disabled-in-code-blocks) of Markdown and MDX files.',
    valueReasons: {
      true: "doesn't work without type information, which code blocks never have",
      typeAware: 'works worse without type information, which code blocks never have',
      runtimeOnly: 'only matters for code that is executed',
      tooStrict: 'too strict for a snippet',
      typeStrictness: 'requires strict or explicit types',
      imports: 'checks imports, which a snippet may leave out or make up',
      unused: 'reports unused code, which a snippet often has',
      emptiness: 'reports empty code, which a snippet often has',
      alternatives: 'reports snippets showing several ways to do the same thing',
      performance: 'is about performance',
      eval: 'is about running code from strings',
      fileName: 'checks the name or the role of the file',
      fragment: 'checks a whole document, which a snippet is only a part of',
      processorDefault: 'turned off by the Markdown plugin itself',
    },
  },
  disableInTestFiles: {
    title: 'Disabled in test files',
    feature: 'other',
    description: 'The [`tests`](/configs/tests) Config turns these rules off in test files.',
  },
  disableInCivetCompiledCode: {
    title: 'Disabled in Civet files',
    feature: 'other',
    description:
      'The [`civet`](/configs/civet) Config turns these rules off, because they report the code that the Civet compiler generates.\nThe rules incompatible with Prettier are turned off in these files too.',
    areReasonsShown: true,
  },
  cliFiles: {
    title: 'Adjusted in executable files',
    feature: 'other',
    description:
      'The [`cli`](/configs/cli) Config changes these rules in the files meant to be executed.',
    valueLabels: {
      off: 'Turned off in executable files',
      error: 'Turned on in executable files',
    },
  },
  requiresNetwork: {
    title: 'Makes network requests',
    feature: 'networkRequests',
    description:
      'These rules make network requests, so they are turned off in the [offline mode](/guides/environments#offline-mode).',
  },
  disableInOxlint: {
    title: 'Disabled in oxlint',
    feature: 'other',
    description:
      'The [config generated for oxlint](/guides/oxlint#what-is-left-out) turns these rules off.',
    areReasonsShown: true,
    valuePlaces: {
      true: '',
      typedFiles: 'in files that ESLint lints with type information',
      frameworkFiles: 'in Vue, Svelte and Astro files and Svelte runes modules',
      componentFiles: 'in Vue, Svelte and Astro files',
    },
  },
};

export const FEATURE_ICON_DESCRIPTIONS: Readonly<Partial<Record<PluginFeatureIcon, string>>> = {
  typeInfo: 'The rules that require them do not work without them.',
  typeInfoOptional: 'The rules that use them optionally work without them too, only worse.',
};
