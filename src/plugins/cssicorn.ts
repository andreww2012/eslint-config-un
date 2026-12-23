import {definePluginMetadata} from './shared';

export default definePluginMetadata('cssicorn', {
  configs: ['css'],
  locations: {
    repoUrl: 'https://github.com/sindresorhus/eslint-cssicorn',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/readme.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: `${repoUrl}/blob/HEAD/docs/rules/${ruleName}.md`,
      source: `${repoUrl}/blob/${ref}/rules/${ruleName}.js`,
      published: `rules/${ruleName}.js`,
    }),
  },
  rules: {
    'consistent-compound-selector-order': {stylistic: true},
    'consistent-custom-property-fallbacks': {
      stylistic: [
        false,
        'changing a fallback changes the styles applied while the custom property is not set',
      ],
    },
    'consistent-layer-order': {stylistic: true},
    'consistent-property-order': {
      stylistic: [
        false,
        'it also reports a longhand followed by its shorthand, and reordering them changes the cascade',
      ],
    },
    'consistent-value-order': {stylistic: true},
    lowercase: {stylistic: true},
    'no-disabled-pinch-zoom': {disableInCodeBlocks: 'runtimeOnly'},
    'no-duplicate-font-family-names': {
      stylistic: [
        false,
        'a duplicate is often a copy-pasted name in place of the intended fallback, and removing the second `monospace` of the `monospace, monospace` hack changes the font size',
      ],
    },
    'no-duplicate-properties': {disableInCodeBlocks: 'alternatives'},
    'no-duplicate-selectors': {disableInCodeBlocks: 'alternatives'},
    'no-ineffective-keyframe-declarations': {
      stylistic: [
        false,
        'removing a declaration that has no effect keeps the behavior, but the declaration was likely meant to have one',
      ],
    },
    'no-ineffective-selector-properties': {
      stylistic: [
        false,
        'removing a declaration that has no effect keeps the behavior, but the declaration was likely meant to have one',
      ],
    },
    'no-layout-animations': {disableInCodeBlocks: 'performance'},
    'no-redundant-functions': {stylistic: true},
    'no-redundant-longhand-properties': {
      stylistic: [
        false,
        'the fix also replaces an earlier shorthand of the same block, which may be a fallback for browsers not supporting the longhand values',
      ],
    },
    'no-redundant-nested-style-rules': {stylistic: true},
    'no-redundant-nesting-selector': {stylistic: true},
    'no-redundant-shorthand-values': {stylistic: true},
    'no-unknown-animations': {disableInCodeBlocks: 'tooStrict'},
    'no-unknown-pseudo-selectors': {disableInCodeBlocks: 'runtimeOnly'},
    'no-unknown-type-selectors': {disableInCodeBlocks: 'runtimeOnly'},
    'no-useless-is': {stylistic: true},
    'no-zero-length-unit': {stylistic: true},
    'prefer-clamp': {stylistic: true},
    'prefer-explicit-viewport-units': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-light-dark': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-longhand-overrides': {
      stylistic: [
        false,
        'a shorthand also resets the components it omits, which another matching rule may set',
      ],
    },
    'prefer-media-feature-range-syntax': {stylistic: true},
    'prefer-merged-rules': {stylistic: true},
    'prefer-modern-syntax': {stylistic: true},
    'prefer-nesting': {stylistic: true},
    'prefer-relative-colors': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-short-hex-color': {stylistic: true},
    'require-prefers-reduced-motion': {disableInCodeBlocks: 'runtimeOnly'},
    'require-selector-scope': {disableInCodeBlocks: 'tooStrict'},
  },
});
