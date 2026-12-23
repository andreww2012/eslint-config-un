---
"eslint-config-un": minor
---

More options that only took an array now also accept the object notation, where `true` adds an entry and `false` removes it. All options with this notation now accept readonly arrays too

- The object is merged with the default list, while an array still replaces it:
  - angular: `componentClassSuffixes`, `directiveClassSuffixes`, `disallowedInputPrefixes`
  - import: `ignorePatterns` of `extraneousDependenciesCheck.checkDevDependencies`
  - jest, vitest: `asyncMatchers`
  - jsxA11y, astro: `words` of `ambiguousWordsForAnchorText`
  - packageJson: `disallowUnnecessaryPropertiesInPrivatePackages`
  - reactDoctor: `capabilities` plugin setting
  - ts: `extraFileExtensions`
- Both notations are merged with the default list, and `false` now lets you remove a default entry:
  - import: `importPatternsToIgnoreWhenTryingToResolve`
  - importIntegrity: `allowedBuiltinModuleProviders`
  - react: `allowExportNames` of the ⚙️ `refresh` sub-config
  - vitest: `additionalAssertions`
  - vue: `doNotRequireComponentNamesToBeMultiWordForPatterns`
- betterTailwind: `restrictedClasses` has no default list, and the object notation lets you set the message reported for a class