<!-- cspell:ignore fromasync asyncdisposablestack disposablestack iserror suppressederror sumprecise frombase fromhex setfrombase setfromhex tobase tohex classlist subpaths firstdayofweek getcalendars getcollations gethourcycles getnumberingsystems gettextinfo gettimezones getweekinfo -->

## 1.0.0-rc.9

### Minor Changes

- [`3683d97`](https://github.com/andreww2012/eslint-config-un/commit/3683d97794db74242ced59d2c6bd36dc754a2b64) - Added a new config `pandacss` which uses [`@pandacss/eslint-plugin`](https://npmx.dev/@pandacss/eslint-plugin), ❓ enabled if `@pandacss/dev` package is installed

- [`293e155`](https://github.com/andreww2012/eslint-config-un/commit/293e1558a4105f980a21372a905193ea410707cf) - Added an experimental `typeInfoRules.experimental.typeAwareCache` option, which makes the ESLint cache (`--cache`) safe to use with the rules that require type information, as the cached result of a file is no longer reused after a change in the files its types depend on

- [`98c22e6`](https://github.com/andreww2012/eslint-config-un/commit/98c22e6fcf35989cf3600e0397a4f6b8dda6d1f3) - Added a new config `reactDoctor` which uses [`eslint-plugin-react-doctor`](https://npmx.dev/eslint-plugin-react-doctor), ❌ disabled by default

- [`e4cb2a8`](https://github.com/andreww2012/eslint-config-un/commit/e4cb2a8169cb0eac0862d50978fc0a830a2183bd) - noPrettierIncompatibleRules: the `astro` rule group is now also applied when `oxfmt` v0.83.0 or later is installed, since `oxfmt` formats Astro files starting from that version

- [`4d23f4e`](https://github.com/andreww2012/eslint-config-un/commit/4d23f4ecc72db653be7bdc18bf19bb334ca77a48) - nx: updated [`@nx/eslint-plugin` from v24.0.6 to v24.1.1](https://github.com/nrwl/nx/compare/24.0.6...24.1.1):
  
  - 🟢 enabled [`nx/directive-checks`](https://nx.dev/docs/kb/directive-checks) rule

- [`433d2a3`](https://github.com/andreww2012/eslint-config-un/commit/433d2a3d68bf8f66088b88b8007b322a42fe985b) - unicorn: updated [`eslint-plugin-unicorn` from v80.0.0 to v81.0.2](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v80.0.0...v81.0.2):
  
  - 🟢 enabled [`unicorn/no-adjacent-block-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-adjacent-block-comments.md) rule, also in the ⚙️ `unicorn/css`, ⚙️ `unicorn/json` and ⚙️ `unicorn/soml` sub-configs, added it to the `noStylisticRules` config and ⚠️ disabled autofix for it
  - 🟢 enabled [`unicorn/no-caught-error-message-rewrite`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-caught-error-message-rewrite.md) rule
  - 🟢 enabled [`unicorn/no-magic-escape-sequences`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-magic-escape-sequences.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-map-get`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-map-get.md) rule
  - 🟢 enabled [`unicorn/prefer-named-character-references`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-named-character-references.md) rule with the `checkStrings: true` option, also in the ⚙️ `unicorn/css`, ⚙️ `unicorn/html`, ⚙️ `unicorn/json`, ⚙️ `unicorn/markdown`, ⚙️ `unicorn/soml`, ⚙️ `unicorn/toml` and ⚙️ `unicorn/yaml` sub-configs, and added it to the `noStylisticRules` config. Use the new `preferNamedCharacterReferences` option to configure it for all of them at once
  - 🟢 enabled [`unicorn/prefer-string-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-coercion.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/no-two-element-array-literal-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-two-element-array-literal-loop.md) rule, as such loops avoid duplication
  - Re-enabled autofix for [`unicorn/no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md) rule, since it no longer changes the inferred return types and the function `length`
  - ⚠️ Disabled the new autofix for [`unicorn/prefer-default-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-default-parameters.md) rule, since it changes the function `length`

- [`18ba60f`](https://github.com/andreww2012/eslint-config-un/commit/18ba60fc8dc94916b778fe371d148c46bdd718d3) - Added a new config `reactNative` which uses [`@react-native/eslint-plugin`](https://npmx.dev/@react-native/eslint-plugin), ❓ enabled if `react-native` package is installed

- [`d04149c`](https://github.com/andreww2012/eslint-config-un/commit/d04149c4ccd891a8dabea063dda6252665e79fb5) - cypress: updated [`eslint-plugin-cypress` from v7.1.0 to v7.3.0](https://github.com/cypress-io/eslint-plugin-cypress/compare/v7.1.0...v7.3.0):
  
  - 🟢 enabled [`cypress/no-unnecessary-assertions`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/no-unnecessary-assertions.md) rule
  - 🟢 enabled [`cypress/prefer-cypress-actions`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/prefer-cypress-actions.md) rule

- [`b995f3c`](https://github.com/andreww2012/eslint-config-un/commit/b995f3cbe04597c0932c4014f311752dd3bd5f14) - jestDom: updated [`eslint-plugin-jest-dom` from v5.11.0 to v5.12.4](https://github.com/testing-library/eslint-plugin-jest-dom/compare/v5.11.0...v5.12.4):
  
  - 🟢 enabled [`jest-dom/prefer-to-be-invalid`](https://github.com/testing-library/eslint-plugin-jest-dom/blob/HEAD/docs/rules/prefer-to-be-invalid.md) rule

- [`84612e2`](https://github.com/andreww2012/eslint-config-un/commit/84612e29da137383b18961bbef4a670c32a9f757) - vue: updated [`eslint-plugin-vue` from v10.12.1 to v10.13.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.12.1...v10.13.0):
  
  - [`vue/v-on-handler-style`](https://eslint.vuejs.org/rules/v-on-handler-style.html) rule now disallows `$event` in inline handlers and allows inline functions with parameters instead (new `["inline", "inline-function"]` option)
  - 🟢 enabled [`vue/no-deprecated-html-elements`](https://eslint.vuejs.org/rules/no-deprecated-html-elements.html) rule, which now reports most of the tags disallowed by default instead of [`vue/no-restricted-html-elements`](https://eslint.vuejs.org/rules/no-restricted-html-elements.html). The `disallowedHtmlTags` option affects both rules

- [`627d6ff`](https://github.com/andreww2012/eslint-config-un/commit/627d6ff00ca6fce7e0aa4373e57fe7fd74ba78f1) - stylistic: added a new option `enforceBlankLineAfterBlocks` for requiring a blank line after block statements

- [`4035d0a`](https://github.com/andreww2012/eslint-config-un/commit/4035d0ae0ea989fa05f3a194de7e25000402af6c) - storybook: updated [`eslint-plugin-storybook` from v10.6.8 to v11.0.7](https://github.com/storybookjs/storybook/compare/v10.6.8...v11.0.7):
  
  - 🟢 enabled [`storybook/static-csf-properties`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/static-csf-properties.md) rule
  - ❌ `storybook/meta-inline-properties` rule was removed

- [`44bffd7`](https://github.com/andreww2012/eslint-config-un/commit/44bffd7a3f3a72a3a660c4b344818c7d0b7ac53e) - Added a new config `rxAngular` which uses [`@rx-angular/eslint-plugin`](https://npmx.dev/@rx-angular/eslint-plugin), ❓ enabled if `@rx-angular/cdk`, `@rx-angular/state` or `@rx-angular/template` package is installed

- [`73e6c87`](https://github.com/andreww2012/eslint-config-un/commit/73e6c87727b06e314b269e443e7a2c375df9c998) - Added a new config `fioriTools` which uses [`@sap-ux/eslint-plugin-fiori-tools`](https://npmx.dev/@sap-ux/eslint-plugin-fiori-tools), ❓ enabled if `@sap/ux-ui5-tooling` package is installed

- [`60ed2a0`](https://github.com/andreww2012/eslint-config-un/commit/60ed2a08956f6b43df5e932ba99465c7f1d9d6a7) - tanstackRouter: updated [`@tanstack/eslint-plugin-router` from v1.162.0 to v1.163.0](https://github.com/TanStack/router/compare/ae6483914569e4dd301d50e2691b3d8d98c24978...b8fbe03407df72f2c951a40b66255a47ff70635a):
  
  - 🟢 enabled [`tanstack-router/no-unselected-router-state`](https://tanstack.com/router/latest/docs/eslint/no-unselected-router-state) and [`tanstack-router/prefer-structural-sharing`](https://tanstack.com/router/latest/docs/eslint/prefer-structural-sharing) rules

- [`ab521dc`](https://github.com/andreww2012/eslint-config-un/commit/ab521dc25480ff744b5151cd0a63122dbf0f5a3e) - importIntegrity: updated [`import-integrity-lint` from v2.1.0 to v3.1.0](https://github.com/nebrius/import-integrity-lint/compare/v2.1.0...v3.1.0):
  
  - 🟢 enabled [`import-integrity/no-unlisted-dependencies`](https://nebrius.github.io/import-integrity-lint/rules/no-unlisted-dependencies) rule
  - 🔄 `import-integrity/no-node-builtins` was renamed to [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules)

- [`6561e61`](https://github.com/andreww2012/eslint-config-un/commit/6561e6126945b4936b003784cbab7f683ebbcb9d) - Added a new config `effector` which uses [`eslint-plugin-effector`](https://npmx.dev/eslint-plugin-effector), ❓ enabled if `effector` package is installed

- [`abf0342`](https://github.com/andreww2012/eslint-config-un/commit/abf034225739fdb6674012692e97cb390509779c) - vitest: added options to list custom test helpers:
  
  - `additionalSuiteFunctions`, for functions that group tests, like `describe`. [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md) allows calling them outside of hooks
  - `additionalTestFunctions`, for functions that define a single test, like `it`. [`vitest/expect-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/expect-expect.md), [`vitest/no-standalone-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-standalone-expect.md) and [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md) treat them as tests

- [`6f79248`](https://github.com/andreww2012/eslint-config-un/commit/6f79248b500b2736326ce3921c1fad575c9e2a43) - Added support for [oxlint](https://oxc.rs/docs/guide/usage/linter): use `oxlintConfig`, which takes the same options as `eslintConfig` and generates an oxlint config running the same rules. A number rules are now marked as incompatible with oxlint. You can set the new `disableInOxlint` trait to do that with the provided rule replacements

- [`4bb82fe`](https://github.com/andreww2012/eslint-config-un/commit/4bb82fe5b79ff219dc93728e1c7fe5489aa883bf) - Added a new config `postgresql` which uses [`eslint-plugin-postgresql`](https://npmx.dev/eslint-plugin-postgresql), ❓ enabled if `pg`, `postgres`, `@neondatabase/serverless`, `pg-promise`, `@electric-sql/pglite` or `@vercel/postgres` package is installed

- [`341f040`](https://github.com/andreww2012/eslint-config-un/commit/341f04027c44f6d81f86b3896e9a3a35c8c97817) - js, stylistic: [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment) rule is no longer enabled by the js config, so disabling the stylistic config now turns it off too. The rule now has its own ⚙️ `stylistic/spacedComment` sub-config, ✅ enabled by default, which lets you turn the rule off or change its files and options

- [`78672ae`](https://github.com/andreww2012/eslint-config-un/commit/78672ae8a1bc1c70658ac19578c5ee6f13b0c10b) - zod:
  
  - updated [`eslint-plugin-zod` from v5.3.0 to v5.6.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.3.0...eslint-plugin-zod@5.6.2):
    - 🟢 enabled [`zod/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-duplicate-union-members.md) rule
    - 🟢 enabled [`zod/union-intersection-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/union-intersection-style.md) rule
  - updated [`eslint-plugin-zod-mini` from v2.2.0 to v2.5.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.2.0...eslint-plugin-zod-mini@2.5.2):
    - 🟢 enabled [`zod-mini/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-duplicate-union-members.md) rule
  - updated [`eslint-plugin-zod-core` from v2.1.4 to v2.3.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.1.4...eslint-plugin-zod-core@2.3.2):
    - 🟢 enabled [`zod-core/no-duplicate-union-members`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/no-duplicate-union-members.md) rule
  - the shared settings of these plugins can now be provided via the `plugins.zod.settings`, `plugins.zod-mini.settings` and `plugins.zod-core.settings` root options, where `importSources` lists the modules to treat as Zod in addition to its own ones

- [`2ccccac`](https://github.com/andreww2012/eslint-config-un/commit/2ccccac0a71854d70f8abfef063d77309177560b) - lit: updated [`eslint-plugin-lit` from v2.3.1 to v2.4.0](https://github.com/43081j/eslint-plugin-lit/compare/2.3.1...2.4.0):
  
  - 🟢 enabled [`lit/boolean-property-default-false`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/boolean-property-default-false.md) rule
  - 🔴 not enabled [`lit/missing-accessor-keyword`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/missing-accessor-keyword.md), [`lit/require-id-localization-msg`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/require-id-localization-msg.md), [`lit/require-localized-annotation`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/require-localized-annotation.md) and [`lit/state-visibility`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/state-visibility.md) rules

- [`28577c2`](https://github.com/andreww2012/eslint-config-un/commit/28577c2a3ad3c6a2324fed892531af445b56f559) - un: `un/prefer-logical-or` rule now also reports `??` with a falsy fallback, like `text ?? ''` or `count ?? 0`

- [`8371053`](https://github.com/andreww2012/eslint-config-un/commit/8371053cf1a1a98a7b81cdf0e60174f07beb52e3) - Added a new config `vanillaExtract` which uses [`@antebudimir/eslint-plugin-vanilla-extract`](https://npmx.dev/@antebudimir/eslint-plugin-vanilla-extract), ❓ enabled if `@vanilla-extract/css` package is installed

- [`bf3eb7a`](https://github.com/andreww2012/eslint-config-un/commit/bf3eb7a45e400e09a57ab769b573eb56558571e7) - Added the `migrate-to-eslint-config-un` agent skill, shipped in the `skills` directory of the package. It takes a coding agent through migrating a project to this config in reviewable steps

- [`35713b7`](https://github.com/andreww2012/eslint-config-un/commit/35713b77ed6b675b1dfe5a2909c4b121b1260b8f) - importIntegrity: added `allowedBuiltinModuleProviders` option to choose whose built-in modules [`import-integrity/no-builtin-modules`](https://nebrius.github.io/import-integrity-lint/rules/no-builtin-modules) allows to import, like `node` for Node.js. The modules of Astro (`astro:*`), Bun (`bun`, `bun:*`) and SvelteKit (`$app/*` and others starting with `$`) are always allowed when the respective tool is detected

- [`0150b53`](https://github.com/andreww2012/eslint-config-un/commit/0150b533fd77a3a4729f3a79d101f0012919c1aa) - packageJson: updated [`eslint-plugin-package-json` from v1.14.0 to v1.15.1](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.14.0...v1.15.1):
  
  - 🟢 enabled [`package-json/no-nonportable-scripts`](https://eslint-plugin-package-json.dev/rules/no-nonportable-scripts) rule

- [`2b4aa48`](https://github.com/andreww2012/eslint-config-un/commit/2b4aa481f25d41bd5558db0dd630d3ba9b3ee9f3) - formatJs: updated [`eslint-plugin-formatjs` from v8.1.4 to v8.6.1](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.1.4...eslint-plugin-formatjs@8.6.1):
  
  - 🟢 enabled [`formatjs/no-count-without-plural`](https://formatjs.github.io/docs/tooling/linter#no-count-without-plural), [`formatjs/no-literal-number-symbol`](https://formatjs.github.io/docs/tooling/linter#no-literal-number-symbol), [`formatjs/no-literal-template-placeholder`](https://formatjs.github.io/docs/tooling/linter#no-literal-template-placeholder) and [`formatjs/no-plural-one-without-count`](https://formatjs.github.io/docs/tooling/linter#no-plural-one-without-count) rules

- [`220cf52`](https://github.com/andreww2012/eslint-config-un/commit/220cf5293afc34e2c4c87578baae355962b9fcc3) - sonar: updated [`eslint-plugin-sonarjs` from v4.2.2 to v4.2.3](https://github.com/SonarSource/SonarJS/blob/558d0ed8a8ea8e5848cccbee0229e61890d019d5/packages/analysis/src/jsts/rules/CHANGELOG.md#2026-11-25-version-423):
  
  - 🟡 enabled `sonar/links-identical-texts-different-targets` rule (warning)

- [`c2b8856`](https://github.com/andreww2012/eslint-config-un/commit/c2b88566a2d03d8beaa0e06615c5ed81ad958487) - Added a new config `remotion` which uses [`@remotion/eslint-plugin`](https://npmx.dev/@remotion/eslint-plugin), ❓ enabled if `remotion` package is installed

- [`b097540`](https://github.com/andreww2012/eslint-config-un/commit/b097540da86e84328d6c0faa18e6c14c98b41844) - Added the `typeInfoRules.experimental` root option with two experimental settings:
  
  - `backend` to get type information from a native implementation of the TypeScript compiler (the official one or [`tsrs`](https://npmx.dev/tsrs))
  - `runExternalCode` which corresponds to the same [TypeScript compiler option](https://typescriptlang.org/docs/handbook/content-mappers/introduction.html#cli-and-editor-support)

### Patch Changes

- [`2441286`](https://github.com/andreww2012/eslint-config-un/commit/2441286b4886526f61ce11e88cdcf073373a1152) - markdown: updated [`shiki` from v4.6.0 to v4.7.0](https://github.com/shikijs/shiki/compare/v4.6.0...v4.7.0)

- [`79a8363`](https://github.com/andreww2012/eslint-config-un/commit/79a8363d711d7a2b22501c984edd9cb00bcfc7c2) - ember: updated [`eslint-plugin-ember` from v13.11.3 to v13.11.13](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.11.3...v13.11.13)

- [`2431a79`](https://github.com/andreww2012/eslint-config-un/commit/2431a7998cddfa59d13f03da3addf6f56c7c8728) - nextJs: updated [`@next/eslint-plugin-next` from v16.4.6 to v16.5.3](https://github.com/vercel/next.js/compare/v16.4.6...v16.5.3)

- [`4f21afe`](https://github.com/andreww2012/eslint-config-un/commit/4f21afeb4b1df5b728dd8b152544a3c439616791) - css: updated [`@eslint/css-tree` from v4.1.3 to v4.1.5](https://github.com/eslint/csstree/compare/css-tree-v4.1.3...css-tree-v4.1.5)

- [`24fc45e`](https://github.com/andreww2012/eslint-config-un/commit/24fc45e0456a2a2be18c3b01dd61bcf8f6e0f6d3) - unhead: updated [`@unhead/eslint-plugin` from v3.4.3 to v3.5.5](https://github.com/unjs/unhead/compare/v3.4.3...v3.5.5)

- [`e8f6253`](https://github.com/andreww2012/eslint-config-un/commit/e8f62537cec3489110bece86c32a7bb70ef44a34) - svelte: updated [`svelte-eslint-parser` from v1.10.1 to v1.13.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.10.1...v1.13.0)

- [`1b0ac7d`](https://github.com/andreww2012/eslint-config-un/commit/1b0ac7d834954621d96c6d48e7d97d1dcd16e5e1) - qwik: updated [`eslint-plugin-qwik` from v1.20.4 to v1.20.5](https://github.com/QwikDev/qwik/compare/34f23a89a7d6304d7e8757224423eec1755e6bcf...06e67c2cc9bd907e25ac9e418c364fe8109e1773)

- [`efee7b8`](https://github.com/andreww2012/eslint-config-un/commit/efee7b8544d834b4fd29505f7dc75f990fd1f7e2) - json: updated [`@eslint/json` from v2.1.1 to v2.1.2](https://github.com/eslint/json/compare/json-v2.1.1...json-v2.1.2)

- [`5118823`](https://github.com/andreww2012/eslint-config-un/commit/5118823bde2b3dd832157c6ddefa0b1a8b14f15d) - node: updated [`eslint-plugin-n` from v18.5.0 to v18.6.0](https://github.com/eslint-community/eslint-plugin-n/compare/v18.5.0...v18.6.0):
  
  - 🔴 not enabled [`node/require-child-process-timeout`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/require-child-process-timeout.md) rule, as long-running child processes, like servers or watchers, often need neither a timeout nor a signal

- [`8847250`](https://github.com/andreww2012/eslint-config-un/commit/88472501f617de8cddeedcf41f1fcefcdec8a3ab) - boundaries: updated [`eslint-plugin-boundaries` from v7.4.4 to v7.4.5](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v7.4.4...v7.4.5)

- [`3e58bdf`](https://github.com/andreww2012/eslint-config-un/commit/3e58bdf9d1f825bb2b24059a0295ccb299d0f699) - ts: updated [`typescript-eslint` from v8.73.0 to v8.76.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.73.0...v8.76.0)

- [`8ec84d8`](https://github.com/andreww2012/eslint-config-un/commit/8ec84d8b2331f0009773990f2c2eba7122181b1a) - testingLibrary: updated [`eslint-plugin-testing-library` from v7.16.2 to v7.16.3](https://github.com/testing-library/eslint-plugin-testing-library/compare/v7.16.2...v7.16.3)

- [`da29922`](https://github.com/andreww2012/eslint-config-un/commit/da29922886c18544e4c8df54cbb6bc63e06fc2e7) - ava, cspell, json, lockfile, nx, packageJson, unicorn: fixed the rules only working on JSON files parsed by one of the `json` and `jsonc` configs. With the other one, the `nx` rules crashed, and the others reported nothing

- [`9094d38`](https://github.com/andreww2012/eslint-config-un/commit/9094d385dd6f361b194f70018f57f3d8db24d265) - deps: updated [`globals` from v17.14.0 to v17.15.0](https://github.com/sindresorhus/globals/compare/v17.14.0...v17.15.0)

- [`f58a4c8`](https://github.com/andreww2012/eslint-config-un/commit/f58a4c877aa41c81d78f7601eb0cf4018dd39df5) - playwright: updated [`eslint-plugin-playwright` from v2.12.2 to v2.12.3](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.12.2...v2.12.3)

- [`aa285ea`](https://github.com/andreww2012/eslint-config-un/commit/aa285eaf2d27c8521ca761835165a358546ad396) - markdownLinks: updated [`eslint-plugin-markdown-links` from v0.9.1 to v0.11.0](https://github.com/ota-meshi/eslint-plugin-markdown-links/compare/v0.9.1...v0.11.0)

- [`8e38b3a`](https://github.com/andreww2012/eslint-config-un/commit/8e38b3aed59d44fcdc7bf7d8a4b3ee2c76e1641e) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.108.2 to v5.108.9](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.108.2...@tanstack/eslint-plugin-query@5.108.9)

- [`e4bac78`](https://github.com/andreww2012/eslint-config-un/commit/e4bac78155646c102acf9980507d13f47d75f084) - jest: updated [`eslint-plugin-jest` from v29.17.1 to v29.18.2](https://github.com/jest-community/eslint-plugin-jest/compare/v29.17.1...v29.18.2)

- [`8280866`](https://github.com/andreww2012/eslint-config-un/commit/8280866d118e1f21c958de4b4e5cc5510b456400) - graphql: updated [`@graphql-eslint/eslint-plugin` from v4.4.2 to v5.0.0](https://github.com/graphql-hive/graphql-eslint/compare/@graphql-eslint/eslint-plugin@4.4.2...@graphql-eslint/eslint-plugin@5.0.0)

- [`9557a99`](https://github.com/andreww2012/eslint-config-un/commit/9557a990aa819b4bb1f46c038ed2f0d6570e71b3) - css: updated [`stylelint-config-recess-order` from v7.10.1 to v7.10.2](https://github.com/stormwarning/stylelint-config-recess-order/compare/v7.10.1...v7.10.2)

- [`048db5c`](https://github.com/andreww2012/eslint-config-un/commit/048db5c38bce26cfcd28783a8fefba1840ecb362) - vue: updated [`vue-eslint-parser` from v10.4.2 to v10.5.1](https://github.com/vuejs/vue-eslint-parser/compare/v10.4.2...v10.5.1)

- [`baabb48`](https://github.com/andreww2012/eslint-config-un/commit/baabb484c3976ce6787577c7af3b31ffa4689fce) - Fixed the config cache (the `cacheConfigs` option) sometimes giving a wrong or outdated config, for example in monorepos

- [`2562421`](https://github.com/andreww2012/eslint-config-un/commit/256242174baea5d95482f7b2a9e57d56af80edcb) - react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v1.2.0 to v1.4.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.2.0...v1.4.0)

- [`a41091d`](https://github.com/andreww2012/eslint-config-un/commit/a41091d0cb767e94a05691ea10e409d1dd28f583) - nodeDependencies: updated [`eslint-plugin-node-dependencies` from v2.3.0 to v2.4.0](https://github.com/ota-meshi/eslint-plugin-node-dependencies/compare/v2.3.0...v2.4.0), which now has the `allows` option of [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html) built in, so we no longer patch the plugin and bundle its code into this package

- [`9f6979e`](https://github.com/andreww2012/eslint-config-un/commit/9f6979e6f0740e698753c4fe5b88cb2f4829d6c0) - css: updated [`tailwind-csstree` from v0.4.2 to v0.4.4](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.4.2...tailwind-csstree-v0.4.4)

- [`01187ff`](https://github.com/andreww2012/eslint-config-un/commit/01187ff5cbfa8799615366011290d8c5b2316c5a) - nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.5.10 to v7.5.11](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.5.10...v7.5.11)

- [`3c98fce`](https://github.com/andreww2012/eslint-config-un/commit/3c98fce8b33a412701c331cee24ab9ee893539d5) - valibot: updated [`eslint-plugin-valibot` from v1.6.0 to v1.7.1](https://github.com/nimaebra/eslint-plugin-valibot/compare/v1.6.0...v1.7.1):
  
  - [`valibot/no-single-member-union`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-single-member-union.md) rule is no longer turned off by the `noStylisticRules` config, as unwrapping a union can change which values pass the validation

- [`814c09b`](https://github.com/andreww2012/eslint-config-un/commit/814c09bca0fa42f389ea585b0d50dfe380ec131a) - markdown: updated [`@eslint/markdown` from v9.0.0 to v9.1.0](https://github.com/eslint/markdown/compare/v9.0.0...v9.1.0)

- [`0d8c424`](https://github.com/andreww2012/eslint-config-un/commit/0d8c424feaaaba5bb46fe0d1c36a8a9aca5d00af) - unocss: updated [`@unocss/eslint-plugin` from v66.13.0 to v66.14.0](https://github.com/unocss/unocss/compare/v66.13.0...v66.14.0)

- [`ea38e2a`](https://github.com/andreww2012/eslint-config-un/commit/ea38e2a40b47deda3c088716440bdd5dfc35d944) - webComponents: updated [`eslint-plugin-wc` from v3.1.0 to v3.1.1](https://github.com/43081j/eslint-plugin-wc/compare/3.1.0...3.1.1)

- [`c3996d3`](https://github.com/andreww2012/eslint-config-un/commit/c3996d36217736736b0f48cb331e3a6c1dd31328) - betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.11.0 to v4.12.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.11.0...v4.12.0)

- [`38df1ab`](https://github.com/andreww2012/eslint-config-un/commit/38df1abf4ebbfcd2fddc1c7406bf6cee6d67e9cd) - markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.43.0 to v0.44.0](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.43.0...v0.44.0)

- [`d8aaa48`](https://github.com/andreww2012/eslint-config-un/commit/d8aaa4829de4937c4e9894d34d4a04f9b5163535) - jsxA11y: updated [`eslint-plugin-jsx-a11y-x` from v0.2.0 to v0.2.1](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/compare/v0.2.0...v0.2.1)

- [`7a3a024`](https://github.com/andreww2012/eslint-config-un/commit/7a3a024168d7d6f64fe41fd00bf23b47a057b58e) - jsdoc: updated [`eslint-plugin-jsdoc` from v65.5.1 to v65.9.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.5.1...v65.9.0):
  
  - Added `once` and `refresh` to the default value of the `extraMultilineCommentsStartingWithToIgnore` option, so [`jsdoc/no-bad-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-bad-blocks.md) rule no longer reports Solid's `/* @once */` and `/* @refresh */` comments, like the plugin's own default

- [`be21e23`](https://github.com/andreww2012/eslint-config-un/commit/be21e23131b3468231689e2c3cec6ef9e3241173) - antfu: updated [`eslint-plugin-antfu` from v3.3.1 to v3.3.2](https://github.com/antfu/eslint-plugin-antfu/compare/v3.3.1...v3.3.2)

- [`fd28171`](https://github.com/andreww2012/eslint-config-un/commit/fd281712fe30006b32b8ab2ac077382470fb093a) - mobx: updated [`eslint-plugin-mobx` from v0.2.2 to v1.0.0](https://github.com/mobxjs/mobx/compare/eslint-plugin-mobx@0.2.2...eslint-plugin-mobx@1.0.0):
  
  - ❌ `mobx/missing-observer` and `mobx/no-anonymous-observer` rules were removed

- [`57e7c29`](https://github.com/andreww2012/eslint-config-un/commit/57e7c29d7b49ca43f1a7aad58dfdfe8c292d54a4) - preferArrowFunctions: updated [`eslint-plugin-prefer-arrow-functions` from v3.10.2 to v4.0.0](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/compare/3.10.2...4.0.0)

- [`f156212`](https://github.com/andreww2012/eslint-config-un/commit/f156212a95486f7ae0aa678571390e67198f1e9e) - toml: updated [`eslint-plugin-toml` from v1.5.0 to v1.5.1](https://github.com/ota-meshi/eslint-plugin-toml/compare/v1.5.0...v1.5.1)

- [`c4f9dbe`](https://github.com/andreww2012/eslint-config-un/commit/c4f9dbe575937aa785a7059ac02269235d46e29c) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.30.5 to v5.30.9](https://github.com/Rel1cx/eslint-react/compare/v5.30.5...v5.30.9)

- [`d2bbfa4`](https://github.com/andreww2012/eslint-config-un/commit/d2bbfa4bc113c85790086570eaed8acfb1bf0aaf) - [**BREAKING**] vitest: renamed `vitestGlobalsImporting` option to `useGlobalApis`. Its values were renamed too: `enforce` to `never` (still the default), `disallow` to `always` and `any` to `optional`

- [`ef05059`](https://github.com/andreww2012/eslint-config-un/commit/ef050595ba12c622091bc0a2e7d4f98ef080e1e4) - safeql: updated [`@ts-safeql/eslint-plugin` from v5.4.4 to v6.1.0](https://github.com/ts-safeql/safeql/compare/201ec541a57baa0213d83d43c26f56fbd077c64e...@ts-safeql/eslint-plugin@6.1.0)

- [`1549fba`](https://github.com/andreww2012/eslint-config-un/commit/1549fbac82254a31e945063c4cbc8e2ca1834aeb) - turbo: updated [`eslint-plugin-turbo` from v2.11.13 to v2.11.17](https://github.com/vercel/turborepo/compare/v2.11.13...v2.11.17)

- [`49f8230`](https://github.com/andreww2012/eslint-config-un/commit/49f82302668c1cfa0af2f769ac82a01b9e85c62a) - stylistic: updated [`@stylistic/eslint-plugin` from v6.0.1 to v6.1.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v6.0.1...v6.1.0)

- [`7163505`](https://github.com/andreww2012/eslint-config-un/commit/7163505787487a8b56c1c3c30ed54f890b294e72) - awsCdk: updated [`eslint-plugin-awscdk` from v4.4.4 to v4.4.7](https://github.com/ren-yamanashi/awscdk-lint/compare/eslint-plugin-awscdk@4.4.4...eslint-plugin-awscdk@4.4.7)

- [`86406d2`](https://github.com/andreww2012/eslint-config-un/commit/86406d2aa8252f819f915ad58b6aacc03e1e0893) - compat: updated [`browserslist` from v4.29.6 to v4.30.0](https://github.com/browserslist/browserslist/compare/4.29.6...4.30.0)

- [`312869f`](https://github.com/andreww2012/eslint-config-un/commit/312869f7855a80eaf4a1461212415b3bf77b5a30) - html, angular, react, svelte: updated [`@html-eslint/*` from v0.68.0 to v0.70.0](https://github.com/yeonjuan/html-eslint/compare/v0.68.0...v0.70.0):
  
  - [`html/head-order`](https://html-eslint.org/docs/rules/head-order) rule now also checks the order of elements like `<meta charset>`, `<meta name="viewport">` and `<base>` (new `enforceMetaOrder` option)

- [`c6c158a`](https://github.com/andreww2012/eslint-config-un/commit/c6c158a12b21634c0c8bdcd24c03d78be15d58d6) - import: updated [`eslint-plugin-import-x` from v4.18.1 to v4.20.4](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.18.1...v4.20.4):
  
  - 🔴 not enabled [`import/no-self-package-import`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-self-package-import.md) rule, as importing a package by its own name is a common way to test or use its public entry points

- [`8a56306`](https://github.com/andreww2012/eslint-config-un/commit/8a56306cb5b4f3b043457fa6c5ba79b1cce8495f) - expectType: updated [`eslint-plugin-expect-type` from v0.7.2 to v0.7.3](https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type/compare/v0.7.2...v0.7.3)

- [`5a5d99d`](https://github.com/andreww2012/eslint-config-un/commit/5a5d99d8cde66f1cecab1b9892cc2d5340d66b42) - mdx: updated [`eslint-mdx` from v3.10.1 to v3.10.2](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.10.1...eslint-mdx@3.10.2) and [`eslint-plugin-mdx` from v3.10.1 to v3.10.2](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.10.1...eslint-plugin-mdx@3.10.2)

- [`c713f3f`](https://github.com/andreww2012/eslint-config-un/commit/c713f3f025f2bffa21f9fabdca1e7b37780796a5) - erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.7.2 to v0.7.3](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.7.2...0.7.3)

- [`28a1156`](https://github.com/andreww2012/eslint-config-un/commit/28a1156df20e3c71c6150f9f99ad9a3cc63a8df8) - nodeDependencies: stopped [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html) from checking `devDependencies`. The rule only knows about `engines`, which is meant for package consumers. `devEngines` is the right field to check the engines against for dev dependencies, and it's not supported yet by this plugin

- [`9cd5350`](https://github.com/andreww2012/eslint-config-un/commit/9cd53500166a90c48f62f2f03ec0a340381218bb) - cspell: updated [`@cspell/eslint-plugin` from v10.5.2 to v10.7.0](https://github.com/streetsidesoftware/cspell/compare/v10.5.2...v10.7.0)

- [`3dc41ad`](https://github.com/andreww2012/eslint-config-un/commit/3dc41adf4f4daff6b595aeb46cb35d5049d492b5) - import: updated [`eslint-import-resolver-typescript` from v4.4.5 to v4.4.6](https://github.com/import-js/eslint-import-resolver-typescript/compare/v4.4.5...v4.4.6)

- [`a2ce3bd`](https://github.com/andreww2012/eslint-config-un/commit/a2ce3bd00f52d3ad7fd9aa80d6e6ec62e33328ed) - yaml: updated [`eslint-plugin-yml` from v3.10.0 to v3.10.1](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.10.0...v3.10.1)

- [`c00f31b`](https://github.com/andreww2012/eslint-config-un/commit/c00f31b8fe422175f17a30becfb83fbe40490cfa) - astro: updated [`eslint-plugin-astro` from v3.2.1 to v3.2.3](https://github.com/ota-meshi/eslint-plugin-astro/compare/v3.2.1...v3.2.3)

- [`bf3eb7a`](https://github.com/andreww2012/eslint-config-un/commit/bf3eb7a45e400e09a57ab769b573eb56558571e7) - Moved the documentation to <https://eslint-config-un.dev>. The docs links of the rules replaced by built-in replacements now lead there

- [`e05e194`](https://github.com/andreww2012/eslint-config-un/commit/e05e1941b45d14d99c4b68066ea2d87dab3e3f4c) - tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.7.13 to v0.7.28](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.7.13...@tsrx/eslint-plugin@0.7.28)

## 1.0.0-rc.8

### Minor Changes

- [`08b401d`](https://github.com/andreww2012/eslint-config-un/commit/08b401d993ee8b83c8f3167b73184155300788df) - angular: updated [`@angular-eslint/{eslint-plugin,eslint-plugin-template,template-parser}` from v22.6.0 to v22.8.0](https://github.com/angular-eslint/angular-eslint/compare/v22.6.0...v22.8.0):
  
  - 🟢 enabled the following rules:
    - [`angular/no-global-document`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-global-document.md)
    - [`angular-template/no-multi-token-class-key`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-multi-token-class-key.md)
    - [`angular-template/prefer-let-for-async-pipe`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-let-for-async-pipe.md)

- [`28cc96e`](https://github.com/andreww2012/eslint-config-un/commit/28cc96e263098d43c10a15cc4a6b2649637e8ff9) - un: added `un/consistent-empty-string-check` rule, off by default, which reports `=== ''` and `!== ''` comparisons of strings that `.length === 0` and `.length > 0` can replace without a change in behavior, or the other way around with the `empty-string` option

- [`1845e1f`](https://github.com/andreww2012/eslint-config-un/commit/1845e1f81854872be10e96f0f3adb1002f1a9955) - Configs and Sub-configs can now be set to a string, which is a shorthand for their `files` with only this pattern: `{configs: {node: 'backend/**'}}` is the same as `{configs: {node: {files: ['backend/**']}}}`

- [`2e32e93`](https://github.com/andreww2012/eslint-config-un/commit/2e32e935e8259ebe52e33c5ae77e79bf2622e127) - un: enabled `un/prefer-logical-or` rule by default

- [`d73c8f1`](https://github.com/andreww2012/eslint-config-un/commit/d73c8f13556baaf7d0d3ca8b1da21425dfae620a) - ts: updated [`typescript-eslint` from v8.72.2 to v8.73.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.72.2...v8.73.0):
  
  - 🟢 enabled [`ts/no-unsafe-class-instance-assignment`](https://typescript-eslint.io/rules/no-unsafe-class-instance-assignment) rule

- [`420ba75`](https://github.com/andreww2012/eslint-config-un/commit/420ba75da37f4ff7371badf39422cb7b5087e0a8) - Added `plugins.<pluginName>.replacements` option and `defineRuleReplacements` helper, which replace the implementation of any rule of a built-in plugin while keeping its name and typing its options after the new implementation:
  
  - unicorn: replaced the implementations of [`unicorn/no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md), [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md) and [`unicorn/no-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-splice.md) rules by default with the `un` rules of the same names, which no longer ask to copy new arrays that nothing else uses and report such copies instead
  - `useImportIntegrity` now loads `import-integrity-lint` only when the `import` plugin is used

- [`647a2aa`](https://github.com/andreww2012/eslint-config-un/commit/647a2aa72db70ec6579b7cda8e6083bdf056d7f0) - zod:
  
  - updated [`eslint-plugin-zod` from v5.2.2 to v5.3.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.2.2...eslint-plugin-zod@5.3.0):
    - ❓ enabled [`zod/no-reshape-on-refined-object`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-reshape-on-refined-object.md) rule when the resolved `zod` version is at least 4.3
    - 🔴 not enabled [`zod/consistent-object-property-key-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-object-property-key-style.md) rule
  - updated [`eslint-plugin-zod-mini` from v2.1.3 to v2.2.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.1.3...eslint-plugin-zod-mini@2.2.0):
    - ❓ enabled [`zod-mini/no-reshape-on-refined-object`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-reshape-on-refined-object.md) rule when the resolved `zod` version is at least 4.3
    - 🔴 not enabled [`zod-mini/consistent-object-property-key-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-object-property-key-style.md) rule
  - updated [`eslint-plugin-zod-core` from v2.1.3 to v2.1.4](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.1.3...eslint-plugin-zod-core@2.1.4)

- [`8767de0`](https://github.com/andreww2012/eslint-config-un/commit/8767de0b61fb9869f1136123c37f80b186dcbc41) - un: added `un/no-array-sort`, `un/no-array-reverse` and `un/no-array-splice` rules, off by default. Unlike the rules of the same names in `eslint-plugin-unicorn`, they don't ask to copy new arrays that nothing else uses, like the result of `.filter()`, and report such copies instead

- [`aca7873`](https://github.com/andreww2012/eslint-config-un/commit/aca7873ecabd9d96e9f6f46c439571e2a039f135) - civet: disabled all the rules conflicting with Prettier in the compiled code

- [`ec8d7ea`](https://github.com/andreww2012/eslint-config-un/commit/ec8d7ead83d03f5d5bd17f0b3ddf49dcf9f6df8f) - unicorn: updated [`eslint-plugin-unicorn` from v79.0.0 to v80.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v79.0.0...v80.0.0):
  
  - 🟢 enabled [`unicorn/prefer-options-parameter`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-options-parameter.md) rule
  - 🟢 enabled [`unicorn/require-spread-parentheses`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-spread-parentheses.md) rule and added it to the `noStylisticRules` config
  - 🔴 disabled [`unicorn/no-async-promise-finally`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-async-promise-finally.md) rule, which is no longer in the upstream presets, as it also reports async cleanup that handles its own errors
  - 🔴 not enabled [`unicorn/prefer-regexp-exec`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-regexp-exec.md) rule, like the rules of the same name in the `regexp`, `sonar` and `ts` configs
  - [`unicorn/no-unnecessary-nested-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-nested-ternary.md) rule now optionally uses type information, so it is marked as such

- [`e8e4ad9`](https://github.com/andreww2012/eslint-config-un/commit/e8e4ad9203fabe47402e6137cc721a11b9854645) - valibot: updated [`eslint-plugin-valibot` from v1.5.0 to v1.6.0](https://github.com/nimaebra/eslint-plugin-valibot/compare/v1.5.0...v1.6.0):
  
  - 🟢 enabled the following new rules:
    - [`valibot/no-async-callback-in-sync-validation`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-async-callback-in-sync-validation.md)
    - [`valibot/no-object-reshape-after-pipe`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-object-reshape-after-pipe.md)
    - [`valibot/no-truthy-string-coercion`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-truthy-string-coercion.md)
    - [`valibot/prefer-exact-pipe-constraint`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/prefer-exact-pipe-constraint.md)

- [`db5db61`](https://github.com/andreww2012/eslint-config-un/commit/db5db612738146085c76bf54e164eeffdbb6a76f) - un: added `un/consistent-nullish-comparison` rule, off by default, which reports comparisons with `null` and `undefined` that `== null` and `!= null` can replace without a change in behavior, or the other way around when set to `'strict'`

- [`c4cfee7`](https://github.com/andreww2012/eslint-config-un/commit/c4cfee74d4c59cbc2906c4f2df4a9bea8b6733c8) - tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.6.3 to v0.7.13](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.6.3...@tsrx/eslint-plugin@0.7.13):
  
  - 🟢 enabled [`tsrx/no-await-in-loop`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md), [`tsrx/no-unreachable`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md), [`tsrx/no-unused-vars`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md) and [`tsrx/no-useless-assignment`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md) rules in `.tsrx` and `.ripple` files in place of the core rules of the same names, with their severities and options
  - 🔴 not enabled [`tsrx/jsx-curly-brace-presence`](https://github.com/tsrx-org/tsrx/blob/HEAD/packages/eslint-plugin/README.md) rule, as the `react` config doesn't apply to these files

- [`089a978`](https://github.com/andreww2012/eslint-config-un/commit/089a9789376c13ecab98592a06a0b1b4ff21d208) - react, svelte, ts: `reactVersion`, `svelteVersion` and `typescriptVersion` options now also accept strings, like `'5.10'`, for minor versions that a number can't express

### Patch Changes

- [`a93675d`](https://github.com/andreww2012/eslint-config-un/commit/a93675db3bcdb079909f2a891cb06508b360faeb) - compat: updated [`browserslist` from v4.29.5 to v4.29.6](https://github.com/browserslist/browserslist/compare/4.29.5...4.29.6)

- [`5dfba0e`](https://github.com/andreww2012/eslint-config-un/commit/5dfba0e0d701f820cd14b307f01c3d4715cc7c31) - mobx: updated [`eslint-plugin-mobx` from v0.2.1 to v0.2.2](https://github.com/mobxjs/mobx/compare/eslint-plugin-mobx@0.2.1...eslint-plugin-mobx@0.2.2)

- [`7c4ee8a`](https://github.com/andreww2012/eslint-config-un/commit/7c4ee8a42b0ca6c05dc976571aea59f30affb46e) - markdown: updated [`@eslint/markdown` from v8.0.3 to v9.0.0](https://github.com/eslint/markdown/compare/v8.0.3...v9.0.0)

- [`36da232`](https://github.com/andreww2012/eslint-config-un/commit/36da232ca08f4272f1e6132c9aec8c0da144a155) - jestDom: updated [`eslint-plugin-jest-dom` from v5.10.1 to v5.11.0](https://github.com/testing-library/eslint-plugin-jest-dom/compare/v5.10.1...v5.11.0)

- [`64e841d`](https://github.com/andreww2012/eslint-config-un/commit/64e841da1bb97af4695b4ccc9160f1361721d524) - stylistic: updated [`@stylistic/eslint-plugin` from v5.10.0 to v6.0.1](https://github.com/eslint-stylistic/eslint-stylistic/compare/v5.10.0...v6.0.1):
  
  - 🔴 not enabled the following rules, as the `shorthandBoolean` and `shorthandFragment` options of the `react` config already control the same checks:
    - [`stylistic/jsx-shorthand-boolean`](https://eslint.style/rules/jsx-shorthand-boolean)
    - [`stylistic/jsx-shorthand-fragment`](https://eslint.style/rules/jsx-shorthand-fragment)
  - ❌ the following rules were removed:
    - [`stylistic/jsx-indent`](https://github.com/eslint-stylistic/eslint-stylistic/blob/v5.10.0/packages/eslint-plugin/rules/jsx-indent/README.md)
    - [`stylistic/jsx-props-no-multi-spaces`](https://github.com/eslint-stylistic/eslint-stylistic/blob/v5.10.0/packages/eslint-plugin/rules/jsx-props-no-multi-spaces/README.md)
    - [`stylistic/jsx-sort-props`](https://github.com/eslint-stylistic/eslint-stylistic/blob/v5.10.0/packages/eslint-plugin/rules/jsx-sort-props/README.md)
  - ⚠️ the following rules got deprecated in favor of [`stylistic/list-style`](https://eslint.style/rules/list-style), so they are no longer listed in the `stylistic` config, where all of them were disabled:
    - [`stylistic/array-bracket-newline`](https://eslint.style/rules/array-bracket-newline)
    - [`stylistic/array-bracket-spacing`](https://eslint.style/rules/array-bracket-spacing)
    - [`stylistic/array-element-newline`](https://eslint.style/rules/array-element-newline)
    - [`stylistic/function-call-argument-newline`](https://eslint.style/rules/function-call-argument-newline)
    - [`stylistic/function-paren-newline`](https://eslint.style/rules/function-paren-newline)
    - [`stylistic/object-curly-newline`](https://eslint.style/rules/object-curly-newline)
    - [`stylistic/object-curly-spacing`](https://eslint.style/rules/object-curly-spacing)
    - [`stylistic/object-property-newline`](https://eslint.style/rules/object-property-newline)
  - 🔄 `stylistic/exp-list-style` was renamed to [`stylistic/list-style`](https://eslint.style/rules/list-style), which the `civet` config now disables in the compiled code

- [`b0efc54`](https://github.com/andreww2012/eslint-config-un/commit/b0efc54551632a37b47a445fc61fde535756289f) - css: updated [`@eslint/css-tree` from v4.1.2 to v4.1.3](https://github.com/eslint/csstree/compare/css-tree-v4.1.2...css-tree-v4.1.3)

- [`1d2a3f3`](https://github.com/andreww2012/eslint-config-un/commit/1d2a3f3c4f1be1e93e37c7dd3f6e0b65b62c68cf) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.107.1 to v5.108.2](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.107.1...@tanstack/eslint-plugin-query@5.108.2)

- [`c0345b7`](https://github.com/andreww2012/eslint-config-un/commit/c0345b79e1e3ff00150cf6713ca96ba6c314481e) - ember: updated [`eslint-plugin-ember` from v13.9.1 to v13.11.3](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.9.1...v13.11.3)

- [`8b9a4fa`](https://github.com/andreww2012/eslint-config-un/commit/8b9a4fab394c9512ee6ebce2e3fc405e46350e82) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.30.1 to v5.30.5](https://github.com/Rel1cx/eslint-react/compare/v5.30.1...v5.30.5)

- [`7eaff85`](https://github.com/andreww2012/eslint-config-un/commit/7eaff85a74667afcfcb5982e0a06450d1b8ea18e) - css: updated [`stylelint-config-recess-order` from v7.10.0 to v7.10.1](https://github.com/stormwarning/stylelint-config-recess-order/compare/v7.10.0...v7.10.1)

- [`0f1ad38`](https://github.com/andreww2012/eslint-config-un/commit/0f1ad386810ce4f0bb1483367d3dea20d482f665) - vue: updated [`eslint-plugin-vue-scoped-css` from v3.1.3 to v3.1.4](https://github.com/future-architect/eslint-plugin-vue-scoped-css/compare/v3.1.3...v3.1.4)

- [`fb69468`](https://github.com/andreww2012/eslint-config-un/commit/fb694685f479828a86fcef27c43d0becd483424f) - solid: updated [`eslint-plugin-solid` from v0.19.0 to v0.20.1](https://github.com/solidjs/eslint-plugin-solid/compare/v0.19.0...05cb0f408741aefe1b4184ea41628d8979f8902a)

- [`341081b`](https://github.com/andreww2012/eslint-config-un/commit/341081bfb9bac204470f911707187e3df37b29ab) - jest: updated [`eslint-plugin-jest` from v29.17.0 to v29.17.1](https://github.com/jest-community/eslint-plugin-jest/compare/v29.17.0...v29.17.1)

- [`4be2b64`](https://github.com/andreww2012/eslint-config-un/commit/4be2b64e89703047aa7c5ebd1ac10a854160a530) - betterTailwind, formatJs, githubActions, jest, jsxA11y, markdownPreferences, math, unicorn, vitest, yaml, zod: the options that accepted `false` but not `true` now accept `true` too, which means the same as the default value

- [`6503705`](https://github.com/andreww2012/eslint-config-un/commit/65037054c9f88b5721c42505ffb516a4b5b23e6c) - jsdoc: updated [`eslint-plugin-jsdoc` from v65.4.5 to v65.5.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.4.5...v65.5.1)

- [`9f5e9b2`](https://github.com/andreww2012/eslint-config-un/commit/9f5e9b247a503cdf035962c0f83bf32365322cbf) - safeql: updated [`@ts-safeql/eslint-plugin` from v5.4.2 to v5.4.4](https://github.com/ts-safeql/safeql/compare/@ts-safeql/eslint-plugin@5.4.2...201ec541a57baa0213d83d43c26f56fbd077c64e)

- [`83aba9f`](https://github.com/andreww2012/eslint-config-un/commit/83aba9f028106faaffb457d9d1a1003c05008709) - mdx: updated [`eslint-mdx` from v3.9.4 to v3.10.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.9.4...eslint-mdx@3.10.1) and [`eslint-plugin-mdx` from v3.9.4 to v3.10.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.9.4...eslint-plugin-mdx@3.10.1):
  
  - 🔴 not enabled the [native versions of `remark-lint` rules](https://github.com/mdx-js/eslint-mdx/blob/HEAD/docs/native-remark-rules.md), as they ignore the severities set in the remark config, still report when turned off there with `[0]` or `'off'`, and misread options in the `[severity, value]` form. [`mdx/remark`](https://github.com/mdx-js/eslint-mdx/blob/HEAD/README.md#mdxremark) keeps running these rules

- [`8cd762f`](https://github.com/andreww2012/eslint-config-un/commit/8cd762f50852b79b8ba0567f1cbfc4313dfeb37f) - un: fixed `un/no-type-assertion`, `un/vue-no-leading-text-whitespace` and `un/vue-no-trailing-element-whitespace` rules crashing on the files of other languages, like Markdown

- [`863fcc6`](https://github.com/andreww2012/eslint-config-un/commit/863fcc6b5ff5ead3ce4b03fcb993ab586516f988) - nx: updated [`@nx/eslint-plugin` from v24.0.5 to v24.0.6](https://github.com/nrwl/nx/compare/24.0.5...24.0.6)

- [`80c9080`](https://github.com/andreww2012/eslint-config-un/commit/80c9080d252b30c2eca65f5e6cfa36275c33d75d) - nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.5.8 to v7.5.10](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.5.8...v7.5.10)

- [`a57d1a5`](https://github.com/andreww2012/eslint-config-un/commit/a57d1a50bb74fb8cc7f1c5eb77a60b7a744e39d4) - turbo: updated [`eslint-plugin-turbo` from v2.11.10 to v2.11.13](https://github.com/vercel/turborepo/compare/v2.11.10...v2.11.13)

- [`b8c042b`](https://github.com/andreww2012/eslint-config-un/commit/b8c042b6e8111c8ce6c7dd023f8ad4a263011b38) - githubActions: updated [`eslint-plugin-github-action` from v0.4.0 to v0.5.0](https://github.com/ntnyq/eslint-plugin-github-action/compare/v0.4.0...v0.5.0)

- [`a64a3a2`](https://github.com/andreww2012/eslint-config-un/commit/a64a3a22043409b8148d64f8192b6e59f15106e0) - Fixed the plugins passed in `extraPlugins` not being loaded in `loadPluginsOnDemand: false` mode even when their rules are used

- [`f2e21c8`](https://github.com/andreww2012/eslint-config-un/commit/f2e21c82491c8b08e27b5d2e6d95313a1cd7fcbc) - mermaid: updated [`@mmd-toolkit/eslint-plugin` from v0.4.0 to v0.5.1](https://github.com/mmd-toolkit/mmd-toolkit/compare/@mmd-toolkit/eslint-plugin@0.4.0...@mmd-toolkit/eslint-plugin@0.5.1)

- [`bd98d58`](https://github.com/andreww2012/eslint-config-un/commit/bd98d58aab6a8cb6a1a3e1d0ff35c1416314fa12) - expectType: updated [`eslint-plugin-expect-type` from v0.7.0 to v0.7.2](https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type/compare/v0.7.0...v0.7.2)

- [`801063f`](https://github.com/andreww2012/eslint-config-un/commit/801063f9d73bd7657bc284dd306c2e77cb6094ae) - markdown: stopped reporting unused `eslint-disable` directives in the text of Markdown files whose code blocks are linted, so `--fix` no longer removes the directives that code blocks need; unused directives in the blocks are still reported

- [`6044ed1`](https://github.com/andreww2012/eslint-config-un/commit/6044ed152bebbb7a921d96ff92a9be628f457934) - Fixed the `ignores` of a rule entry replacing the `ignores` of its Config instead of adding to them, which made the rule run on the files the Config ignores, like Markdown or JSON files

- [`151163c`](https://github.com/andreww2012/eslint-config-un/commit/151163c6c6d4b505cc43d36c7e319fa42e8fa83e) - cspell: updated [`@cspell/eslint-plugin` from v10.4.1 to v10.5.2](https://github.com/streetsidesoftware/cspell/compare/v10.4.1...v10.5.2)

- [`77edc98`](https://github.com/andreww2012/eslint-config-un/commit/77edc9850433b84b5a73f6e1afb433182e68ecd9) - cypress: updated [`eslint-plugin-cypress` from v7.0.4 to v7.1.0](https://github.com/cypress-io/eslint-plugin-cypress/compare/v7.0.4...v7.1.0)

- [`b02bb8d`](https://github.com/andreww2012/eslint-config-un/commit/b02bb8d0bafb6533256896af14e590087737e43e) - unocss: updated [`@unocss/eslint-plugin` from v66.12.0 to v66.13.0](https://github.com/unocss/unocss/compare/v66.12.0...v66.13.0)

- [`8e88b51`](https://github.com/andreww2012/eslint-config-un/commit/8e88b5144f5b13e394a76655deeab099113fb8d6) - perfectionist: updated [`eslint-plugin-perfectionist` from v5.13.0 to v5.14.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.13.0...v5.14.0)

- [`4eb5865`](https://github.com/andreww2012/eslint-config-un/commit/4eb586527cbd14c04b80858ae629885e7805e4b4) - jsxA11y: `tabbableRoles: false` now disables [`jsx-a11y/interactive-supports-focus`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/interactive-supports-focus.md) rule, as documented, instead of keeping it enabled with the default roles

- [`f1cb6d8`](https://github.com/andreww2012/eslint-config-un/commit/f1cb6d8d9bc3313596f27cd18240eb5d0dc012ad) - boundaries: updated [`eslint-plugin-boundaries` from v7.4.2 to v7.4.4](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v7.4.2...v7.4.4)

- [`24d37ef`](https://github.com/andreww2012/eslint-config-un/commit/24d37efe9edeaaa65e50be995bf245debdd076cd) - un: `un/vue-no-leading-text-whitespace` no longer reports whitespace that separates text from the content before its parent element, like in `Total:<span><b> 5</b></span>`

- [`a8fadf5`](https://github.com/andreww2012/eslint-config-un/commit/a8fadf57e836b1f378e3050fec6d94e6c11822b8) - storybook: updated [`eslint-plugin-storybook` from v10.6.6 to v10.6.8](https://github.com/storybookjs/storybook/compare/v10.6.6...v10.6.8)

- [`29bdc49`](https://github.com/andreww2012/eslint-config-un/commit/29bdc49b332133347ccba01affedd10f78bbfff6) - react: updated [`eslint-plugin-react-refresh` from v0.5.7 to v0.5.8](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.5.7...v0.5.8)

## 1.0.0-rc.7

### Minor Changes

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`206d94f`](https://github.com/andreww2012/eslint-config-un/commit/206d94fd5842b226ed6108b55ba604b6520a2202) - solid: updated [`eslint-plugin-solid` from v0.18.1 to v0.19.0](https://github.com/solidjs-community/eslint-plugin-solid/compare/v0.18.1...v0.19.0):
  
  - 🟢 enabled the following rules:
    - [`solid/no-unassigned-vars`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unassigned-vars.md), which replaces the core [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars) rule and takes its severity from the `js` config
    - [`solid/validate-jsx-nesting`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/validate-jsx-nesting.md)
  - 🟢 enabled [`solid/action-yield-after-await`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/action-yield-after-await.md) if the resolved Solid major version is at least 2

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`4797860`](https://github.com/andreww2012/eslint-config-un/commit/4797860e9dd6d152bb8279c7d9219ea95cae9188) - Added a new config `mermaid` which uses [`@mmd-toolkit/eslint-plugin`](https://npmx.dev/@mmd-toolkit/eslint-plugin), ❓ enabled if `mermaid` package is installed

### Patch Changes

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`f5f1fb9`](https://github.com/andreww2012/eslint-config-un/commit/f5f1fb9710e5032e62ece176b3d6b2467b842c04) - ts: updated [`typescript-eslint` from v8.72.1 to v8.72.2](https://github.com/typescript-eslint/typescript-eslint/compare/v8.72.1...v8.72.2)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`6a46977`](https://github.com/andreww2012/eslint-config-un/commit/6a46977bbb5bab31207ad1a899c086c5d5c9da5d) - cypress: updated [`eslint-plugin-cypress` from v7.0.3 to v7.0.4](https://github.com/cypress-io/eslint-plugin-cypress/compare/v7.0.3...v7.0.4)

- [`7a683da`](https://github.com/andreww2012/eslint-config-un/commit/7a683da4cf2e57a96e1215fbe7db6ffed56f8203) - vue: updated [`eslint-plugin-vue` from v10.12.0 to v10.12.1](https://github.com/vuejs/eslint-plugin-vue/compare/v10.12.0...v10.12.1)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`229b98b`](https://github.com/andreww2012/eslint-config-un/commit/229b98bfac866e4f6acc7eae20e387a1849a3485) - react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v1.1.0 to v1.2.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.1.0...v1.2.0)

- [`b0f51ff`](https://github.com/andreww2012/eslint-config-un/commit/b0f51ffce69a1b96ac764a086091aa48ea3e073f) - githubActions: [`github-actions/prefer-step-uses-style`](https://eslint-plugin-github-action.ntnyq.com/rules/prefer-step-uses-style.html) now expects release tags by default if the [actions lockfile](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles) exists, as it pins their commits, and no longer reports same-repository `$/` references

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`d014465`](https://github.com/andreww2012/eslint-config-un/commit/d014465ec42e85606beb400a3c4112bcc34563c5) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.28.8 to v5.30.1](https://github.com/Rel1cx/eslint-react/compare/v5.28.8...v5.30.1):
  
  - 🔴 not enabled [`eslint-react/unstable-exhaustive-deps`](https://github.com/Rel1cx/eslint-react/blob/HEAD/plugins/eslint-plugin/src/rules/exhaustive-deps/exhaustive-deps.mdx) rule

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`5a2ed44`](https://github.com/andreww2012/eslint-config-un/commit/5a2ed442bc0bf3edd0542ac327d85d25a2171d3d) - nextJs: updated [`@next/eslint-plugin-next` from v16.4.5 to v16.4.6](https://github.com/vercel/next.js/compare/v16.4.5...v16.4.6)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`bdec4eb`](https://github.com/andreww2012/eslint-config-un/commit/bdec4eb1ddb2d41f98f102e1b08d12d7adab264c) - importIntegrity: updated [`import-integrity-lint` from v1.3.1 to v2.1.0](https://github.com/nebrius/import-integrity-lint/compare/v1.3.1...v2.1.0) and added support for the new [`ignorePackages` setting](https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#ignorepackages)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`6318474`](https://github.com/andreww2012/eslint-config-un/commit/631847421a7ac45f5dde60caaed7130b0242fa67) - betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.10.0 to v4.11.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.10.0...v4.11.0) and added support for the new [`extends` form of the `selectors` setting](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/settings/settings.md#selectors)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`b79f983`](https://github.com/andreww2012/eslint-config-un/commit/b79f983a8bd49171a2a09c8ff8e2bd339e8437b9) - mdx: updated [`eslint-mdx` from v3.9.1 to v3.9.4](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.9.1...eslint-mdx@3.9.4) and [`eslint-plugin-mdx` from v3.9.1 to v3.9.4](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.9.1...eslint-plugin-mdx@3.9.4)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`a7f3ed8`](https://github.com/andreww2012/eslint-config-un/commit/a7f3ed8a4840c5318f7254494a3df59c12792de1) - qwik: updated [`eslint-plugin-qwik` from v1.20.3 to v1.20.4](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.20.3...34f23a89a7d6304d7e8757224423eec1755e6bcf)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`6c86028`](https://github.com/andreww2012/eslint-config-un/commit/6c86028b281175f7cd8d9f41733faf9a7f10ba55) - import: updated [`eslint-plugin-import-x` from v4.18.0 to v4.18.1](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.18.0...v4.18.1)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`b414f38`](https://github.com/andreww2012/eslint-config-un/commit/b414f3897a329263f92fe333931a9a9a01ca5ee6) - formatJs: updated [`eslint-plugin-formatjs` from v8.1.3 to v8.1.4](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.1.3...eslint-plugin-formatjs@8.1.4)

- [#62](https://github.com/andreww2012/eslint-config-un/pull/62) [`e68d437`](https://github.com/andreww2012/eslint-config-un/commit/e68d437d5d6d726693b973e46d1d971ecc610915) - import: fixed ESLint crash caused by invalid [`import/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/extensions.md) rule options when `requireModuleExtensions` option is enabled; per-extension values in its object form, which were ignored before, now apply

## 1.0.0-rc.6

### Minor Changes

- [`eede326`](https://github.com/andreww2012/eslint-config-un/commit/eede326d7f4840b2594fd5bd413082274e943332) - eslintComments: added the `requireDescriptions` option to enable [`eslint-comments/require-description`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html), off by default

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`b724f6a`](https://github.com/andreww2012/eslint-config-un/commit/b724f6a7ce625937a579c4ea90777e021a203156) - [**BREAKING**] htmlScripts: the `jsInline` config was renamed to `htmlScripts`, `eslint-plugin-html` was replaced by the built-in `html-scripts` plugin, and its `html-processor` plugin settings by the `indent`, `reportBadIndent`, `scriptTags` and `xmlExtensions` options. Each `<script>` tag is now linted as a virtual JS file, matched by `GLOB_HTML_SCRIPTS` rather than HTML file globs, by every config linting JS files except `node`, `format` and `checkFile`, and classic scripts (the ones without `type="module"`) are parsed as scripts sharing their global variables

- [`2a2aae7`](https://github.com/andreww2012/eslint-config-un/commit/2a2aae709d5a135047c4ae3bc1f3b94a14396f4e) - soml: updated `eslint-soml` from v0.0.4 to v0.0.6:
  
  - 🟢 enabled the following rules:
    - [`soml/no-dotted-key-collisions`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/no-dotted-key-collisions.md)
    - [`soml/no-escapes-in-literal-strings`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/no-escapes-in-literal-strings.md)
    - [`soml/no-quoted-values-in-arrays`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/no-quoted-values-in-arrays.md)
    - [`soml/no-surrounding-whitespace-in-keys`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/no-surrounding-whitespace-in-keys.md)
    - [`soml/prefer-block-strings`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/prefer-block-strings.md) and added it to the `noStylisticRules` config

- [`b4fb0e4`](https://github.com/andreww2012/eslint-config-un/commit/b4fb0e4621ab5d4b6dd7f49bb44d371db7b297c3) - valibot: updated [`eslint-plugin-valibot` from v1.4.3 to v1.5.0](https://github.com/nimaebra/eslint-plugin-valibot/compare/v1.4.3...v1.5.0):
  
  - 🟢 enabled the following new rules:
    - [`valibot/no-discarded-safe-parse`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-discarded-safe-parse.md)
    - [`valibot/no-shared-mutable-default`](https://github.com/nimaebra/eslint-plugin-valibot/blob/HEAD/docs/rules/no-shared-mutable-default.md)

- [`9e6513c`](https://github.com/andreww2012/eslint-config-un/commit/9e6513cf5309b7667cbd1c0769d0ff9e52cdd7e4) - Added a new config `valibot` which uses [`eslint-plugin-valibot`](https://npmx.dev/eslint-plugin-valibot), ❓ enabled if `valibot` v1 package is installed

- [`c40e466`](https://github.com/andreww2012/eslint-config-un/commit/c40e466e8440dccb3988c807f2dd7ce9cc11c6e4) - unicorn: updated [`eslint-plugin-unicorn` from v78.0.0 to v79.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v78.0.0...v79.0.0):
  
  - [`unicorn/no-top-level-side-effects`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-side-effects.md) now only reports mutations of globals, not unknown calls
  - Re-enabled autofix for the following rules, since their fixes that could break code are now safe or offered as suggestions:
    - [`unicorn/consistent-existence-index-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-existence-index-check.md)
    - [`unicorn/no-useless-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-spread.md)
    - [`unicorn/prefer-modern-dom-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-modern-dom-apis.md)
    - [`unicorn/prefer-modern-math-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-modern-math-apis.md)
    - [`unicorn/prefer-string-raw`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-raw.md)

- [`d26b7f9`](https://github.com/andreww2012/eslint-config-un/commit/d26b7f9c40358093387083a41fcf0d6b0f5bd8a3) - vue: updated [`eslint-plugin-vue` from v10.11.1 to v10.12.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.11.1...v10.12.0):
  
  - 🟢 enabled [`vue/no-content-outside-block`](https://eslint.vuejs.org/rules/no-content-outside-block.html) rule
  - 🟢 enabled [`vue/no-define-model-default`](https://eslint.vuejs.org/rules/no-define-model-default.html) rule
  - 🟢 enabled [`vue/no-props-shadow`](https://eslint.vuejs.org/rules/no-props-shadow.html) rule

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`145870a`](https://github.com/andreww2012/eslint-config-un/commit/145870a0597df25412bde225c7cbc1f217540c32) - markdown, mdx: ⚙️ `markdown/codeBlocks` and ⚙️ `mdx/codeBlocks` sub-configs now also apply to nested Markdown code blocks (`md`, `mdx`), and 20 rules that misjudge a part of a document or what an example shows on purpose are now disabled in code blocks
  
  <details>
  <summary>Rules now disabled in embedded code blocks (20)</summary>
  
  - [`markdown/fenced-code-meta`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/fenced-code-meta.md)
  - [`markdown/heading-increment`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/heading-increment.md)
  - [`markdown/no-bare-urls`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-bare-urls.md)
  - [`markdown/no-duplicate-headings`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-duplicate-headings.md)
  - [`markdown/no-html`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-html.md)
  - [`markdown/no-missing-label-refs`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-label-refs.md)
  - [`markdown/no-missing-link-fragments`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-link-fragments.md)
  - [`markdown/no-multiple-h1`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-multiple-h1.md)
  - [`markdown/no-unused-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-unused-definitions.md)
  - [`markdown/require-alt-text`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/require-alt-text.md)
  - [`markdown-links/no-dead-urls`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-dead-urls.html)
  - [`markdown-links/no-missing-fragments`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-fragments.html)
  - [`markdown-links/no-missing-path`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-path.html)
  - [`markdown-preferences/definitions-last`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/definitions-last.html)
  - [`markdown-preferences/prefer-autolinks`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-autolinks.html) <!-- cspell:disable-line -->
  - [`markdown-preferences/prefer-fenced-code-blocks`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-fenced-code-blocks.html)
  - [`markdown-preferences/prefer-inline-code-words`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-inline-code-words.html)
  - [`markdown-preferences/prefer-linked-words`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-linked-words.html)
  - [`unicorn/no-missing-local-resource`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-missing-local-resource.md)
  - [`unicorn/require-frontmatter-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-frontmatter-fields.md)
  
  </details>

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`c441d17`](https://github.com/andreww2012/eslint-config-un/commit/c441d17a0d049b2dbbf64fb398d0f01880cbd18c) - perfectionist: updated [`eslint-plugin-perfectionist` from v5.12.1 to v5.13.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.12.1...v5.13.0):
  
  - 🔴 not enabled [`perfectionist/sort-constructor-parameters`](https://perfectionist.dev/rules/sort-constructor-parameters) rule, added the corresponding ⚙️ `perfectionist/sortConstructorParameters` sub-config, which requires `options` with the rule's `useConfigurationIf` option

- [`008765d`](https://github.com/andreww2012/eslint-config-un/commit/008765dee50610203f43b92e7e3f21907f6d8246) - ember: the plugin's shared settings can now be provided via the `plugins.ember.settings` root option, where `version` sets the Ember version the rules and the parser assume instead of the installed `ember-source` one (the parser gets it as its `emberSourceVersion` option)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`3f4d9f5`](https://github.com/andreww2012/eslint-config-un/commit/3f4d9f5d6d3fcbe3545597e4b84a82d457f010fc) - ember: updated [`eslint-plugin-ember` from v13.6.1 to v13.9.1](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.6.1...v13.9.1) and [`ember-eslint-parser` from v0.14.9 to v0.16.1](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.14.9...v0.16.1):
  
  - 🟢 enabled [`ember/no-deprecated-imports`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-deprecated-imports.md) rule with `reportAll: false`, so that it only reports the deprecations your Ember version has reached
  - 🟢 enabled [`ember/template-tag-position`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-tag-position.md) and [`ember/template-tag-spacing`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-tag-spacing.md) rules and added them to the `noStylisticRules` config

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`aaba253`](https://github.com/andreww2012/eslint-config-un/commit/aaba2531200000bd0e7af5de00fa7c3f425ae8dc) - [**BREAKING**] mobx: updated [`eslint-plugin-mobx` from v0.1.0 to v0.2.1](https://github.com/mobxjs/mobx/compare/eslint-plugin-mobx@0.1.0...eslint-plugin-mobx@0.2.1), which now only supports MobX 7:
  
  - ❌ `mobx/missing-make-observable` rule was removed

- [`5786b24`](https://github.com/andreww2012/eslint-config-un/commit/5786b24a06e30afe923cb05da7ed671a35620dc5) - css: updated [`eslint-cssicorn` from v0.2.0 to v0.3.0](https://github.com/sindresorhus/eslint-cssicorn/compare/v0.2.0...v0.3.0) and in ⚙️ `css/unicorn` sub-config:
  
  - 🟢 enabled the following new rules:
    - [`cssicorn/no-overridden-animation-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-overridden-animation-properties.md)
    - [`cssicorn/no-unknown-type-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-type-selectors.md)
    - [`cssicorn/prefer-longhand-overrides`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-longhand-overrides.md)
  - ❓ enabled [`cssicorn/prefer-subgrid`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-subgrid.md) rule unless the `baselineAvailability` root option is set to a year before 2023
  - ❓ enabled [`cssicorn/consistent-custom-property-fallbacks`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/consistent-custom-property-fallbacks.md) rule for the custom properties from the `customProperties` option, if it's not empty
  - Added a new option `knownElementNames` that lists the element names (strings or regular expressions) [`cssicorn/no-unknown-type-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-type-selectors.md) rule allows

- [`b83da34`](https://github.com/andreww2012/eslint-config-un/commit/b83da3444d3ca938bdb38089a1522069400328fb) - svelte: added the ⚙️ `svelte/kitAppTemplate` sub-config, enabled if `@sveltejs/kit` is installed and the `html` config is enabled, which disables [`html/require-title`](https://html-eslint.org/docs/rules/require-title) rule in the [SvelteKit app template](https://svelte.dev/docs/kit/project-structure#Project-files-src) (`src/app.html`), whose title comes from `%sveltekit.head%`

- [`8a8e319`](https://github.com/andreww2012/eslint-config-un/commit/8a8e31947f60bdba1b9267bbfb086513d2b2ca15) - un: added `un/prefer-logical-or` rule, off by default, which reports `??` and `??=` that `||` and `||=` can replace without a change in behavior

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`55d317f`](https://github.com/andreww2012/eslint-config-un/commit/55d317facbd2cac4576c63848206ba80301e1b43) - [**BREAKING**] `gitignore` root option now uses [`gitignore-reader-x`](https://npmx.dev/gitignore-reader-x) instead of `eslint-config-flat-gitignore`, and its object form now takes the options of the former. The ignores now match what git ignores and come from every source git reads, including parent `.gitignore` files and `.git/info/exclude`

- [`59b291f`](https://github.com/andreww2012/eslint-config-un/commit/59b291f714b374961c017451606a0d9d066d1582) - packageJson: updated [`eslint-plugin-package-json` from v1.10.1 to v1.13.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.10.1...v1.13.0):
  
  - 🟢 enabled [`package-json/consistent-property-aliases`](https://eslint-plugin-package-json.dev/rules/consistent-property-aliases) rule
  - ❓ enabled conditionally [`package-json/consistent-package-manager-declaration`](https://eslint-plugin-package-json.dev/rules/consistent-package-manager-declaration) rule, which enforces `devEngines` if the detected package manager supports `devEngines.packageManager`, and added the `packageManagerDeclaration` option to choose the field or disable the rule
  - 🟢 enabled [`package-json/require-override-restrictions`](https://eslint-plugin-package-json.dev/rules/require-override-restrictions) rule
  - 🔴 not enabled [`package-json/prefer-scoped-name`](https://eslint-plugin-package-json.dev/rules/prefer-scoped-name) rule

### Patch Changes

- [`a4ab65d`](https://github.com/andreww2012/eslint-config-un/commit/a4ab65dcbbbd09d2c9720f8dec663b991b6a68e8) - mocha: [`prefer-arrow-callback`](https://eslint.org/docs/latest/rules/prefer-arrow-callback) rule no longer reports and autofixes Mocha callbacks, which [`mocha/no-mocha-arrows`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-mocha-arrows.md) rule requires to be functions

- [`a021a91`](https://github.com/andreww2012/eslint-config-un/commit/a021a9126d5d5f5764dfd0e6209e8f447a5048a4) - angular, html, react, svelte: [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline) and its variants now report features that are not widely available by default, as documented

- [`f41731e`](https://github.com/andreww2012/eslint-config-un/commit/f41731ed1599643fa242ab58b231b6b9b16f45d4) - unocss: updated [`@unocss/eslint-plugin` from v66.11.0 to v66.12.0](https://github.com/unocss/unocss/compare/v66.11.0...v66.12.0)

- [`fc63fcd`](https://github.com/andreww2012/eslint-config-un/commit/fc63fcd472d257bbcbada4076ae4e03c22b7b518) - cspell: updated [`@cspell/eslint-plugin` from v10.4.0 to v10.4.1](https://github.com/streetsidesoftware/cspell/compare/v10.4.0...v10.4.1)

- [`673b11c`](https://github.com/andreww2012/eslint-config-un/commit/673b11cb8cd6c0f53e7c24318cbf2eccd54b1d4c) - un: `un/no-multiple-consecutive-spaces` rule no longer reports indentation mixing tabs and spaces, unless `allowLeadingSpaces` forbids leading spaces at line starts

- [`d935964`](https://github.com/andreww2012/eslint-config-un/commit/d9359642b1e9019e9c95f1e3a81eea1106938081) - import: [`import/default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/default.md) and [`import/namespace`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/namespace.md) rules are now disabled when the `ts` config is enabled, like [`import/named`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/named.md) already was, as TypeScript checks the same better and the rules are slow

- [`926da05`](https://github.com/andreww2012/eslint-config-un/commit/926da051f7ab67ec5bfcc80b30e00ff1ee5a0e58) - playwright: updated [`eslint-plugin-playwright` from v2.12.1 to v2.12.2](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.12.1...v2.12.2)

- [`23ba6f9`](https://github.com/andreww2012/eslint-config-un/commit/23ba6f90a9dd8f56a71a1907be62899e185c5683) - qwik: updated [`eslint-plugin-qwik` from v1.20.2 to v1.20.3](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.20.2...eslint-plugin-qwik@1.20.3)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`96949b2`](https://github.com/andreww2012/eslint-config-un/commit/96949b2c24059ea4d320d058411a6c985f5e4481) - storybook: updated [`eslint-plugin-storybook` from v10.6.2 to v10.6.6](https://github.com/storybookjs/storybook/compare/v10.6.2...v10.6.6)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`516d88e`](https://github.com/andreww2012/eslint-config-un/commit/516d88e1d0773b2cbb50feb6d5b5825c181fffa1) - css: updated [`stylelint-config-recess-order` from v7.8.0 to v7.10.0](https://github.com/stormwarning/stylelint-config-recess-order/compare/v7.8.0...v7.10.0), which adds newer properties like `border-block-color`, `text-box`, `field-sizing` and the SVG and MathML ones to the `recess` property order of ⚙️ `css/unicorn` sub-config

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`8e7cc16`](https://github.com/andreww2012/eslint-config-un/commit/8e7cc162e87bcd3bc20e95f8e05c09faff90407b) - turbo: updated [`eslint-plugin-turbo` from v2.11.8 to v2.11.10](https://github.com/vercel/turborepo/compare/v2.11.8...v2.11.10)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`0357f8f`](https://github.com/andreww2012/eslint-config-un/commit/0357f8f33efeeb115e846e948084ad612aeb81aa) - awsCdk: updated [`eslint-plugin-awscdk` from v4.4.3 to v4.4.4](https://github.com/ren-yamanashi/awscdk-lint/compare/eslint-plugin-awscdk@4.4.3...eslint-plugin-awscdk@4.4.4)

- [`cdb0714`](https://github.com/andreww2012/eslint-config-un/commit/cdb0714fb8c550f0dc13b0999ab98eadfa516af0) - vitest: updated [`@vitest/eslint-plugin` from v1.6.27 to v1.6.28](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.27...v1.6.28)

- [`55e3f28`](https://github.com/andreww2012/eslint-config-un/commit/55e3f2818296ef87e6215e3b0da2fd188b57fc74) - astro, vue: [`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md) rule no longer reports `await` in Astro frontmatter and Vue `<script setup>`

- [`6bc3a9d`](https://github.com/andreww2012/eslint-config-un/commit/6bc3a9d1d554bd50593a2db046d03f9fe27d17b2) - html, angular, react, svelte: updated [`@html-eslint/*` from v0.67.0 to v0.68.0](https://github.com/yeonjuan/html-eslint/compare/v0.67.0...v0.68.0):
  
  - [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text) rule no longer checks spacing inside comments (new `skipComments` option)

- [`7966565`](https://github.com/andreww2012/eslint-config-un/commit/796656563fb7ac4f25361cd4df72c0a83fd66646) - css: updated [`tailwind-csstree` from v0.4.1 to v0.4.2](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.4.1...tailwind-csstree-v0.4.2)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`160ef01`](https://github.com/andreww2012/eslint-config-un/commit/160ef01e57186fdc9dd70b42d1acdfc6e3b97e83) - safeql: updated [`@ts-safeql/eslint-plugin` from v5.4.1 to v5.4.2](https://github.com/ts-safeql/safeql/compare/@ts-safeql/eslint-plugin@5.4.1...@ts-safeql/eslint-plugin@5.4.2)

- [`be11d94`](https://github.com/andreww2012/eslint-config-un/commit/be11d94fac9c299802903aed5120dd59b747285e) - css: with the `unocss` config enabled, the `@apply`, `@screen` and `@unocss` at-rules of UnoCSS are no longer reported as unknown

- [`08be903`](https://github.com/andreww2012/eslint-config-un/commit/08be90327a91881cb478d48b86c008d636eb578f) - jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v6.3.1 to v6.3.2](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v6.3.1...v6.3.2)

- [`9079761`](https://github.com/andreww2012/eslint-config-un/commit/90797616ee5a36cc0f2e7a9c3944b85b0b39163d) - [**BREAKING**] Packages enabling configs now count as installed only if your `package.json` (or `deno.json`) files declare them, under any name, or a declared package depends on them (like `@tanstack/react-query` on `@tanstack/query-core`), so the result no longer depends on the package manager or the `node_modules` layout

- [`c940bee`](https://github.com/andreww2012/eslint-config-un/commit/c940bee2ad43723cbfbccdbf53cb484e118ea2b1) - svelte: the rules of the main config now also apply to [runes modules](https://svelte.dev/docs/svelte/svelte-js-files) (`.svelte.js` and `.svelte.ts` files) by default

- [`5461deb`](https://github.com/andreww2012/eslint-config-un/commit/5461deb29a4d5221a78494b97edfb0970c7cb87b) - js: `.js` files are now treated like `.cjs` ones when the `package.json` closest to the working directory has no `"type": "module"`, so [`strict`](https://eslint.org/docs/latest/rules/strict) rule no longer removes their `'use strict'`

- [`41825a7`](https://github.com/andreww2012/eslint-config-un/commit/41825a73b08a8b2f1001ce29ae5a78ba6e3a248a) - graphql: rules requiring a schema or operations are now off by default without a GraphQL config; `disableRulesRequiringSchema` now covers all the rules requiring a schema

- [`42d67fb`](https://github.com/andreww2012/eslint-config-un/commit/42d67fb719f80a72a689e189c96dc99edad8d4d6) - vue: updated [`vue-eslint-parser` from v10.4.1 to v10.4.2](https://github.com/vuejs/vue-eslint-parser/compare/v10.4.1...v10.4.2)

- [`84bb8d7`](https://github.com/andreww2012/eslint-config-un/commit/84bb8d7bfc50f4ce7207e7ffaaa74c0b2f9bc65f) - markdown: updated [`shiki` from v4.5.0 to v4.6.0](https://github.com/shikijs/shiki/compare/v4.5.0...v4.6.0)

- [`fc27d64`](https://github.com/andreww2012/eslint-config-un/commit/fc27d646a5731a8a5e6dcacf06b77a81700b04db) - astro, node, ts: client-side `<script>` blocks of Astro components are now linted, as browser code without type information, instead of being skipped silently

- [`7a80710`](https://github.com/andreww2012/eslint-config-un/commit/7a80710837aa6e6ab1514e61192a97a54ec65e91) - ts: [`ts/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises) rule no longer reports [`node:test`](https://nodejs.org/api/test.html) calls like `describe(...)` and `it.skip(...)`

- [`ec39549`](https://github.com/andreww2012/eslint-config-un/commit/ec39549d87beb96d281df90fc1dd8fc4c40f732e) - vue: `allowedStyleType` option of ⚙️ `vue/scopedCss` sub-config can now disallow `plain` and `scoped` style types, which were always allowed before; disallowing all types turns [`vue-scoped-css/enforce-style-type`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/enforce-style-type.html) off

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`b644482`](https://github.com/andreww2012/eslint-config-un/commit/b64448279a9a403efa49bb5590aa32949140bf49) - un: `un/vue-no-trailing-element-whitespace` now treats the whitespace around HTML comments like Vue does in production builds, where comments are removed: it no longer reports the whitespace between a comment and an element that may not render, and now reports the whitespace after a comment at the end of an element

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`5ffe012`](https://github.com/andreww2012/eslint-config-un/commit/5ffe012f14b4f733f1d2a35242b6853c71f37600) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.28.0 to v5.28.8](https://github.com/Rel1cx/eslint-react/compare/v5.28.0...v5.28.8)

- [`fdcbaee`](https://github.com/andreww2012/eslint-config-un/commit/fdcbaee914bac6ecedeed10a74010f216ea400ca) - nodeDependencies: set [`node-dependencies/compat-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html) severity to *error* and set [the `deep` option](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/compat-engines.html#options) to `false`, because usually the transitive dependencies' incompatibility is:
  
  - not the user's fault;
  - not a big deal;
  - hard to fix.

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`bb16ebe`](https://github.com/andreww2012/eslint-config-un/commit/bb16ebe7bf8eb551f8ad9d80005118a949043407) - jsdoc: [`jsdoc/no-unnecessary-type-assertion`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-unnecessary-type-assertion.md) is now only enabled in files with type information, so it no longer prints a warning for other files

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`0445673`](https://github.com/andreww2012/eslint-config-un/commit/044567374e04dd1e87ab70382cb0923f9e45832e) - compat: updated [`browserslist` from v4.29.3 to v4.29.5](https://github.com/browserslist/browserslist/compare/4.29.3...4.29.5)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`e2440ef`](https://github.com/andreww2012/eslint-config-un/commit/e2440ef9ae8488a416e944a4668331b3cce7898b) - [**BREAKING**] vitest: `vitestGlobalsImporting` option now defaults to `enforce` to match Vitest, which requires importing globals unless its [`globals`](https://vitest.dev/config/globals) option is on. Set it to `disallow` to keep the previous behavior

- [`2e5c26f`](https://github.com/andreww2012/eslint-config-un/commit/2e5c26f61c5cfab77696e112431da20adbbc6512) - deMorgan: updated [`eslint-plugin-de-morgan` from v2.2.1 to v2.3.0](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v2.2.1...v2.3.0)

- [`a6c27b1`](https://github.com/andreww2012/eslint-config-un/commit/a6c27b1acb3f3a8371a7ccbf0cd005eec6b26c48) - svelte: [`svelte/block-lang`](https://sveltejs.github.io/eslint-plugin-svelte/rules/block-lang) rule now allows `<style>` blocks in the languages of CSS preprocessors, like `lang="scss"` or `lang="postcss"`

- [`0f95f15`](https://github.com/andreww2012/eslint-config-un/commit/0f95f151dc59e22793610ee609f4104effb73b35) - deps: updated [`globals` from v17.13.0 to v17.14.0](https://github.com/sindresorhus/globals/compare/v17.13.0...v17.14.0)

- [`019d145`](https://github.com/andreww2012/eslint-config-un/commit/019d1459708de635c358c97d0356ae39281e90ad) - antfu: updated [`eslint-plugin-antfu` from v3.2.3 to v3.3.1](https://github.com/antfu/eslint-plugin-antfu/compare/v3.2.3...v3.3.1):
  
  - 🔴 not enabled [`antfu/reasonable-newline`](https://github.com/antfu/eslint-plugin-antfu/blob/HEAD/src/rules/reasonable-newline.md) rule

- [`1692c8a`](https://github.com/andreww2012/eslint-config-un/commit/1692c8a416adeb7cec4709b06a1637609ba43247) - graphql, unhead: the configs are now enabled by default only for the versions their plugins support

- [`deca8a2`](https://github.com/andreww2012/eslint-config-un/commit/deca8a29fbb37645c136c3b10221f58e45456e01) - cypress: the config now defines the globals of Cypress tests, like the plugin's `globals` config does

- [`be39d75`](https://github.com/andreww2012/eslint-config-un/commit/be39d75dd4a46858cd3dd3299d7fb79b82e45175) - cypress: updated [`eslint-plugin-cypress` from v7.0.2 to v7.0.3](https://github.com/cypress-io/eslint-plugin-cypress/compare/v7.0.2...v7.0.3)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`900fca8`](https://github.com/andreww2012/eslint-config-un/commit/900fca8a2f7d59e124f475e934d60eb74ba57f35) - jsdoc: updated [`eslint-plugin-jsdoc` from v65.3.8 to v65.4.5](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.3.8...v65.4.5)

- [`09aa40a`](https://github.com/andreww2012/eslint-config-un/commit/09aa40a56be8b99bca85c1b3bff2b3306cfb90c5) - import: `import/*` rules no longer report "Parse errors in imported module" for TS modules in strict `node_modules` layouts, like the ones of Yarn PnP and upm

- [`99611ba`](https://github.com/andreww2012/eslint-config-un/commit/99611ba3abd59a3f0c351c60702aeeabd065e1a8) - stylistic: [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment) rule no longer reports license comments (`/*! ... */`) and the [`__PURE__` and `__NO_SIDE_EFFECTS__` bundler annotations](https://github.com/javascript-compiler-hints/compiler-notations-spec)

- [`4f0b053`](https://github.com/andreww2012/eslint-config-un/commit/4f0b053377d76fb8f1b4bac488b98c9819cfdac3) - e18e: [`e18e/ban-dependencies`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md#module-replacements) rule no longer reports the optional peer dependencies of this package, like `eslint-plugin-react`

- [`b22683c`](https://github.com/andreww2012/eslint-config-un/commit/b22683ca590a43dd82cc58919e05bf639d2bbabd) - headers: updated [`eslint-plugin-headers` from v1.3.4 to v1.3.5](https://github.com/robmisasi/eslint-plugin-headers/compare/v1.3.4...v1.3.5)

- [`c7c2cc0`](https://github.com/andreww2012/eslint-config-un/commit/c7c2cc09a7520118b2f0616b6d9f50406c411b80) - playwright: the config is now enabled by default only if `@playwright/test` is installed, not just the `playwright` library (used by Vitest browser mode, for example, and therefore producing false positives)

- [`a81a39b`](https://github.com/andreww2012/eslint-config-un/commit/a81a39b92058d90ea9bc5f5cf8d484b2b5c1e136) - vue: [`vuejs-accessibility/label-has-for`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/label-has-for.html) rule no longer requires a label pointing to its control with `for` to also wrap it

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`b67a1d6`](https://github.com/andreww2012/eslint-config-un/commit/b67a1d6d9f80099a022ec5d97bf239f459f0396c) - ts: updated [`typescript-eslint` from v8.71.2 to v8.72.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.71.2...v8.72.1)

- [`2637a0a`](https://github.com/andreww2012/eslint-config-un/commit/2637a0aafeb5b032a77100bc666464083061f95e) - import: updated [`eslint-plugin-import-x` from v4.17.1 to v4.18.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.17.1...v4.18.0):
  
  - 🔴 not enabled the following new rules:
    - [`import/avoid-barrel-files`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/avoid-barrel-files.md)
    - [`import/avoid-importing-barrel-files`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/avoid-importing-barrel-files.md)
    - [`import/avoid-namespace-import`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/avoid-namespace-import.md)
    - [`import/avoid-re-export-all`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/avoid-re-export-all.md)

- [`58bd0f9`](https://github.com/andreww2012/eslint-config-un/commit/58bd0f95e2dfd4899efdd283fa0c0711eb08771d) - The message about missing or outdated optional peer dependencies now suggests installation commands that work in the root of pnpm and Yarn Classic workspaces and without a lockfile, and colors its table only along with the rest of the message

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`8580999`](https://github.com/andreww2012/eslint-config-un/commit/8580999c856f74d6e2123d98777f84c3831c28fd) - Generating the config no longer loads all the rules of `typescript-eslint` (which loads them on demand) and all ESLint core rules, so ESLint starts a bit faster

- [`92e3b45`](https://github.com/andreww2012/eslint-config-un/commit/92e3b455e0db1a6e4262b7bc39ad99f57f302030) - jest, unusedImports, vitest: the `ts/*` rules these configs replace, like [`ts/unbound-method`](https://typescript-eslint.io/rules/unbound-method) and [`ts/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars), are now actually turned off, and `ts/*` rules in their `overridesAny` take effect

- [`277d0c7`](https://github.com/andreww2012/eslint-config-un/commit/277d0c7255bfda520c5fdb557ec57dd769cdf937) - svelte: Svelte components and runes modules now get browser globals, like Vue components

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`e6e0f0c`](https://github.com/andreww2012/eslint-config-un/commit/e6e0f0c3edc9d4e5722a53d954d97b849c5e4177) - mdx: updated [`eslint-mdx` from v3.8.1 to v3.9.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.8.1...eslint-mdx@3.9.1) and [`eslint-plugin-mdx` from v3.8.1 to v3.9.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.8.1...eslint-plugin-mdx@3.9.1)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`cf1145f`](https://github.com/andreww2012/eslint-config-un/commit/cf1145f7bc2f810beaa86d520e31a0aa995b7e59) - formatJs: updated [`eslint-plugin-formatjs` from v8.1.1 to v8.1.3](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.1.1...eslint-plugin-formatjs@8.1.3)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`b1f9fd1`](https://github.com/andreww2012/eslint-config-un/commit/b1f9fd19b3c508c98eaaad523ec1a97aee10629f) - betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.9.1 to v4.10.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.9.1...v4.10.0)

- [`7f3f805`](https://github.com/andreww2012/eslint-config-un/commit/7f3f80519a8213317b2f7e958e600e1ae18ff354) - nextJs: updated [`@next/eslint-plugin-next` from v16.4.2 to v16.4.5](https://github.com/vercel/next.js/compare/v16.4.2...v16.4.5)

- [`6c1b26b`](https://github.com/andreww2012/eslint-config-un/commit/6c1b26bd2d87c57362a13fc0e38272d58f53fb78) - vue: updated [`eslint-plugin-vuejs-accessibility` from v2.6.2 to v2.6.3](https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility/compare/v2.6.2...v2.6.3)

- [`97f508c`](https://github.com/andreww2012/eslint-config-un/commit/97f508c2fbe0aefc0ebe3280275b7c9a4a5076a8) - import: [`import/no-unresolved`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unresolved.md) rule no longer reports the virtual modules of Astro (`astro:*`), Bun (`bun`, `bun:*`) and SvelteKit (`$app/*`, `$env/*`, `$service-worker`) when the respective tool is detected

- [`3abfda1`](https://github.com/andreww2012/eslint-config-un/commit/3abfda16a5e65a664268dda5b143bf178ba42fd8) - ava, mocha: the configs now also apply to the files in `test` and `tests` directories

- [`df30c6c`](https://github.com/andreww2012/eslint-config-un/commit/df30c6ced9eca75a6f7e4f8b19a29c1398aaff91) - noStylisticRules: the config now also disables the following naming rules, as renaming what they report doesn't change the behavior:
  
  - [`eslint-react/naming-convention-context-name`](https://eslint-react.xyz/docs/rules/naming-convention-context-name)
  - [`eslint-react/naming-convention-id-name`](https://eslint-react.xyz/docs/rules/naming-convention-id-name)
  - [`eslint-react/naming-convention-ref-name`](https://eslint-react.xyz/docs/rules/naming-convention-ref-name)
  - [`eslint-react/no-unnecessary-use-prefix`](https://eslint-react.xyz/docs/rules/no-unnecessary-use-prefix)
  - [`unicorn/name-replacements`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/name-replacements.md)
  - [`unicorn/no-non-function-verb-prefix`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-non-function-verb-prefix.md)
  - [`zod/consistent-schema-var-name`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-schema-var-name.md)
  - [`zod-mini/consistent-schema-var-name`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-schema-var-name.md)

- [`d71ec40`](https://github.com/andreww2012/eslint-config-un/commit/d71ec40edb8244d4c9a6aad8328bc5655901debc) - yaml: `aube-lock.yaml` lockfiles are no longer linted

- [`274bd92`](https://github.com/andreww2012/eslint-config-un/commit/274bd9297f049e562cd7bcc95b6af6240ad7f249) - fileProgress: the progress is now also hidden by default when the standard output is not a terminal, [`TERM`](https://man7.org/linux/man-pages/man7/term.7.html) is `dumb` or a `CI` variable is set, where it printed a line per linted file

- [`e6ac1f4`](https://github.com/andreww2012/eslint-config-un/commit/e6ac1f45cc7d980cdcb6b2fa21d1923ea4148d03) - fileProgress: the progress is now also hidden by default when the standard error output is not a terminal, like when it is redirected to a file

- [`461f6bf`](https://github.com/andreww2012/eslint-config-un/commit/461f6bfbb1837d17c4d040eb5bf96654e7ce7311) - markdown, mdx: code blocks are now linted only if a parser is set up for their language

- [`92544f3`](https://github.com/andreww2012/eslint-config-un/commit/92544f31aa0397f62f18055931187d202fca8428) - yaml: updated [`eslint-plugin-yml` from v3.9.0 to v3.10.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.9.0...v3.10.0):
  
  - 🔴 not enabled [`yaml/max-len`](https://ota-meshi.github.io/eslint-plugin-yml/rules/max-len.html) rule

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`a544229`](https://github.com/andreww2012/eslint-config-un/commit/a544229ed6c23d40eff921f6065671063b8a90b4) - boundaries: updated [`eslint-plugin-boundaries` from v7.2.0 to v7.4.2](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v7.2.0...v7.4.2)

- [`0bdf2ef`](https://github.com/andreww2012/eslint-config-un/commit/0bdf2ef6ed15e43179df46cde3be92e6713b7a82) - lockfile: binary `bun.lockb` lockfiles no longer fail to parse; `eslint-parser-plain` is now a regular dependency

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`1c64c4c`](https://github.com/andreww2012/eslint-config-un/commit/1c64c4cf6c88452b00ada497f912711c6f75e701) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.104.3 to v5.107.1](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.104.3...@tanstack/eslint-plugin-query@5.107.1)

- [`c7631bb`](https://github.com/andreww2012/eslint-config-un/commit/c7631bb71cee4e2fe75173e914d8a58515f9bd9d) - react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v1.0.2 to v1.1.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.2...v1.1.0)

- [`acbe13f`](https://github.com/andreww2012/eslint-config-un/commit/acbe13f20e300b34305c09e3337137362ac37c92) - nx: updated [`@nx/eslint-plugin` from v23.3.0 to v24.0.5](https://github.com/nrwl/nx/compare/23.3.0...24.0.5)

- [`710600c`](https://github.com/andreww2012/eslint-config-un/commit/710600cea855173dd773425b84465cb0864d1a04) - react: [`react/jsx-no-bind`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-bind.md) rule now allows functions in JSX props, like it already allowed arrow functions

- [`8d20b0d`](https://github.com/andreww2012/eslint-config-un/commit/8d20b0d6e0f3b23d012d722b73695d4d590ffb0b) - ts: type-aware linting of Astro components no longer makes [`astro-eslint-parser`](https://npmx.dev/astro-eslint-parser) warn about the unsupported project service for every file

- [`48599c3`](https://github.com/andreww2012/eslint-config-un/commit/48599c3251191bc3982242249c299ad35f1ccee7) - regexp: updated [`eslint-plugin-regexp` from v3.3.1 to v3.3.3](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v3.3.1...v3.3.3)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`f8d086e`](https://github.com/andreww2012/eslint-config-un/commit/f8d086ee01407029f97254e7fa7fb2402380a2cd) - zod: updated [`eslint-plugin-zod` from v5.2.0 to v5.2.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.2.0...eslint-plugin-zod@5.2.2), [`eslint-plugin-zod-mini` from v2.1.1 to v2.1.3](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.1.1...eslint-plugin-zod-mini@2.1.3) and [`eslint-plugin-zod-core` from v2.1.1 to v2.1.3](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.1.1...eslint-plugin-zod-core@2.1.3)

- [`a6587c4`](https://github.com/andreww2012/eslint-config-un/commit/a6587c41c38e9f1641f97d4ceea97dcbb4d956fb) - security: updated [`eslint-plugin-security` from v4.2.0 to v4.2.1](https://github.com/eslint-community/eslint-plugin-security/compare/eslint-plugin-security-v4.2.0...eslint-plugin-security-v4.2.1)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`cc080d1`](https://github.com/andreww2012/eslint-config-un/commit/cc080d1dfe45e37d7c630e8e821699a320333ea7) - node: updated [`eslint-plugin-n` from v18.4.1 to v18.5.0](https://github.com/eslint-community/eslint-plugin-n/compare/v18.4.1...v18.5.0)

- [`00e87af`](https://github.com/andreww2012/eslint-config-un/commit/00e87af7cdb05581eb8b147908391aa29e772a18) - markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.42.0 to v0.43.0](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.42.0...v0.43.0)

- [`536b588`](https://github.com/andreww2012/eslint-config-un/commit/536b58803bbb03c8856164a6ad27a3419e4e7412) - svelte: updated [`eslint-plugin-svelte` from v3.23.1 to v3.24.1](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.23.1...eslint-plugin-svelte@3.24.1) and [`svelte-eslint-parser` from v1.9.0 to v1.10.1](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.9.0...v1.10.1)

- [#60](https://github.com/andreww2012/eslint-config-un/pull/60) [`c60fbe6`](https://github.com/andreww2012/eslint-config-un/commit/c60fbe6b8e5451474e1523a8bc7613ab5f189fc2) - ember, nestJs, sonar, svelte, unicorn: 43 rules that do nothing without type information are now only enabled in files with it

- [`79cd316`](https://github.com/andreww2012/eslint-config-un/commit/79cd316b8c80456f0489c9f4b7c0e86f7ae359d5) - [**BREAKING**] Default global ignores: `**/dist` was removed, `**/__snapshots__` and some `.yarn` paths were added

## 1.0.0-rc.5

### Minor Changes

- [`9268e1d`](https://github.com/andreww2012/eslint-config-un/commit/9268e1d18df2068bdc2b4835b2e4f80bda6bcd27) - [**BREAKING**] toml, markdown: the function form of `ignores` in toml and ⚙️ `markdown/sentencesPerLine` sub-config now receives the default ignore list and replaces it instead of being merged with it

- [`a65a6a8`](https://github.com/andreww2012/eslint-config-un/commit/a65a6a87482a6ff46ed72a7db4b3bbb2086b33b7) - markdown: added a new sub-config `changesets` which turns off the following rules misjudging changesets in `.changeset/**/*.md` files, ❓ enabled if `@changesets/cli` package is installed:
  
  - [`markdown/no-missing-link-fragments`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-link-fragments.md)
  - [`markdown-links/no-missing-fragments`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-fragments.html)
  - [`markdown-links/no-missing-path`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-missing-path.html)
  - [`markdown-preferences/max-len`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/max-len.html)
  - [`markdown-preferences/prefer-link-reference-definitions`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/prefer-link-reference-definitions.html)
  - [`unicorn/no-missing-local-resource`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-missing-local-resource.md)
  - [`unicorn/require-frontmatter-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-frontmatter-fields.md)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`c769b76`](https://github.com/andreww2012/eslint-config-un/commit/c769b7696c8db75bd31e44042816815dc55fd2a6) - zod: updated [`eslint-plugin-zod` from v5.0.0 to v5.2.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@5.0.0...eslint-plugin-zod@5.2.0), [`eslint-plugin-zod-mini` from v2.0.0 to v2.1.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@2.0.0...eslint-plugin-zod-mini@2.1.1) and [`eslint-plugin-zod-core` from v2.0.0 to v2.1.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@2.0.0...eslint-plugin-zod-core@2.1.1):
  
  - `enforceConsistentImport` option now also accepts `'default'` to enforce default import (`import z from 'zod'`) in [`zod/consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-import.md) rule; ⚙️ `mini` and `core` sub-configs, whose rules don't support it, treat it as `true`
  - ⚙️ `core` sub-config: [`zod-core/consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/consistent-import.md) rule now enforces namespace import if `enforceConsistentImport` option of the parent config is `'named'`, since the rule no longer supports `named` syntax

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`70792a5`](https://github.com/andreww2012/eslint-config-un/commit/70792a52867e896e3eaa99b9128a727ed82042cc) - vue: added our own `un/vue-no-trailing-element-whitespace` and `un/vue-no-leading-text-whitespace` rules, off by default, which report whitespace at the edges of template elements

- [`fa26c0b`](https://github.com/andreww2012/eslint-config-un/commit/fa26c0b5b75033ede03d16ff11a92dfd2cfd9896) - html, angular, react, svelte: updated [`@html-eslint/*` from v0.66.1 to v0.67.0](https://github.com/yeonjuan/html-eslint/compare/v0.66.1...v0.67.0):
  
  - 🟢 enabled the following new rules in ⚙️ `html` sub-configs:
    - [`html-angular/require-li-container`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/angular-template/rules/require-li-container.md)
    - [`html-react/require-li-container`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/react/rules/require-li-container.md)
    - [`html-svelte/require-li-container`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/svelte/rules/require-li-container.md)
  - 🔴 not enabled the following new rules:
    - [`html-angular/id-naming-convention`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/angular-template/rules/id-naming-convention.md), [`html-react/id-naming-convention`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/react/rules/id-naming-convention.md) and [`html-svelte/id-naming-convention`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/svelte/rules/id-naming-convention.md)
    - [`html-angular/no-restricted-tags`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/angular-template/rules/no-restricted-tags.md), [`html-react/no-restricted-tags`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/react/rules/no-restricted-tags.md) and [`html-svelte/no-restricted-tags`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/svelte/rules/no-restricted-tags.md)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`89e9e6e`](https://github.com/andreww2012/eslint-config-un/commit/89e9e6e1e672799611dd3b43d66122ac2a45811e) - [**BREAKING**] ts, un: `noTypeAssertion` Sub-config was removed along with `eslint-plugin-no-type-assertion`. Instead, our own `un/no-type-assertion` rule was added, off by default, which unlike the old rule ignores non-null assertions, allows `satisfies T as T` and Vue's `as PropType<T>`, and has `allowedTypes` and `allowWidening` options

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`6bd1ae4`](https://github.com/andreww2012/eslint-config-un/commit/6bd1ae4da102739b3aac95ae64d708bb1c8e9faf) - es: updated [`eslint-plugin-es-x` from v10.0.1 to v10.1.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v10.0.1...v10.1.0):
  
  - ❓ enabled conditionally the following rules (ES2027):
    - [`es/no-iterator-prototype-chunks`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-chunks.html)
    - [`es/no-iterator-prototype-includes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-includes.html)
    - [`es/no-iterator-prototype-join`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-join.html)
    - [`es/no-iterator-prototype-windows`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-windows.html)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`14407f2`](https://github.com/andreww2012/eslint-config-un/commit/14407f29280a069796c2c94fe4ebe4072e43c9f4) - un: added our own `un/prefer-array-for-each` rule, off by default, which reports `for` and `for...of` loops that `Array#forEach` can replace without a change in behavior

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`97fac31`](https://github.com/andreww2012/eslint-config-un/commit/97fac318050b9e9d0b53b053860564380bb69f0b) - [**BREAKING**] lit: ⚙️ `a11y` sub-config no longer accepts `customComponents`, `hoverInHandlersRequiringOnFocus` and `hoverOutHandlersRequiringOnBlur` options, which never had any effect on its rules

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`d8b8b68`](https://github.com/andreww2012/eslint-config-un/commit/d8b8b685fe95f070c68ef857a475c956fafcdf88) - unicorn: updated [`eslint-plugin-unicorn` from v77.0.0 to v78.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v77.0.0...v78.0.0):
  
  - 🟢 enabled the following new rules:
    - [`unicorn/no-repeated-call-wrappers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-repeated-call-wrappers.md)
    - [`unicorn/no-unnecessary-default-arguments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-default-arguments.md) (added it to the `noStylisticRules` config)
  - New ⚙️ `soml`, `toml` and `yaml` sub-configs apply the rules supporting [SOML](https://soml.sh), TOML and YAML to the respective files, ✅ enabled if the config of the same name is enabled

- [`088ba89`](https://github.com/andreww2012/eslint-config-un/commit/088ba8999c68de44698c3f9a7bbf2cc80960beae) - [**BREAKING**] import: ⚙️ `import/allowDefaultExport` sub-config now merges the user provided `files` with the default ones. Use the function form of `files` to replace them instead

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`006f5c9`](https://github.com/andreww2012/eslint-config-un/commit/006f5c9952246f4b6580ca84ed940038103b34b3) - Added a new config `soml` which uses [`eslint-soml`](https://npmx.dev/eslint-soml), ❓ enabled if `soml-lang` package is installed

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`7d6d084`](https://github.com/andreww2012/eslint-config-un/commit/7d6d0844cb509472a354a9ea1c96da32424044eb) - [**BREAKING**] format, markdown, mdx: formatting rules are now built in instead of coming from `eslint-plugin-format`, so only the chosen formatter needs to be installed, and `format/prettier` now reads the Prettier config. `markdown/formatFencedCodeBlocks` and `mdx/formatFencedCodeBlocks` were replaced by the new `format/fencedCodeBlocks` Sub-config, disabled by default

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`636fd8d`](https://github.com/andreww2012/eslint-config-un/commit/636fd8db8259403d3d981f44374fbd8e0ff9eaeb) - noPrettierIncompatibleRules, vue, format: `oxfmt` package is now detected and treated like Prettier. The `noPrettierIncompatibleRules` config gets enabled (TOML rules included), [`vue/html-self-closing`](https://eslint.vuejs.org/rules/html-self-closing.html) allows self-closing void elements, and the `format` config uses `oxfmt` by default unless `prettier` is installed

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`5b23879`](https://github.com/andreww2012/eslint-config-un/commit/5b23879045c5d7d540b2f8a01846fadd8cb45dfc) - css: updated [`eslint-cssicorn` from v0.1.0 to v0.2.0](https://github.com/sindresorhus/eslint-cssicorn/compare/v0.1.0...v0.2.0):
  
  - 🟢 enabled the following new rules in ⚙️ `unicorn` sub-config:
    - [`cssicorn/consistent-compound-selector-order`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/consistent-compound-selector-order.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/consistent-layer-order`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/consistent-layer-order.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/consistent-property-order`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/consistent-property-order.md) (see the new `propertyOrder` option below)
    - [`cssicorn/consistent-value-order`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/consistent-value-order.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/no-clamped-values`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-clamped-values.md)
    - [`cssicorn/no-disabled-pinch-zoom`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-disabled-pinch-zoom.md)
    - [`cssicorn/no-duplicate-at-rule-definitions`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-at-rule-definitions.md)
    - [`cssicorn/no-ineffective-keyframe-declarations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-keyframe-declarations.md)
    - [`cssicorn/no-ineffective-overrides`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-overrides.md)
    - [`cssicorn/no-ineffective-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-properties.md)
    - [`cssicorn/no-ineffective-selector-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-selector-properties.md)
    - [`cssicorn/no-ineffective-supports-conditions`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-supports-conditions.md)
    - [`cssicorn/no-ineffective-transitions`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-ineffective-transitions.md)
    - [`cssicorn/no-invalid-property-references`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-invalid-property-references.md)
    - [`cssicorn/no-overflow-axis-coercion`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-overflow-axis-coercion.md)
    - [`cssicorn/no-redundant-functions`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-redundant-functions.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/no-redundant-nesting-selector`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-redundant-nesting-selector.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/no-useless-is`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-useless-is.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/prefer-aspect-ratio`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-aspect-ratio.md)
    - [`cssicorn/prefer-clamp`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-clamp.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/prefer-current-color`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-current-color.md)
    - [`cssicorn/prefer-individual-transform-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-individual-transform-properties.md)
    - [`cssicorn/prefer-merged-rules`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-merged-rules.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/prefer-nesting`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-nesting.md) (added it to the `noStylisticRules` config)
  - ❓ enabled [`cssicorn/prefer-light-dark`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-light-dark.md) and [`cssicorn/prefer-relative-colors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-relative-colors.md) rules if the `baselineAvailability` root option allows newly available features (`newly` or a year from 2024)
  - [`cssicorn/prefer-aspect-ratio`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-aspect-ratio.md), [`cssicorn/prefer-clamp`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-clamp.md), [`cssicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-explicit-viewport-units.md), [`cssicorn/prefer-individual-transform-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-individual-transform-properties.md), [`cssicorn/prefer-media-feature-range-syntax`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-media-feature-range-syntax.md) and [`cssicorn/prefer-nesting`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-nesting.md) rules are turned off if `baselineAvailability` is set to a year before the CSS feature they suggest became newly available
  - ❓ enabled [`cssicorn/prefer-existing-custom-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-existing-custom-properties.md) rule (warning) if the new `customProperties` option of ⚙️ `unicorn` sub-config is not empty
  - 🔴 not enabled the following new rules in ⚙️ `unicorn` sub-config:
    - [`cssicorn/no-layout-animations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-layout-animations.md)
    - [`cssicorn/require-prefers-reduced-motion`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/require-prefers-reduced-motion.md)
    - [`cssicorn/require-selector-scope`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/require-selector-scope.md)
  - New `propertyOrder` option of ⚙️ `unicorn` sub-config sets the property order: `concentric-css` (default), `recess` (from [`stylelint-config-recess-order`](https://npmx.dev/stylelint-config-recess-order)), `clean` (from [`stylelint-config-clean-order`](https://npmx.dev/stylelint-config-clean-order)), `alphabetical` or a custom list; `false` disables the check

### Patch Changes

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`8437beb`](https://github.com/andreww2012/eslint-config-un/commit/8437bebb73f9ed604f8b845b4f40dadd8d7ad1a7) - svelte: updated [`eslint-plugin-svelte` from v3.23.0 to v3.23.1](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.23.0...eslint-plugin-svelte@3.23.1)

- [`d77783c`](https://github.com/andreww2012/eslint-config-un/commit/d77783cb2f870c8a91928f210a1f94ff27b6a8f4) - js: [`strict`](https://eslint.org/docs/latest/rules/strict) is off in CommonJS files, where its autofix removed `'use strict'` and so turned sloppy mode on

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`9145fb6`](https://github.com/andreww2012/eslint-config-un/commit/9145fb6157dafe7e784d85f77624362cb2c5fd86) - html, react, svelte, vue: [`<image>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/image) element is no longer disallowed by default in [`html/no-restricted-tags`](https://html-eslint.org/docs/rules/no-restricted-tags), [`react/forbid-elements`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-elements.md), [`svelte/no-restricted-html-elements`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-restricted-html-elements) and [`vue/no-restricted-html-elements`](https://eslint.vuejs.org/rules/no-restricted-html-elements.html) because it is a valid SVG element

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`944e008`](https://github.com/andreww2012/eslint-config-un/commit/944e008bf1f338e6615cf7c8c7cb970795e9c2c6) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.24.6 to v5.28.0](https://github.com/Rel1cx/eslint-react/compare/v5.24.6...v5.28.0)

- [`339f760`](https://github.com/andreww2012/eslint-config-un/commit/339f760fb9b6161cdd37e4968fb1186f4ec3b8b1) - css: updated [`@eslint/css` from v2.0.0 to v2.0.1](https://github.com/eslint/css/compare/css-v2.0.0...css-v2.0.1)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`30c8fa0`](https://github.com/andreww2012/eslint-config-un/commit/30c8fa083de2e5088a53f47065c8ab70ec2934e4) - unhead: updated [`@unhead/eslint-plugin` from v3.4.2 to v3.4.3](https://github.com/unjs/unhead/compare/v3.4.2...v3.4.3)

- [`152baa3`](https://github.com/andreww2012/eslint-config-un/commit/152baa307d08a2dc72e73b0ff63688fdafcd3e5f) - graphql: updated [`@graphql-eslint/eslint-plugin` from v4.4.1 to v4.4.2](https://github.com/graphql-hive/graphql-eslint/compare/@graphql-eslint/eslint-plugin@4.4.1...@graphql-eslint/eslint-plugin@4.4.2)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`5a6667e`](https://github.com/andreww2012/eslint-config-un/commit/5a6667e661a69075514aee44abef6c029f58d63c) - cspell: updated [`@cspell/eslint-plugin` from v10.3.6 to v10.4.0](https://github.com/streetsidesoftware/cspell/compare/v10.3.6...v10.4.0)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`d595b67`](https://github.com/andreww2012/eslint-config-un/commit/d595b67b335de99b23a46451696503467adb4abc) - storybook: updated [`eslint-plugin-storybook` from v10.6.1 to v10.6.2](https://github.com/storybookjs/storybook/compare/v10.6.1...v10.6.2)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`9ce025d`](https://github.com/andreww2012/eslint-config-un/commit/9ce025d50f1a29e045f6928b0fb148a46b4d89a3) - unicorn: disabled [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md) and [`unicorn/prefer-uint8array-base64`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-uint8array-base64.md) rules until `using` and `Uint8Array#toBase64()` are Baseline widely available, like the other rules suggesting such features

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`a0a81dd`](https://github.com/andreww2012/eslint-config-un/commit/a0a81ddff1aa1c502754e7fcceb4ad2bf0dc6181) - svelte: updated [`svelte-eslint-parser` from v1.8.1 to v1.9.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.8.1...v1.9.0)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`4e0a947`](https://github.com/andreww2012/eslint-config-un/commit/4e0a9474ced0782a3015cc0a06ec33a01e661eb8) - vue: updated [`eslint-plugin-vuejs-accessibility` from v2.6.0 to v2.6.2](https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility/compare/v2.6.0...v2.6.2)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`d1665bd`](https://github.com/andreww2012/eslint-config-un/commit/d1665bdf8d51bc7312f59ff0bc6f530e1b5a82b4) - jest: updated [`eslint-plugin-jest` from v29.16.6 to v29.17.0](https://github.com/jest-community/eslint-plugin-jest/compare/v29.16.6...v29.17.0)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`28c1924`](https://github.com/andreww2012/eslint-config-un/commit/28c1924fa2b4b7e3658cc66cc4321ea68381b98a) - ember:
  
  - updated [`eslint-plugin-ember` from v13.6.0 to v13.6.1](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.6.0...v13.6.1):
    - [`ember/template-no-positive-tabindex`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-positive-tabindex.md) rule now optionally uses type information, so it is marked as such
  - updated [`ember-eslint-parser` from v0.14.6 to v0.14.9](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.14.6...v0.14.9)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`18dbc2f`](https://github.com/andreww2012/eslint-config-un/commit/18dbc2ff12e6d85d5e2f78429b4cf6f918c3b22d) - deMorgan: updated [`eslint-plugin-de-morgan` from v2.2.0 to v2.2.1](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v2.2.0...v2.2.1)

- [`da0e4cb`](https://github.com/andreww2012/eslint-config-un/commit/da0e4cb581162341bc5513e286240594bc7db6ad) - jsInline: JS inside `<script>` tags in HTML files is linted again when autofix is disabled for any `html` rule, which is the case by default since [`html/head-order`](https://html-eslint.org/docs/rules/head-order) autofix is now disabled

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`cc3eb73`](https://github.com/andreww2012/eslint-config-un/commit/cc3eb73a72f0013b193a00f5889845abfb2456e3) - ts: updated [`typescript-eslint` from v8.71.0 to v8.71.2](https://github.com/typescript-eslint/typescript-eslint/compare/v8.71.0...v8.71.2)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`5c7f0ba`](https://github.com/andreww2012/eslint-config-un/commit/5c7f0ba86220184271dd90b8bcc3f3f5e59e8a67) - turbo: updated [`eslint-plugin-turbo` from v2.11.7 to v2.11.8](https://github.com/vercel/turborepo/compare/v2.11.7...v2.11.8)

- [`8aeb892`](https://github.com/andreww2012/eslint-config-un/commit/8aeb8925c1218ca27c32908eeea284064bfbec15) - nextJs: updated [`@next/eslint-plugin-next` from v16.4.0 to v16.4.2](https://github.com/vercel/next.js/compare/v16.4.0...v16.4.2)

- [`289d9c8`](https://github.com/andreww2012/eslint-config-un/commit/289d9c8da36c7993d8b7e9a5fcb843f3f9a5d373) - vue: non-Vue files in Nuxt directories like `server/` are no longer parsed with `vue-eslint-parser`

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`9c77b2b`](https://github.com/andreww2012/eslint-config-un/commit/9c77b2b47a4efca611f02e0c172a3642621ffa25) - lit: updated [`eslint-plugin-lit-a11y` from v5.1.1 to v5.1.3](https://github.com/open-wc/open-wc/compare/eslint-plugin-lit-a11y@5.1.1...eslint-plugin-lit-a11y@5.1.3):
  
  - ⚙️ `a11y` sub-config: fixed the invalid options errors of [`lit-a11y/anchor-is-valid`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/anchor-is-valid.md), [`lit-a11y/img-redundant-alt`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/img-redundant-alt.md) and [`lit-a11y/mouse-events-have-key-events`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/mouse-events-have-key-events.md) rules with `eslint-plugin-lit-a11y` v5.1.3 and above, caused by passing them the options of the `jsx-a11y` rules of the same name
  - ⚙️ `a11y` sub-config: `imageWords` option now actually applies to [`lit-a11y/img-redundant-alt`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/img-redundant-alt.md) rule

- [`9e228e7`](https://github.com/andreww2012/eslint-config-un/commit/9e228e72df1fbe389234e9e71cf2ebeb5de23cb9) - html: [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text) no longer reports spaces inside `<textarea>`, which are part of its value

- [`b17761f`](https://github.com/andreww2012/eslint-config-un/commit/b17761fc2b624863ccffa3e832a85c68128dda2b) - markdown, mdx: many more rules are now disabled in embedded code blocks: the ones guarding runtime behavior, strict types or a codebase's conventions, which matter little for snippets that are never run, type-checked or maintained, plus every rule that throws without type information. A few rules are no longer disabled there
  
  <details>
  <summary>Rules now disabled in embedded code blocks (1,656)</summary>
  
  - [`callback-return`](https://eslint.org/docs/latest/rules/callback-return), [`class-methods-use-this`](https://eslint.org/docs/latest/rules/class-methods-use-this), [`default-case`](https://eslint.org/docs/latest/rules/default-case), [`global-require`](https://eslint.org/docs/latest/rules/global-require), [`handle-callback-err`](https://eslint.org/docs/latest/rules/handle-callback-err), [`no-bitwise`](https://eslint.org/docs/latest/rules/no-bitwise), [`no-catch-shadow`](https://eslint.org/docs/latest/rules/no-catch-shadow), [`no-dupe-keys`](https://eslint.org/docs/latest/rules/no-dupe-keys), [`no-empty`](https://eslint.org/docs/latest/rules/no-empty), [`no-empty-pattern`](https://eslint.org/docs/latest/rules/no-empty-pattern), [`no-empty-static-block`](https://eslint.org/docs/latest/rules/no-empty-static-block), [`no-eq-null`](https://eslint.org/docs/latest/rules/no-eq-null), [`no-implicit-globals`](https://eslint.org/docs/latest/rules/no-implicit-globals), [`no-import-assign`](https://eslint.org/docs/latest/rules/no-import-assign), [`no-invalid-this`](https://eslint.org/docs/latest/rules/no-invalid-this), [`no-magic-numbers`](https://eslint.org/docs/latest/rules/no-magic-numbers), [`no-param-reassign`](https://eslint.org/docs/latest/rules/no-param-reassign), [`no-path-concat`](https://eslint.org/docs/latest/rules/no-path-concat), [`no-process-env`](https://eslint.org/docs/latest/rules/no-process-env), [`no-process-exit`](https://eslint.org/docs/latest/rules/no-process-exit), [`no-redeclare`](https://eslint.org/docs/latest/rules/no-redeclare), [`no-restricted-exports`](https://eslint.org/docs/latest/rules/no-restricted-exports), [`no-restricted-imports`](https://eslint.org/docs/latest/rules/no-restricted-imports), [`no-restricted-modules`](https://eslint.org/docs/latest/rules/no-restricted-modules), [`no-restricted-properties`](https://eslint.org/docs/latest/rules/no-restricted-properties), [`no-restricted-syntax`](https://eslint.org/docs/latest/rules/no-restricted-syntax), [`no-return-await`](https://eslint.org/docs/latest/rules/no-return-await), [`no-sync`](https://eslint.org/docs/latest/rules/no-sync), [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars), [`no-undefined`](https://eslint.org/docs/latest/rules/no-undefined), [`no-use-before-define`](https://eslint.org/docs/latest/rules/no-use-before-define), [`no-useless-return`](https://eslint.org/docs/latest/rules/no-useless-return), [`require-unicode-regexp`](https://eslint.org/docs/latest/rules/require-unicode-regexp), [`symbol-description`](https://eslint.org/docs/latest/rules/symbol-description)
  - [`angular/no-async-lifecycle-method`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-async-lifecycle-method.md), [`angular/no-developer-preview`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-developer-preview.md), [`angular/no-empty-lifecycle-method`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-empty-lifecycle-method.md), [`angular/no-experimental`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-experimental.md), [`angular/no-pipe-impure`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-pipe-impure.md), [`angular/no-uncalled-signals`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-uncalled-signals.md), [`angular/prefer-on-push-component-change-detection`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-on-push-component-change-detection.md), [`angular/prefer-output-emitter-ref`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-output-emitter-ref.md), [`angular/prefer-signal-model`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-signal-model.md), [`angular/prefer-signals`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-signals.md), [`angular/prefer-standalone`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-standalone.md), [`angular/prefer-standalone-component`](https://github.com/angular-eslint/angular-eslint/blob/v18.4.3/packages/eslint-plugin/docs/rules/prefer-standalone-component.md), [`angular/reactive-context-must-read-signal`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/reactive-context-must-read-signal.md), [`angular/require-localize-metadata`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/require-localize-metadata.md), [`angular/runtime-localize`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/runtime-localize.md), [`angular/use-component-selector`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/use-component-selector.md), [`angular/use-injectable-provided-in`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/use-injectable-provided-in.md), [`angular/use-lifecycle-interface`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/use-lifecycle-interface.md), [`angular/use-pipe-transform-interface`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/use-pipe-transform-interface.md)
  - [`angular-template/accessibility-alt-text`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-alt-text.md), [`angular-template/accessibility-elements-content`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-elements-content.md), [`angular-template/accessibility-interactive-supports-focus`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-interactive-supports-focus.md), [`angular-template/accessibility-label-for`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-label-for.md), [`angular-template/accessibility-label-has-associated-control`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-label-has-associated-control.md), [`angular-template/accessibility-role-has-required-aria`](https://github.com/angular-eslint/angular-eslint/blob/v15.2.1/packages/eslint-plugin-template/docs/rules/accessibility-role-has-required-aria.md), [`angular-template/alt-text`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/alt-text.md), [`angular-template/button-has-type`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/button-has-type.md), [`angular-template/click-events-have-key-events`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/click-events-have-key-events.md), [`angular-template/elements-content`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/elements-content.md), [`angular-template/i18n`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/i18n.md), [`angular-template/interactive-supports-focus`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/interactive-supports-focus.md), [`angular-template/label-has-associated-control`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/label-has-associated-control.md), [`angular-template/mouse-events-have-key-events`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/mouse-events-have-key-events.md), [`angular-template/no-any`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-any.md), [`angular-template/no-autofocus`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-autofocus.md), [`angular-template/no-call-expression`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-call-expression.md), [`angular-template/no-empty-control-flow`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-empty-control-flow.md), [`angular-template/no-inline-styles`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-inline-styles.md), [`angular-template/no-non-null-assertion`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-non-null-assertion.md), [`angular-template/no-positive-tabindex`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-positive-tabindex.md), [`angular-template/prefer-control-flow`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-control-flow.md), [`angular-template/prefer-ngsrc`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-ngsrc.md), [`angular-template/require-switch-default`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/require-switch-default.md), [`angular-template/role-has-required-aria`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/role-has-required-aria.md), [`angular-template/use-track-by-function`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/use-track-by-function.md)
  - [`antfu/no-import-dist`](https://github.com/antfu/eslint-plugin-antfu/blob/HEAD/src/rules/no-import-dist.md), [`antfu/no-import-node-modules-by-path`](https://github.com/antfu/eslint-plugin-antfu/blob/HEAD/src/rules/no-import-node-modules-by-path.md), [`antfu/no-top-level-await`](https://github.com/antfu/eslint-plugin-antfu/blob/HEAD/src/rules/no-top-level-await.md), [`antfu/no-ts-export-equal`](https://github.com/antfu/eslint-plugin-antfu/blob/HEAD/src/rules/no-ts-export-equal.md)
  - [`astro/jsx-a11y/alt-text`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/alt-text), [`astro/jsx-a11y/anchor-ambiguous-text`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/anchor-ambiguous-text), [`astro/jsx-a11y/anchor-has-content`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/anchor-has-content), [`astro/jsx-a11y/anchor-is-valid`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/anchor-is-valid), [`astro/jsx-a11y/aria-activedescendant-has-tabindex`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/aria-activedescendant-has-tabindex), [`astro/jsx-a11y/click-events-have-key-events`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/click-events-have-key-events), [`astro/jsx-a11y/control-has-associated-label`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/control-has-associated-label), [`astro/jsx-a11y/heading-has-content`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/heading-has-content), [`astro/jsx-a11y/html-has-lang`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/html-has-lang), [`astro/jsx-a11y/iframe-has-title`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/iframe-has-title), [`astro/jsx-a11y/img-redundant-alt`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/img-redundant-alt), [`astro/jsx-a11y/interactive-supports-focus`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/interactive-supports-focus), [`astro/jsx-a11y/label-has-associated-control`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/label-has-associated-control), [`astro/jsx-a11y/media-has-caption`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/media-has-caption), [`astro/jsx-a11y/mouse-events-have-key-events`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/mouse-events-have-key-events), [`astro/jsx-a11y/no-access-key`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-access-key), [`astro/jsx-a11y/no-aria-hidden-on-focusable`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-aria-hidden-on-focusable), [`astro/jsx-a11y/no-autofocus`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-autofocus), [`astro/jsx-a11y/no-interactive-element-to-noninteractive-role`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-interactive-element-to-noninteractive-role), [`astro/jsx-a11y/no-noninteractive-element-interactions`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-noninteractive-element-interactions), [`astro/jsx-a11y/no-noninteractive-element-to-interactive-role`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-noninteractive-element-to-interactive-role), [`astro/jsx-a11y/no-noninteractive-tabindex`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-noninteractive-tabindex), [`astro/jsx-a11y/no-redundant-roles`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-redundant-roles), [`astro/jsx-a11y/no-static-element-interactions`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/no-static-element-interactions), [`astro/jsx-a11y/prefer-tag-over-role`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/prefer-tag-over-role), [`astro/jsx-a11y/role-has-required-aria-props`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/role-has-required-aria-props), [`astro/jsx-a11y/tabindex-no-positive`](https://ota-meshi.github.io/eslint-plugin-astro/rules/jsx-a11y/tabindex-no-positive), [`astro/no-prerender-export-outside-pages`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-prerender-export-outside-pages), [`astro/no-set-html-directive`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-set-html-directive), [`astro/no-unsafe-inline-scripts`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-unsafe-inline-scripts), [`astro/no-unused-css-selector`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-unused-css-selector), [`astro/no-unused-define-vars-in-style`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-unused-define-vars-in-style) <!-- cspell:disable-line -->
  - [`ava/failing-test-url`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/failing-test-url.md), [`ava/no-async-fn-without-await`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-async-fn-without-await.md), [`ava/no-commented-tests`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-commented-tests.md), [`ava/no-duplicate-hooks`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-duplicate-hooks.md), [`ava/no-identical-title`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-identical-title.md), [`ava/no-ignored-test-files`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-ignored-test-files.md), [`ava/no-import-test-files`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-import-test-files.md), [`ava/no-todo-test`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-todo-test.md), [`ava/no-useless-t-pass`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-useless-t-pass.md), [`ava/prefer-power-assert`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/prefer-power-assert.md), [`ava/require-assertion`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/require-assertion.md)
  - [`awscdk/construct-constructor-property`](https://awscdk-lint.dev/rules/construct-constructor-property.html), [`awscdk/no-construct-in-interface`](https://awscdk-lint.dev/rules/no-construct-in-interface.html), [`awscdk/no-construct-in-public-property-of-construct`](https://awscdk-lint.dev/rules/no-construct-in-public-property-of-construct.html), [`awscdk/no-construct-stack-suffix`](https://awscdk-lint.dev/rules/no-construct-stack-suffix.html), [`awscdk/no-import-private`](https://awscdk-lint.dev/rules/no-import-private.html), [`awscdk/no-mutable-public-property-of-construct`](https://awscdk-lint.dev/rules/no-mutable-public-property-of-construct.html), [`awscdk/no-parent-name-construct-id-match`](https://awscdk-lint.dev/rules/no-parent-name-construct-id-match.html), [`awscdk/no-unused-props`](https://awscdk-lint.dev/rules/no-unused-props.html), [`awscdk/no-variable-construct-id`](https://awscdk-lint.dev/rules/no-variable-construct-id.html), [`awscdk/pascal-case-construct-id`](https://awscdk-lint.dev/rules/pascal-case-construct-id.html), [`awscdk/prefer-grants-property`](https://awscdk-lint.dev/rules/prefer-grants-property.html), [`awscdk/prevent-construct-id-collision`](https://awscdk-lint.dev/rules/prevent-construct-id-collision.html), [`awscdk/props-name-convention`](https://awscdk-lint.dev/rules/props-name-convention.html), [`awscdk/require-jsdoc`](https://awscdk-lint.dev/rules/require-jsdoc.html), [`awscdk/require-passing-this`](https://awscdk-lint.dev/rules/require-passing-this.html), [`awscdk/require-props-default-doc`](https://awscdk-lint.dev/rules/require-props-default-doc.html)
  - [`barrel-files/avoid-barrel-files`](https://github.com/thepassle/eslint-plugin-barrel-files/blob/HEAD/docs/rules/avoid-barrel-files.md), [`barrel-files/avoid-importing-barrel-files`](https://github.com/thepassle/eslint-plugin-barrel-files/blob/HEAD/docs/rules/avoid-importing-barrel-files.md), [`barrel-files/avoid-namespace-import`](https://github.com/thepassle/eslint-plugin-barrel-files/blob/HEAD/docs/rules/avoid-namespace-import.md), [`barrel-files/avoid-re-export-all`](https://github.com/thepassle/eslint-plugin-barrel-files/blob/HEAD/docs/rules/avoid-re-export-all.md)
  - [`better-tailwindcss/enforce-logical-properties`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-logical-properties.md), [`better-tailwindcss/no-restricted-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/no-restricted-classes.md), [`better-tailwindcss/no-unknown-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/no-unknown-classes.md)
  - [`boundaries/dependencies`](https://jsboundaries.dev/docs/rules/dependencies), [`boundaries/element-types`](https://github.com/javierbrea/eslint-plugin-boundaries/blob/v7.2.0/docs/rules/element-types.md), [`boundaries/entry-point`](https://jsboundaries.dev/docs/rules/entry-point), [`boundaries/external`](https://jsboundaries.dev/docs/rules/external), [`boundaries/no-ignored`](https://jsboundaries.dev/docs/rules/no-ignored-dependencies), [`boundaries/no-ignored-dependencies`](https://jsboundaries.dev/docs/rules/no-ignored-dependencies), [`boundaries/no-private`](https://jsboundaries.dev/docs/rules/no-private), [`boundaries/no-unknown`](https://jsboundaries.dev/docs/rules/no-unknown-dependencies), [`boundaries/no-unknown-dependencies`](https://jsboundaries.dev/docs/rules/no-unknown-dependencies), [`boundaries/no-unknown-files`](https://jsboundaries.dev/docs/rules/no-unknown-files)
  - [`check-file/filename-blocklist`](https://github.com/dukeluo/eslint-plugin-check-file/blob/HEAD/docs/rules/filename-blocklist.md), [`check-file/filename-naming-convention`](https://github.com/dukeluo/eslint-plugin-check-file/blob/HEAD/docs/rules/filename-naming-convention.md), [`check-file/folder-match-with-fex`](https://github.com/dukeluo/eslint-plugin-check-file/blob/HEAD/docs/rules/folder-match-with-fex.md), [`check-file/folder-naming-convention`](https://github.com/dukeluo/eslint-plugin-check-file/blob/HEAD/docs/rules/folder-naming-convention.md), [`check-file/no-index`](https://github.com/dukeluo/eslint-plugin-check-file/blob/HEAD/docs/rules/no-index.md)
  - [`command/command`](https://github.com/antfu/eslint-plugin-command)
  - [`compat/compat`](https://github.com/amilajack/eslint-plugin-compat/blob/HEAD/docs/rules/compat.md)
  - [`cspell/spellchecker`](https://github.com/streetsidesoftware/cspell/blob/HEAD/packages/cspell-eslint-plugin/README.md)
  - [`css/font-family-fallbacks`](https://github.com/eslint/css/blob/HEAD/docs/rules/font-family-fallbacks.md), [`css/no-empty-blocks`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-empty-blocks.md), [`css/no-important`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-important.md), [`css/prefer-logical-properties`](https://github.com/eslint/css/blob/HEAD/docs/rules/prefer-logical-properties.md), [`css/relative-font-units`](https://github.com/eslint/css/blob/HEAD/docs/rules/relative-font-units.md), [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md), [`css/use-layers`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-layers.md)
  - [`cssicorn/no-disabled-pinch-zoom`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-disabled-pinch-zoom.md), [`cssicorn/no-duplicate-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-properties.md), [`cssicorn/no-duplicate-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-selectors.md), [`cssicorn/no-layout-animations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-layout-animations.md), [`cssicorn/no-unknown-animations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-animations.md), [`cssicorn/no-unknown-pseudo-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-pseudo-selectors.md), [`cssicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-explicit-viewport-units.md), [`cssicorn/prefer-light-dark`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-light-dark.md), [`cssicorn/prefer-relative-colors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-relative-colors.md), [`cssicorn/require-prefers-reduced-motion`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/require-prefers-reduced-motion.md), [`cssicorn/require-selector-scope`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/require-selector-scope.md)
  - [`cypress/assertion-before-screenshot`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/assertion-before-screenshot.md), [`cypress/no-debug`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/no-debug.md), [`cypress/no-force`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/no-force.md), [`cypress/no-pause`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/no-pause.md), [`cypress/require-data-selectors`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/require-data-selectors.md)
  - [`depend/ban-dependencies`](https://github.com/es-tooling/eslint-plugin-depend/blob/HEAD/docs/rules/ban-dependencies.md)
  - [`docusaurus/no-html-links`](https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/no-html-links), [`docusaurus/no-untranslated-text`](https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/no-untranslated-text), [`docusaurus/prefer-docusaurus-heading`](https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/prefer-docusaurus-heading)
  - [`e18e/ban-dependencies`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/no-delete-property`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/no-indexof-equality`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/no-spread-in-reduce`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-array-from-map`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-charcode-at-in-loop`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-get-or-insert`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-includes-over-regex-test`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-inline-equality`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-regex-test`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-slice-over-split-index`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-static-collator`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-string-fromcharcode`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-throw-if-no-entry`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md), [`e18e/prefer-timer-args`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md) <!-- cspell:disable-line -->
  - [`ember/classic-decorator-hooks`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/classic-decorator-hooks.md), [`ember/classic-decorator-no-classic-methods`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/classic-decorator-no-classic-methods.md), [`ember/jquery-ember-run`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/jquery-ember-run.md), [`ember/no-actions-hash`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-actions-hash.md), [`ember/no-at-ember-render-modifiers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-at-ember-render-modifiers.md), [`ember/no-builtin-form-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-builtin-form-components.md), [`ember/no-classic-classes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-classic-classes.md), [`ember/no-classic-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-classic-components.md), [`ember/no-component-lifecycle-hooks`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-component-lifecycle-hooks.md), [`ember/no-computed-properties-in-native-classes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-computed-properties-in-native-classes.md), [`ember/no-controller-access-in-routes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-controller-access-in-routes.md), [`ember/no-controllers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-controllers.md), [`ember/no-empty-glimmer-component-classes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-empty-glimmer-component-classes.md), [`ember/no-get`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-get.md), [`ember/no-global-jquery`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-global-jquery.md), [`ember/no-html-safe`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-html-safe.md), [`ember/no-jquery`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-jquery.md), [`ember/no-legacy-computed`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-legacy-computed.md), [`ember/no-legacy-helper-imports`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-legacy-helper-imports.md), [`ember/no-mixins`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-mixins.md), [`ember/no-modifier-without-element-usage`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-modifier-without-element-usage.md), [`ember/no-new-mixins`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-new-mixins.md), [`ember/no-on-calls-in-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-on-calls-in-components.md), [`ember/no-pause-test`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-pause-test.md), [`ember/no-proxies`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-proxies.md), [`ember/no-replace-test-comments`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-replace-test-comments.md), [`ember/no-restricted-property-modifications`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-restricted-property-modifications.md), [`ember/no-restricted-service-injections`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-restricted-service-injections.md), [`ember/no-runloop`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-runloop.md), [`ember/no-test-import-export`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-test-import-export.md), [`ember/no-test-support-import`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-test-support-import.md), [`ember/no-tracked-built-ins`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-tracked-built-ins.md), [`ember/no-unused-services`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-unused-services.md), [`ember/prefer-ember-test-helpers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/prefer-ember-test-helpers.md), [`ember/require-fetch-import`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/require-fetch-import.md), [`ember/require-tagless-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/require-tagless-components.md), [`ember/template-link-href-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-link-href-attributes.md), [`ember/template-link-rel-noopener`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-link-rel-noopener.md), [`ember/template-no-accesskey-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-accesskey-attribute.md), [`ember/template-no-at-ember-render-modifiers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-at-ember-render-modifiers.md), [`ember/template-no-autofocus-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-autofocus-attribute.md), [`ember/template-no-bare-strings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-bare-strings.md), [`ember/template-no-builtin-form-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-builtin-form-components.md), [`ember/template-no-duplicate-landmark-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-duplicate-landmark-elements.md), [`ember/template-no-element-event-actions`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-element-event-actions.md), [`ember/template-no-empty-headings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-empty-headings.md), [`ember/template-no-forbidden-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-forbidden-elements.md), [`ember/template-no-implicit-this`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-implicit-this.md), [`ember/template-no-inline-event-handlers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-inline-event-handlers.md), [`ember/template-no-inline-styles`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-inline-styles.md), [`ember/template-no-invalid-interactive`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-interactive.md), [`ember/template-no-invalid-link-text`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-link-text.md), [`ember/template-no-invalid-link-title`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-link-title.md), [`ember/template-no-log`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-log.md), [`ember/template-no-model-argument-in-route-templates`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-model-argument-in-route-templates.md), [`ember/template-no-mut-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-mut-helper.md), [`ember/template-no-nested-landmark`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-nested-landmark.md), [`ember/template-no-outlet-outside-routes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-outlet-outside-routes.md), [`ember/template-no-pointer-down-event-binding`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-pointer-down-event-binding.md), [`ember/template-no-positive-tabindex`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-positive-tabindex.md), [`ember/template-no-redundant-role`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-redundant-role.md), [`ember/template-no-restricted-invocations`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-restricted-invocations.md), [`ember/template-no-route-action`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-route-action.md), [`ember/template-no-template-lint-directives`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-template-lint-directives.md), [`ember/template-no-this-in-template-only-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-this-in-template-only-components.md), [`ember/template-no-triple-curlies`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-triple-curlies.md), [`ember/template-no-unavailable-this`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unavailable-this.md), [`ember/template-no-unused-block-params`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unused-block-params.md), [`ember/template-no-whitespace-for-layout`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-whitespace-for-layout.md), [`ember/template-no-whitespace-within-word`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-whitespace-within-word.md), [`ember/template-no-yield-only`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-yield-only.md), [`ember/template-require-aria-activedescendant-tabindex`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-aria-activedescendant-tabindex.md), [`ember/template-require-button-type`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-button-type.md), [`ember/template-require-context-role`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-context-role.md), [`ember/template-require-each-key`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-each-key.md), [`ember/template-require-form-method`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-form-method.md), [`ember/template-require-iframe-src-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-iframe-src-attribute.md), [`ember/template-require-iframe-title`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-iframe-title.md), [`ember/template-require-input-label`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-input-label.md), [`ember/template-require-lang-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-lang-attribute.md), [`ember/template-require-mandatory-role-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-mandatory-role-attributes.md), [`ember/template-require-media-caption`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-media-caption.md), [`ember/template-require-presentational-children`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-presentational-children.md), [`ember/template-require-valid-alt-text`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-valid-alt-text.md), [`ember/template-require-valid-form-groups`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-valid-form-groups.md), [`ember/template-style-concatenation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-style-concatenation.md), [`ember/template-table-groups`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-table-groups.md), [`ember/use-ember-get-and-set`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/use-ember-get-and-set.md) <!-- cspell:disable-line -->
  - [`erasable-syntax-only/enums`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/enums.md), [`erasable-syntax-only/export-aliases`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/export-aliases.md), [`erasable-syntax-only/import-aliases`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/import-aliases.md), [`erasable-syntax-only/namespaces`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/namespaces.md), [`erasable-syntax-only/parameter-properties`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/parameter-properties.md)
  - [`es/no-accessor-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-accessor-properties.html), [`es/no-arbitrary-module-namespace-names`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-arbitrary-module-namespace-names.html), [`es/no-array-from`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-from.html), [`es/no-array-fromasync`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-fromasync.html), [`es/no-array-isarray`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-isarray.html), [`es/no-array-of`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-of.html), [`es/no-array-prototype-at`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-at.html), [`es/no-array-prototype-copywithin`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-copywithin.html), [`es/no-array-prototype-entries`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-entries.html), [`es/no-array-prototype-every`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-every.html), [`es/no-array-prototype-fill`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-fill.html), [`es/no-array-prototype-filter`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-filter.html), [`es/no-array-prototype-find`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-find.html), [`es/no-array-prototype-findindex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-findindex.html), [`es/no-array-prototype-findlast-findlastindex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-findlast-findlastindex.html), [`es/no-array-prototype-flat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-flat.html), [`es/no-array-prototype-foreach`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-foreach.html), [`es/no-array-prototype-includes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-includes.html), [`es/no-array-prototype-indexof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-indexof.html), [`es/no-array-prototype-keys`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-keys.html), [`es/no-array-prototype-lastindexof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-lastindexof.html), [`es/no-array-prototype-map`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-map.html), [`es/no-array-prototype-reduce`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-reduce.html), [`es/no-array-prototype-reduceright`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-reduceright.html), [`es/no-array-prototype-some`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-some.html), [`es/no-array-prototype-toreversed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-toreversed.html), [`es/no-array-prototype-tosorted`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-tosorted.html), [`es/no-array-prototype-tospliced`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-tospliced.html), [`es/no-array-prototype-values`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-values.html), [`es/no-array-prototype-with`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-prototype-with.html), [`es/no-array-string-prototype-at`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-string-prototype-at.html), [`es/no-arraybuffer-prototype-transfer`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-arraybuffer-prototype-transfer.html), [`es/no-arrow-functions`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-arrow-functions.html), [`es/no-async-functions`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-async-functions.html), [`es/no-async-iteration`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-async-iteration.html), [`es/no-asyncdisposablestack`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-asyncdisposablestack.html), [`es/no-atomics`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-atomics.html), [`es/no-atomics-pause`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-atomics-pause.html), [`es/no-atomics-waitasync`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-atomics-waitasync.html), [`es/no-bigint`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-bigint.html), [`es/no-binary-numeric-literals`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-binary-numeric-literals.html), [`es/no-block-scoped-functions`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-block-scoped-functions.html), [`es/no-block-scoped-variables`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-block-scoped-variables.html), [`es/no-class-fields`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-fields.html), [`es/no-class-instance-fields`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-instance-fields.html), [`es/no-class-private-fields`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-private-fields.html), [`es/no-class-private-methods`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-private-methods.html), [`es/no-class-static-block`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-static-block.html), [`es/no-class-static-fields`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-class-static-fields.html), [`es/no-classes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-classes.html), [`es/no-computed-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-computed-properties.html), [`es/no-dataview-prototype-getfloat16-setfloat16`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-dataview-prototype-getfloat16-setfloat16.html), [`es/no-date-now`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-date-now.html), [`es/no-date-prototype-totemporalinstant`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-date-prototype-totemporalinstant.html), [`es/no-default-parameters`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-default-parameters.html), [`es/no-destructuring`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-destructuring.html), [`es/no-disposablestack`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-disposablestack.html), [`es/no-dynamic-import`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-dynamic-import.html), [`es/no-dynamic-import-options`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-dynamic-import-options.html), [`es/no-error-cause`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-error-cause.html), [`es/no-error-iserror`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-error-iserror.html), [`es/no-exponential-operators`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-exponential-operators.html), [`es/no-export-ns-from`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-export-ns-from.html), [`es/no-float16array`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-float16array.html), [`es/no-for-of-loops`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-for-of-loops.html), [`es/no-function-prototype-bind`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-function-prototype-bind.html), [`es/no-generators`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-generators.html), [`es/no-global-this`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-global-this.html), [`es/no-hashbang`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-hashbang.html), [`es/no-import-attributes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-import-attributes.html), [`es/no-import-meta`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-import-meta.html), [`es/no-intl-datetimeformat-prototype-formatrange`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-datetimeformat-prototype-formatrange.html), [`es/no-intl-datetimeformat-prototype-formattoparts`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-datetimeformat-prototype-formattoparts.html), [`es/no-intl-displaynames`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-displaynames.html), [`es/no-intl-durationformat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-durationformat.html), [`es/no-intl-getcanonicallocales`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-getcanonicallocales.html), [`es/no-intl-listformat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-listformat.html), [`es/no-intl-locale`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale.html), [`es/no-intl-locale-prototype-firstdayofweek`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-firstdayofweek.html), [`es/no-intl-locale-prototype-getcalendars`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getcalendars.html), [`es/no-intl-locale-prototype-getcollations`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getcollations.html), [`es/no-intl-locale-prototype-gethourcycles`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gethourcycles.html), [`es/no-intl-locale-prototype-getnumberingsystems`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getnumberingsystems.html), [`es/no-intl-locale-prototype-gettextinfo`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gettextinfo.html), [`es/no-intl-locale-prototype-gettimezones`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gettimezones.html), [`es/no-intl-locale-prototype-getweekinfo`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getweekinfo.html), [`es/no-intl-numberformat-prototype-formatrange`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-numberformat-prototype-formatrange.html), [`es/no-intl-numberformat-prototype-formatrangetoparts`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-numberformat-prototype-formatrangetoparts.html), [`es/no-intl-numberformat-prototype-formattoparts`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-numberformat-prototype-formattoparts.html), [`es/no-intl-pluralrules`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-pluralrules.html), [`es/no-intl-pluralrules-prototype-selectrange`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-pluralrules-prototype-selectrange.html), [`es/no-intl-relativetimeformat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-relativetimeformat.html), [`es/no-intl-segmenter`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-segmenter.html), [`es/no-intl-supportedvaluesof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-supportedvaluesof.html), [`es/no-iterator`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator.html), [`es/no-iterator-concat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-concat.html), [`es/no-iterator-prototype-chunks`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-chunks.html), [`es/no-iterator-prototype-drop`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-drop.html), [`es/no-iterator-prototype-every`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-every.html), [`es/no-iterator-prototype-filter`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-filter.html), [`es/no-iterator-prototype-find`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-find.html), [`es/no-iterator-prototype-flatmap`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-flatmap.html), [`es/no-iterator-prototype-foreach`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-foreach.html), [`es/no-iterator-prototype-includes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-includes.html), [`es/no-iterator-prototype-join`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-join.html), [`es/no-iterator-prototype-map`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-map.html), [`es/no-iterator-prototype-reduce`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-reduce.html), [`es/no-iterator-prototype-some`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-some.html), [`es/no-iterator-prototype-take`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-take.html), [`es/no-iterator-prototype-toarray`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-toarray.html), [`es/no-iterator-prototype-windows`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-prototype-windows.html), [`es/no-iterator-zip`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-zip.html), [`es/no-iterator-zipkeyed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-zipkeyed.html), [`es/no-json`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json.html), [`es/no-json-israwjson`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json-israwjson.html), [`es/no-json-modules`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json-modules.html), [`es/no-json-parse-reviver-context-parameter`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json-parse-reviver-context-parameter.html), [`es/no-json-rawjson`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json-rawjson.html), [`es/no-json-superset`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-json-superset.html), [`es/no-keyword-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-keyword-properties.html), [`es/no-logical-assignment-operators`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-logical-assignment-operators.html), [`es/no-malformed-template-literals`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-malformed-template-literals.html), [`es/no-map`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map.html), [`es/no-map-groupby`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map-groupby.html), [`es/no-map-prototype-getorinsert`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map-prototype-getorinsert.html), [`es/no-map-prototype-getorinsertcomputed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map-prototype-getorinsertcomputed.html), [`es/no-math-acosh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-acosh.html), [`es/no-math-asinh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-asinh.html), [`es/no-math-atanh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-atanh.html), [`es/no-math-cbrt`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-cbrt.html), [`es/no-math-clz32`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-clz32.html), [`es/no-math-cosh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-cosh.html), [`es/no-math-expm1`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-expm1.html), [`es/no-math-f16round`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-f16round.html), [`es/no-math-fround`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-fround.html), [`es/no-math-hypot`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-hypot.html), [`es/no-math-imul`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-imul.html), [`es/no-math-log10`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-log10.html), [`es/no-math-log1p`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-log1p.html), [`es/no-math-log2`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-log2.html), [`es/no-math-sign`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-sign.html), [`es/no-math-sinh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-sinh.html), [`es/no-math-sumprecise`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-sumprecise.html), [`es/no-math-tanh`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-tanh.html), [`es/no-math-trunc`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-trunc.html), [`es/no-modules`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-modules.html), [`es/no-new-target`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-new-target.html), [`es/no-nonstandard-array-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-array-properties.html), [`es/no-nonstandard-array-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-array-prototype-properties.html), [`es/no-nonstandard-arraybuffer-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-arraybuffer-properties.html), [`es/no-nonstandard-arraybuffer-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-arraybuffer-prototype-properties.html), [`es/no-nonstandard-asyncdisposablestack-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-asyncdisposablestack-properties.html), [`es/no-nonstandard-asyncdisposablestack-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-asyncdisposablestack-prototype-properties.html), [`es/no-nonstandard-atomics-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-atomics-properties.html), [`es/no-nonstandard-bigint-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-bigint-properties.html), [`es/no-nonstandard-bigint-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-bigint-prototype-properties.html), [`es/no-nonstandard-boolean-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-boolean-properties.html), [`es/no-nonstandard-boolean-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-boolean-prototype-properties.html), [`es/no-nonstandard-dataview-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-dataview-properties.html), [`es/no-nonstandard-dataview-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-dataview-prototype-properties.html), [`es/no-nonstandard-date-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-date-properties.html), [`es/no-nonstandard-date-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-date-prototype-properties.html), [`es/no-nonstandard-disposablestack-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-disposablestack-properties.html), [`es/no-nonstandard-disposablestack-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-disposablestack-prototype-properties.html), [`es/no-nonstandard-error-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-error-properties.html), [`es/no-nonstandard-finalizationregistry-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-finalizationregistry-properties.html), [`es/no-nonstandard-finalizationregistry-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-finalizationregistry-prototype-properties.html), [`es/no-nonstandard-function-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-function-properties.html), [`es/no-nonstandard-intl-collator-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-collator-properties.html), [`es/no-nonstandard-intl-collator-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-collator-prototype-properties.html), [`es/no-nonstandard-intl-datetimeformat-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-datetimeformat-properties.html), [`es/no-nonstandard-intl-datetimeformat-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-datetimeformat-prototype-properties.html), [`es/no-nonstandard-intl-displaynames-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-displaynames-properties.html), [`es/no-nonstandard-intl-displaynames-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-displaynames-prototype-properties.html), [`es/no-nonstandard-intl-durationformat-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-durationformat-properties.html), [`es/no-nonstandard-intl-durationformat-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-durationformat-prototype-properties.html), [`es/no-nonstandard-intl-listformat-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-listformat-properties.html), [`es/no-nonstandard-intl-listformat-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-listformat-prototype-properties.html), [`es/no-nonstandard-intl-locale-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-locale-properties.html), [`es/no-nonstandard-intl-locale-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-locale-prototype-properties.html), [`es/no-nonstandard-intl-numberformat-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-numberformat-properties.html), [`es/no-nonstandard-intl-numberformat-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-numberformat-prototype-properties.html), [`es/no-nonstandard-intl-pluralrules-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-pluralrules-properties.html), [`es/no-nonstandard-intl-pluralrules-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-pluralrules-prototype-properties.html), [`es/no-nonstandard-intl-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-properties.html), [`es/no-nonstandard-intl-relativetimeformat-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-relativetimeformat-properties.html), [`es/no-nonstandard-intl-relativetimeformat-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-relativetimeformat-prototype-properties.html), [`es/no-nonstandard-intl-segmenter-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-segmenter-properties.html), [`es/no-nonstandard-intl-segmenter-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-intl-segmenter-prototype-properties.html), [`es/no-nonstandard-iterator-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-iterator-properties.html), [`es/no-nonstandard-iterator-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-iterator-prototype-properties.html), [`es/no-nonstandard-json-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-json-properties.html), [`es/no-nonstandard-map-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-map-properties.html), [`es/no-nonstandard-map-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-map-prototype-properties.html), [`es/no-nonstandard-math-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-math-properties.html), [`es/no-nonstandard-number-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-number-properties.html), [`es/no-nonstandard-number-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-number-prototype-properties.html), [`es/no-nonstandard-object-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-object-properties.html), [`es/no-nonstandard-promise-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-promise-properties.html), [`es/no-nonstandard-promise-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-promise-prototype-properties.html), [`es/no-nonstandard-proxy-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-proxy-properties.html), [`es/no-nonstandard-reflect-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-reflect-properties.html), [`es/no-nonstandard-regexp-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-regexp-properties.html), [`es/no-nonstandard-regexp-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-regexp-prototype-properties.html), [`es/no-nonstandard-set-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-set-properties.html), [`es/no-nonstandard-set-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-set-prototype-properties.html), [`es/no-nonstandard-sharedarraybuffer-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-sharedarraybuffer-properties.html), [`es/no-nonstandard-sharedarraybuffer-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-sharedarraybuffer-prototype-properties.html), [`es/no-nonstandard-string-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-string-properties.html), [`es/no-nonstandard-string-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-string-prototype-properties.html), [`es/no-nonstandard-symbol-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-symbol-properties.html), [`es/no-nonstandard-symbol-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-symbol-prototype-properties.html), [`es/no-nonstandard-temporal-duration-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-duration-properties.html), [`es/no-nonstandard-temporal-duration-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-duration-prototype-properties.html), [`es/no-nonstandard-temporal-instant-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-instant-properties.html), [`es/no-nonstandard-temporal-instant-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-instant-prototype-properties.html), [`es/no-nonstandard-temporal-now-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-now-properties.html), [`es/no-nonstandard-temporal-plaindate-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindate-properties.html), [`es/no-nonstandard-temporal-plaindate-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindate-prototype-properties.html), [`es/no-nonstandard-temporal-plaindatetime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindatetime-properties.html), [`es/no-nonstandard-temporal-plaindatetime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindatetime-prototype-properties.html), [`es/no-nonstandard-temporal-plainmonthday-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainmonthday-properties.html), [`es/no-nonstandard-temporal-plainmonthday-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainmonthday-prototype-properties.html), [`es/no-nonstandard-temporal-plaintime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaintime-properties.html), [`es/no-nonstandard-temporal-plaintime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaintime-prototype-properties.html), [`es/no-nonstandard-temporal-plainyearmonth-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainyearmonth-properties.html), [`es/no-nonstandard-temporal-plainyearmonth-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainyearmonth-prototype-properties.html), [`es/no-nonstandard-temporal-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-properties.html), [`es/no-nonstandard-temporal-zoneddatetime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-zoneddatetime-properties.html), [`es/no-nonstandard-temporal-zoneddatetime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-zoneddatetime-prototype-properties.html), [`es/no-nonstandard-typed-array-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-typed-array-properties.html), [`es/no-nonstandard-typed-array-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-typed-array-prototype-properties.html), [`es/no-nonstandard-weakmap-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakmap-properties.html), [`es/no-nonstandard-weakmap-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakmap-prototype-properties.html), [`es/no-nonstandard-weakref-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakref-properties.html), [`es/no-nonstandard-weakref-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakref-prototype-properties.html), [`es/no-nonstandard-weakset-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakset-properties.html), [`es/no-nonstandard-weakset-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-weakset-prototype-properties.html), [`es/no-nullish-coalescing-operators`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nullish-coalescing-operators.html), [`es/no-number-epsilon`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-epsilon.html), [`es/no-number-isfinite`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-isfinite.html), [`es/no-number-isinteger`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-isinteger.html), [`es/no-number-isnan`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-isnan.html), [`es/no-number-issafeinteger`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-issafeinteger.html), [`es/no-number-maxsafeinteger`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-maxsafeinteger.html), [`es/no-number-minsafeinteger`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-minsafeinteger.html), [`es/no-number-parsefloat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-parsefloat.html), [`es/no-number-parseint`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-number-parseint.html), [`es/no-numeric-separators`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-numeric-separators.html), [`es/no-object-assign`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-assign.html), [`es/no-object-create`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-create.html), [`es/no-object-defineproperties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-defineproperties.html), [`es/no-object-defineproperty`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-defineproperty.html), [`es/no-object-entries`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-entries.html), [`es/no-object-freeze`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-freeze.html), [`es/no-object-fromentries`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-fromentries.html), [`es/no-object-getownpropertydescriptor`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-getownpropertydescriptor.html), [`es/no-object-getownpropertydescriptors`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-getownpropertydescriptors.html), [`es/no-object-getownpropertynames`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-getownpropertynames.html), [`es/no-object-getownpropertysymbols`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-getownpropertysymbols.html), [`es/no-object-getprototypeof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-getprototypeof.html), [`es/no-object-groupby`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-groupby.html), [`es/no-object-hasown`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-hasown.html), [`es/no-object-is`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-is.html), [`es/no-object-isextensible`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-isextensible.html), [`es/no-object-isfrozen`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-isfrozen.html), [`es/no-object-issealed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-issealed.html), [`es/no-object-keys`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-keys.html), [`es/no-object-map-groupby`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-map-groupby.html), [`es/no-object-preventextensions`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-preventextensions.html), [`es/no-object-seal`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-seal.html), [`es/no-object-setprototypeof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-setprototypeof.html), [`es/no-object-super-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-super-properties.html), [`es/no-object-values`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-object-values.html), [`es/no-octal-numeric-literals`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-octal-numeric-literals.html), [`es/no-optional-catch-binding`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-optional-catch-binding.html), [`es/no-optional-chaining`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-optional-chaining.html), [`es/no-private-in`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-private-in.html), [`es/no-promise`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise.html), [`es/no-promise-all-settled`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise-all-settled.html), [`es/no-promise-any`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise-any.html), [`es/no-promise-prototype-finally`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise-prototype-finally.html), [`es/no-promise-try`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise-try.html), [`es/no-promise-withresolvers`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-promise-withresolvers.html), [`es/no-property-shorthands`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-property-shorthands.html), [`es/no-proxy`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-proxy.html), [`es/no-reflect`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-reflect.html), [`es/no-regexp-d-flag`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-d-flag.html), [`es/no-regexp-duplicate-named-capturing-groups`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-duplicate-named-capturing-groups.html), [`es/no-regexp-escape`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-escape.html), [`es/no-regexp-lookbehind-assertions`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-lookbehind-assertions.html), [`es/no-regexp-modifiers`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-modifiers.html), [`es/no-regexp-named-capture-groups`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-named-capture-groups.html), [`es/no-regexp-prototype-flags`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-prototype-flags.html), [`es/no-regexp-s-flag`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-s-flag.html), [`es/no-regexp-u-flag`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-u-flag.html), [`es/no-regexp-unicode-property-escapes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes.html), [`es/no-regexp-unicode-property-escapes-2019`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes-2019.html), [`es/no-regexp-unicode-property-escapes-2020`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes-2020.html), [`es/no-regexp-unicode-property-escapes-2021`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes-2021.html), [`es/no-regexp-unicode-property-escapes-2022`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes-2022.html), [`es/no-regexp-unicode-property-escapes-2023`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-unicode-property-escapes-2023.html), [`es/no-regexp-v-flag`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-v-flag.html), [`es/no-regexp-y-flag`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-regexp-y-flag.html), [`es/no-resizable-and-growable-arraybuffers`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-resizable-and-growable-arraybuffers.html), [`es/no-rest-parameters`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-rest-parameters.html), [`es/no-rest-spread-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-rest-spread-properties.html), [`es/no-set`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set.html), [`es/no-set-prototype-difference`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-difference.html), [`es/no-set-prototype-intersection`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-intersection.html), [`es/no-set-prototype-isdisjointfrom`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-isdisjointfrom.html), [`es/no-set-prototype-issubsetof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-issubsetof.html), [`es/no-set-prototype-issupersetof`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-issupersetof.html), [`es/no-set-prototype-symmetricdifference`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-symmetricdifference.html), [`es/no-set-prototype-union`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-set-prototype-union.html), [`es/no-shared-array-buffer`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-shared-array-buffer.html), [`es/no-spread-elements`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-spread-elements.html), [`es/no-string-fromcodepoint`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-fromcodepoint.html), [`es/no-string-prototype-at`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-at.html), [`es/no-string-prototype-codepointat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-codepointat.html), [`es/no-string-prototype-endswith`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-endswith.html), [`es/no-string-prototype-includes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-includes.html), [`es/no-string-prototype-iswellformed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-iswellformed.html), [`es/no-string-prototype-iswellformed-towellformed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-iswellformed-towellformed.html), [`es/no-string-prototype-matchall`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-matchall.html), [`es/no-string-prototype-normalize`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-normalize.html), [`es/no-string-prototype-padstart-padend`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-padstart-padend.html), [`es/no-string-prototype-repeat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-repeat.html), [`es/no-string-prototype-replaceall`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-replaceall.html), [`es/no-string-prototype-startswith`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-startswith.html), [`es/no-string-prototype-towellformed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-towellformed.html), [`es/no-string-prototype-trim`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-trim.html), [`es/no-string-prototype-trimstart-trimend`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-prototype-trimstart-trimend.html), [`es/no-string-raw`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-string-raw.html), [`es/no-subclassing-builtins`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-subclassing-builtins.html), [`es/no-suppressederror`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-suppressederror.html), [`es/no-symbol`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol.html), [`es/no-symbol-asyncdispose`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-asyncdispose.html), [`es/no-symbol-dispose`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-dispose.html), [`es/no-symbol-matchall`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-matchall.html), [`es/no-symbol-prototype-description`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-prototype-description.html), [`es/no-template-literals`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-template-literals.html), [`es/no-temporal`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-temporal.html), [`es/no-top-level-await`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-top-level-await.html), [`es/no-trailing-commas`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-trailing-commas.html), [`es/no-trailing-dynamic-import-commas`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-trailing-dynamic-import-commas.html), [`es/no-trailing-function-commas`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-trailing-function-commas.html), [`es/no-typed-arrays`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-typed-arrays.html), [`es/no-uint8array-frombase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-frombase64.html), [`es/no-uint8array-fromhex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-fromhex.html), [`es/no-uint8array-prototype-setfrombase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-setfrombase64.html), [`es/no-uint8array-prototype-setfromhex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-setfromhex.html), [`es/no-uint8array-prototype-tobase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-tobase64.html), [`es/no-uint8array-prototype-tohex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-tohex.html), [`es/no-unicode-codepoint-escapes`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-unicode-codepoint-escapes.html), [`es/no-using-declarations`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-using-declarations.html), [`es/no-weak-map`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weak-map.html), [`es/no-weak-set`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weak-set.html), [`es/no-weakmap-prototype-getorinsert`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weakmap-prototype-getorinsert.html), [`es/no-weakmap-prototype-getorinsertcomputed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weakmap-prototype-getorinsertcomputed.html), [`es/no-weakrefs`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weakrefs.html) <!-- cspell:disable-line -->
  - [`eslint-comments/disable-enable-pair`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/disable-enable-pair.html), [`eslint-comments/no-restricted-disable`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-restricted-disable.html), [`eslint-comments/no-unused-disable`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-unused-disable.html), [`eslint-comments/no-use`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-use.html), [`eslint-comments/require-description`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html)
  - [`eslint-plugin/no-unused-message-ids`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-unused-message-ids.md), [`eslint-plugin/require-meta-default-options`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-default-options.md), [`eslint-plugin/require-meta-docs-description`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-description.md), [`eslint-plugin/require-meta-docs-recommended`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-recommended.md), [`eslint-plugin/require-meta-docs-url`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-docs-url.md), [`eslint-plugin/require-meta-languages`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-languages.md), [`eslint-plugin/require-meta-schema`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-schema.md), [`eslint-plugin/require-meta-schema-description`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-schema-description.md), [`eslint-plugin/require-meta-type`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-type.md), [`eslint-plugin/require-test-error-positions`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-test-error-positions.md), [`eslint-plugin/unique-test-case-names`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/unique-test-case-names.md)
  - [`eslint-react/dom-no-dangerously-set-innerhtml`](https://eslint-react.xyz/docs/rules/dom-no-dangerously-set-innerhtml), [`eslint-react/dom-no-flush-sync`](https://eslint-react.xyz/docs/rules/dom-no-flush-sync), [`eslint-react/dom-no-missing-button-type`](https://eslint-react.xyz/docs/rules/dom-no-missing-button-type), [`eslint-react/dom-no-missing-iframe-sandbox`](https://eslint-react.xyz/docs/rules/dom-no-missing-iframe-sandbox), [`eslint-react/dom-no-unsafe-target-blank`](https://eslint-react.xyz/docs/rules/dom-no-unsafe-target-blank), [`eslint-react/jsx-no-key-after-spread`](https://eslint-react.xyz/docs/rules/jsx-no-key-after-spread), [`eslint-react/no-context-provider`](https://eslint-react.xyz/docs/rules/no-context-provider), [`eslint-react/no-forward-ref`](https://eslint-react.xyz/docs/rules/no-forward-ref), [`eslint-react/no-implicit-children`](https://eslint-react.xyz/docs/rules/no-implicit-children), [`eslint-react/no-implicit-key`](https://eslint-react.xyz/docs/rules/no-implicit-key), [`eslint-react/no-implicit-ref`](https://eslint-react.xyz/docs/rules/no-implicit-ref), [`eslint-react/no-leaked-conditional-rendering`](https://eslint-react.xyz/docs/rules/no-leaked-conditional-rendering), [`eslint-react/no-missing-component-display-name`](https://eslint-react.xyz/docs/rules/no-missing-component-display-name), [`eslint-react/no-missing-context-display-name`](https://eslint-react.xyz/docs/rules/no-missing-context-display-name), [`eslint-react/no-unstable-context-value`](https://eslint-react.xyz/docs/rules/no-unstable-context-value), [`eslint-react/no-unstable-default-props`](https://eslint-react.xyz/docs/rules/no-unstable-default-props), [`eslint-react/no-unused-class-component-members`](https://eslint-react.xyz/docs/rules/no-unused-class-component-members), [`eslint-react/no-unused-props`](https://eslint-react.xyz/docs/rules/no-unused-props), [`eslint-react/no-unused-state`](https://eslint-react.xyz/docs/rules/no-unused-state), [`eslint-react/no-use-context`](https://eslint-react.xyz/docs/rules/no-use-context), [`eslint-react/rules-of-hooks`](https://eslint-react.xyz/docs/rules/rules-of-hooks), [`eslint-react/x-no-context-provider`](https://eslint-react.xyz/docs/rules/no-context-provider), [`eslint-react/x-no-forward-ref`](https://eslint-react.xyz/docs/rules/no-forward-ref), [`eslint-react/x-no-implicit-children`](https://eslint-react.xyz/docs/rules/no-implicit-children), [`eslint-react/x-no-implicit-key`](https://eslint-react.xyz/docs/rules/no-implicit-key), [`eslint-react/x-no-implicit-ref`](https://eslint-react.xyz/docs/rules/no-implicit-ref), [`eslint-react/x-no-leaked-conditional-rendering`](https://eslint-react.xyz/docs/rules/no-leaked-conditional-rendering), [`eslint-react/x-no-missing-component-display-name`](https://eslint-react.xyz/docs/rules/no-missing-component-display-name), [`eslint-react/x-no-missing-context-display-name`](https://eslint-react.xyz/docs/rules/no-missing-context-display-name), [`eslint-react/x-no-unstable-context-value`](https://eslint-react.xyz/docs/rules/no-unstable-context-value), [`eslint-react/x-no-unstable-default-props`](https://eslint-react.xyz/docs/rules/no-unstable-default-props), [`eslint-react/x-no-unused-class-component-members`](https://eslint-react.xyz/docs/rules/no-unused-class-component-members), [`eslint-react/x-no-unused-props`](https://eslint-react.xyz/docs/rules/no-unused-props), [`eslint-react/x-no-unused-state`](https://eslint-react.xyz/docs/rules/no-unused-state), [`eslint-react/x-no-use-context`](https://eslint-react.xyz/docs/rules/no-use-context), [`eslint-react/x-rules-of-hooks`](https://eslint-react.xyz/docs/rules/rules-of-hooks)
  - [`expect-type/expect`](https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type/blob/HEAD/docs/rules/expect.md)
  - [`expo/no-dynamic-env-var`](https://github.com/expo/expo/blob/HEAD/packages/eslint-plugin-expo/docs/rules/no-dynamic-env-var.md), [`expo/no-env-var-destructuring`](https://github.com/expo/expo/blob/HEAD/packages/eslint-plugin-expo/docs/rules/no-env-var-destructuring.md)
  - [`formatjs/blocklist-elements`](https://formatjs.github.io/docs/tooling/linter/#blocklist-elements), [`formatjs/enforce-default-message`](https://formatjs.github.io/docs/tooling/linter/#enforce-default-message), [`formatjs/enforce-description`](https://formatjs.github.io/docs/tooling/linter/#enforce-description), [`formatjs/enforce-id`](https://formatjs.github.io/docs/tooling/linter/#enforce-id), [`formatjs/no-emoji`](https://formatjs.github.io/docs/tooling/linter/#no-emoji), [`formatjs/no-id`](https://formatjs.github.io/docs/tooling/linter/#no-id), [`formatjs/no-literal-string-in-jsx`](https://formatjs.github.io/docs/tooling/linter/#no-literal-string-in-jsx), [`formatjs/no-literal-string-in-object`](https://formatjs.github.io/docs/tooling/linter/#no-literal-string-in-object), [`formatjs/no-multiple-plurals`](https://formatjs.github.io/docs/tooling/linter/#no-multiple-plurals), [`formatjs/no-offset`](https://formatjs.github.io/docs/tooling/linter/#no-offset)
  - [`functional/functional-parameters`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/functional-parameters.md), [`functional/immutable-data`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/immutable-data.md), [`functional/no-class-inheritance`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-class-inheritance.md), [`functional/no-classes`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-classes.md), [`functional/no-conditional-statements`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-conditional-statements.md), [`functional/no-expression-statements`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-expression-statements.md), [`functional/no-let`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-let.md), [`functional/no-loop-statements`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-loop-statements.md), [`functional/no-mixed-types`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-mixed-types.md), [`functional/no-promise-reject`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-promise-reject.md), [`functional/no-return-void`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-return-void.md), [`functional/no-this-expressions`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-this-expressions.md), [`functional/no-throw-statements`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-throw-statements.md), [`functional/no-try-statements`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/no-try-statements.md), [`functional/prefer-immutable-types`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/prefer-immutable-types.md), [`functional/prefer-property-signatures`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/prefer-property-signatures.md), [`functional/prefer-readonly-type`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/prefer-readonly-type.md), [`functional/prefer-tacit`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/prefer-tacit.md), [`functional/readonly-type`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/readonly-type.md), [`functional/type-declaration-immutability`](https://github.com/eslint-functional/eslint-plugin-functional/blob/HEAD/docs/rules/type-declaration-immutability.md)
  - [`graphql/executable-definitions`](https://the-guild.dev/graphql/eslint/rules/executable-definitions), [`graphql/fields-on-correct-type`](https://the-guild.dev/graphql/eslint/rules/fields-on-correct-type), [`graphql/fragments-on-composite-type`](https://the-guild.dev/graphql/eslint/rules/fragments-on-composite-type), [`graphql/known-argument-names`](https://the-guild.dev/graphql/eslint/rules/known-argument-names), [`graphql/known-directives`](https://the-guild.dev/graphql/eslint/rules/known-directives), [`graphql/known-fragment-names`](https://the-guild.dev/graphql/eslint/rules/known-fragment-names), [`graphql/known-type-names`](https://the-guild.dev/graphql/eslint/rules/known-type-names), [`graphql/lone-anonymous-operation`](https://the-guild.dev/graphql/eslint/rules/lone-anonymous-operation), [`graphql/lone-executable-definition`](https://the-guild.dev/graphql/eslint/rules/lone-executable-definition), [`graphql/no-anonymous-operations`](https://the-guild.dev/graphql/eslint/rules/no-anonymous-operations), [`graphql/no-deprecated`](https://the-guild.dev/graphql/eslint/rules/no-deprecated), [`graphql/no-fragment-cycles`](https://the-guild.dev/graphql/eslint/rules/no-fragment-cycles), [`graphql/no-one-place-fragments`](https://the-guild.dev/graphql/eslint/rules/no-one-place-fragments), [`graphql/no-root-type`](https://the-guild.dev/graphql/eslint/rules/no-root-type), [`graphql/no-scalar-result-type-on-mutation`](https://the-guild.dev/graphql/eslint/rules/no-scalar-result-type-on-mutation), [`graphql/no-undefined-variables`](https://the-guild.dev/graphql/eslint/rules/no-undefined-variables), [`graphql/no-unreachable-types`](https://the-guild.dev/graphql/eslint/rules/no-unreachable-types), [`graphql/no-unused-fields`](https://the-guild.dev/graphql/eslint/rules/no-unused-fields), [`graphql/no-unused-fragments`](https://the-guild.dev/graphql/eslint/rules/no-unused-fragments), [`graphql/no-unused-variables`](https://the-guild.dev/graphql/eslint/rules/no-unused-variables), [`graphql/one-field-subscriptions`](https://the-guild.dev/graphql/eslint/rules/one-field-subscriptions), [`graphql/overlapping-fields-can-be-merged`](https://the-guild.dev/graphql/eslint/rules/overlapping-fields-can-be-merged), [`graphql/possible-fragment-spread`](https://the-guild.dev/graphql/eslint/rules/possible-fragment-spread), [`graphql/possible-type-extension`](https://the-guild.dev/graphql/eslint/rules/possible-type-extension), [`graphql/provided-required-arguments`](https://the-guild.dev/graphql/eslint/rules/provided-required-arguments), [`graphql/relay-arguments`](https://the-guild.dev/graphql/eslint/rules/relay-arguments), [`graphql/relay-edge-types`](https://the-guild.dev/graphql/eslint/rules/relay-edge-types), [`graphql/relay-page-info`](https://the-guild.dev/graphql/eslint/rules/relay-page-info), [`graphql/require-deprecation-date`](https://the-guild.dev/graphql/eslint/rules/require-deprecation-date), [`graphql/require-deprecation-reason`](https://the-guild.dev/graphql/eslint/rules/require-deprecation-reason), [`graphql/require-description`](https://the-guild.dev/graphql/eslint/rules/require-description), [`graphql/require-field-of-type-query-in-mutation-result`](https://the-guild.dev/graphql/eslint/rules/require-field-of-type-query-in-mutation-result), [`graphql/require-import-fragment`](https://the-guild.dev/graphql/eslint/rules/require-import-fragment), [`graphql/require-nullable-result-in-root`](https://the-guild.dev/graphql/eslint/rules/require-nullable-result-in-root), [`graphql/require-selections`](https://the-guild.dev/graphql/eslint/rules/require-selections), [`graphql/require-type-pattern-with-oneof`](https://the-guild.dev/graphql/eslint/rules/require-type-pattern-with-oneof), [`graphql/scalar-leafs`](https://the-guild.dev/graphql/eslint/rules/scalar-leafs), [`graphql/strict-id-in-types`](https://the-guild.dev/graphql/eslint/rules/strict-id-in-types), [`graphql/unique-argument-names`](https://the-guild.dev/graphql/eslint/rules/unique-argument-names), [`graphql/unique-directive-names-per-location`](https://the-guild.dev/graphql/eslint/rules/unique-directive-names-per-location), [`graphql/unique-fragment-name`](https://the-guild.dev/graphql/eslint/rules/unique-fragment-name), [`graphql/unique-operation-name`](https://the-guild.dev/graphql/eslint/rules/unique-operation-name), [`graphql/unique-variable-names`](https://the-guild.dev/graphql/eslint/rules/unique-variable-names), [`graphql/value-literals-of-correct-type`](https://the-guild.dev/graphql/eslint/rules/value-literals-of-correct-type), [`graphql/variables-are-input-types`](https://the-guild.dev/graphql/eslint/rules/variables-are-input-types), [`graphql/variables-in-allowed-position`](https://the-guild.dev/graphql/eslint/rules/variables-in-allowed-position)
  - [`header/header`](https://github.com/Stuk/eslint-plugin-header/blob/HEAD/README.md)
  - [`headers/header-format`](https://github.com/robmisasi/eslint-plugin-headers/blob/HEAD/docs/rules/header-format.md)
  - [`html/css-no-empty-blocks`](https://html-eslint.org/docs/rules/css-no-empty-blocks), [`html/no-accesskey-attrs`](https://html-eslint.org/docs/rules/no-accesskey-attrs), [`html/no-aria-hidden-on-focusable`](https://html-eslint.org/docs/rules/no-aria-hidden-on-focusable), [`html/no-empty-headings`](https://html-eslint.org/docs/rules/no-empty-headings), [`html/no-inline-styles`](https://html-eslint.org/docs/rules/no-inline-styles), [`html/no-multiple-h1`](https://html-eslint.org/docs/rules/no-multiple-h1), [`html/no-non-scalable-viewport`](https://html-eslint.org/docs/rules/no-non-scalable-viewport), [`html/no-positive-tabindex`](https://html-eslint.org/docs/rules/no-positive-tabindex), [`html/no-redundant-role`](https://html-eslint.org/docs/rules/no-redundant-role), [`html/no-restricted-attr-values`](https://html-eslint.org/docs/rules/no-restricted-attr-values), [`html/no-restricted-attrs`](https://html-eslint.org/docs/rules/no-restricted-attrs), [`html/no-skip-heading-levels`](https://html-eslint.org/docs/rules/no-skip-heading-levels), [`html/require-attrs`](https://html-eslint.org/docs/rules/require-attrs), [`html/require-button-type`](https://html-eslint.org/docs/rules/require-button-type), [`html/require-content`](https://html-eslint.org/docs/rules/require-content), [`html/require-doctype`](https://html-eslint.org/docs/rules/require-doctype), [`html/require-form-method`](https://html-eslint.org/docs/rules/require-form-method), [`html/require-frame-title`](https://html-eslint.org/docs/rules/require-frame-title), [`html/require-img-alt`](https://html-eslint.org/docs/rules/require-img-alt), [`html/require-input-label`](https://html-eslint.org/docs/rules/require-input-label), [`html/require-li-container`](https://html-eslint.org/docs/rules/require-li-container), [`html/require-meta-description`](https://html-eslint.org/docs/rules/require-meta-description), [`html/require-open-graph-protocol`](https://html-eslint.org/docs/rules/require-open-graph-protocol), [`html/svg-require-viewbox`](https://html-eslint.org/docs/rules/svg-require-viewbox), [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline)
  - [`html-angular/no-restricted-attr-values`](https://html-eslint.org/docs/angular-template/rules/no-restricted-attr-values), [`html-angular/no-restricted-attrs`](https://html-eslint.org/docs/angular-template/rules/no-restricted-attrs), [`html-angular/require-attrs`](https://html-eslint.org/docs/angular-template/rules/require-attrs), [`html-angular/require-li-container`](https://html-eslint.org/docs/rules/require-li-container), [`html-angular/use-baseline`](https://html-eslint.org/docs/angular-template/rules/use-baseline)
  - [`html-react/no-restricted-attr-values`](https://html-eslint.org/docs/react/rules/no-restricted-attr-values), [`html-react/no-restricted-attrs`](https://html-eslint.org/docs/react/rules/no-restricted-attrs), [`html-react/require-attrs`](https://html-eslint.org/docs/react/rules/require-attrs), [`html-react/require-li-container`](https://html-eslint.org/docs/rules/require-li-container), [`html-react/use-baseline`](https://html-eslint.org/docs/react/rules/use-baseline)
  - [`html-svelte/no-restricted-attr-values`](https://html-eslint.org/docs/svelte/rules/no-restricted-attr-values), [`html-svelte/no-restricted-attrs`](https://html-eslint.org/docs/svelte/rules/no-restricted-attrs), [`html-svelte/require-attrs`](https://html-eslint.org/docs/svelte/rules/require-attrs), [`html-svelte/require-li-container`](https://html-eslint.org/docs/rules/require-li-container), [`html-svelte/use-baseline`](https://html-eslint.org/docs/svelte/rules/use-baseline)
  - [`import/default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/default.md), [`import/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/extensions.md), [`import/named`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/named.md), [`import/namespace`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/namespace.md), [`import/no-amd`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-amd.md), [`import/no-anonymous-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-anonymous-default-export.md), [`import/no-commonjs`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-commonjs.md), [`import/no-cycle`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-cycle.md), [`import/no-dynamic-require`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-dynamic-require.md), [`import/no-empty-named-blocks`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-empty-named-blocks.md), [`import/no-import-module-exports`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-import-module-exports.md), [`import/no-internal-modules`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-internal-modules.md), [`import/no-named-as-default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-named-as-default.md), [`import/no-named-as-default-member`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-named-as-default-member.md), [`import/no-named-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-named-export.md), [`import/no-nodejs-modules`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-nodejs-modules.md), [`import/no-relative-packages`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-relative-packages.md), [`import/no-relative-parent-imports`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-relative-parent-imports.md), [`import/no-rename-default`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-rename-default.md), [`import/no-restricted-paths`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-restricted-paths.md), [`import/no-unassigned-import`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unassigned-import.md), [`import/no-unused-modules`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-unused-modules.md), [`import/prefer-default-export`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/prefer-default-export.md), [`import/unambiguous`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/unambiguous.md)
  - [`import-integrity/no-cycle`](https://nebrius.github.io/import-integrity-lint/rules/no-cycle), [`import-integrity/no-empty-entry-points`](https://nebrius.github.io/import-integrity-lint/rules/no-empty-entry-points), [`import-integrity/no-entry-point-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-entry-point-imports), [`import-integrity/no-external-barrel-reexports`](https://nebrius.github.io/import-integrity-lint/rules/no-external-barrel-reexports), [`import-integrity/no-named-as-default`](https://nebrius.github.io/import-integrity-lint/rules/no-named-as-default), [`import-integrity/no-node-builtins`](https://nebrius.github.io/import-integrity-lint/rules/no-node-builtins), [`import-integrity/no-restricted-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-restricted-imports), [`import-integrity/no-test-imports-in-prod`](https://nebrius.github.io/import-integrity-lint/rules/no-test-imports-in-prod), [`import-integrity/no-test-only-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-test-only-imports), [`import-integrity/no-unnamed-entry-point-exports`](https://nebrius.github.io/import-integrity-lint/rules/no-unnamed-entry-point-exports), [`import-integrity/no-unresolved-imports`](https://nebrius.github.io/import-integrity-lint/rules/no-unresolved-imports), [`import-integrity/no-unused-exports`](https://nebrius.github.io/import-integrity-lint/rules/no-unused-exports), [`import-integrity/no-unused-package-exports`](https://nebrius.github.io/import-integrity-lint/rules/no-unused-package-exports)
  - [`jest/expect-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/expect-expect.md), [`jest/no-commented-out-tests`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-commented-out-tests.md), [`jest/no-conditional-in-test`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-conditional-in-test.md), [`jest/no-deprecated-functions`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-deprecated-functions.md), [`jest/no-duplicate-hooks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-duplicate-hooks.md), [`jest/no-error-equal`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-error-equal.md), [`jest/no-export`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-export.md), [`jest/no-hooks`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-hooks.md), [`jest/no-identical-title`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-identical-title.md), [`jest/no-restricted-jest-methods`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-restricted-jest-methods.md), [`jest/no-restricted-matchers`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-restricted-matchers.md), [`jest/no-standalone-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-standalone-expect.md), [`jest/no-test-return-statement`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-test-return-statement.md), [`jest/no-unnecessary-assertion`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-unnecessary-assertion.md), [`jest/no-untyped-mock-factory`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-untyped-mock-factory.md), [`jest/prefer-ending-with-an-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-ending-with-an-expect.md), [`jest/prefer-expect-assertions`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-expect-assertions.md), [`jest/prefer-importing-jest-globals`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-importing-jest-globals.md), [`jest/prefer-snapshot-hint`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-snapshot-hint.md), [`jest/prefer-todo`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-todo.md), [`jest/require-hook`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/require-hook.md), [`jest/require-to-throw-message`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/require-to-throw-message.md), [`jest/require-top-level-describe`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/require-top-level-describe.md), [`jest/unbound-method`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/unbound-method.md), [`jest/valid-expect-with-promise`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect-with-promise.md), [`jest/valid-mock-module-path`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-mock-module-path.md)
  - [`jsdoc/check-examples`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-examples.md), [`jsdoc/imports-as-dependencies`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/imports-as-dependencies.md), [`jsdoc/match-name`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/match-name.md), [`jsdoc/no-blank-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-blank-blocks.md), [`jsdoc/no-missing-syntax`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-missing-syntax.md), [`jsdoc/no-restricted-syntax`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-restricted-syntax.md), [`jsdoc/no-undefined-types`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-undefined-types.md), [`jsdoc/reject-any-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/reject-any-type.md), [`jsdoc/reject-function-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/reject-function-type.md), [`jsdoc/require-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-description.md), [`jsdoc/require-example`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-example.md), [`jsdoc/require-file-overview`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-file-overview.md), [`jsdoc/require-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-jsdoc.md), [`jsdoc/require-next-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-next-description.md), [`jsdoc/require-next-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-next-type.md), [`jsdoc/require-param`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param.md), [`jsdoc/require-param-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param-description.md), [`jsdoc/require-param-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-param-type.md), [`jsdoc/require-property`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-property.md), [`jsdoc/require-property-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-property-description.md), [`jsdoc/require-property-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-property-type.md), [`jsdoc/require-rejects`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-rejects.md), [`jsdoc/require-returns`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-returns.md), [`jsdoc/require-returns-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-returns-description.md), [`jsdoc/require-returns-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-returns-type.md), [`jsdoc/require-tags`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-tags.md), [`jsdoc/require-template`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-template.md), [`jsdoc/require-template-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-template-description.md), [`jsdoc/require-throws`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws.md), [`jsdoc/require-throws-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws-description.md), [`jsdoc/require-throws-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws-type.md), [`jsdoc/require-yields`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields.md), [`jsdoc/require-yields-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields-description.md), [`jsdoc/require-yields-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields-type.md), [`jsdoc/ts-ban-ts-comment`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-ban-ts-comment.md), [`jsdoc/ts-method-signature-style`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-method-signature-style.md), [`jsdoc/ts-no-empty-object-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-no-empty-object-type.md)
  - [`json/no-duplicate-keys`](https://github.com/eslint/json/blob/HEAD/docs/rules/no-duplicate-keys.md)
  - [`jsonc/key-name-casing`](https://ota-meshi.github.io/eslint-plugin-jsonc/rules/key-name-casing.html), [`jsonc/no-comments`](https://ota-meshi.github.io/eslint-plugin-jsonc/rules/no-comments.html), [`jsonc/no-dupe-keys`](https://ota-meshi.github.io/eslint-plugin-jsonc/rules/no-dupe-keys.html)
  - [`jsx-a11y/alt-text`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/alt-text.md), [`jsx-a11y/anchor-ambiguous-text`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/anchor-ambiguous-text.md), [`jsx-a11y/anchor-has-content`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/anchor-has-content.md), [`jsx-a11y/anchor-is-valid`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/anchor-is-valid.md), [`jsx-a11y/aria-activedescendant-has-tabindex`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/aria-activedescendant-has-tabindex.md), [`jsx-a11y/click-events-have-key-events`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/click-events-have-key-events.md), [`jsx-a11y/control-has-associated-label`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/control-has-associated-label.md), [`jsx-a11y/heading-has-content`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/heading-has-content.md), [`jsx-a11y/html-has-lang`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/html-has-lang.md), [`jsx-a11y/iframe-has-title`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/iframe-has-title.md), [`jsx-a11y/img-redundant-alt`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/img-redundant-alt.md), [`jsx-a11y/interactive-supports-focus`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/interactive-supports-focus.md), [`jsx-a11y/label-has-associated-control`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/label-has-associated-control.md), [`jsx-a11y/media-has-caption`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/media-has-caption.md), [`jsx-a11y/mouse-events-have-key-events`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/mouse-events-have-key-events.md), [`jsx-a11y/no-access-key`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-access-key.md), [`jsx-a11y/no-aria-hidden-on-focusable`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-aria-hidden-on-focusable.md), [`jsx-a11y/no-autofocus`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-autofocus.md), [`jsx-a11y/no-interactive-element-to-noninteractive-role`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-interactive-element-to-noninteractive-role.md), [`jsx-a11y/no-noninteractive-element-interactions`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-noninteractive-element-interactions.md), [`jsx-a11y/no-noninteractive-element-to-interactive-role`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-noninteractive-element-to-interactive-role.md), [`jsx-a11y/no-noninteractive-tabindex`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-noninteractive-tabindex.md), [`jsx-a11y/no-redundant-roles`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-redundant-roles.md), [`jsx-a11y/no-static-element-interactions`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/no-static-element-interactions.md), [`jsx-a11y/prefer-tag-over-role`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/prefer-tag-over-role.md), [`jsx-a11y/role-has-required-aria-props`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/role-has-required-aria-props.md), [`jsx-a11y/tabindex-no-positive`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x/blob/HEAD/docs/rules/tabindex-no-positive.md) <!-- cspell:disable-line -->
  - [`lit/ban-attributes`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/ban-attributes.md), [`lit/no-template-arrow`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/no-template-arrow.md), [`lit/no-template-bind`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/no-template-bind.md), [`lit/prefer-static-styles`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/prefer-static-styles.md)
  - [`lit-a11y/accessible-emoji`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/accessible-emoji.md), [`lit-a11y/accessible-name`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/accessible-name.md), [`lit-a11y/alt-text`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/alt-text.md), [`lit-a11y/anchor-is-valid`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/anchor-is-valid.md), [`lit-a11y/aria-activedescendant-has-tabindex`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/aria-activedescendant-has-tabindex.md), [`lit-a11y/click-events-have-key-events`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/click-events-have-key-events.md), [`lit-a11y/heading-hidden`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/heading-hidden.md), [`lit-a11y/iframe-title`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/iframe-title.md), [`lit-a11y/img-redundant-alt`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/img-redundant-alt.md), [`lit-a11y/mouse-events-have-key-events`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/mouse-events-have-key-events.md), [`lit-a11y/no-access-key`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/no-access-key.md), [`lit-a11y/no-autofocus`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/no-autofocus.md), [`lit-a11y/no-invalid-change-handler`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/no-invalid-change-handler.md), [`lit-a11y/no-redundant-role`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/no-redundant-role.md), [`lit-a11y/obj-alt`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/obj-alt.md), [`lit-a11y/role-has-required-aria-attrs`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/role-has-required-aria-attrs.md), [`lit-a11y/tabindex-no-positive`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/tabindex-no-positive.md)
  - [`math/prefer-math-sum-precise`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-math-sum-precise.html)
  - [`mobx/no-anonymous-observer`](https://github.com/mobxjs/mobx/blob/HEAD/packages/eslint-plugin-mobx/README.md)
  - [`mocha/no-conditional-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-conditional-tests.md), [`mocha/no-exports`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-exports.md), [`mocha/no-hooks`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-hooks.md), [`mocha/no-hooks-for-single-child`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-hooks-for-single-child.md), [`mocha/no-identical-title`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-identical-title.md), [`mocha/no-mocha-arrows`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-mocha-arrows.md), [`mocha/no-nested-suites`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-nested-suites.md), [`mocha/no-pending-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-pending-tests.md), [`mocha/no-return-from-async`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-return-from-async.md), [`mocha/no-root-hooks`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-root-hooks.md), [`mocha/no-setup-in-suite`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-setup-in-suite.md), [`mocha/no-synchronous-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-synchronous-tests.md), [`mocha/no-top-level-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-top-level-tests.md)
  - [`module-interop/no-import-cjs`](https://ota-meshi.github.io/eslint-plugin-module-interop/rules/no-import-cjs.html), [`module-interop/no-require-esm`](https://ota-meshi.github.io/eslint-plugin-module-interop/rules/no-require-esm.html), [`module-interop/prefer-json-modules`](https://ota-meshi.github.io/eslint-plugin-module-interop/rules/prefer-json-modules.html)
  - [`nestjs/all-properties-have-explicit-defined`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/all-properties-have-explicit-defined.md), [`nestjs/api-enum-property-best-practices`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-enum-property-best-practices.md), [`nestjs/api-method-should-specify-api-operation`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-method-should-specify-api-operation.md), [`nestjs/api-method-should-specify-api-response`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-method-should-specify-api-response.md), [`nestjs/api-methods-should-be-guarded`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-methods-should-be-guarded.md), [`nestjs/api-property-matches-property-optionality`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-property-matches-property-optionality.md), [`nestjs/api-property-returning-array-should-set-array`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-property-returning-array-should-set-array.md), [`nestjs/api-property-should-have-api-extra-models`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-property-should-have-api-extra-models.md), [`nestjs/controllers-should-supply-api-tags`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/controllers-should-supply-api-tags.md), [`nestjs/forward-ref-injection-should-use-wrapper-type`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/forward-ref-injection-should-use-wrapper-type.md), [`nestjs/injectable-should-be-provided`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/injectable-should-be-provided.md), [`nestjs/swagger-file-upload-should-be-documented`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/swagger-file-upload-should-be-documented.md), [`nestjs/uploaded-file-should-be-validated`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/uploaded-file-should-be-validated.md), [`nestjs/use-dependency-injection`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/use-dependency-injection.md), [`nestjs/validated-non-primitive-property-needs-type-decorator`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/validated-non-primitive-property-needs-type-decorator.md)
  - [`nextjs/google-font-display`](https://nextjs.org/docs/messages/google-font-display), [`nextjs/google-font-preconnect`](https://nextjs.org/docs/messages/google-font-preconnect), [`nextjs/next-script-for-ga`](https://nextjs.org/docs/messages/next-script-for-ga), [`nextjs/no-assign-module-variable`](https://nextjs.org/docs/messages/no-assign-module-variable), [`nextjs/no-before-interactive-script-outside-document`](https://nextjs.org/docs/messages/no-before-interactive-script-outside-document), [`nextjs/no-css-tags`](https://nextjs.org/docs/messages/no-css-tags), [`nextjs/no-document-import-in-page`](https://nextjs.org/docs/messages/no-document-import-in-page), [`nextjs/no-head-element`](https://nextjs.org/docs/messages/no-head-element), [`nextjs/no-img-element`](https://nextjs.org/docs/messages/no-img-element), [`nextjs/no-page-custom-font`](https://nextjs.org/docs/messages/no-page-custom-font), [`nextjs/no-sync-scripts`](https://nextjs.org/docs/messages/no-sync-scripts), [`nextjs/no-unwanted-polyfillio`](https://nextjs.org/docs/messages/no-unwanted-polyfillio) <!-- cspell:disable-line -->
  - [`ngrx/avoid-combining-component-store-selectors`](https://ngrx.io/guide/eslint-plugin/rules/avoid-combining-component-store-selectors), [`ngrx/avoid-combining-selectors`](https://ngrx.io/guide/eslint-plugin/rules/avoid-combining-selectors), [`ngrx/avoid-cyclic-effects`](https://ngrx.io/guide/eslint-plugin/rules/avoid-cyclic-effects), [`ngrx/avoid-dispatching-multiple-actions-sequentially`](https://ngrx.io/guide/eslint-plugin/rules/avoid-dispatching-multiple-actions-sequentially), [`ngrx/avoid-mapping-component-store-selectors`](https://ngrx.io/guide/eslint-plugin/rules/avoid-mapping-component-store-selectors), [`ngrx/avoid-mapping-selectors`](https://ngrx.io/guide/eslint-plugin/rules/avoid-mapping-selectors), [`ngrx/no-multiple-actions-in-effects`](https://ngrx.io/guide/eslint-plugin/rules/no-multiple-actions-in-effects), [`ngrx/no-store-subscription`](https://ngrx.io/guide/eslint-plugin/rules/no-store-subscription), [`ngrx/no-typed-global-store`](https://ngrx.io/guide/eslint-plugin/rules/no-typed-global-store), [`ngrx/on-function-explicit-return-type`](https://ngrx.io/guide/eslint-plugin/rules/on-function-explicit-return-type), [`ngrx/prefer-concat-latest-from`](https://ngrx.io/guide/eslint-plugin/rules/prefer-concat-latest-from), [`ngrx/prefer-protected-state`](https://ngrx.io/guide/eslint-plugin/rules/prefer-protected-state), [`ngrx/signal-state-no-arrays-at-root-level`](https://ngrx.io/guide/eslint-plugin/rules/signal-state-no-arrays-at-root-level), [`ngrx/updater-explicit-return-type`](https://ngrx.io/guide/eslint-plugin/rules/updater-explicit-return-type), [`ngrx/use-effects-lifecycle-interface`](https://ngrx.io/guide/eslint-plugin/rules/use-effects-lifecycle-interface), [`ngrx/with-state-no-arrays-at-root-level`](https://ngrx.io/guide/eslint-plugin/rules/with-state-no-arrays-at-root-level)
  - [`node/callback-return`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/callback-return.md), [`node/file-extension-in-import`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/file-extension-in-import.md), [`node/global-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/global-require.md), [`node/handle-callback-err`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/handle-callback-err.md), [`node/no-callback-literal`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-callback-literal.md), [`node/no-extraneous-import`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-extraneous-import.md), [`node/no-hide-core-modules`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-hide-core-modules.md), [`node/no-path-concat`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-path-concat.md), [`node/no-process-env`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-process-env.md), [`node/no-restricted-import`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-restricted-import.md), [`node/no-restricted-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-restricted-require.md), [`node/no-sync`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-sync.md), [`node/no-unpublished-import`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unpublished-import.md), [`node/no-unpublished-require`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-unpublished-require.md), [`node/shebang`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/shebang.md)
  - [`nx/dependency-checks`](https://nx.dev/docs/kb/dependency-checks), [`nx/enforce-module-boundaries`](https://nx.dev/docs/kb/enforce-module-boundaries), `nx/nx-plugin-checks`
  - [`pinia/no-duplicate-store-ids`](https://github.com/lisilinhart/eslint-plugin-pinia/blob/HEAD/docs/rules/no-duplicate-store-ids.md), [`pinia/no-store-to-refs-in-store`](https://github.com/lisilinhart/eslint-plugin-pinia/blob/HEAD/docs/rules/no-store-to-refs-in-store.md), [`pinia/prefer-single-store-per-file`](https://github.com/lisilinhart/eslint-plugin-pinia/blob/HEAD/docs/rules/prefer-single-store-per-file.md), [`pinia/require-setup-store-properties-export`](https://github.com/lisilinhart/eslint-plugin-pinia/blob/HEAD/docs/rules/require-setup-store-properties-export.md)
  - [`playwright/expect-expect`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/expect-expect.md), [`playwright/no-action-timeout`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-action-timeout.md), [`playwright/no-commented-out-tests`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-commented-out-tests.md), [`playwright/no-conditional-in-test`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-conditional-in-test.md), [`playwright/no-duplicate-hooks`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-duplicate-hooks.md), [`playwright/no-export`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-export.md), [`playwright/no-force-option`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-force-option.md), [`playwright/no-get-by-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-get-by-title.md), [`playwright/no-hooks`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-hooks.md), [`playwright/no-identical-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-identical-title.md), [`playwright/no-magic-timeouts`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-magic-timeouts.md), [`playwright/no-nested-step`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-nested-step.md), [`playwright/no-nth-methods`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-nth-methods.md), [`playwright/no-page-pause`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-page-pause.md), [`playwright/no-raw-locators`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-raw-locators.md), [`playwright/no-restricted-locators`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-restricted-locators.md), [`playwright/no-restricted-matchers`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-restricted-matchers.md), [`playwright/no-restricted-roles`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-restricted-roles.md), [`playwright/no-slowed-test`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-slowed-test.md), [`playwright/no-standalone-expect`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-standalone-expect.md), [`playwright/no-test-return-statement`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-test-return-statement.md), [`playwright/no-unused-locators`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-unused-locators.md), [`playwright/prefer-ending-with-an-expect`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/prefer-ending-with-an-expect.md), [`playwright/require-annotation-reason`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-annotation-reason.md), [`playwright/require-hook`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-hook.md), [`playwright/require-soft-assertions`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-soft-assertions.md), [`playwright/require-tags`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-tags.md), [`playwright/require-to-pass-timeout`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-to-pass-timeout.md), [`playwright/require-to-throw-message`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-to-throw-message.md), [`playwright/require-top-level-describe`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-top-level-describe.md)
  - [`promise/no-callback-in-promise`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/no-callback-in-promise.md), [`promise/no-native`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/no-native.md), [`promise/no-promise-in-callback`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/no-promise-in-callback.md), [`promise/prefer-catch`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/prefer-catch.md), [`promise/spec-only`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/spec-only.md), [`promise/valid-params`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/valid-params.md)
  - [`qunit/no-arrow-tests`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-arrow-tests.md), [`qunit/no-assert-ok`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-assert-ok.md), [`qunit/no-async-in-loops`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-async-in-loops.md), [`qunit/no-commented-tests`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-commented-tests.md), [`qunit/no-early-return`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-early-return.md), [`qunit/no-global-module-test`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-global-module-test.md), [`qunit/no-identical-names`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-identical-names.md), [`qunit/no-loose-assertions`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/no-loose-assertions.md), [`qunit/require-expect`](https://github.com/qunitjs/eslint-plugin-qunit/blob/HEAD/docs/rules/require-expect.md)
  - [`qwik/jsx-a`](https://qwik.dev/docs/advanced/eslint/#jsx-a), [`qwik/jsx-img`](https://qwik.dev/docs/advanced/eslint/#jsx-img), [`qwik/loader-location`](https://qwik.dev/docs/advanced/eslint/#loader-location), [`qwik/no-use-visible-task`](https://qwik.dev/docs/advanced/eslint/#no-use-visible-task), [`qwik/unused-server`](https://qwik.dev/docs/advanced/eslint/#unused-server), [`qwik/use-method-usage`](https://qwik.dev/docs/advanced/eslint/#use-method-usage), [`qwik/valid-lexical-scope`](https://qwik.dev/docs/advanced/eslint/#valid-lexical-scope)
  - [`react/button-has-type`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/button-has-type.md), [`react/display-name`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/display-name.md), [`react/forbid-component-props`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-component-props.md), [`react/forbid-dom-props`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-dom-props.md), [`react/forbid-foreign-prop-types`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-foreign-prop-types.md), [`react/forbid-prop-types`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/forbid-prop-types.md), [`react/iframe-missing-sandbox`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/iframe-missing-sandbox.md), [`react/jsx-filename-extension`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-filename-extension.md), [`react/jsx-no-bind`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-bind.md), [`react/jsx-no-constructed-context-values`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-constructed-context-values.md), [`react/jsx-no-leaked-render`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-leaked-render.md), [`react/jsx-no-target-blank`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-target-blank.md), [`react/jsx-no-undef`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-no-undef.md), [`react/jsx-props-no-spreading`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/jsx-props-no-spreading.md), [`react/no-danger`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-danger.md), [`react/no-multi-comp`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-multi-comp.md), [`react/no-object-type-as-default-prop`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-object-type-as-default-prop.md), [`react/no-set-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-set-state.md), [`react/no-unused-class-component-methods`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unused-class-component-methods.md), [`react/no-unused-prop-types`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unused-prop-types.md), [`react/no-unused-state`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/no-unused-state.md), [`react/prop-types`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/prop-types.md), [`react/react-in-jsx-scope`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/react-in-jsx-scope.md), [`react/require-default-props`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/require-default-props.md), [`react/require-optimization`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/require-optimization.md)
  - [`react-debug/is-from-ref`](https://eslint-react.xyz/docs/rules/debug-is-from-ref)
  - [`react-hooks/incompatible-library`](https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library), `react-hooks/invariant`, [`react-hooks/preserve-manual-memoization`](https://react.dev/reference/eslint-plugin-react-hooks/lints/preserve-manual-memoization), [`react-hooks/rules-of-hooks`](https://react.dev/reference/rules/rules-of-hooks), `react-hooks/todo`
  - [`react-refresh/only-export-components`](https://github.com/ArnaudBarre/eslint-plugin-react-refresh#readme)
  - [`regexp/no-super-linear-move`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/no-super-linear-move.html), [`regexp/require-unicode-regexp`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/require-unicode-regexp.html), [`regexp/require-unicode-sets-regexp`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/require-unicode-sets-regexp.html)
  - [`remeda/collection-method-value`](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/blob/HEAD/docs/rules/collection-method-value.md)
  - [`rxjs/ban-observables`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/ban-observables.md), [`rxjs/ban-operators`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/ban-operators.md), [`rxjs/finnish`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/finnish.md), [`rxjs/macro`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/macro.md), [`rxjs/no-async-subscribe`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-async-subscribe.md), [`rxjs/no-compat`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-compat.md), [`rxjs/no-connectable`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-connectable.md), [`rxjs/no-create`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-create.md), [`rxjs/no-cyclic-action`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-cyclic-action.md), [`rxjs/no-exposed-subjects`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-exposed-subjects.md), [`rxjs/no-finnish`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-finnish.md), [`rxjs/no-ignored-error`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-error.md), [`rxjs/no-ignored-notifier`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-notifier.md), [`rxjs/no-ignored-observable`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-observable.md), [`rxjs/no-ignored-replay-buffer`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-replay-buffer.md), [`rxjs/no-ignored-subscribe`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-subscribe.md), [`rxjs/no-ignored-subscription`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-ignored-subscription.md), [`rxjs/no-implicit-any-catch`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-implicit-any-catch.md), [`rxjs/no-index`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-index.md), [`rxjs/no-internal`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-internal.md), [`rxjs/no-nested-subscribe`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-nested-subscribe.md), [`rxjs/no-redundant-notify`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-redundant-notify.md), [`rxjs/no-sharereplay`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-sharereplay.md), [`rxjs/no-subclass`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-subclass.md), [`rxjs/no-subject-unsubscribe`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-subject-unsubscribe.md), [`rxjs/no-subject-value`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-subject-value.md), [`rxjs/no-subscribe-handlers`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-subscribe-handlers.md), [`rxjs/no-tap`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-tap.md), [`rxjs/no-topromise`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-topromise.md), [`rxjs/no-unbound-methods`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unbound-methods.md), [`rxjs/no-unsafe-catch`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-catch.md), [`rxjs/no-unsafe-first`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-first.md), [`rxjs/no-unsafe-subject-next`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-subject-next.md), [`rxjs/no-unsafe-switchmap`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-switchmap.md), [`rxjs/no-unsafe-takeuntil`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-takeuntil.md), [`rxjs/prefer-observer`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/prefer-observer.md), [`rxjs/suffix-subjects`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/suffix-subjects.md), [`rxjs/throw-error`](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/HEAD/packages/eslint-plugin-rxjs/docs/rules/throw-error.md) <!-- cspell:disable-line -->
  - [`security/detect-eval-with-expression`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-eval-with-expression.md), [`security/detect-non-literal-fs-filename`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-non-literal-fs-filename.md), [`security/detect-non-literal-regexp`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-non-literal-regexp.md), [`security/detect-non-literal-require`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-non-literal-require.md), [`security/detect-object-injection`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-object-injection.md), [`security/detect-unsafe-regex`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-unsafe-regex.md)
  - [`solid/jsx-no-undef`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/jsx-no-undef.md), [`solid/no-array-handlers`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-array-handlers.md), [`solid/no-innerhtml`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-innerhtml.md), [`solid/no-module-scope-reactive-primitive`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-module-scope-reactive-primitive.md), [`solid/no-proxy-apis`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-proxy-apis.md), [`solid/no-unused-signal`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unused-signal.md), [`solid/prefer-for`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-for.md), [`solid/prefer-onSettled-for-side-effects`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-onSettled-for-side-effects.md)
  - [`soml/key-name-casing`](https://github.com/soml-lang/eslint-soml/blob/HEAD/docs/rules/key-name-casing.md)
  - `sonar/assertions-in-test-cases`, `sonar/assertions-in-tests`, `sonar/aws-apigateway-public-api`, `sonar/aws-ec2-unencrypted-ebs-volume`, `sonar/aws-efs-unencrypted`, `sonar/aws-opensearchservice-domain`, `sonar/aws-rds-unencrypted-databases`, `sonar/aws-s3-bucket-insecure-http`, `sonar/aws-s3-bucket-versioning`, `sonar/aws-sagemaker-unencrypted-notebook`, `sonar/aws-sns-unencrypted-topics`, `sonar/aws-sqs-unencrypted-queue`, `sonar/comment-regex`, `sonar/confidential-information-logging`, `sonar/constructor-for-side-effects`, `sonar/declarations-in-global-scope`, `sonar/elseif-without-else`, `sonar/file-header`, `sonar/file-name-differ-from-class`, `sonar/fixme-tag`, `sonar/label-position`, `sonar/no-all-duplicated-branches`, `sonar/no-built-in-override`, `sonar/no-commented-code`, `sonar/no-dead-store`, `sonar/no-default-utility-imports`, `sonar/no-duplicate-string`, `sonar/no-duplicated-branches`, `sonar/no-hardcoded-ip`, `sonar/no-ignored-return`, `sonar/no-implicit-dependencies`, `sonar/no-implicit-global`, `sonar/no-inconsistent-returns`, `sonar/no-internal-api-use`, `sonar/no-intrusive-permissions`, `sonar/no-labels`, `sonar/no-os-command-from-path`, `sonar/no-redundant-jump`, `sonar/no-reference-error`, `sonar/no-require-or-define`, `sonar/no-return-type-any`, `sonar/no-sonar-comments`, `sonar/no-table-as-layout`, `sonar/no-trivial-assertions`, `sonar/no-unsafe-unzip`, `sonar/no-unused-collection`, `sonar/no-unused-function-argument`, `sonar/no-unused-vars`, `sonar/no-variable-usage-before-declaration`, `sonar/no-vue-mixins`, `sonar/object-alt-content`, `sonar/prefer-native-axios-alternative`, `sonar/prefer-native-jquery-alternative`, `sonar/prefer-native-lodash-alternative`, `sonar/pseudo-random`, `sonar/publicly-writable-directories`, `sonar/slow-regex`, `sonar/table-header`, `sonar/table-header-reference`, `sonar/todo-tag`, `sonar/unused-import`, `sonar/unused-named-groups`, `sonar/useless-string-operation`
  - [`storybook/csf-component`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/csf-component.md), [`storybook/default-exports`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/default-exports.md), [`storybook/meta-inline-properties`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/meta-inline-properties.md), [`storybook/meta-satisfies-type`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/meta-satisfies-type.md), [`storybook/no-title-property-in-meta`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/no-title-property-in-meta.md), [`storybook/no-uninstalled-addons`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/no-uninstalled-addons.md), [`storybook/story-exports`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/story-exports.md), [`storybook/use-storybook-expect`](https://github.com/storybookjs/storybook/blob/HEAD/code/lib/eslint-plugin/docs/rules/use-storybook-expect.md)
  - [`stylistic/eol-last`](https://eslint.style/rules/eol-last), [`stylistic/padded-blocks`](https://eslint.style/rules/padded-blocks)
  - [`svelte/block-lang`](https://sveltejs.github.io/eslint-plugin-svelte/rules/block-lang), [`svelte/button-has-type`](https://sveltejs.github.io/eslint-plugin-svelte/rules/button-has-type), [`svelte/experimental-require-slot-types`](https://sveltejs.github.io/eslint-plugin-svelte/rules/experimental-require-slot-types), [`svelte/experimental-require-strict-events`](https://sveltejs.github.io/eslint-plugin-svelte/rules/experimental-require-strict-events), [`svelte/no-add-event-listener`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-add-event-listener), [`svelte/no-at-const-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-const-tags), [`svelte/no-at-debug-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-debug-tags), [`svelte/no-at-html-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-html-tags), [`svelte/no-goto-without-base`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-goto-without-base), [`svelte/no-inline-styles`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-inline-styles), [`svelte/no-inspect`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-inspect), [`svelte/no-navigation-without-base`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-base), [`svelte/no-navigation-without-resolve`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-resolve), [`svelte/no-target-blank`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-target-blank), [`svelte/no-top-level-browser-globals`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-top-level-browser-globals), [`svelte/no-unused-class-name`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-unused-class-name), [`svelte/no-unused-props`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-unused-props), [`svelte/no-unused-svelte-ignore`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-unused-svelte-ignore), [`svelte/prefer-const`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-const), [`svelte/prefer-destructured-store-props`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-destructured-store-props), [`svelte/require-event-dispatcher-types`](https://sveltejs.github.io/eslint-plugin-svelte/rules/require-event-dispatcher-types), [`svelte/require-optimized-style-attribute`](https://sveltejs.github.io/eslint-plugin-svelte/rules/require-optimized-style-attribute), [`svelte/require-stores-init`](https://sveltejs.github.io/eslint-plugin-svelte/rules/require-stores-init), [`svelte/valid-compile`](https://sveltejs.github.io/eslint-plugin-svelte/rules/valid-compile)
  - [`tailwindcss/no-arbitrary-value`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/no-arbitrary-value.md), [`tailwindcss/no-custom-classname`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/no-custom-classname.md)
  - [`tanstack-query/no-rest-destructuring`](https://tanstack.com/query/latest/docs/eslint/no-rest-destructuring)
  - [`testing-library/consistent-data-testid`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/consistent-data-testid.md), [`testing-library/no-container`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-container.md), [`testing-library/no-debugging-utils`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-debugging-utils.md), [`testing-library/no-dom-import`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-dom-import.md), [`testing-library/no-manual-cleanup`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-manual-cleanup.md), [`testing-library/no-node-access`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-node-access.md), [`testing-library/no-render-in-lifecycle`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-render-in-lifecycle.md), [`testing-library/no-test-id-queries`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/no-test-id-queries.md), [`testing-library/prefer-query-matchers`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-query-matchers.md), [`testing-library/prefer-user-event`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-user-event.md), [`testing-library/prefer-user-event-setup`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-user-event-setup.md)
  - [`toml/no-mixed-type-in-array`](https://ota-meshi.github.io/eslint-plugin-toml/rules/no-mixed-type-in-array.html)
  - [`tree-shaking/no-side-effects-in-initialization`](https://github.com/lukastaegert/eslint-plugin-tree-shaking/blob/HEAD/docs/rules/no-side-effects-in-initialization.md)
  - [`ts/await-thenable`](https://typescript-eslint.io/rules/await-thenable), [`ts/consistent-return`](https://typescript-eslint.io/rules/consistent-return), [`ts/consistent-type-exports`](https://typescript-eslint.io/rules/consistent-type-exports), [`ts/dot-notation`](https://typescript-eslint.io/rules/dot-notation), [`ts/explicit-member-accessibility`](https://typescript-eslint.io/rules/explicit-member-accessibility), [`ts/explicit-module-boundary-types`](https://typescript-eslint.io/rules/explicit-module-boundary-types), [`ts/no-array-delete`](https://typescript-eslint.io/rules/no-array-delete), [`ts/no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string), [`ts/no-confusing-void-expression`](https://typescript-eslint.io/rules/no-confusing-void-expression), [`ts/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated), [`ts/no-duplicate-type-constituents`](https://typescript-eslint.io/rules/no-duplicate-type-constituents), [`ts/no-dynamic-delete`](https://typescript-eslint.io/rules/no-dynamic-delete), [`ts/no-empty-interface`](https://typescript-eslint.io/rules/no-empty-interface), [`ts/no-empty-object-type`](https://typescript-eslint.io/rules/no-empty-object-type), [`ts/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises), [`ts/no-for-in-array`](https://typescript-eslint.io/rules/no-for-in-array), [`ts/no-generated-empty-object-type`](https://typescript-eslint.io/rules/no-generated-empty-object-type), [`ts/no-implied-eval`](https://typescript-eslint.io/rules/no-implied-eval), [`ts/no-invalid-this`](https://typescript-eslint.io/rules/no-invalid-this), [`ts/no-magic-numbers`](https://typescript-eslint.io/rules/no-magic-numbers), [`ts/no-meaningless-void-operator`](https://typescript-eslint.io/rules/no-meaningless-void-operator), [`ts/no-misused-promises`](https://typescript-eslint.io/rules/no-misused-promises), [`ts/no-misused-spread`](https://typescript-eslint.io/rules/no-misused-spread), [`ts/no-mixed-enums`](https://typescript-eslint.io/rules/no-mixed-enums), [`ts/no-redundant-type-constituents`](https://typescript-eslint.io/rules/no-redundant-type-constituents), [`ts/no-restricted-imports`](https://typescript-eslint.io/rules/no-restricted-imports), [`ts/no-restricted-types`](https://typescript-eslint.io/rules/no-restricted-types), [`ts/no-shadow`](https://typescript-eslint.io/rules/no-shadow), [`ts/no-unnecessary-boolean-literal-compare`](https://typescript-eslint.io/rules/no-unnecessary-boolean-literal-compare), [`ts/no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition), [`ts/no-unnecessary-qualifier`](https://typescript-eslint.io/rules/no-unnecessary-qualifier), [`ts/no-unnecessary-template-expression`](https://typescript-eslint.io/rules/no-unnecessary-template-expression), [`ts/no-unnecessary-type-arguments`](https://typescript-eslint.io/rules/no-unnecessary-type-arguments), [`ts/no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion), [`ts/no-unnecessary-type-conversion`](https://typescript-eslint.io/rules/no-unnecessary-type-conversion), [`ts/no-unnecessary-type-parameters`](https://typescript-eslint.io/rules/no-unnecessary-type-parameters), [`ts/no-unsafe-argument`](https://typescript-eslint.io/rules/no-unsafe-argument), [`ts/no-unsafe-assignment`](https://typescript-eslint.io/rules/no-unsafe-assignment), [`ts/no-unsafe-call`](https://typescript-eslint.io/rules/no-unsafe-call), [`ts/no-unsafe-enum-assignment`](https://typescript-eslint.io/rules/no-unsafe-enum-assignment), [`ts/no-unsafe-enum-comparison`](https://typescript-eslint.io/rules/no-unsafe-enum-comparison), [`ts/no-unsafe-member-access`](https://typescript-eslint.io/rules/no-unsafe-member-access), [`ts/no-unsafe-return`](https://typescript-eslint.io/rules/no-unsafe-return), [`ts/no-unsafe-type-assertion`](https://typescript-eslint.io/rules/no-unsafe-type-assertion), [`ts/no-unsafe-unary-minus`](https://typescript-eslint.io/rules/no-unsafe-unary-minus), [`ts/no-unused-private-class-members`](https://typescript-eslint.io/rules/no-unused-private-class-members), [`ts/no-useless-constructor`](https://typescript-eslint.io/rules/no-useless-constructor), [`ts/no-useless-default-assignment`](https://typescript-eslint.io/rules/no-useless-default-assignment), [`ts/no-var-requires`](https://typescript-eslint.io/rules/no-var-requires), [`ts/non-nullable-type-assertion-style`](https://typescript-eslint.io/rules/non-nullable-type-assertion-style), [`ts/only-throw-error`](https://typescript-eslint.io/rules/only-throw-error), [`ts/prefer-destructuring`](https://typescript-eslint.io/rules/prefer-destructuring), [`ts/prefer-enum-initializers`](https://typescript-eslint.io/rules/prefer-enum-initializers), [`ts/prefer-find`](https://typescript-eslint.io/rules/prefer-find), [`ts/prefer-includes`](https://typescript-eslint.io/rules/prefer-includes), [`ts/prefer-literal-enum-member`](https://typescript-eslint.io/rules/prefer-literal-enum-member), [`ts/prefer-nullish-coalescing`](https://typescript-eslint.io/rules/prefer-nullish-coalescing), [`ts/prefer-optional-chain`](https://typescript-eslint.io/rules/prefer-optional-chain), [`ts/prefer-promise-reject-errors`](https://typescript-eslint.io/rules/prefer-promise-reject-errors), [`ts/prefer-readonly`](https://typescript-eslint.io/rules/prefer-readonly), [`ts/prefer-readonly-parameter-types`](https://typescript-eslint.io/rules/prefer-readonly-parameter-types), [`ts/prefer-reduce-type-parameter`](https://typescript-eslint.io/rules/prefer-reduce-type-parameter), [`ts/prefer-regexp-exec`](https://typescript-eslint.io/rules/prefer-regexp-exec), [`ts/prefer-return-this-type`](https://typescript-eslint.io/rules/prefer-return-this-type), [`ts/prefer-string-starts-ends-with`](https://typescript-eslint.io/rules/prefer-string-starts-ends-with), [`ts/promise-function-async`](https://typescript-eslint.io/rules/promise-function-async), [`ts/related-getter-setter-pairs`](https://typescript-eslint.io/rules/related-getter-setter-pairs), [`ts/require-array-sort-compare`](https://typescript-eslint.io/rules/require-array-sort-compare), [`ts/require-await`](https://typescript-eslint.io/rules/require-await), [`ts/restrict-plus-operands`](https://typescript-eslint.io/rules/restrict-plus-operands), [`ts/restrict-template-expressions`](https://typescript-eslint.io/rules/restrict-template-expressions), [`ts/return-await`](https://typescript-eslint.io/rules/return-await), [`ts/strict-boolean-expressions`](https://typescript-eslint.io/rules/strict-boolean-expressions), [`ts/strict-void-return`](https://typescript-eslint.io/rules/strict-void-return), [`ts/switch-exhaustiveness-check`](https://typescript-eslint.io/rules/switch-exhaustiveness-check), [`ts/typedef`](https://typescript-eslint.io/rules/typedef), [`ts/unbound-method`](https://typescript-eslint.io/rules/unbound-method), [`ts/use-unknown-in-catch-callback-variable`](https://typescript-eslint.io/rules/use-unknown-in-catch-callback-variable)
  - `un/vue-no-trailing-element-whitespace`
  - [`unhead/empty-meta-content`](https://unhead.unjs.io/docs/typescript/head/api/composables/use-seo-meta), [`unhead/viewport-user-scalable`](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
  - [`unicorn/expiring-todo-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/expiring-todo-comments.md), [`unicorn/key-name-casing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/key-name-casing.md), [`unicorn/no-anonymous-default-export`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-anonymous-default-export.md), [`unicorn/no-array-callback-reference`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-callback-reference.md), [`unicorn/no-array-concat-in-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-concat-in-loop.md), [`unicorn/no-array-front-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-front-mutation.md), [`unicorn/no-array-sort-for-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort-for-min-max.md), [`unicorn/no-barrel-files`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-barrel-files.md), [`unicorn/no-canvas-to-image`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-canvas-to-image.md), [`unicorn/no-console-spaces`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-console-spaces.md), [`unicorn/no-duplicate-css-selectors`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v76.0.0/docs/rules/no-duplicate-css-selectors.md), [`unicorn/no-duplicate-loops`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-loops.md), [`unicorn/no-global-object-property-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-global-object-property-assignment.md), [`unicorn/no-new-array`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-new-array.md), [`unicorn/no-nonstandard-builtin-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-nonstandard-builtin-properties.md), [`unicorn/no-this-outside-of-class`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-this-outside-of-class.md), [`unicorn/no-top-level-assignment-in-function`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-assignment-in-function.md), [`unicorn/no-transition-all`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-transition-all.md), [`unicorn/no-undeclared-class-members`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-undeclared-class-members.md), [`unicorn/no-unknown-pseudo-selectors`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v76.0.0/docs/rules/no-unknown-pseudo-selectors.md), [`unicorn/no-unnecessary-polyfills`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-polyfills.md), [`unicorn/no-unnecessary-string-trim`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-string-trim.md), [`unicorn/no-unused-array-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v74.0.0/docs/rules/no-unused-array-method-return.md), [`unicorn/no-unused-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-properties.md), [`unicorn/no-useless-iterator-to-array`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-iterator-to-array.md), [`unicorn/no-useless-re-export`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-re-export.md), [`unicorn/prefer-abort-signal-any`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-abort-signal-any.md), [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md), [`unicorn/prefer-dom-node-text-content`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dom-node-text-content.md), [`unicorn/prefer-error-is-error`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-error-is-error.md), [`unicorn/prefer-event-target`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-event-target.md), [`unicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v76.0.0/docs/rules/prefer-explicit-viewport-units.md), [`unicorn/prefer-https`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-https.md), [`unicorn/prefer-iterator-concat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-concat.md), [`unicorn/prefer-iterator-helpers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-helpers.md), [`unicorn/prefer-iterator-to-array-at-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-to-array-at-end.md), [`unicorn/prefer-iterator-zip`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-zip.md), [`unicorn/prefer-json-import`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-json-import.md), [`unicorn/prefer-module`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-module.md), [`unicorn/prefer-number-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-coercion.md), [`unicorn/prefer-number-is-safe-integer`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-is-safe-integer.md), [`unicorn/prefer-observer-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-observer-apis.md), [`unicorn/prefer-path2d`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-path2d.md), [`unicorn/prefer-promise-try`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-try.md), [`unicorn/prefer-queue-microtask`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-queue-microtask.md), [`unicorn/prefer-regexp-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-regexp-escape.md), [`unicorn/prefer-set-has`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-set-has.md), [`unicorn/prefer-set-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-set-methods.md), [`unicorn/prefer-temporal`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-temporal.md), [`unicorn/prefer-then-catch`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-then-catch.md), [`unicorn/prefer-uint8array-base64`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-uint8array-base64.md), [`unicorn/prefer-uint8array-hex`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-uint8array-hex.md), [`unicorn/require-module-specifiers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-module-specifiers.md), [`unicorn/require-passive-events`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-passive-events.md)
  - [`unocss/blocklist`](https://unocss.dev/integrations/eslint), [`unocss/enforce-class-compile`](https://unocss.dev/integrations/eslint)
  - [`unused-imports/no-unused-vars`](https://github.com/sweepline/eslint-plugin-unused-imports/blob/HEAD/docs/rules/no-unused-vars.md)
  - [`vitest/consistent-test-filename`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-test-filename.md), [`vitest/expect-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/expect-expect.md), [`vitest/no-commented-out-tests`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-commented-out-tests.md), [`vitest/no-conditional-in-test`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-conditional-in-test.md), [`vitest/no-conditional-tests`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-conditional-tests.md), [`vitest/no-duplicate-hooks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-duplicate-hooks.md), [`vitest/no-hooks`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-hooks.md), [`vitest/no-identical-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-identical-title.md), [`vitest/no-import-node-test`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-import-node-test.md), [`vitest/no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md), [`vitest/no-restricted-matchers`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-restricted-matchers.md), [`vitest/no-restricted-vi-methods`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-restricted-vi-methods.md), [`vitest/no-standalone-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-standalone-expect.md), [`vitest/no-test-return-statement`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-test-return-statement.md), [`vitest/prefer-expect-assertions`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-expect-assertions.md), [`vitest/prefer-import-in-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-import-in-mock.md), [`vitest/prefer-snapshot-hint`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-snapshot-hint.md), [`vitest/prefer-todo`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-todo.md), [`vitest/require-hook`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-hook.md), [`vitest/require-mock-type-parameters`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-mock-type-parameters.md), [`vitest/require-test-timeout`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-test-timeout.md), [`vitest/require-to-throw-message`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-to-throw-message.md), [`vitest/require-top-level-describe`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-top-level-describe.md), [`vitest/unbound-method`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/unbound-method.md), [`vitest/warn-todo`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/warn-todo.md)
  - [`vue/component-api-style`](https://eslint.vuejs.org/rules/component-api-style.html), [`vue/enforce-style-attribute`](https://eslint.vuejs.org/rules/enforce-style-attribute.html), [`vue/html-button-has-type`](https://eslint.vuejs.org/rules/html-button-has-type.html), [`vue/match-component-file-name`](https://eslint.vuejs.org/rules/match-component-file-name.html), [`vue/no-bare-strings-in-template`](https://eslint.vuejs.org/rules/no-bare-strings-in-template.html), [`vue/no-custom-modifiers-on-v-model`](https://eslint.vuejs.org/rules/no-custom-modifiers-on-v-model.html), [`vue/no-duplicate-attr-inheritance`](https://eslint.vuejs.org/rules/no-duplicate-attr-inheritance.html), [`vue/no-empty-component-block`](https://eslint.vuejs.org/rules/no-empty-component-block.html), [`vue/no-empty-pattern`](https://eslint.vuejs.org/rules/no-empty-pattern.html), [`vue/no-literals-in-template`](https://eslint.vuejs.org/rules/no-literals-in-template.html), [`vue/no-multiple-template-root`](https://eslint.vuejs.org/rules/no-multiple-template-root.html), [`vue/no-restricted-block`](https://eslint.vuejs.org/rules/no-restricted-block.html), [`vue/no-restricted-class`](https://eslint.vuejs.org/rules/no-restricted-class.html), [`vue/no-restricted-component-names`](https://eslint.vuejs.org/rules/no-restricted-component-names.html), [`vue/no-restricted-component-options`](https://eslint.vuejs.org/rules/no-restricted-component-options.html), [`vue/no-restricted-custom-event`](https://eslint.vuejs.org/rules/no-restricted-custom-event.html), [`vue/no-restricted-props`](https://eslint.vuejs.org/rules/no-restricted-props.html), [`vue/no-restricted-static-attribute`](https://eslint.vuejs.org/rules/no-restricted-static-attribute.html), [`vue/no-restricted-syntax`](https://eslint.vuejs.org/rules/no-restricted-syntax.html), [`vue/no-restricted-v-bind`](https://eslint.vuejs.org/rules/no-restricted-v-bind.html), [`vue/no-restricted-v-on`](https://eslint.vuejs.org/rules/no-restricted-v-on.html), [`vue/no-static-inline-styles`](https://eslint.vuejs.org/rules/no-static-inline-styles.html), [`vue/no-template-shadow`](https://eslint.vuejs.org/rules/no-template-shadow.html), [`vue/no-undef-directives`](https://eslint.vuejs.org/rules/no-undef-directives.html), [`vue/no-undef-properties`](https://eslint.vuejs.org/rules/no-undef-properties.html), [`vue/no-v-for-template-key`](https://eslint.vuejs.org/rules/no-v-for-template-key.html), [`vue/no-v-html`](https://eslint.vuejs.org/rules/no-v-html.html), [`vue/no-v-model-argument`](https://eslint.vuejs.org/rules/no-v-model-argument.html), [`vue/one-component-per-file`](https://eslint.vuejs.org/rules/one-component-per-file.html), [`vue/require-default-prop`](https://eslint.vuejs.org/rules/require-default-prop.html), [`vue/require-emit-validator`](https://eslint.vuejs.org/rules/require-emit-validator.html), [`vue/require-expose`](https://eslint.vuejs.org/rules/require-expose.html), [`vue/require-name-property`](https://eslint.vuejs.org/rules/require-name-property.html), [`vue/require-prop-comment`](https://eslint.vuejs.org/rules/require-prop-comment.html), [`vue/require-typed-object-prop`](https://eslint.vuejs.org/rules/require-typed-object-prop.html), [`vue/require-typed-ref`](https://eslint.vuejs.org/rules/require-typed-ref.html), [`vue/restricted-component-names`](https://eslint.vuejs.org/rules/restricted-component-names.html)
  - [`vue-i18n/no-duplicate-keys-in-locale`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-duplicate-keys-in-locale), [`vue-i18n/no-dynamic-keys`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-dynamic-keys), [`vue-i18n/no-missing-keys`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-missing-keys), [`vue-i18n/no-missing-keys-in-other-locales`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-missing-keys-in-other-locales), [`vue-i18n/no-raw-text`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-raw-text), [`vue-i18n/no-unused-keys`](https://eslint-plugin-vue-i18n.intlify.dev/rules/no-unused-keys)
  - [`vue-scoped-css/enforce-style-type`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/enforce-style-type.html), [`vue-scoped-css/no-unused-keyframes`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/no-unused-keyframes.html), [`vue-scoped-css/no-unused-selector`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/no-unused-selector.html), [`vue-scoped-css/require-scoped`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/require-scoped.html), [`vue-scoped-css/require-selector-used-inside`](https://future-architect.github.io/eslint-plugin-vue-scoped-css/rules/require-selector-used-inside.html)
  - [`vuejs-accessibility/alt-text`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/alt-text.html), [`vuejs-accessibility/anchor-has-content`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/anchor-has-content.html), [`vuejs-accessibility/click-events-have-key-events`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/click-events-have-key-events.html), [`vuejs-accessibility/form-control-has-label`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/form-control-has-label.html), [`vuejs-accessibility/heading-has-content`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/heading-has-content.html), [`vuejs-accessibility/iframe-has-title`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/iframe-has-title.html), [`vuejs-accessibility/interactive-supports-focus`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/interactive-supports-focus.html), [`vuejs-accessibility/label-has-for`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/label-has-for.html), [`vuejs-accessibility/media-has-caption`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/media-has-caption.html), [`vuejs-accessibility/mouse-events-have-key-events`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/mouse-events-have-key-events.html), [`vuejs-accessibility/no-access-key`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-access-key.html), [`vuejs-accessibility/no-aria-hidden-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-aria-hidden-on-focusable.html), [`vuejs-accessibility/no-autofocus`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-autofocus.html), [`vuejs-accessibility/no-onchange`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-onchange.html), [`vuejs-accessibility/no-redundant-roles`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-redundant-roles.html), [`vuejs-accessibility/no-role-presentation-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-role-presentation-on-focusable.html), [`vuejs-accessibility/no-static-element-interactions`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-static-element-interactions.html), [`vuejs-accessibility/role-has-required-aria-props`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/role-has-required-aria-props.html), [`vuejs-accessibility/tabindex-no-positive`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/tabindex-no-positive.html)
  - [`wc/expose-class-on-global`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/expose-class-on-global.md), [`wc/guard-define-call`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/guard-define-call.md), [`wc/guard-super-call`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/guard-super-call.md), [`wc/no-constructor`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/no-constructor.md), [`wc/no-customized-built-in-elements`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/no-customized-built-in-elements.md), [`wc/no-exports-with-element`](https://github.com/43081j/eslint-plugin-wc/blob/HEAD/docs/rules/no-exports-with-element.md)
  - [`yaml/key-name-casing`](https://ota-meshi.github.io/eslint-plugin-yml/rules/key-name-casing.html), [`yaml/no-empty-document`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-empty-document.html), [`yaml/no-empty-mapping-value`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-empty-mapping-value.html)
  - [`you-dont-need-lodash-underscore/all`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/any`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/assign`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/bind`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/capitalize`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/cast-array`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/clone-deep`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/collect`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/concat`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/contains`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/defaults`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/detect`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/drop`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/drop-right`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/each`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/ends-with`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/entries`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/every`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/extend-own`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/fill`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/filter`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/find`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/find-index`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/first`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/flatten`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/foldl`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/foldr`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/for-each`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/get`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/head`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/includes`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/index-of`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/inject`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-array`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-array-buffer`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-date`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-finite`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-function`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-integer`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-nan`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-nil`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-null`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-string`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/is-undefined`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/join`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/keys`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/last`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/last-index-of`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/map`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/omit`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/pad-end`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/pad-start`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/pairs`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/reduce`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/reduce-right`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/repeat`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/replace`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/reverse`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/select`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/size`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/slice`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/some`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/split`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/starts-with`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/take-right`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/throttle`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/to-lower`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/to-pairs`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/to-upper`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/trim`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/union-by`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/uniq`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md), [`you-dont-need-lodash-underscore/values`](https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore/blob/HEAD/README.md) <!-- cspell:disable-line -->
  - [`zod/consistent-import-source`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-import-source.md), [`zod/no-any-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-any-schema.md), [`zod/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-dynamic-schema-value.md), [`zod/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-function-scoped-schema.md), [`zod/no-unknown-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-unknown-schema.md), [`zod/prefer-strict-object`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-strict-object.md), [`zod/prefer-string-schema-with-trim`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-string-schema-with-trim.md), [`zod/prefer-tuple-over-array-length`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-tuple-over-array-length.md), [`zod/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-validate.md), [`zod/require-error-message`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/require-error-message.md)
  - [`zod-core/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/prefer-validate.md)
  - [`zod-mini/consistent-import-source`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/consistent-import-source.md), [`zod-mini/no-any-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-any-schema.md), [`zod-mini/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-dynamic-schema-value.md), [`zod-mini/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-function-scoped-schema.md), [`zod-mini/no-unknown-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-unknown-schema.md), [`zod-mini/prefer-tuple-over-array-length`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-tuple-over-array-length.md), [`zod-mini/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-validate.md), [`zod-mini/require-error-message`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/require-error-message.md)
  
  </details>
  
  <details>
  <summary>Rules no longer disabled in embedded code blocks (4)</summary>
  
  - [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text)
  - [`mobx/unconditional-make-observable`](https://github.com/mobxjs/mobx/blob/HEAD/packages/eslint-plugin-mobx/README.md#mobxunconditional-make-observable)
  - [`regexp/no-useless-flag`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/no-useless-flag.html)
  - [`unicorn/prefer-response-static-json`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-response-static-json.md)
  
  </details>

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`53f8525`](https://github.com/andreww2012/eslint-config-un/commit/53f852532cae3a80cf6f175ce1114a411591b1c6) - format: `format/{prettier,dprint}` sub-configs (with the `plugins` option) now skip the files their formatter cannot format instead of reporting an error, like `format/oxfmt` already did

- [`fd835f9`](https://github.com/andreww2012/eslint-config-un/commit/fd835f9ae22f60fd439683b16a118ecf2e8a6e97) - ts: `overridesAny` can now turn off [`no-implicit-coercion`](https://eslint.org/docs/latest/rules/no-implicit-coercion) in TypeScript files

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`ca2d2ad`](https://github.com/andreww2012/eslint-config-un/commit/ca2d2adb781ea80455c0d6b214c4fe8f5e3bcee1) - nx: updated [`@nx/eslint-plugin` from v23.2.1 to v23.3.0](https://github.com/nrwl/nx/compare/23.2.1...23.3.0)

- [`0fd012c`](https://github.com/andreww2012/eslint-config-un/commit/0fd012c3256f60b482dc37714a1d0cc69857bfd1) - Autofix is now disabled by default for 28 more rules whose fixes can change how code works or renders (for some, only without type information). They can be turned back on with `autofixDisabledGloballyFor`
  
  <details>
  <summary>Rules with autofix newly disabled (28)</summary>
  
  - [`e18e/prefer-array-at`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-array-from-map`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-array-some`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-array-to-reversed`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-array-to-sorted`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-includes-over-regex-test`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-nullish-coalescing`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-spread-syntax`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`e18e/prefer-timer-args`](https://github.com/e18e/eslint-plugin/blob/HEAD/README.md)
  - [`html/head-order`](https://html-eslint.org/docs/rules/head-order)
  - [`jest/prefer-mock-promise-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-promise-shorthand.md)
  - [`jest/prefer-mock-return-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md)
  - [`markdown/no-missing-atx-heading-space`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-atx-heading-space.md)
  - [`markdown/no-space-in-emphasis`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-space-in-emphasis.md)
  - [`markdown-preferences/thematic-break-character-style`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/thematic-break-character-style.html)
  - [`math/prefer-exponentiation-operator`](https://ota-meshi.github.io/eslint-plugin-math/rules/prefer-exponentiation-operator.html)
  - [`promise/prefer-catch`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/prefer-catch.md)
  - [`react/function-component-definition`](https://github.com/jsx-eslint/eslint-plugin-react/blob/HEAD/docs/rules/function-component-definition.md)
  - [`unicorn/no-useless-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-spread.md)
  - [`unicorn/prefer-at`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-at.md)
  - [`unicorn/prefer-math-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-min-max.md)
  - [`unicorn/prefer-modern-dom-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-modern-dom-apis.md)
  - [`unicorn/prefer-modern-math-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-modern-math-apis.md)
  - [`unicorn/prefer-string-starts-ends-with`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-starts-ends-with.md)
  - [`vitest/no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md)
  - [`vitest/prefer-mock-promise-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-promise-shorthand.md)
  - [`vitest/prefer-mock-return-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md)
  - [`yaml/plain-scalar`](https://ota-meshi.github.io/eslint-plugin-yml/rules/plain-scalar.html)
  
  </details>

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`5ccd8fa`](https://github.com/andreww2012/eslint-config-un/commit/5ccd8fae3de7ca97aa1c756478f56b2d4cad84fc) - fileProgress: explicitly enabling the config now prints the "no need to enable" warning, like with any other config enabled by default

- [`2c37aa2`](https://github.com/andreww2012/eslint-config-un/commit/2c37aa2779dd61e99da67060fb7aed86afe3ff45) - storybook: `overrides` and `overridesAny` now also apply to the `.storybook/main.*` file, where [`storybook/no-uninstalled-addons`](https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-uninstalled-addons.md) is enabled

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`403246c`](https://github.com/andreww2012/eslint-config-un/commit/403246c60fbe01c8e66ee538f55d0d1d3e2ffe8d) - nodeDependencies: updated [`eslint-plugin-node-dependencies` from v2.2.0 to v2.3.0](https://github.com/ota-meshi/eslint-plugin-node-dependencies/compare/v2.2.0...v2.3.0)

- [`077a32e`](https://github.com/andreww2012/eslint-config-un/commit/077a32e37fc91419e8ce395b926ecce7f7a32f3e) - markdown: items of `language` option now also respect the `ignores` of the config, and use its `files` when they have none instead of applying to every file

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`1b24492`](https://github.com/andreww2012/eslint-config-un/commit/1b24492c78a190ceefd20ed5fd46f56f834e4a73) - betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.9.0 to v4.9.1](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.9.0...v4.9.1)

- [`090c5a9`](https://github.com/andreww2012/eslint-config-un/commit/090c5a96e53495654a314313fc9eb0e84a95bd81) - mdx: [`mdx/remark`](https://github.com/mdx-js/eslint-mdx/blob/HEAD/README.md#mdxremark) reports are now readable in the files excluded from ⚙️ `mdx/codeBlocks` sub-config, and the function form of its `files` returning an empty array now stops code blocks from being linted. Like other sub-configs, it is no longer disabled by the empty `files` of the parent config

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`6380201`](https://github.com/andreww2012/eslint-config-un/commit/6380201cd1d358618f48a1b446620646219a2efa) - jsdoc: updated [`eslint-plugin-jsdoc` from v65.1.0 to v65.3.8](https://github.com/gajus/eslint-plugin-jsdoc/compare/v65.1.0...v65.3.8)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`914fa63`](https://github.com/andreww2012/eslint-config-un/commit/914fa63cb47382f56a11d3b6d08f8b039aa545c2) - unocss: updated [`@unocss/eslint-plugin` from v66.10.5 to v66.11.0](https://github.com/unocss/unocss/compare/v66.10.5...v66.11.0)

- [`2d6a07f`](https://github.com/andreww2012/eslint-config-un/commit/2d6a07fe2e040bfb2d327e9f3f1556dbe09b4bd7) - markdown, mdx: `ignoredLanguages` option of ⚙️ `markdown/codeBlocks` and `mdx/codeBlocks` sub-configs now actually keeps the code blocks in these languages from being linted

- [`a9574ea`](https://github.com/andreww2012/eslint-config-un/commit/a9574ea78a3f177c9d3f17642d13bc6f43ffc727) - expo: updated [`eslint-plugin-expo` from v1.1.0 to v1.2.1](https://github.com/expo/expo/blob/HEAD/packages/eslint-plugin-expo/CHANGELOG.md)

- [`7c99dab`](https://github.com/andreww2012/eslint-config-un/commit/7c99dabcffa18b75846e2f7b1813492ce48f6478) - vue: ⚙️ `vue/a11y` and ⚙️ `vue/pinia` sub-configs now lint fenced code blocks inside Markdown and MDX files, except for the rules disabled in code blocks

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`9de220d`](https://github.com/andreww2012/eslint-config-un/commit/9de220d926ea6cc36050c8e23cee150cb80ad868) - yaml: updated [`eslint-plugin-yml` from v3.8.1 to v3.9.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.8.1...v3.9.0)

- [`9ed71e9`](https://github.com/andreww2012/eslint-config-un/commit/9ed71e9e5c43ef62e6df599ad2cb7ee26db4ea7e) - importIntegrity: updated [`import-integrity-lint` from v1.3.0 to v1.3.1](https://github.com/nebrius/import-integrity-lint/compare/v1.3.0...v1.3.1)

- [`339f760`](https://github.com/andreww2012/eslint-config-un/commit/339f760fb9b6161cdd37e4968fb1186f4ec3b8b1) - css: updated [`@eslint/css-tree` from v4.1.1 to v4.1.2](https://github.com/eslint/csstree/compare/css-tree-v4.1.1...css-tree-v4.1.2)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`48daeb7`](https://github.com/andreww2012/eslint-config-un/commit/48daeb7b1ee995990541935442accb5d67409069) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.104.1 to v5.104.3](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.104.1...@tanstack/eslint-plugin-query@5.104.3)

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`7e0dc3c`](https://github.com/andreww2012/eslint-config-un/commit/7e0dc3c15d1b74b29c7c7c622ad1b79ab9864e25) - angular: updated [`@angular-eslint/{eslint-plugin,eslint-plugin-template,template-parser}` from v22.5.0 to v22.6.0](https://github.com/angular-eslint/angular-eslint/compare/v22.5.0...v22.6.0)

- [`8e16239`](https://github.com/andreww2012/eslint-config-un/commit/8e16239c91c572e6472cefa29ec0855e44737d35) - js, stylistic, ts: the function form of `files` returning an empty array no longer leaves [`stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment) on for every file in js and stylistic configs, or the type-aware rules on for every file in ⚙️ `ts/typeAware` sub-config

- [#58](https://github.com/andreww2012/eslint-config-un/pull/58) [`3dc178a`](https://github.com/andreww2012/eslint-config-un/commit/3dc178abc7c449847bce0d095acd45f715a00aba) - svelte: when `oxfmt` is installed (and `prettier-plugin-svelte` is not), a warning now asks to set the `isPrettierPluginSvelteUsed` option explicitly

## 1.0.0-rc.4

### Minor Changes

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`793672f`](https://github.com/andreww2012/eslint-config-un/commit/793672f7c430bf2675731361a2f5248210c03cd5) - vue: the `nuxt` sub-config now also allows `export default` in Nuxt components, layouts, middleware, pages and local modules, and takes all Nuxt directories from your Nuxt config automatically, including the ones of the layers it extends

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`fc6c21b`](https://github.com/andreww2012/eslint-config-un/commit/fc6c21b1d0fe6ddd5b082790e6f17664dc29f9df) - fileProgress: the config is now enabled by default. The progress is still hidden unless the resolved `environment` root option is `default`

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`0c9fb1b`](https://github.com/andreww2012/eslint-config-un/commit/0c9fb1bc956a841536be4b23ca6f0244a7ed2829) - ember: updated [`eslint-plugin-ember` from v13.5.0 to v13.6.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.5.0...v13.6.0):
  
  - 🟢 enabled [`ember/no-modifier-without-element-usage`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-modifier-without-element-usage.md) rule

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`1593169`](https://github.com/andreww2012/eslint-config-un/commit/15931699708f686f43aae34e5e17f60eb31fc5e9) - ts: updated [`typescript-eslint` from v8.70.1 to v8.71.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.70.1...v8.71.0):
  
  - 🟢 enabled [`ts/no-unsafe-enum-assignment`](https://typescript-eslint.io/rules/no-unsafe-enum-assignment) rule

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`3ee8fd0`](https://github.com/andreww2012/eslint-config-un/commit/3ee8fd0808acbda418722dd978513ea2393ed3f2) - Support the [upm](https://upm.sh) package manager

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`76d18f0`](https://github.com/andreww2012/eslint-config-un/commit/76d18f0f5bbb5438978a716fea2e6caca17891e4) - markdown: the `sentencesPerLine` sub-config now ignores `.changeset/**/*.md` files by default if `@changesets/cli` package is installed

- [`6f83e6a`](https://github.com/andreww2012/eslint-config-un/commit/6f83e6ad085465f324833fa77d218a2c59733311) - [**BREAKING**] unicorn: updated [`eslint-plugin-unicorn` from v76.0.0 to v77.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v76.0.0...v77.0.0):
  
  - The CSS-only rules were moved from ⚙️ `css` sub-config to [`eslint-cssicorn`](https://npmx.dev/eslint-cssicorn), which is used by the new ⚙️ `unicorn` sub-config of the `css` config, ✅ enabled by default (🔄-> has the replacement of):
    - `unicorn/no-deprecated-css-features` 🔄->[`cssicorn/no-deprecated-features`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-deprecated-features.md)
    - `unicorn/no-duplicate-css-selectors` 🔄->[`cssicorn/no-duplicate-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-selectors.md)
    - `unicorn/no-duplicate-font-family-names` 🔄->[`cssicorn/no-duplicate-font-family-names`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-font-family-names.md)
    - `unicorn/no-invalid-media-features` 🔄->[`cssicorn/no-invalid-media-features`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-invalid-media-features.md)
    - `unicorn/no-nesting-with-mixed-specificity` 🔄->[`cssicorn/no-nesting-with-mixed-specificity`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-nesting-with-mixed-specificity.md)
    - `unicorn/no-redundant-nested-style-rules` 🔄->[`cssicorn/no-redundant-nested-style-rules`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-redundant-nested-style-rules.md)
    - `unicorn/no-unknown-css-annotations` 🔄->[`cssicorn/no-unknown-annotations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-annotations.md)
    - `unicorn/no-unknown-pseudo-selectors` 🔄->[`cssicorn/no-unknown-pseudo-selectors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-pseudo-selectors.md)
    - `unicorn/no-unscoped-css-nesting-selector` 🔄->[`cssicorn/no-unscoped-nesting-selector`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unscoped-nesting-selector.md)
    - `unicorn/prefer-explicit-viewport-units` 🔄->[`cssicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-explicit-viewport-units.md), which is now 🟢 enabled
    - `unicorn/prefer-media-feature-range-syntax` 🔄->[`cssicorn/prefer-media-feature-range-syntax`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-media-feature-range-syntax.md)
  - 🟢 enabled the following new rules in ⚙️ `unicorn` sub-config of the `css` config:
    - [`cssicorn/lowercase`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/lowercase.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/no-declarations-after-nested-rules`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-declarations-after-nested-rules.md)
    - [`cssicorn/no-duplicate-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-duplicate-properties.md)
    - [`cssicorn/no-redundant-longhand-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-redundant-longhand-properties.md)
    - [`cssicorn/no-redundant-shorthand-values`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-redundant-shorthand-values.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/no-self-referencing-custom-properties`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-self-referencing-custom-properties.md)
    - [`cssicorn/no-zero-length-unit`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-zero-length-unit.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/prefer-modern-syntax`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-modern-syntax.md) (added it to the `noStylisticRules` config)
    - [`cssicorn/require-property-descriptors`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/require-property-descriptors.md)
  - 🔴 not enabled the following new rules in ⚙️ `unicorn` sub-config of the `css` config:
    - [`cssicorn/no-descending-specificity`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-descending-specificity.md)
    - [`cssicorn/no-unknown-animations`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/no-unknown-animations.md)
    - [`cssicorn/prefer-short-hex-color`](https://github.com/sindresorhus/eslint-cssicorn/blob/HEAD/docs/rules/prefer-short-hex-color.md) (added it to the `noStylisticRules` config)
  - 🟢 enabled the following rules:
    - [`unicorn/no-conflicting-constraints`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-conflicting-constraints.md) (also enabled in ⚙️ `css` and `html` sub-configs)
    - [`unicorn/no-incomplete-accessor-override`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incomplete-accessor-override.md)
    - [`unicorn/no-ineffective-csp-directives`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-ineffective-csp-directives.md) (also enabled in ⚙️ `html` sub-config)
    - [`unicorn/no-invalid-boolean-attribute-value`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-boolean-attribute-value.md)
    - [`unicorn/no-invalid-dom-token`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-dom-token.md)
    - [`unicorn/no-invalid-integrity`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-integrity.md) (also enabled in ⚙️ `html` sub-config)
    - [`unicorn/no-invalid-intl-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-intl-options.md)
    - [`unicorn/no-invalid-property-descriptor`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-property-descriptor.md)
    - [`unicorn/no-invalid-response-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-response-options.md)
    - [`unicorn/no-invalid-style-set-property`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-style-set-property.md)
    - [`unicorn/no-invalid-temporal-arithmetic`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-temporal-arithmetic.md)
    - [`unicorn/no-invalid-url-protocol-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-url-protocol-comparison.md)
    - [`unicorn/no-prevent-default-in-passive-listener`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-prevent-default-in-passive-listener.md)
    - [`unicorn/no-unnecessary-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-parameters.md) (added it to the `noStylisticRules` config)
    - [`unicorn/no-unsafe-json-serialization`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-json-serialization.md)
    - [`unicorn/no-url-in-search-params`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-url-in-search-params.md)
    - [`unicorn/prefer-escaped-irregular-whitespace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-escaped-irregular-whitespace.md) (also enabled in ⚙️ `json` sub-config; disabled it in the `cloudfrontFunctions` config; added it to the `noStylisticRules` config)
    - [`unicorn/prefer-literal-ascii`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-literal-ascii.md) (also enabled in ⚙️ `css` and `json` sub-configs; added it to the `noStylisticRules` config)
    - [`unicorn/prefer-promise-static-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-static-methods.md)
    - [`unicorn/prefer-short-escape-sequences`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-short-escape-sequences.md) (also enabled in ⚙️ `json` sub-config; added it to the `noStylisticRules` config)
    - [`unicorn/require-text-decoder-streaming`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-text-decoder-streaming.md)
  - 🟢 enabled the following rules in the language sub-configs:
    - [`unicorn/consistent-compound-words`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-compound-words.md) in ⚙️ `css`, `html` and `json` sub-configs
    - [`unicorn/escape-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/escape-case.md) in ⚙️ `css` and `json` sub-configs
    - [`unicorn/no-empty-link-text`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-empty-link-text.md) in ⚙️ `markdown` sub-config
    - [`unicorn/no-javascript-url`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-javascript-url.md) in ⚙️ `markdown` sub-config
    - [`unicorn/no-leading-empty-lines`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-leading-empty-lines.md) in ⚙️ `anyLanguage` sub-config (added it to the `noStylisticRules` config)
    - [`unicorn/no-loss-of-precision`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-loss-of-precision.md) in ⚙️ `css` and `json` sub-configs
    - [`unicorn/no-zero-fractions`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-zero-fractions.md) in ⚙️ `css` and `json` sub-configs
    - [`unicorn/relative-url-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/relative-url-style.md) in ⚙️ `css`, `html` and `markdown` sub-configs
  - 🔴 not enabled the following rules:
    - [`unicorn/comma-spacing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/comma-spacing.md) in ⚙️ `json` sub-config (added it to the `noStylisticRules` config)
    - [`unicorn/indent`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/indent.md) in ⚙️ `css` and `json` sub-configs (added it to the `noStylisticRules` config)
    - [`unicorn/key-name-casing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/key-name-casing.md) in ⚙️ `json` sub-config
  - [`unicorn/no-top-level-side-effects`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-side-effects.md) rule is now disabled in config files (`**/*.config.*` and `**/.*rc.*`), because it now reports `export default defineConfig(...)`

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`4c9481d`](https://github.com/andreww2012/eslint-config-un/commit/4c9481ddd4661028f512aeb639c64046276cf42c) - sonar: updated [`eslint-plugin-sonarjs` from v4.2.1 to v4.2.2](https://github.com/SonarSource/SonarJS/blob/27cf8a4bb72c7d84042299357fdee4548cd8d0ca/packages/analysis/src/jsts/rules/CHANGELOG.md#2026-09-28-version-422):
  
  - 🟢 enabled `sonar/no-vue-mixins` rule regardless of whether `vue` package is installed, since the rule itself now only reports in projects depending on Vue 3+

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`c296e5c`](https://github.com/andreww2012/eslint-config-un/commit/c296e5c965b722a002ad28bfa5ece1f64a17b13e) - security: updated [`eslint-plugin-security` from v4.0.1 to v4.2.0](https://github.com/eslint-community/eslint-plugin-security/compare/eslint-plugin-security-v4.0.1...eslint-plugin-security-v4.2.0):
  
  - 🟢 enabled [`security/detect-invisible-characters`](https://github.com/eslint-community/eslint-plugin-security/blob/HEAD/docs/rules/detect-invisible-characters.md) rule

### Patch Changes

- [`563d55d`](https://github.com/andreww2012/eslint-config-un/commit/563d55d30fd2bd0495867f5c4a032ed24ab275de) - ava: updated [`eslint-plugin-ava` from v17.0.1 to v18.0.0](https://github.com/avajs/eslint-plugin-ava/compare/v17.0.1...v18.0.0)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`5f91e2d`](https://github.com/andreww2012/eslint-config-un/commit/5f91e2d7d94c5390553c561628577932eeaaef40) - compat: updated [`browserslist` from v4.29.0 to v4.29.3](https://github.com/browserslist/browserslist/compare/4.29.0...4.29.3)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`f74730c`](https://github.com/andreww2012/eslint-config-un/commit/f74730c9980845aa74e5644037a727b4c515576e) - tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.4.11 to v0.6.3](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.4.11...@tsrx/eslint-plugin@0.6.3)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`7d67d0d`](https://github.com/andreww2012/eslint-config-un/commit/7d67d0d19ef1b375dc647ac60fe53e025d1c856e) - tsdoc: updated [`eslint-plugin-tsdoc` from v0.5.3 to v0.5.4](https://github.com/microsoft/tsdoc/compare/32d0e6d3dfddba03d864d7c6a3986f3505e885cf...76dcd8ea88e492b21657a22bf8afc4b600e6bfdf)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`c7cb4f2`](https://github.com/andreww2012/eslint-config-un/commit/c7cb4f25b88792245b2c34c151444237535c98b6) - react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.20.8 to v5.24.6](https://github.com/Rel1cx/eslint-react/compare/v5.20.8...v5.24.6)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`aeb7ff5`](https://github.com/andreww2012/eslint-config-un/commit/aeb7ff56c93086457eb28778f73c3d430aa89945) - storybook: updated [`eslint-plugin-storybook` from v10.6.0 to v10.6.1](https://github.com/storybookjs/storybook/compare/v10.6.0...v10.6.1)

- [`09dff3b`](https://github.com/andreww2012/eslint-config-un/commit/09dff3bbf2db32f99f8909db7990710ab6ea99f4) - playwright: updated [`eslint-plugin-playwright` from v2.12.0 to v2.12.1](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.12.0...v2.12.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`2f9e99e`](https://github.com/andreww2012/eslint-config-un/commit/2f9e99e35b6c4ff9351fb4d47949347a194491a8) - packageJson: updated [`eslint-plugin-package-json` from v1.10.0 to v1.10.1](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.10.0...v1.10.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`7b33c14`](https://github.com/andreww2012/eslint-config-un/commit/7b33c14b88d477b71aaf4b6f408da7488cab36fc) - css: updated [`tailwind-csstree` from v0.4.0 to v0.4.1](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.4.0...tailwind-csstree-v0.4.1)

- [`efce89a`](https://github.com/andreww2012/eslint-config-un/commit/efce89abf64d2e9c23fd528c8bda69e466f9e0f1) - qwik: updated [`eslint-plugin-qwik` from v1.20.1 to v1.20.2](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.20.1...eslint-plugin-qwik@1.20.2)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`fad9756`](https://github.com/andreww2012/eslint-config-un/commit/fad975628183be912b209c03aca9da6f1c501f4c) - unhead: updated [`@unhead/eslint-plugin` from v3.4.1 to v3.4.2](https://github.com/unjs/unhead/compare/v3.4.1...v3.4.2)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`bb1fe76`](https://github.com/andreww2012/eslint-config-un/commit/bb1fe760ef301799d64f45634994ffc91cc15964) - svelte: `svelteKitConfig` and `plugins.svelte.settings.kit` options are now typed using [`svelte-eslint-parser`](https://npmx.dev/svelte-eslint-parser) types, so [`@sveltejs/kit`](https://npmx.dev/@sveltejs/kit) is no longer an optional peer dependency

- [`3f85441`](https://github.com/andreww2012/eslint-config-un/commit/3f854415bade770023edd18a181f138a05e0bc58) - solid: updated [`eslint-plugin-solid` from v0.18.0 to v0.18.1](https://github.com/solidjs-community/eslint-plugin-solid/compare/v0.18.0...v0.18.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`ba067f6`](https://github.com/andreww2012/eslint-config-un/commit/ba067f6d5e6e39e3b95ab2dffa53f2854666b6d1) - node: updated [`eslint-plugin-n` from v18.3.0 to v18.4.1](https://github.com/eslint-community/eslint-plugin-n/compare/v18.3.0...v18.4.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`2886283`](https://github.com/andreww2012/eslint-config-un/commit/28862836b646c3b4a149a64eefcfc70c855c2269) - zod: updated [`eslint-plugin-zod` from v4.14.2 to v5.0.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.14.2...eslint-plugin-zod@5.0.0), [`eslint-plugin-zod-mini` from v1.11.2 to v2.0.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.11.2...eslint-plugin-zod-mini@2.0.0) and [`eslint-plugin-zod-core` from v1.1.4 to v2.0.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.1.4...eslint-plugin-zod-core@2.0.0):
  
  - ❌ `zod/no-string-schema-with-uuid` rule was removed

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`bb7511d`](https://github.com/andreww2012/eslint-config-un/commit/bb7511d75c990af6143ae2bf302b090ddf68d3f7) - Export `GLOB_MARKDOWN_SUPPORTED_CODE_BLOCKS` and `GLOB_MDX_SUPPORTED_CODE_BLOCKS` constants from the `globs` entrypoint

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`9eb5417`](https://github.com/andreww2012/eslint-config-un/commit/9eb5417507a8e8c13c10ba3806faac19ac912557) - cspell: updated [`@cspell/eslint-plugin` from v10.3.3 to v10.3.6](https://github.com/streetsidesoftware/cspell/compare/v10.3.3...v10.3.6)

- [`1c2a082`](https://github.com/andreww2012/eslint-config-un/commit/1c2a082cc00079d914d9de1e80c59bf718020e27) - json: updated [`@eslint/json` from v2.1.0 to v2.1.1](https://github.com/eslint/json/compare/json-v2.1.0...json-v2.1.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`5c622f6`](https://github.com/andreww2012/eslint-config-un/commit/5c622f6c55bd3533f91f595f6c9af5a03902eda2) - tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.103.2 to v5.104.1](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.103.2...@tanstack/eslint-plugin-query@5.104.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`f695aea`](https://github.com/andreww2012/eslint-config-un/commit/f695aea15682447fc7ccf77a33899fb4c377be3b) - jsdoc: updated [`eslint-plugin-jsdoc` from v64.5.4 to v65.0.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v64.5.4...v65.0.1)

- [`a8a3152`](https://github.com/andreww2012/eslint-config-un/commit/a8a31523990e32b0faceaa6c55072b57122013a5) - formatJs: updated [`eslint-plugin-formatjs` from v8.1.0 to v8.1.1](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.1.0...eslint-plugin-formatjs@8.1.1)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`c42385d`](https://github.com/andreww2012/eslint-config-un/commit/c42385d5aad55f4afb7a02250fb8674d06b08ba1) - nextJs: updated [`@next/eslint-plugin-next` from v16.3.6 to v16.4.0](https://github.com/vercel/next.js/compare/v16.3.6...v16.4.0)

- [#57](https://github.com/andreww2012/eslint-config-un/pull/57) [`e9d69b3`](https://github.com/andreww2012/eslint-config-un/commit/e9d69b3a74af09a182012286b049cbfe1991f545) - turbo: updated [`eslint-plugin-turbo` from v2.11.4 to v2.11.7](https://github.com/vercel/turborepo/compare/v2.11.4...v2.11.7)

- [`dacd5a6`](https://github.com/andreww2012/eslint-config-un/commit/dacd5a67bdbcc1c4f4f062efbc9fb6787a385ee3) - betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.7.0 to v4.9.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.7.0...v4.9.0)

- [`923eb61`](https://github.com/andreww2012/eslint-config-un/commit/923eb61c6770c088d981009c5fb9424b2f5cab1b) - nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.5.6 to v7.5.8](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.5.6...v7.5.8)

## 1.0.0-rc.3

### Minor Changes

- 46e71a8: packageJson: updated [`eslint-plugin-package-json` from v1.9.0 to v1.10.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.9.0...v1.10.0):
  
  - 🟢 enabled [`package-json/require-package-json-export`](https://eslint-plugin-package-json.dev/rules/require-package-json-export) rule

### Patch Changes

- f0b7136: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.5.5 to v7.5.6](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.5.5...v7.5.6)
- 8792bf8: perfectionist: updated [`eslint-plugin-perfectionist` from v5.11.1 to v5.12.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.11.1...v5.12.1)
- 4eb624f: formatJs: updated [`eslint-plugin-formatjs` from v8.0.5 to v8.1.0](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.0.5...eslint-plugin-formatjs@8.1.0)
- 3992d68: vue: updated [`eslint-plugin-vue` from v10.11.0 to v10.11.1](https://github.com/vuejs/eslint-plugin-vue/compare/v10.11.0...v10.11.1)
- eb268c1: turbo: updated [`eslint-plugin-turbo` from v2.11.2 to v2.11.3](https://github.com/vercel/turborepo/compare/v2.11.2...v2.11.3)
- 3a2941e: nextJs: updated [`@next/eslint-plugin-next` from v16.3.5 to v16.3.6](https://github.com/vercel/next.js/compare/v16.3.5...v16.3.6)
- 688d3c6: mobx: updated [`eslint-plugin-mobx` from v0.0.14 to v0.1.0](https://github.com/mobxjs/mobx/compare/eslint-plugin-mobx@0.0.13...eslint-plugin-mobx@0.1.0)
- bd34596: astro: updated [`astro-eslint-parser` from v3.1.0 to v3.2.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v3.1.0...v3.2.0)
- 7157ba0: jsInline: updated [`eslint-plugin-html` from v8.2.0 to v8.2.1](https://github.com/BenoitZugmeyer/eslint-plugin-html/compare/v8.2.0...v8.2.1), which fixes ESLint v10.11.0+ compatibility, so our patch is dropped. It stays inlined, as otherwise it silently skips `<script>` tags under Yarn Plug'n'Play
- 986c283: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.20.5 to v5.20.8](https://github.com/Rel1cx/eslint-react/compare/v5.20.5...v5.20.8)
- 421edd2: fileProgress: `eslint-plugin-file-progress` is now inlined into the package with a patch that fixes the terminal cursor staying hidden after lint errors, crashes or Ctrl+C. Additionally, the end of ESLint output is no longer erased on success
- f6ce4e3: qwik: updated [`eslint-plugin-qwik` from v1.20.0 to v1.20.1](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.20.0...eslint-plugin-qwik@1.20.1)
- 9dd5a5e: tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.4.7 to v0.4.11](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.4.7...@tsrx/eslint-plugin@0.4.11)

## 1.0.0-rc.2

### Minor Changes

- c614ed3: unicorn: `enforcePrefixForBooleanNames` option now allows the `cannot` prefix and no longer allows `do` by default, so functions like `doWork()` are not reported by [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md) rule as non-booleans
- 276c9c8: unicorn: updated [`eslint-plugin-unicorn` from v75.0.0 to v76.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v75.0.0...v76.0.0):
  
  - 🟢 enabled [`unicorn/prefer-combined-guards`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-combined-guards.md) rule
- b23f871: markdown: updated [`eslint-plugin-sentences-per-line` from v0.1.3 to v0.1.6](https://github.com/JoshuaKGoldberg/sentences-per-line/compare/eslint-plugin-sentences-per-line@v0.1.3...eslint-plugin-sentences-per-line@v0.1.6) and added a new option `options` to the `sentencesPerLine` sub-config, controlling the options of its only rule, [`sentences-per-line/one`](https://github.com/JoshuaKGoldberg/sentences-per-line/blob/HEAD/packages/eslint-plugin-sentences-per-line/docs/rules/one.md)
- 30320a2: packageJson: updated [`eslint-plugin-package-json` from v1.8.1 to v1.9.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.8.1...v1.9.0):
  
  - Added a new option `allowedDistTags` controlling 🟢 enabled by default [`package-json/restrict-dist-tags`](https://eslint-plugin-package-json.dev/rules/restrict-dist-tags) rule, with no dist-tags allowed by default

### Patch Changes

- ae25393: cloudfrontFunctions: stopped reporting `cloudfront` imports and documented runtime features like `**` and `globalThis`, and disabled rules suggesting syntax CloudFront doesn't support. Node.js globals missing in CloudFront are now reported by [`no-undef`](https://eslint.org/docs/latest/rules/no-undef)
- 30c709c: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.103.1 to v5.103.2](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.103.1...@tanstack/eslint-plugin-query@5.103.2)
- b741651: jsdoc: updated [`eslint-plugin-jsdoc` from v64.5.2 to v64.5.4](https://github.com/gajus/eslint-plugin-jsdoc/compare/v64.5.2...v64.5.4)
- 11d2b89: zod: updated [`eslint-plugin-zod` from v4.14.0 to v4.14.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.14.0...eslint-plugin-zod@4.14.2), [`eslint-plugin-zod-mini` from v1.11.0 to v1.11.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.11.0...eslint-plugin-zod-mini@1.11.2) and [`eslint-plugin-zod-core` from v1.1.2 to v1.1.4](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.1.2...eslint-plugin-zod-core@1.1.4)
- 61245a6: turbo: updated [`eslint-plugin-turbo` from v2.10.13 to v2.11.2](https://github.com/vercel/turborepo/compare/v2.10.13...v2.11.2)
- 874d77c: expectType: updated [`eslint-plugin-expect-type` from v0.6.2 to v0.7.0](https://github.com/JoshuaKGoldberg/eslint-plugin-expect-type/compare/v0.6.2...v0.7.0)
- 9d6e1cb: formatJs: updated [`eslint-plugin-formatjs` from v8.0.3 to v8.0.5](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@8.0.3...eslint-plugin-formatjs@8.0.5)
- 522d208: ts: updated [`typescript-eslint` from v8.70.0 to v8.70.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.70.0...v8.70.1)
- de9a084: tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.4.5 to v0.4.7](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.4.5...@tsrx/eslint-plugin@0.4.7)
- ce69c0d: es: updated [`eslint-plugin-es-x` from v10.0.0 to v10.0.1](https://github.com/eslint-community/eslint-plugin-es-x/compare/v10.0.0...v10.0.1)
- 3bcc5d8: regexp: updated [`eslint-plugin-regexp` from v3.3.0 to v3.3.1](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v3.3.0...v3.3.1)
- ea8dc20: deMorgan: updated [`eslint-plugin-de-morgan` from v2.1.3 to v2.2.0](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v2.1.3...v2.2.0)
- d56fac8: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.5.3 to v7.5.5](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.5.3...v7.5.5)
- 6fad4bd: erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.7.1 to v0.7.2](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.7.1...0.7.2)
- 65ad61d: jsInline: fixed linting HTML files crashing with `TypeError: Cannot read private member #ruleDefinitions` on ESLint v10.11.0+. `eslint-plugin-html` is now inlined into the package with a patch until [it is fixed upstream](https://github.com/BenoitZugmeyer/eslint-plugin-html/issues/342)
- b3ecbcb: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.19.1 to v5.20.5](https://github.com/Rel1cx/eslint-react/compare/v5.19.1...v5.20.5)

## 1.0.0-rc.1

### Minor Changes

- 8ae3753: Added a new config `civet` which uses [`eslint-plugin-civet`](https://npmx.dev/eslint-plugin-civet), ❓ enabled if `@danielx/civet` package is installed
- 02c7562: astro: updated [`eslint-plugin-astro` from v3.1.0 to v3.2.1](https://github.com/ota-meshi/eslint-plugin-astro/compare/v3.1.0...v3.2.1), so `astro/jsx-a11y/*` rules now also work with `eslint-plugin-jsx-a11y-x` and respect `configJsxA11y` options and `jsx-a11y` plugin settings with either plugin. If neither it nor `eslint-plugin-jsx-a11y` can be loaded from the project root (pnpm prevents it by default), the `astro/jsxA11y` config is now disabled instead of reporting errors in every `.astro` file
- 57a5632: vue: added a new `knownDirectiveNames` option to exempt directives from [`vue/no-undef-directives`](https://eslint.vuejs.org/rules/no-undef-directives.html). Both it and `knownComponentNames` now also accept the object notation, which lets you drop any of the names added behind the scenes, including the Nuxt auto-imported ones, by setting the value to `false`
- 2d6af3b: unicorn: updated [`eslint-plugin-unicorn` from v74.0.0 to v75.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v74.0.0...v75.0.0):
  
  - The following rules were 🟢 enabled:
    - [`unicorn/no-async-iterator-callback`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-async-iterator-callback.md)
    - [`unicorn/no-unused-builtin-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-builtin-method-return.md)
    - [`unicorn/no-unused-iterator-helper`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-iterator-helper.md)
    - [`unicorn/no-using-resource-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-using-resource-escape.md)
    - [`unicorn/prefer-temporal-conversion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-temporal-conversion.md)
  - 🟢 enabled [`unicorn/no-useless-set-construction`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-set-construction.md) rule and added it to the `noStylisticRules` config
  - The following rules were 🟢 enabled in ⚙️ `css` sub-config:
    - [`unicorn/no-deprecated-css-features`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-deprecated-css-features.md)
    - [`unicorn/no-duplicate-css-selectors`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-css-selectors.md)
    - [`unicorn/no-duplicate-font-family-names`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-font-family-names.md)
    - [`unicorn/no-invalid-media-features`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-media-features.md)
    - [`unicorn/no-nesting-with-mixed-specificity`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-nesting-with-mixed-specificity.md)
    - [`unicorn/no-unknown-css-annotations`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unknown-css-annotations.md)
    - [`unicorn/no-unknown-pseudo-selectors`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unknown-pseudo-selectors.md)
    - [`unicorn/no-unscoped-css-nesting-selector`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unscoped-css-nesting-selector.md)
  - The following rules were 🟢 enabled in ⚙️ `css` sub-config and added to the `noStylisticRules` config:
    - [`unicorn/no-redundant-nested-style-rules`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-redundant-nested-style-rules.md)
    - [`unicorn/prefer-media-feature-range-syntax`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-media-feature-range-syntax.md)
  - The following rules were 🔴 not enabled:
    - [`unicorn/prefer-iterator-zip`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-zip.md)
    - [`unicorn/prefer-json-import`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-json-import.md)
    - [`unicorn/prefer-uint8array-hex`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-uint8array-hex.md)
  - 🔴 not enabled [`unicorn/prefer-combined-guards`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-combined-guards.md) rule, but added it to the `noStylisticRules` config
  - ⚠️ [`unicorn/no-unused-array-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v74.0.0/docs/rules/no-unused-array-method-return.md) rule was disabled because it got deprecated
  - [`unicorn/prefer-early-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-early-return.md) rule now uses the `checkShortBodies` option, so it also reports a bare `return;` guard followed by a single statement
  - [`unicorn/prefer-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-ternary.md) rule now uses the `only-single-line` option, so it no longer reports `if` statements that would become a multi-line ternary
- a92566e: [**BREAKING**] vue, svelte: `reportUnusedDisableDirectives` option now takes a severity instead of a boolean, and `svelte` config got the same option. Unless set, both inherit the severity of the `linterOptionsReportUnusedDisableDirectives` root option, so [`vue/comment-directive`](https://eslint.vuejs.org/rules/comment-directive.html) and [`svelte/comment-directive`](https://sveltejs.github.io/eslint-plugin-svelte/rules/comment-directive) now report unused disable directives as warnings by default instead of errors

### Patch Changes

- 642c484: [**BREAKING**] markdownPreferences: `enforceCasing` option now defaults to `false` because [`markdown-preferences/heading-casing`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/heading-casing.html) and [`markdown-preferences/table-header-casing`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/table-header-casing.html) rules usually produce many false positives. Set it to `true` to enforce sentence case like before
- 6fe2955: Marked the following rules as requiring network access:
  
  - [`lockfile/shrinkwrap`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/shrinkwrap.md)
  - [`node-dependencies/valid-engines`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/valid-engines.html)
- 084a06a: formatJs: updated [`eslint-plugin-formatjs` from v7.0.0 to v8.0.3](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@7.0.0...eslint-plugin-formatjs@8.0.3)
- aafe009: unocss: updated [`@unocss/eslint-plugin` from v66.10.3 to v66.10.5](https://github.com/unocss/unocss/compare/v66.10.3...v66.10.5)
- 4c149bc: noRelativeImportPaths: updated [`eslint-plugin-no-relative-import-paths` from v1.6.1 to v1.7.3](https://github.com/MelvinVermeer/eslint-plugin-no-relative-import-paths/compare/v1.6.1...68f59689604cf7d6706342b2aea244d7f1b44e2e)
- 97e08a2: tsdoc: updated [`eslint-plugin-tsdoc` from v0.5.2 to v0.5.3](https://github.com/microsoft/tsdoc/compare/eslint-plugin-tsdoc_v0.5.2...32d0e6d3dfddba03d864d7c6a3986f3505e885cf)
- 682880a: e18e: updated [`@e18e/eslint-plugin` from v0.8.0 to v0.8.1](https://github.com/e18e/eslint-plugin/compare/0.8.0...0.8.1)
- 34698b4: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.102.8 to v5.103.1](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.102.8...@tanstack/eslint-plugin-query@5.103.1)
- d47f95b: cspell: updated [`@cspell/eslint-plugin` from v10.3.2 to v10.3.3](https://github.com/streetsidesoftware/cspell/compare/v10.3.2...v10.3.3)
- 3356749: compat: updated [`browserslist` from v4.28.9 to v4.29.0](https://github.com/browserslist/browserslist/compare/4.28.9...4.29.0)
- 609f2c4: tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.4.1 to v0.4.5](https://github.com/tsrx-org/tsrx/compare/@tsrx/eslint-plugin@0.4.1...@tsrx/eslint-plugin@0.4.5)
- 24923be: jsdoc: updated [`eslint-plugin-jsdoc` from v64.5.0 to v64.5.2](https://github.com/gajus/eslint-plugin-jsdoc/compare/v64.5.0...v64.5.2)
- b34ebbf: html, angular, react, svelte: updated [`@html-eslint/*` from v0.66.0 to v0.66.1](https://github.com/yeonjuan/html-eslint/compare/v0.66.0...v0.66.1)
- c12b7f6: zod: updated [`eslint-plugin-zod` from v4.13.1 to v4.14.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.13.1...eslint-plugin-zod@4.14.0), [`eslint-plugin-zod-mini` from v1.10.1 to v1.11.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.10.1...eslint-plugin-zod-mini@1.11.0) and [`eslint-plugin-zod-core` from v1.1.1 to v1.1.2](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.1.1...eslint-plugin-zod-core@1.1.2)
- c002c8c: css: updated [`@eslint/css-tree` from v4.1.0 to v4.1.1](https://github.com/eslint/csstree/compare/css-tree-v4.1.0...css-tree-v4.1.1)
- dbd7e08: functional: updated [`eslint-plugin-functional` from v10.0.0 to v10.0.1](https://github.com/eslint-functional/eslint-plugin-functional/compare/v10.0.0...v10.0.1)

## 1.0.0-rc.0

### Minor Changes

- 8b1ddfe: node: updated [`eslint-plugin-n` from v18.2.2 to v18.3.0](https://github.com/eslint-community/eslint-plugin-n/compare/v18.2.2...v18.3.0):
  
  - 🔴 not enabled [`node/prefer-import/assert-strict`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-import/assert-strict.md) rule
  - 🟢 enabled [`node/prefer-process-get-builtin-module`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-process-get-builtin-module.md) rule
- 7111815: sonar:
  
  - [**BREAKING**] `sonar/test-check-exception` rule is now only enabled if `testsRules` option is set to `true`
  - Added typing for the plugin's `detectedModuleType` shared setting
  - 🔴 `sonar/code-eval` rule is now explicitly not enabled (previously was ignored as it was deemed deprecated in the plugin changelog, but it is still not)
- 8a08ede: Added a new root option `environment` and `ESLINT_CONFIG_UN_ENVIRONMENT` environment variable to override the detected environment: CI or editor
- 7930965: ember: updated [`eslint-plugin-ember` from v13.4.1 to v13.5.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.4.1...v13.5.0):
  
  - 🟢 enabled [`ember/no-legacy-computed`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-legacy-computed.md) rule
  - 🟢 enabled [`ember/no-legacy-helper-imports`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-legacy-helper-imports.md) rule
  - 🟢 enabled [`ember/no-test-this-set-get`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-test-this-set-get.md) rule in the ⚙️ `testFiles` sub-config
- a214bdc: react: added a new sub-config `html` which uses [`@html-eslint/eslint-plugin-react`](https://npmx.dev/@html-eslint/eslint-plugin-react), ✅ enabled by default
- ff5f4d0: [**BREAKING**] Added a new root option `parsing` which is now a single place that controls how non-JS languages are parsed. Following that, these sub-configs have been removed:
  
  - `astro/setup`
  - `ripple/setup`
  - `svelte/setup`
  - `ts/setup`
  - `ts/typeAware/setup`
  
  Additionally, `format.usePlainParser` now requires the config to specify `files` and warns when it does not. It previously worked without them only because the parser was assigned at the `format` config's position and every later parser overrode it; parsers are now assigned after all the Configs, so an unscoped `eslint-parser-plain` would parse the whole project as plain text.
- 9b5b3ae: [`import-integrity-lint` plugin `mode` setting](https://nebrius.github.io/import-integrity-lint/configuration/repo-level-options.html#mode) is now automatically set to `one-shot` if the resolved `environment` is `ci`
- 57fd3d6: `files` and `ignores` Config options now support the function form, which receives the patterns the option would be resolved to if it was not passed. This form can be useful for configs like `import/allowDefaultExport`, where you may want to add your `files` to allow the `export default` in, not to override the default list
- f84f5f9: vue: [Nuxt auto-imports](https://nuxt.com/docs/4.x/guide/concepts/auto-imports) are no longer reported as undefined by the `vue/nuxt` config, provided that `nuxt prepare` or `nuxt dev` has been run. This config also got a new option `buildDir` which points at the Nuxt build directory for when your Nuxt config cannot be loaded or lives above the directory ESLint runs in. Additionally, `v4DirectoryStructure` and `vueOrNuxtProjectDir` options now default to what your Nuxt config resolves to, instead of being guessed from the installed `nuxt` major version
- eeb11bd: [**BREAKING**] `plugin{Renames,Overrides}` root options have been replaced with `plugins.<pluginPrefix>.{prefix,plugin}`, where `plugins` is a new root option which accepts an object whose keys are plugin prefixes and values are objects to which the renaming and overriding functionality has moved. Additionally, all `settings` config options have been removed in favor of providing plugin settings via `plugins.<pluginPrefix>.settings`
- 9e89528: angular: updated [`@angular-eslint/{eslint-plugin,eslint-plugin-template,template-parser}` from v22.1.0 to v22.5.0](https://github.com/angular-eslint/angular-eslint/compare/v22.1.0...v22.5.0):
  
  - 🟢 enabled [`angular-template/prefer-style-binding`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-style-binding.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`angular/reactive-context-must-read-signal`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/reactive-context-must-read-signal.md) rule
- 113e50f: zod:
  
  - updated [`eslint-plugin-zod` from v4.9.0 to v4.13.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.9.0...eslint-plugin-zod@4.13.1):
    - 🟢 enabled the following rules:
      - [`zod/prefer-map-set-size-over-min-max`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-map-set-size-over-min-max.md) and added it to the `noStylisticRules` config
      - [`zod/prefer-string-length-over-min-max`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-string-length-over-min-max.md) and added it to the `noStylisticRules` config
      - [`zod/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-validate.md) (only if detected zod version is >=4.6)
    - added a new option `schemaCompiler`, controlling the following rules:
      - [`zod/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-dynamic-schema-value.md), enabled if set to `'zodCompilerPackage'` (the default if `zod-compiler` package is installed)
      - [`zod/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-function-scoped-schema.md), enabled if set to `'zodCompileBuiltIn'`
  - updated [`eslint-plugin-zod-mini` from v1.6.0 to v1.10.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.6.0...eslint-plugin-zod-mini@1.10.1):
    - 🟢 enabled the following rules:
      - [`zod-mini/no-native-enum`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-native-enum.md) (only if detected zod version is >=4)
      - [`zod-mini/no-promise-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-promise-schema.md) (only if detected zod version is >=4)
      - [`zod-mini/prefer-map-set-size-over-min-max`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-map-set-size-over-min-max.md) and added it to the `noStylisticRules` config
      - [`zod-mini/prefer-string-length-over-min-max`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-string-length-over-min-max.md) and added it to the `noStylisticRules` config
      - [`zod-mini/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-validate.md) (only if detected zod version is >=4.6)
    - added a new option `schemaCompiler` to the `mini` sub-config (inherits the parent config value by default), controlling the following rules:
      - [`zod-mini/no-dynamic-schema-value`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-dynamic-schema-value.md), enabled if set to `'zodCompilerPackage'`
      - [`zod-mini/no-function-scoped-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-function-scoped-schema.md), enabled if set to `'zodCompileBuiltIn'`
  - updated [`eslint-plugin-zod-core` from v1.0.9 to v1.1.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.0.9...eslint-plugin-zod-core@1.1.1) and 🟢 enabled [`zod-core/prefer-validate`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-core/docs/rules/prefer-validate.md) rule (only if detected zod version is >=4.6)
- 3017073: un: added a new rule `un/no-distributive-never-check` that reports checking type parameters against `never`: `type IsNever<T> = T extends never ? true : false`.
  This is almost never what you want because conditional types are distributive with regard to a type parameter and are checking its union members one by one, but `never` is a union of zero members, which leads to the whole conditional resolving to the unexpected third value - neither `true` nor `false` - `never`.
- 6165804: `.gitignore` files are now being sought recursively by default (the `gitignore` root option now sets `recursive: true` by default)
- 25fcd22: ts: updated [`typescript-eslint` from v8.65.0 to v8.70.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.65.0...v8.70.0):
  
  - 🟢 enabled [`ts/no-generated-empty-object-type`](https://typescript-eslint.io/rules/no-generated-empty-object-type) rule
- a214bdc: angular: added a new sub-config `template/html` which uses [`@html-eslint/eslint-plugin-angular-template`](https://npmx.dev/@html-eslint/eslint-plugin-angular-template), ❓ enabled if Angular version is at least 18 and `template` sub-config is not disabled
- 6766b0a: playwright: updated [`eslint-plugin-playwright` from v2.11.0 to v2.12.0](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.11.0...v2.12.0):
  
  - 🟢 enabled [`playwright/no-action-timeout`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-action-timeout.md) rule
  - 🟢 enabled [`playwright/no-export`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-export.md) rule
  - 🟢 enabled [`playwright/no-identical-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-identical-title.md) rule
  - 🟡 enabled [`playwright/no-magic-timeouts`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-magic-timeouts.md) rule (warning)
  - 🟢 enabled [`playwright/no-template-literal-title`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-template-literal-title.md) rule
  - 🟢 enabled [`playwright/no-test-return-statement`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-test-return-statement.md) rule
  - 🔴 not enabled [`playwright/prefer-ending-with-an-expect`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/prefer-ending-with-an-expect.md) rule
  - 🟢 enabled [`playwright/require-annotation-reason`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/require-annotation-reason.md) rule
- ae2326c: solid: updated [`eslint-plugin-solid` from v0.14.5 to v0.18.0](https://github.com/solidjs-community/eslint-plugin-solid/compare/v0.14.5...v0.18.0):
  
  - Added support for the plugin's shared settings, provided via the `plugins.solid.settings` root option: `version` sets the Solid version the linted code targets, and `moduleSources` registers extra modules Solid's primitives are imported from, such as a custom renderer or a re-exporting wrapper
  - 🟢 enabled the following rules:
    - [`solid/no-boolean-enumerated-attribute`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-boolean-enumerated-attribute.md)
  - 🟢 enabled the following rules if the resolved Solid major version is at least 2:
    - [`solid/no-accessor-as-prop`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-accessor-as-prop.md)
    - [`solid/no-browser-globals-in-server-function`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-browser-globals-in-server-function.md)
    - [`solid/no-invalid-server-capture`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-invalid-server-capture.md)
    - [`solid/no-module-scope-reactive-primitive`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-module-scope-reactive-primitive.md)
    - [`solid/no-restated-default-options`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-restated-default-options.md)
    - [`solid/no-single-arg-create-effect`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-single-arg-create-effect.md)
    - [`solid/no-store-mutation-outside-setter`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-store-mutation-outside-setter.md)
    - [`solid/no-unused-signal`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-unused-signal.md)
    - [`solid/no-write-in-pure-computation`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/no-write-in-pure-computation.md)
    - [`solid/prefer-onSettled-for-side-effects`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-onSettled-for-side-effects.md)
    - [`solid/prefer-structured-class`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/prefer-structured-class.md)
    - [`solid/removed-api`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/removed-api.md)
    - [`solid/require-async-server-function`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/require-async-server-function.md)
    - [`solid/valid-use-server`](https://github.com/solidjs-community/eslint-plugin-solid/blob/HEAD/packages/eslint-plugin-solid/docs/valid-use-server.md)
- dc8f042: node, unicorn: [`unicorn/prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) rule is now always enabled in the `unicorn` config, and disabled in the `node` config when the supported Node.js version range from `package.json` does not guarantee this feature is fully supported in this range
- 165a5e4: tailwind: updated [`eslint-plugin-tailwindcss` from v4.2.0 to v4.4.0](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v4.2.0...v4.4.0):
  
  - 🟢 enabled [`tailwindcss/enforces-canonical-classname`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/enforces-canonical-classname.md) rule
- a214bdc: svelte: added a new sub-config `html` which uses [`@html-eslint/eslint-plugin-svelte`](https://npmx.dev/@html-eslint/eslint-plugin-svelte), ✅ enabled by default
- 6f479bd: erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.4.2 to v0.7.1](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.4.2...0.7.1):
  
  - 🟢 enabled [`erasable-syntax-only/export-aliases`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/blob/HEAD/docs/rules/export-aliases.md) rule
- 04b474a: [**BREAKING**] css, betterTailwind: `customSyntax` and `tolerantMode` now configure the `parsing/css` entry instead of this config's own, the TailwindCSS syntax is applied to every file parsed as CSS when `tailwindcss` is installed, and `parsing.css.languageOptions` overrides both. Following that, `betterTailwind.configCss` no longer needs the `css` config to be enabled, so Tailwind classes in CSS files can be linted without enabling a single `@eslint/css` rule
- fd67d3c: The following configs no longer ignore HTML files, so their rules now also lint the JavaScript inside `<script>` tags (requires the `jsInline` config to be enabled):
  
  - `arrowReturnStyle`
  - `compat`
  - `e18e`, both in `e18e/modernization` and `e18e/performance-improvements` eslint configs
  - `functional`
  - `math`
  - `noUnsanitized`
  - `perfectionist`, in every `perfectionist/<rule name>` eslint config
  - `un`
  - `unicorn`
  - `unnecessaryAbstractions`
  - `webComponents`
  - `youDontNeedLodashUnderscore`
- a171679: Added a new config `safeql` which uses [`@ts-safeql/eslint-plugin`](https://npmx.dev/@ts-safeql/eslint-plugin), ❓ enabled if `@ts-safeql/sql-tag` package is installed
- 5a48cdb: [**BREAKING**] betterTailwind: removed the `cssLinting` option in favor of the new `configCss` sub-config, which lints CSS files in a dedicated ESLint config instead of appending the `files` of the `css` config to the parent ones. Specifying `files` of the parent config now disables it unless `configCss` is set explicitly.
- 48c0307: [**BREAKING**] import: added a new option `extraneousDependenciesCheck` that replaces `allowDevDependencies` and `extraneousDependenciesWhitelist` and provides better control of the [`import/no-extraneous-dependencies`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md) rule options, including the new `packageDir` sub-option that specifies the directories to read `package.json` files from - useful in monorepos, where the root `package.json` is otherwise invisible to the files inside workspace packages. Additionally, when `mode` root option is set to `lib`, all `files` from the `tests` config combined with the patterns targeting config files will not be considered library code and therefore allowed to import modules listed in `devDependencies`; this stops flagging `vitest` imports, for example
- 038f5ef: vue: added a new `enforcePropsDestructuring` option to configure [`vue/define-props-destructuring`](https://eslint.vuejs.org/rules/define-props-destructuring.html) rule, which forbids destructuring by default
- c6929a6: `gitignore` root option no longer requires a `.gitignore` file to be present in the current working directory: a nested file, a file in a parent directory or `.gitmodules` are now each enough on their own (`strict: false` is now passed to the underlying package by default). Additionally, the resolved configs cache is now keyed on the generated ignore patterns instead of the root `.gitignore` contents only, so editing a nested file no longer serves a stale config
- 948f984: Added a new root option `baselineAvailability` which sets the `available` option of every `use-baseline` rule: [`css/use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md), [`html/use-baseline`](https://html-eslint.org/docs/rules/use-baseline), [`html-angular/use-baseline`](https://html-eslint.org/docs/angular-template/rules/use-baseline), [`html-react/use-baseline`](https://html-eslint.org/docs/react/rules/use-baseline) and [`html-svelte/use-baseline`](https://html-eslint.org/docs/svelte/rules/use-baseline)
- a02b817: sonar: updated [`eslint-plugin-sonarjs` from v4.2.0 to v4.2.1](https://github.com/SonarSource/SonarJS/blob/6b11c6ee96a415548f9e754f6764a0b3c30aa45f/packages/analysis/src/jsts/rules/CHANGELOG.md#2026-09-15-version-421):
  
  - The following rules were 🟢 enabled:
    - `sonar/avoid-mutating-nested-properties-of-shallow-clones`
    - `sonar/no-debounce-throttle-in-render`
    - `sonar/no-mutate-reactive-state-in-updated-hook`
    - `sonar/no-vue-class-component`
    - `sonar/prefer-native-axios-alternative`
    - `sonar/prefer-native-jquery-alternative`
  - ❓ enabled `sonar/no-vue-mixins` rule if `vue` package is installed
  - The following rules were enabled ❓ if `testsRules` option is set to `true`:
    - `sonar/composite-assertions`
    - `sonar/no-duplicate-parameterized-test-case`
    - `sonar/no-empty-parameterized-test-dataset`
    - `sonar/prefer-cypress-should`
    - `sonar/synchronous-exception-assertions`
  - The following rules were 🔴 not enabled because they overlap with rules from other configs:
    - `sonar/no-networkidle-wait` <!-- cspell:disable-line -->
    - `sonar/testing-library-prefer-query-by-disappearance`
    - `sonar/testing-library-query-assertion`
    - `sonar/vitest-mock-at-module-scope`
- ace6132: svelte: updated [`eslint-plugin-svelte` from v3.22.0 to v3.23.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.22.0...eslint-plugin-svelte@3.23.0):
  
  - 🟢 enabled [`svelte/prefer-attribute-interpolation`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-attribute-interpolation) rule and added it to the `noStylisticRules` config
- 738153a: vue: updated [`eslint-plugin-vue` from v10.10.0 to v10.11.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.10.0...v10.11.0):
  
  - 🟢 enabled [`vue/no-shadow-native-events`](https://eslint.vuejs.org/rules/no-shadow-native-events.html) rule
- e03f2dd: Now, when a required dependency fails to resolve, the reason for why it was requested is shown (for example, "used in config X" for plugins)
- e06b022: unicorn: `enforcePrefixForBooleanNames` option now supports all the [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md) rule option fields with enhanced types and smart defaults. For example, it now sets some [`wrappers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md#wrappers) to support some popular Vue's and other libraries' classes/interfaces that variables with boolean semantics might be typed as, like Vue's `Ref`s
- 10a68b0: import: added a new sub-config `allowDefaultExport`, enabled by default, which gives explicit control over which files are allowed to have default exports
- 4315067: [**BREAKING**] Dropped support for ESLint 9 as [it reached end of life on 2026-08-06](https://eslint.org/version-support).
- bd81418: unicorn: updated [`eslint-plugin-unicorn` from v72.0.0 to v74.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v72.0.0...v74.0.0):
  
  - 🔴 not enabled [`unicorn/consistent-arrow-return-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-arrow-return-style.md) rule, but added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/iteration-fallback-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/iteration-fallback-style.md) rule, but added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/no-barrel-files`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-barrel-files.md) rule
  - 🟢 enabled [`unicorn/no-unsafe-sqlite-interpolation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-sqlite-interpolation.md) rule
  - 🔴 not enabled [`unicorn/single-line-block-comment-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/single-line-block-comment-style.md) rule, but added it to the `noStylisticRules` config
- bb07b36: css: added a new sub-config `scss` which parses `.scss` files via the syntax provided by [`@humanwhocodes/scsstree`](https://npmx.dev/@humanwhocodes/scsstree) and applies the same [`@eslint/css`](https://npmx.dev/@eslint/css) rules
- 508c98d: [**BREAKING**] Dropped support for Node.js 25, which has reached its end-of-life, and raised the minimum supported v24 and v26 versions. The officially supported Node.js versions range is now `^22.23.1 || ^24.18.0 || >=26.4.0`
- b5b809c: Added the following options to built-in `un/no-multiple-consecutive-spaces` rule:
  
  - `allow{Leading,Trailing}Spaces`, which control whether multiple leading/trailing consecutive spaces will be flagged by this rule. Each accepts:
    - `'always'` (default)
    - `'never'`
    - `'stringOnly'` (only at the very start/end of the whole string)
    - `'linesOnly'` (only right after/before a line break). Note that a run of spaces at the start or end of the whole string is governed by the string variant, not the line one.
  - `checkTemplateLiterals`, defaulting to `true`, which controls whether template literal strings should also be checked.
  - `checkTaggedTemplateLiterals`, defaulting to `false`, which controls whether tagged template literals (like `sql`, `html`, `css`, `String.raw`, etc.) should also be checked.
  - `spaceCharacters`, an object controlling which characters count as a space: `space` (U+0020, `true` by default), `tab` and `unicodeSpaces` (every Unicode space separator, like no-break space). The object is merged with the default, so `{tab: true}` keeps regular spaces enabled.
  - `reportMixedSpaces`, defaulting to `true`, which reports runs made of different kinds of space characters (like a regular space next to a no-break space) regardless of `spaceCharacters`, `allowSpacesOnly` and `allow{Leading,Trailing}Spaces`, since such runs are almost always accidental.
  - `ignorePatterns`, an array of regular expression strings (compiled with the `u` flag); a string literal or template literal whose source text (between the quotes or backticks) matches any of them is skipped entirely.
- a1961db: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.3.0 to v7.5.3](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.3.0...v7.5.3):
  
  - 🟢 enabled [`nestjs/forward-ref-injection-should-use-wrapper-type`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/forward-ref-injection-should-use-wrapper-type.md) rule
  - 🟢 enabled [`nestjs/swagger-file-upload-should-be-documented`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/swagger-file-upload-should-be-documented.md) rule
  - 🟢 enabled [`nestjs/uploaded-file-should-be-validated`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/uploaded-file-should-be-validated.md) rule
- 59dbddb: nodeDependencies: fixed `enforceAbsoluteVersion: true` not enforcing absolute versions on `dependencies`, contrary to its documentation. Also added an `'always'` value, which additionally covers `peerDependencies` and `optionalDependencies`
- a5f7842: [**BREAKING**] markdown, mdx: removed `lintCodeBlocks`, `codeBlocksIgnoredLanguages`, `codeBlocksImpliedStrictMode` and `overridesCodeBlocks` config options in favor of the new `codeBlocks` sub-config, enabled by default
- d68e151: jsdoc: updated [`eslint-plugin-jsdoc` from v63.3.3 to v64.4.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.3.3...v64.4.0):
  
  - 🟢 enabled [`jsdoc/no-unnecessary-type-assertion`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-unnecessary-type-assertion.md) rule
  - 🔴 not enabled [`jsdoc/ts-ban-ts-comment`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-ban-ts-comment.md) rule
- 2e49917: cli: removed the `disabledRules` option in favor of making the `overrides` option strictly typed
- 1e2d81d: unicorn: added `unicorn/inline-js` eslint config, created when the `jsInline` config is enabled, which disables [`unicorn/no-empty-file`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-empty-file.md) on HTML files: every `<script>` block of such a file is linted as a separate file, so an empty one was reported as an empty file

### Patch Changes

- 7676a39: ts: [`no-class-assign`](https://eslint.org/docs/latest/rules/no-class-assign) and [`no-with`](https://eslint.org/docs/latest/rules/no-with) are now disabled in TypeScript files because the TypeScript compiler already reports these errors
- 1879bee: jsInline: updated [`eslint-plugin-html` from v8.1.4 to v8.2.0](https://github.com/BenoitZugmeyer/eslint-plugin-html/compare/v8.1.4...28a7c4c16f6152ad5412da0d3fd8cbb56925abc8)
- 1606425: `typeInfoRules.allowDefaultProject` and `typeInfoRules.parserOptions` are now merged instead of being mutually exclusive. Previously, specifying both silently discarded `parserOptions`
- 3223c9a: vue: updated [`@nuxt/eslint-plugin` from v1.16.0 to v1.17.0](https://github.com/nuxt/eslint/compare/v1.16.0...v1.17.0)
- d005008: vue: updated [`eslint-plugin-vue-scoped-css` from v3.1.1 to v3.1.3](https://github.com/future-architect/eslint-plugin-vue-scoped-css/compare/v3.1.1...v3.1.3)
- f834df6: awsCdk: updated [`eslint-plugin-awscdk` from v4.4.0 to v4.4.3](https://github.com/ren-yamanashi/awscdk-lint/compare/eslint-plugin-awscdk@4.4.0...eslint-plugin-awscdk@4.4.3)
- a666b28: storybook: updated [`eslint-plugin-storybook` from v10.5.7 to v10.6.0](https://github.com/storybookjs/storybook/compare/v10.5.7...v10.6.0)
- a1e1ade: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.6.1 to v7.6.2](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.6.1...v7.6.2)
- 91e5f1f: eslintComments: updated [`@eslint-community/eslint-plugin-eslint-comments` from v4.7.2 to v4.8.1](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.7.2...v4.8.1)
- 694eb3e: ember: updated [`ember-eslint-parser` from v0.14.4 to v0.14.6](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.14.4...v0.14.6)
- db9ad3d: css: updated [`tailwind-csstree` from v0.3.3 to v0.4.0](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.3.3...tailwind-csstree-v0.4.0)
- c28b884: graphql: updated [`@graphql-eslint/eslint-plugin` from v4.4.0 to v4.4.1](https://github.com/graphql-hive/graphql-eslint/compare/@graphql-eslint/eslint-plugin@4.4.0...@graphql-eslint/eslint-plugin@4.4.1)
- e2b69ce: nextJs: updated [`@next/eslint-plugin-next` from v16.3.0 to v16.3.5](https://github.com/vercel/next.js/compare/v16.3.0...v16.3.5)
- 73e8b92: nx: updated [`@nx/eslint-plugin` from v23.1.1 to v23.2.1](https://github.com/nrwl/nx/compare/23.1.1...23.2.1)
- 4d4d8c2: unocss: updated [`@unocss/eslint-plugin` from v66.7.5 to v66.10.3](https://github.com/unocss/unocss/compare/v66.7.5...v66.10.3)
- 694eb3e: svelte: updated [`@sveltejs/kit` from v2.70.2 to v2.70.3](https://github.com/sveltejs/kit/compare/@sveltejs/kit@2.70.2...@sveltejs/kit@2.70.3)
- 926cf08: noStylisticRules: added the following rule:
  
  - [`vitest/prefer-hooks-on-top`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-hooks-on-top.md)
- 80f7159: html: updated [`@html-eslint/{eslint-plugin,parser}` from v0.64.0 to v0.66.0](https://github.com/yeonjuan/html-eslint/compare/v0.64.0...v0.66.0)
- eae5329: jest: updated [`eslint-plugin-jest` from v29.16.0 to v29.16.6](https://github.com/jest-community/eslint-plugin-jest/compare/v29.16.0...v29.16.6)
- 337f865: tsrx: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.118 to v0.3.124](https://github.com/Ripple-TS/ripple/compare/%40tsrx/eslint-plugin%400.3.118...%40tsrx/eslint-plugin%400.3.124) and [from v0.3.124 to v0.4.1](https://github.com/tsrx-org/tsrx/compare/%40tsrx/eslint-plugin%400.3.126...%40tsrx/eslint-plugin%400.4.1):
  
  - ❌ The following rules were removed:
    - `tsrx/no-module-scope-track`
    - `tsrx/prefer-oninput`
    - `tsrx/no-lazy-destructuring-in-modules`
- 685f0d8: css: moved [`tailwind-csstree`](https://npmx.dev/tailwind-csstree) dependency to optional peer dependencies
- 2ce95d6: css: updated [`@eslint/css` from v1.4.0 to v2.0.0](https://github.com/eslint/css/compare/css-v1.4.0...css-v2.0.0)
- c6d3b11: astro: updated [`eslint-plugin-astro` from v3.0.1 to v3.1.0](https://github.com/ota-meshi/eslint-plugin-astro/compare/v3.0.1...v3.1.0)
- 3f179c2: importIntegrity: updated [`import-integrity-lint` from v1.2.0 to v1.3.0](https://github.com/nebrius/import-integrity-lint/compare/v1.2.0...v1.3.0) and added support for the new [`defaultIgnoreOverrides` setting](https://nebrius.github.io/import-integrity-lint/configuration/package-level-options.html#defaultignoreoverrides)
- 79564fd: astro: updated [`astro-eslint-parser` from v3.0.0 to v3.1.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v3.0.0...v3.1.0)
- 269ae82: yaml: updated [`eslint-plugin-yml` from v3.6.0 to v3.8.1](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.6.0...v3.8.1):
  
  - 🔴 not enabled [`yaml/no-boolean-key`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-boolean-key.html) rule
- af6d8d2: preferArrowFunctions: updated [`eslint-plugin-prefer-arrow-functions` from v3.10.1 to v3.10.2](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/compare/3.10.1...3.10.2)
- 9a3d030: [**BREAKING**] sonar: changed the default `eslint-plugin-sonarjs` prefix from `sonarjs` to `sonar`
- 05bffe4: perfectionist: updated [`eslint-plugin-perfectionist` from v5.10.0 to v5.11.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.10.0...v5.11.0)
- 4a976ed: turbo: updated [`eslint-plugin-turbo` from v2.10.8 to v2.10.13](https://github.com/vercel/turborepo/compare/v2.10.8...v2.10.13)
- c8fb1d6: Fixed an issue where the progress indicator drawn by the `fileProgress` config was not shown on some implicitly ignored file extensions: they are no longer ignored
- e999c3a: moduleInterop: updated [`eslint-plugin-module-interop` from v0.3.1 to v0.4.0](https://github.com/ota-meshi/eslint-plugin-module-interop/compare/v0.3.1...v0.4.0)
- 6e3a6c1: githubActions: updated [`eslint-plugin-github-action` from v0.3.0 to v0.4.0](https://github.com/ntnyq/eslint-plugin-github-action/compare/v0.3.0...v0.4.0):
  
  - 🔴 not enabled [`github-actions/prefer-fail-fast`](https://eslint-plugin-github-action.ntnyq.com/rules/prefer-fail-fast) rule
- 53f7213: deps: updated [`eslint-config-flat-gitignore` from v2.3.0 to v2.4.0](https://github.com/antfu/eslint-config-flat-gitignore/compare/v2.3.0...v2.4.0)
- 943b1db: js, ts: core rules misfiring on TypeScript syntax or duplicating the TypeScript compiler, like [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars) and [`no-undef`](https://eslint.org/docs/latest/rules/no-undef), are now disabled in TypeScript files even when the `ts` config doesn't lint them. Base rules of type-aware extension rules, like [`require-await`](https://eslint.org/docs/latest/rules/require-await), are now disabled only where their `ts/*` replacements are enabled
- 30126e5: markdown, mdx: the following rules are now disabled in embedded code blocks:
  
  - [`consistent-return`](https://eslint.org/docs/latest/rules/consistent-return)
  - [`no-labels`](https://eslint.org/docs/latest/rules/no-labels)
  - [`no-promise-executor-return`](https://eslint.org/docs/latest/rules/no-promise-executor-return)
  - [`no-restricted-globals`](https://eslint.org/docs/latest/rules/no-restricted-globals)
  - [`no-script-url`](https://eslint.org/docs/latest/rules/no-script-url)
  - [`no-sequences`](https://eslint.org/docs/latest/rules/no-sequences)
  - [`no-shadow`](https://eslint.org/docs/latest/rules/no-shadow)
  - [`no-unreachable`](https://eslint.org/docs/latest/rules/no-unreachable)
  - [`no-useless-constructor`](https://eslint.org/docs/latest/rules/no-useless-constructor)
  - [`no-var`](https://eslint.org/docs/latest/rules/no-var)
  - [`require-await`](https://eslint.org/docs/latest/rules/require-await)
  - e18e/prefer-static-regex
  - [`html/no-extra-spacing-text`](https://html-eslint.org/docs/rules/no-extra-spacing-text)
  - [`html/require-explicit-size`](https://html-eslint.org/docs/rules/require-explicit-size)
  - [`html/require-lang`](https://html-eslint.org/docs/rules/require-lang)
  - [`html/require-meta-charset`](https://html-eslint.org/docs/rules/require-meta-charset)
  - [`html/require-meta-viewport`](https://html-eslint.org/docs/rules/require-meta-viewport)
  - [`html/require-title`](https://html-eslint.org/docs/rules/require-title)
  - [`node/no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md)
  - [`promise/catch-or-return`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/catch-or-return.md)
  - sonar/no-clear-text-protocols
  - sonar/no-empty-collection
  - sonar/no-global-this
  - sonar/no-globals-shadowing
  - sonar/no-ignored-exceptions
  - sonar/super-linear-regex
  - [`ts/method-signature-style`](https://typescript-eslint.io/rules/method-signature-style)
  - [`ts/no-redeclare`](https://typescript-eslint.io/rules/no-redeclare)
  - [`ts/no-useless-empty-export`](https://typescript-eslint.io/rules/no-useless-empty-export)
  - [`unicorn/consistent-function-scoping`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-function-scoping.md)
  - [`unicorn/no-optional-chaining-on-undeclared-variable`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-optional-chaining-on-undeclared-variable.md)
  - [`unicorn/no-unused-array-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v74.0.0/docs/rules/no-unused-array-method-return.md)
  - [`unicorn/no-unsafe-string-replacement`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-string-replacement.md)
  - [`unicorn/prefer-optional-catch-binding`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-optional-catch-binding.md)
  - [`unicorn/prefer-response-static-json`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-response-static-json.md)
- 43d6ca5: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.101.4 to v5.102.8](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.101.4...@tanstack/eslint-plugin-query@5.102.8)
- b2acfee: [**BREAKING**] sonar: moved to `misc-enabled` configs and [`eslint-plugin-sonarjs`](https://npmx.dev/eslint-plugin-sonarjs) to optional peer dependencies, because it depends on `typescript`, which was enabling the `ts` config in projects not having it installed
- 0d66422: security: disabled `security/detect-unsafe-regex` because of a high number of false positives. We recommend using rules from the [`eslint-plugin-regexp` plugin](https://ota-meshi.github.io/eslint-plugin-regexp) instead (the `regexp` config)
- 22dbeec: compat: updated [`browserslist` from v4.28.7 to v4.28.8](https://github.com/browserslist/browserslist/compare/4.28.7...4.28.8)
- 05d9bf9: formatJs: updated [`eslint-plugin-formatjs` from v6.4.20 to v7.0.0](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.20...eslint-plugin-formatjs@7.0.0):
  
  - 🔴 not enabled [`formatjs/enforce-message-types`](https://formatjs.github.io/docs/tooling/linter/#enforce-message-types) rule
- 30fdd65: svelte: updated [`svelte-eslint-parser` from v1.8.0 to v1.8.1](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.8.0...v1.8.1)
- db4997c: noPrettierIncompatibleRules: stopped disabling the following rules when the Config is on because most of the time they don't conflict with Prettier formatting:
  
  - [`markdown-preferences/table-leading-trailing-pipes`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/table-leading-trailing-pipes.html)
  - [`markdown-preferences/table-pipe-alignment`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/table-pipe-alignment.html)
  - [`markdown-preferences/table-pipe-spacing`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/table-pipe-spacing.html)
- d19959e: packageJson: updated [`eslint-plugin-package-json` from v1.6.3 to v1.8.1](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.6.3...v1.8.1):
  
  - 🔴 not enabled [`package-json/prefer-rolling-workspace-spec`](https://eslint-plugin-package-json.dev/rules/prefer-rolling-workspace-spec) rule
- 288da16: vue: updated [`eslint-plugin-vuejs-accessibility` from v2.5.0 to v2.6.0](https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility/compare/v2.5.0...v2.6.0)
- 2f827de: ngrx: updated [`@ngrx/eslint-plugin` from v21.1.1 to v22.0.1](https://github.com/ngrx/platform/compare/21.1.1...22.0.1)
- 49bb6b6: deps: updated `eslint-no-restricted` from v0.1.1 to v0.1.2
- 87a8c87: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v6.3.0 to v6.3.1](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v6.3.0...v6.3.1)
- 462a891: e18e: updated [`@e18e/eslint-plugin` from v0.6.0 to v0.8.0](https://github.com/e18e/eslint-plugin/compare/0.6.0...0.8.0)
- a61f2d6: Fixed an incorrect mapping of the graphql's `requireSeparateFilesFor` option to [`graphql/lone-executable-definition`](https://the-guild.dev/graphql/eslint/rules/lone-executable-definition) rule `ignore` option. The option docs now also warn that all 4 values cannot be set to `false`
- c86d196: cspell: updated [`@cspell/eslint-plugin` from v10.0.1 to v10.3.2](https://github.com/streetsidesoftware/cspell/compare/v10.0.1...v10.3.2)
- ab6ae70: unhead: updated [`@unhead/eslint-plugin` from v3.3.1 to v3.4.1](https://github.com/unjs/unhead/compare/v3.3.1...v3.4.1)
- 2fb73f3: cypress: updated [`eslint-plugin-cypress` from v6.4.3 to v7.0.2](https://github.com/cypress-io/eslint-plugin-cypress/compare/v6.4.3...v7.0.2)
- 84288a0: vitest: updated [`@vitest/eslint-plugin` from v1.6.26 to v1.6.27](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.26...v1.6.27)
- e920368: jsonc: updated [`eslint-plugin-jsonc` from v3.3.0 to v3.4.2](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v3.3.0...v3.4.2)
- 7a6a393: boundaries: updated [`eslint-plugin-boundaries` from v7.1.0 to v7.2.0](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v7.1.0...v7.2.0)
- af84a4d: pnpm: updated [`eslint-plugin-pnpm` from v1.7.0 to v1.9.1](https://github.com/antfu/pnpm-workspace-utils/compare/v1.7.0...v1.9.1):
  
  - 🔴 not enabled `pnpm/yaml-blank-lines` rule
- 1d8300e: json: updated [`@eslint/json` from v2.0.1 to v2.1.0](https://github.com/eslint/json/compare/json-v2.0.1...json-v2.1.0)
- f2783ab: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v1.0.1 to v1.0.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.1...v1.0.2)
- a71837b: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.18.3 to v5.19.1](https://github.com/Rel1cx/eslint-react/compare/v5.18.3...v5.19.1)
- 9a1c48e: regexp: updated [`eslint-plugin-regexp` from v3.1.1 to v3.3.0](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v3.1.1...v3.3.0)
- a8a9c90: [**BREAKING**] Renamed `ripple` config to `tsrx` and changed the condition under which it's enabled: `@tsrx/core` or `ripple` package is installed
- eb138a1: react: updated [`eslint-plugin-react-refresh` from v0.5.3 to v0.5.7](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.5.3...v0.5.7)
- e3fd349: [**BREAKING**] yaml: removed `doNotMergeIgnoresWithDefault` in favor of the function form of `ignores`, which replaces the default ignore list: `ignores: () => ['**/my-glob']`. Also removed `ignoresAdditional`, which never had any effect
- 5416794: css: updated [`@eslint/css-tree` from v4.0.5 to v4.1.0](https://github.com/eslint/csstree/compare/css-tree-v4.0.5...css-tree-v4.1.0)

## 1.0.0-beta.16

### Minor Changes

- 8e9f8e7: Our own `un/no-typeof-like-comparisons` rule now tracks detached `typeof` assignments, and does not flag the comparisons with variables holding such assignments:

  ```ts
  const type = typeof value;

  // Not flagged anymore:
  if (type === 'number' || type === 'string') {
    /* ... */
  }
  ```

- e6d64e8: playwright: updated [`eslint-plugin-playwright` from v2.10.5 to v2.11.0](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.10.5...v2.11.0):

  - 🟢 enabled [`playwright/no-unnecessary-assertions`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-unnecessary-assertions.md) rule

- daa7236: mocha: updated [`eslint-plugin-mocha` from v11.3.0 to v12.0.1](https://github.com/lo1tuma/eslint-plugin-mocha/compare/11.3.0...eslint-plugin-mocha%4012.0.1):

  - 🔄 `mocha/no-return-and-callback` was renamed to [`mocha/no-return-and-done`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-return-and-done.md)
  - 🔄 `mocha/no-setup-in-describe` was renamed to [`mocha/no-setup-in-suite`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-setup-in-suite.md)
  - 🔄 `mocha/no-hooks-for-single-case` was renamed to [`mocha/no-hooks-for-single-child`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-hooks-for-single-child.md)
  - 🔄 `mocha/no-global-tests` was renamed to [`mocha/no-top-level-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-top-level-tests.md)
  - 🔄 `mocha/no-top-level-hooks` was renamed to [`mocha/no-root-hooks`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-root-hooks.md)
  - ❌ `mocha/no-sibling-hooks` rule was removed
  - 🟢 enabled the following rules:
    - [`mocha/consistent-structure`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/consistent-structure.md) (also added it to the `noStylisticRules` config)
    - [`mocha/no-async-and-done`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-async-and-done.md)
    - [`mocha/no-async-in-sync-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-async-in-sync-tests.md)
    - [`mocha/no-code-after-done`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-code-after-done.md)
    - [`mocha/no-conditional-tests`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-conditional-tests.md)
    - [`mocha/no-done-twice`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-done-twice.md)
  - 🔴 not enabled the following rules:
    - [`mocha/limit-retries`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/limit-retries.md) rule
    - [`mocha/limit-slow`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/limit-slow.md) rule
    - [`mocha/limit-timeout`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/limit-timeout.md) rule
    - [`mocha/no-nested-suites`](https://github.com/lo1tuma/eslint-plugin-mocha/blob/HEAD/documentation/rules/no-nested-suites.md) rule

- 1404cae: zod:

  - updated [`eslint-plugin-zod` from v4.8.0 to v4.9.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.8.0...eslint-plugin-zod@4.9.0):
    - 🟢 enabled [`zod/prefer-nullish`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-nullish.md) rule and added it to the `noStylisticRules` config
  - updated [`eslint-plugin-zod-mini` from v1.5.0 to v1.6.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.5.0...eslint-plugin-zod-mini@1.6.0):
    - 🟢 enabled [`zod-mini/prefer-nullish`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-nullish.md) rule and added it to the `noStylisticRules` config
  - updated [`eslint-plugin-zod-core` from v1.0.8 to v1.0.9](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.0.8...eslint-plugin-zod-core@1.0.9)

- 2efd67d: [**BREAKING**] Added a new config `disablePrettierIncompatibleRules` which is ❓ enabled if `prettier` package is installed and completely replaces the removed `disablePrettierIncompatibleRules` root option
- c17a8d0: js: added a new option `arrowFunctionBodyStyle` for controlling [`arrow-body-style`](https://eslint.org/docs/latest/rules/arrow-body-style) rule
- f26e7b2: Added a new config `unhead` which uses [`@unhead/eslint-plugin`](https://npmx.dev/@unhead/eslint-plugin), ❓ enabled if `unhead` package is installed
- bdad734: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.5.0 to v7.6.0](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.5.0...v7.6.0):

  - Added a new option `schemaCompletenessChecks` controlling 🟢 enabled by default [`eslint-plugin/no-incomplete-meta-schema`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-incomplete-meta-schema.md) rule, with default options being `{explicitAdditionalProperties: true}`
  - 🟢 enabled [`eslint-plugin/no-incorrect-meta-schema`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-incorrect-meta-schema.md) rule

### Patch Changes

- 5e99f67: jestDom: updated [`eslint-plugin-jest-dom` from v5.5.0 to v5.6.0](https://github.com/testing-library/eslint-plugin-jest-dom/compare/v5.5.0...v5.6.0)
- fecd8ae: markdown, mdx: the following rules are now disabled in embedded code blocks:

  - `sonarjs/content-length`
  - `sonarjs/cors`
  - `sonarjs/file-uploads`
  - `sonarjs/no-session-cookies-on-static-assets`
  - `sonarjs/production-debug`
  - `sonarjs/session-regeneration`
  - `sonarjs/x-powered-by`
  - [`unicorn/no-top-level-side-effects`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-side-effects.md)

- 9a2194f: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.101.3 to v5.101.4](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.101.3...@tanstack/eslint-plugin-query@5.101.4)
- b571c24: Fixed a bug occurring when you set `linterOptions*` config with only the `ignores` option, which implicitly set the value to `off` or `false` and disabled the linter option for all files except listed in that option, which wrongly reflects the intention. Instead, this option is renamed to `files` for such configurations
- fd0caae: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.2.8 to v7.2.9](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.2.8...v7.2.9)
- 993992d: storybook: updated [`eslint-plugin-storybook` from v10.5.3 to v10.5.5](https://github.com/storybookjs/storybook/compare/v10.5.3...v10.5.5)
- cb808d1: ripple: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.104 to v0.3.118](https://github.com/Ripple-TS/ripple/compare/@tsrx/eslint-plugin@0.3.104...@tsrx/eslint-plugin@0.3.118)
- 52a764b: noStylisticRules: added the following rules:

  - [`unicorn/better-dom-traversing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/better-dom-traversing.md)
  - [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md)
  - [`unicorn/no-immediate-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-immediate-mutation.md)
  - [`unicorn/no-unnecessary-array-splice-count`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-splice-count.md)
  - [`unicorn/no-unnecessary-global-this`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-global-this.md)
  - [`unicorn/prefer-split-limit`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-split-limit.md)

- 66ead92: compat: updated [`browserslist` from v4.28.6 to v4.28.7](https://github.com/browserslist/browserslist/compare/4.28.6...4.28.7)
- 0dde8d2: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.17.3 to v5.18.1](https://github.com/Rel1cx/eslint-react/compare/v5.17.3...v5.18.1)
- 409f8ce: formatJs: updated [`eslint-plugin-formatjs` from v6.4.19 to v6.4.20](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.19...eslint-plugin-formatjs@6.4.20)
- 2d69784: vitest: updated [`@vitest/eslint-plugin` from v1.6.23 to v1.6.24](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.23...v1.6.24)
- b653b71: packageJson: updated [`eslint-plugin-package-json` from v1.6.0 to v1.6.2](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.6.0...v1.6.2)
- 444d371: awsCdk: updated [`eslint-plugin-awscdk` from v4.3.3 to v4.4.0](https://github.com/ren-yamanashi/awscdk-lint/compare/v4.3.3...eslint-plugin-awscdk%404.4.0):

  - ❌ `awscdk/migrate-disable-comments` rule was removed

- 2d69784: jest: updated [`eslint-plugin-jest` from v29.15.5 to v29.16.0](https://github.com/jest-community/eslint-plugin-jest/compare/v29.15.5...v29.16.0)
- c9e2596: css: updated [`@eslint/css-tree` from v4.0.4 to v4.0.5](https://github.com/eslint/csstree/compare/css-tree-v4.0.4...css-tree-v4.0.5)
- 07ffda6: jsdoc: updated [`eslint-plugin-jsdoc` from v63.2.2 to v63.3.2](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.2.2...v63.3.2)
- 3afd3b5: nextJs: updated [`@next/eslint-plugin-next` from v16.2.10 to v16.2.12](https://github.com/vercel/next.js/compare/v16.2.10...v16.2.12)
- f3aacfa: jestDom: updated [`eslint-plugin-jest-dom` from v5.6.0 to v5.7.0](https://github.com/testing-library/eslint-plugin-jest-dom/compare/v5.6.0...v5.7.0):

  - 🔴 not enabled [`jest-dom/prefer-pressed`](https://github.com/testing-library/eslint-plugin-jest-dom/blob/HEAD/docs/rules/prefer-pressed.md) rule

- 733eccd: nx: updated [`@nx/eslint-plugin` from v23.1.0 to v23.1.1](https://github.com/nrwl/nx/compare/23.1.0...23.1.1)
- f2f7b00: turbo: updated [`eslint-plugin-turbo` from v2.10.5 to v2.10.7](https://github.com/vercel/turborepo/compare/v2.10.5...v2.10.7-canary.1)
- a334dc9: eslintPlugin: the following rules were moved from the main config to the ⚙️ `ruleTests` sub-config:

  - [`eslint-plugin/require-test-case-name`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-test-case-name.md)
  - [`eslint-plugin/unique-test-case-names`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/unique-test-case-names.md)

- a3c7a21: command: updated [`eslint-plugin-command` from v3.5.3 to v4.0.0](https://github.com/antfu/eslint-plugin-command/compare/v3.5.3...v4.0.0)

## 1.0.0-beta.15

### Minor Changes

- 97da8f0: tailwind: updated [`eslint-plugin-tailwindcss` from v4.0.6 to v4.2.0](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v4.0.6...v4.2.0):

  - 🟢 enabled [`tailwindcss/important-modifier-suffix`](https://github.com/francoismassart/eslint-plugin-tailwindcss/blob/HEAD/docs/rules/important-modifier-suffix.md) rule

- 10173a4: pnpm: updated [`eslint-plugin-pnpm` from v1.6.1 to v1.7.0](https://github.com/antfu/pnpm-workspace-utils/compare/v1.6.1...v1.7.0):

  - 🟢 enabled `pnpm/yaml-no-anonymous-catalog` rule in ⚙️ `pnpmWorkspace` sub-config

- 12a688e: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.4.1 to v7.5.0](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.4.1...v7.5.0):

  - ❓ enabled [`eslint-plugin/require-meta-languages`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-meta-languages.md) rule depending on `metaProperties` option

- 286f934: zod:

  - updated [`eslint-plugin-zod` from v4.7.1 to v4.8.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.7.1...eslint-plugin-zod@4.8.0):
    - 🟢 enabled [`zod/no-conflicting-checks`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-conflicting-checks.md) rule
    - 🟢 enabled [`zod/no-unnecessary-readonly`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-unnecessary-readonly.md) rule
    - 🟢 enabled [`zod/prefer-tuple-over-array-length`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-tuple-over-array-length.md) rule
  - updated [`eslint-plugin-zod-mini` from v1.4.0 to v1.5.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.4.0...eslint-plugin-zod-mini@1.5.0):
    - 🟢 enabled [`zod-mini/no-conflicting-checks`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-conflicting-checks.md) rule
    - 🟢 enabled [`zod-mini/no-unnecessary-readonly`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-unnecessary-readonly.md) rule
    - 🟢 enabled [`zod-mini/prefer-tuple-over-array-length`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/prefer-tuple-over-array-length.md) rule

- 35d02f5: svelte:

  - updated [`eslint-plugin-svelte` from v3.20.0 to v3.22.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.20.0...eslint-plugin-svelte@3.22.0):
    - 🟢 enabled [`svelte/no-bind-value-on-checkable-inputs`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-bind-value-on-checkable-inputs) rule
    - 🟢 enabled [`svelte/no-conflicting-module-names`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-conflicting-module-names) rule
  - updated [`@sveltejs/kit` from v2.69.3 to v2.70.1](https://github.com/sveltejs/kit/compare/%40sveltejs/kit%402.69.3...%40sveltejs/kit%402.70.1)

- 4c54a27: <!-- cspell:ignore outerhtml -->

  angular: updated [`@angular-eslint/*` from v22.0.0 to v22.1.0](https://github.com/angular-eslint/angular-eslint/compare/v22.0.0...v22.1.0):

  - 🟢 enabled the following rules:
    - [`angular/inject-at-top`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/inject-at-top.md)
    - [`angular-template/no-outerhtml`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-outerhtml.md)
    - [`angular-template/require-switch-default`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/require-switch-default.md)
  - ❓ enabled [`angular/prefer-service-decorator`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-service-decorator.md) rule when the resolved Angular version is at least 22 and added this rule to the `noStylisticRules` config

- a5bd6d7: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.6.1 to v4.7.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.6.1...v4.7.0):

  - 🟢 enabled [`better-tailwindcss/no-conflicting-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/no-conflicting-classes.md) rule

- 6d4be56: sonar: updated [`eslint-plugin-sonarjs` from v4.1.0 to v4.2.0](https://github.com/SonarSource/SonarJS/blob/eb1c78a263caa3ad283959f56ae31c11d3a38b88/packages/analysis/src/jsts/rules/CHANGELOG.md#2026-07-14-version-420):

  - The following rules were 🟢 enabled:
    - `sonarjs/memoize-cache-key`
    - `sonarjs/no-default-utility-imports`
    - `sonarjs/prefer-native-lodash-alternative`
  - The following rules were enabled ❓ if `testsRules` option is set to `true`:
    - `sonarjs/assertions-in-test-cases`
    - `sonarjs/explicit-test-skip`
    - `sonarjs/no-debug-commands-in-ui-tests`
    - `sonarjs/no-fixed-wait-in-tests`
    - `sonarjs/no-interpolation-in-inline-snapshots`
    - `sonarjs/no-mixed-completion-style`
    - `sonarjs/parameterized-tests`
    - `sonarjs/synchronous-suite-callback`

- 575800e: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.13 to v63.2.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.13...v63.2.0) and added a new option `normalizeSeeLinks` controlling the new [`jsdoc/normalize-see-links`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/normalize-see-links.md) rule, disabled by default
- f2c69c8: unicorn: updated [`eslint-plugin-unicorn` from v71.1.0 to v72.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v71.1.0...v72.0.0):

  - 🟢 enabled the following rules:
    - [`unicorn/no-multiple-promise-resolver-calls`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-multiple-promise-resolver-calls.md)
    - [`unicorn/no-shorthand-property-overrides`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-shorthand-property-overrides.md)
    - [`unicorn/no-transition-all`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-transition-all.md)
    - [`unicorn/no-unnecessary-string-trim`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-string-trim.md)
    - [`unicorn/no-useless-re-export`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-re-export.md)
    - [`unicorn/prefer-then-catch`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-then-catch.md)
  - 🔴 not enabled the following rules:
    - [`unicorn/no-missing-local-resource`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-missing-local-resource.md)
    - [`unicorn/prefer-explicit-viewport-units`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-explicit-viewport-units.md)
    - [`unicorn/require-frontmatter-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-frontmatter-fields.md)

- f7bdf79: <!-- cspell:ignore charcode -->

  e18e: updated [`@e18e/eslint-plugin` from v0.5.1 to v0.6.0](https://github.com/e18e/eslint-plugin/compare/0.5.1...0.6.0):

  - 🟢 enabled the following rules in the ⚙️ `performanceImprovements` sub-config:
    - `e18e/prefer-charcode-at-in-loop`
    - `e18e/prefer-throw-if-no-entry`
  - 🔴 not enabled `e18e/prefer-slice-over-split-index` rule

- effc3d2: astro:

  - updated [`eslint-plugin-astro` from v2.1.1 to v3.0.1](https://github.com/ota-meshi/eslint-plugin-astro/compare/v2.1.1...v3.0.1):
    - ⚠️ [`astro/no-omitted-end-tags`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-omitted-end-tags) rule was disabled because got deprecated
    - ⚠️ [`astro/valid-compile`](https://ota-meshi.github.io/eslint-plugin-astro/rules/valid-compile) rule was disabled because got deprecated
  - updated [`astro-eslint-parser` from v2.1.0 to v3.0.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v2.1.0...v3.0.0)

- e0a93c6: [**BREAKING**] markdownLinks: the config is now disabled by default as the link checker is only limited to Markdown files, may be unstable and significantly slows down linting. We recommend that you use [`lychee` link checker](https://lychee.cli.rs) instead.
- 49246d3: [`meta.languages` rule property](https://eslint.org/docs/latest/extend/languages) is now removed after plugin loading because [it causes difficult problems with shared configs](https://github.com/eslint/eslint/issues/20999)

  Additionally, `eslint-plugin-unicorn` rules targeting specific languages are now only available in the new corresponding sub-configs:

  - `anyLanguage` (enabled by default)
  - `css` (enabled if `css` config is enabled)
  - `html` (enabled if `html` config is enabled)
  - `json` (enabled if `json` or `json` config is enabled)
  - `markdown` (enabled if any of the `markdown*` configs are enabled)

### Patch Changes

- af33848: storybook: updated [`eslint-plugin-storybook` from v10.4.6 to v10.5.3](https://github.com/storybookjs/storybook/compare/v10.4.6...v10.5.3)
- 52825ff: vue: updated [`eslint-plugin-vue` from v10.9.2 to v10.10.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.9.2...v10.10.0)
- 0685305: node: updated [`eslint-plugin-n` from v18.2.1 to v18.2.2](https://github.com/eslint-community/eslint-plugin-n/compare/v18.2.1...v18.2.2)
- 9efc3d1: html: updated [`@html-eslint/{eslint-plugin,parser}` from v0.63.0 to v0.64.0](https://github.com/yeonjuan/html-eslint/compare/v0.63.0...v0.64.0)
- 829895c: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v6.2.0 to v6.3.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v6.2.0...v6.3.0)
- af48a0d: jest: updated [`eslint-plugin-jest` from v29.15.4 to v29.15.5](https://github.com/jest-community/eslint-plugin-jest/compare/v29.15.4...v29.15.5)
- b131bdf: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.101.2 to v5.101.3](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.101.2...@tanstack/eslint-plugin-query@5.101.3)
- 8c20204: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.2.5 to v7.2.8](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.2.5...v7.2.8)
- 065a0e3: checkFile: updated [`eslint-plugin-check-file` from v3.3.1 to v3.3.2](https://github.com/dukeluo/eslint-plugin-check-file/compare/v3.3.1...v3.3.2)
- 9b8b18d: unicorn: updated [`eslint-plugin-unicorn` from v71.0.0 to v71.1.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v71.0.0...v71.1.0)
- 9222470: Disabled [`import/no-cycle` rule](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.17.1/docs/rules/no-cycle.md) by default. It has always been one of the slowest rules among really all rules - and can now be replaced by [knip's `cycles` check](https://knip.dev/reference/issue-types): `knip --no-progress --cycles --reporter cycles`. You can ignore cycles by setting [`cycles.allow`](https://knip.dev/reference/configuration#cycles) in the knip config file
- 6141000: packageJson: updated [`eslint-plugin-package-json` from v1.5.0 to v1.6.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.5.0...v1.6.0)
- e98e94a: importIntegrity: updated [`import-integrity-lint` from v1.1.4 to v1.2.0](https://github.com/nebrius/import-integrity-lint/compare/v1.1.4...v1.2.0)
- 7cc7256: ts: updated [`typescript-eslint` from v8.62.1 to v8.64.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.62.1...v8.64.0):

  - ⚠️ [`ts/no-loop-func`](https://typescript-eslint.io/rules/no-loop-func) rule was disabled because got deprecated
  - ⚠️ [`ts/no-restricted-imports`](https://typescript-eslint.io/rules/no-restricted-imports) rule was disabled because got deprecated

- 8245b86: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.11.2 to v5.17.3](https://github.com/Rel1cx/eslint-react/compare/v5.11.2...v5.17.3)
- b5fac86: yaml: updated [`eslint-plugin-yml` from v3.5.0 to v3.6.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.5.0...v3.6.0)
- c92b96a: ripple: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.97 to v0.3.104](https://github.com/Ripple-TS/ripple/compare/@tsrx/eslint-plugin@0.3.97...@tsrx/eslint-plugin@0.3.104)
- 3e7ef39: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.12 to v63.0.13](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.12...v63.0.13)
- c22b1b1: jsdoc: updated [`eslint-plugin-jsdoc` from v63.2.0 to v63.2.2](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.2.0...v63.2.2)
- ec9190b: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.41.1 to v0.42.0](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.41.1...v0.42.0)
- 0a6fb6d: boundaries: updated [`eslint-plugin-boundaries` from v7.0.2 to v7.1.0](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v7.0.2...v7.1.0)
- 760d839: jsonc: updated [`eslint-plugin-jsonc` from v3.2.0 to v3.3.0](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v3.2.0...v3.3.0)
- 99b257d: toml: updated [`eslint-plugin-toml` from v1.4.0 to v1.5.0](https://github.com/ota-meshi/eslint-plugin-toml/compare/v1.4.0...v1.5.0)
- ff4e22c: perfectionist: updated [`eslint-plugin-perfectionist` from v5.9.1 to v5.10.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.9.1...v5.10.0)

## 1.0.0-beta.14

### Minor Changes

- a5bf2ab: boundaries: updated [`eslint-plugin-boundaries` from v6.0.2 to v7.0.0](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v6.0.2...v7.0.0):

  - 🔄 `boundaries/no-unknown` was renamed to [`boundaries/no-unknown-dependencies`](https://jsboundaries.dev/docs/rules/no-unknown-dependencies)
  - 🔄 `boundaries/no-ignored` was renamed to [`boundaries/no-ignored-dependencies`](https://jsboundaries.dev/docs/rules/no-ignored-dependencies)
  - ⚠️ [`boundaries/entry-point`](https://jsboundaries.dev/docs/rules/entry-point) rule was disabled because got deprecated
  - ⚠️ [`boundaries/external`](https://jsboundaries.dev/docs/rules/external) rule was disabled because got deprecated
  - ⚠️ [`boundaries/no-private`](https://jsboundaries.dev/docs/rules/no-private) rule was disabled because got deprecated

- 33d33c7: astro:

  - updated [`eslint-plugin-astro` from v1.7.0 to v2.1.1](https://github.com/ota-meshi/eslint-plugin-astro/compare/v1.7.0...v2.1.1):
    - 🟢 enabled [`astro/no-omitted-end-tags`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-omitted-end-tags/) rule
  - updated [`astro-eslint-parser` from v1.4.0 to v2.1.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v1.4.0...v2.1.0)

- 3453caf: zod: enable config by default also if `zod@^3` is installed
- e4ef902: boundaries: `settings` option is now not required. Previously, despite being non-optional, it ended up being undefined anyway when the config was enabled implicitly. However, if it's not specified, a runtime warning is now printed calling to specify it
- de0ba07: jsdoc: added support for the object form for `customTags` and `extraMultilineCommentsStartingWithToIgnore` options
- aa1de94: yaml: updated [`eslint-plugin-yml` from v3.4.0 to v3.5.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.4.0...v3.5.0):

  - 🟢 enabled [`yaml/no-trailing-spaces`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-trailing-spaces.html) rule and added it to the `noStylisticRules` config

- 25692ce: Added a new `files` root option to provide files that were not explicitly matched by any of the enabled configs
- 7799815: [**BREAKING**] Renamed the default prefixes of plugins whose suggested prefix starts with `@`. Also freed up `html` for the main HTML plugin (`@html-eslint/eslint-plugin`). You can always rename any of them back via the `pluginRenames` root option:

  - `@angular-eslint` → `angular`
  - `@angular-eslint/template` → `angular-template`
  - `@cspell` → `cspell`
  - `@eslint-react` → `eslint-react`
  - `@html-eslint` → `html`
  - `eslint-plugin-html` (was `html`) → `html-processor`
  - `@intlify/vue-i18n` → `vue-i18n`
  - `@next/next` → `nextjs`
  - `@ngrx` → `ngrx`
  - `@stylistic` → `stylistic`
  - `@tanstack/query` → `tanstack-query`
  - `@tanstack/router` → `tanstack-router`
  - `@tanstack/start` → `tanstack-start`
  - `@unocss` → `unocss`

  As a side effect of freeing up the `html` prefix, the `noStylisticRules` config now correctly disables `@html-eslint`'s stylistic rules (`html/attrs-newline`, `html/indent`, `html/quotes`, etc.). These were previously listed under the rule-less `eslint-plugin-html` prefix and therefore had no effect.

- a3317b3: unicorn: updated [`eslint-plugin-unicorn` from v65.0.1 to v71.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v65.0.1...v71.0.0):

  - [**BREAKING**] Renamed `minimumComparisonsToPreferArrayIncludes` and `minimumWhitespaceRepetitionsToPreferStringRepeat` options to the same names with `minimum` shortened to `min`
  - Added a new option `classReferenceInStaticMethodsStyle` controlling 🟢 enabled by default [`unicorn/class-reference-in-static-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/class-reference-in-static-methods.md) rule
  - 🔴 not enabled [`unicorn/comment-content`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/comment-content.md) rule
  - Added a new option `enforcePrefixForBooleanNames` controlling 🟢 enabled by default [`unicorn/consistent-boolean-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-boolean-name.md) rule
  - 🔴 not enabled [`unicorn/consistent-class-member-order`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-class-member-order.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/consistent-conditional-object-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-conditional-object-spread.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/consistent-export-decorator-position`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-export-decorator-position.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/consistent-function-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-function-style.md) rule
  - 🟢 enabled [`unicorn/consistent-tuple-labels`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-tuple-labels.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/default-export-style`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/default-export-style.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/explicit-timer-delay`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/explicit-timer-delay.md) rule
  - Added a new option `explicitTimersDelay` controlling 🟢 enabled by default [`unicorn/explicit-timer-delay`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/explicit-timer-delay.md) rule
  - 🔴 not enabled [`unicorn/id-match`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/id-match.md) rule
  - 🔴 not enabled [`unicorn/logical-assignment-operators`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/logical-assignment-operators.md) rule
  - Added a new option `maxNestedCalls` controlling 🔴 not enabled by default [`unicorn/max-nested-calls`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/max-nested-calls.md) rule
  - 🟢 enabled [`unicorn/no-accidental-bitwise-operator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-accidental-bitwise-operator.md) rule
  - 🟢 enabled [`unicorn/no-array-concat-in-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-concat-in-loop.md) rule
  - 🔴 not enabled [`unicorn/no-array-front-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-front-mutation.md) rule
  - 🟢 enabled [`unicorn/no-array-sort-for-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort-for-min-max.md) rule
  - 🔴 not enabled [`unicorn/no-asterisk-prefix-in-documentation-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-asterisk-prefix-in-documentation-comments.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-async-promise-finally`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-async-promise-finally.md) rule
  - 🟢 enabled [`unicorn/no-boolean-sort-comparator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-boolean-sort-comparator.md) rule
  - 🟢 enabled [`unicorn/no-break-in-nested-loop`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-break-in-nested-loop.md) rule
  - 🟢 enabled [`unicorn/no-chained-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-chained-comparison.md) rule
  - 🟢 enabled [`unicorn/no-collection-bracket-access`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-collection-bracket-access.md) rule
  - 🔴 not enabled [`unicorn/no-computed-property-existence-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-computed-property-existence-check.md) rule
  - 🟢 enabled [`unicorn/no-confusing-array-with`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-confusing-array-with.md) rule
  - 🟢 enabled [`unicorn/no-constant-zero-expression`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-constant-zero-expression.md) rule
  - 🟢 enabled [`unicorn/no-declarations-before-early-exit`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-declarations-before-early-exit.md) rule
  - 🟢 enabled [`unicorn/no-double-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-double-comparison.md) rule
  - 🟢 enabled [`unicorn/no-duplicate-if-branches`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-if-branches.md) rule
  - 🟢 enabled [`unicorn/no-duplicate-logical-operands`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-logical-operands.md) rule
  - 🟢 enabled [`unicorn/no-duplicate-loops`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-loops.md) rule
  - 🟢 enabled [`unicorn/no-error-property-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-error-property-assignment.md) rule
  - 🔴 not enabled [`unicorn/no-global-object-property-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-global-object-property-assignment.md) rule
  - 🟢 enabled [`unicorn/no-impossible-length-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-impossible-length-comparison.md) rule
  - 🟢 enabled [`unicorn/no-incorrect-template-string-interpolation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incorrect-template-string-interpolation.md) rule
  - 🟢 enabled [`unicorn/no-invalid-argument-count`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-argument-count.md) rule
  - 🟢 enabled [`unicorn/no-invalid-character-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-character-comparison.md) rule
  - 🟢 enabled [`unicorn/no-invalid-well-known-symbol-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-well-known-symbol-methods.md) rule
  - 🟢 enabled [`unicorn/no-late-event-control`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-late-event-control.md) rule
  - 🟢 enabled [`unicorn/no-loop-iterable-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-loop-iterable-mutation.md) rule
  - 🟢 enabled [`unicorn/no-mismatched-map-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-mismatched-map-key.md) rule
  - 🟢 enabled [`unicorn/no-misrefactored-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-misrefactored-assignment.md) rule <!-- cspell:disable-line -->
  - 🟢 enabled [`unicorn/no-negated-array-predicate`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-negated-array-predicate.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-negated-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-negated-comparison.md) rule and added it to the `noStylisticRules` config
  - Added a new option `functionPrefixesToDisallowForCallables` controlling 🟢 enabled by default [`unicorn/no-non-function-verb-prefix`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-non-function-verb-prefix.md) rule
  - 🟢 enabled [`unicorn/no-nonstandard-builtin-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-nonstandard-builtin-properties.md) rule
  - 🟢 enabled [`unicorn/no-object-methods-with-collections`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-object-methods-with-collections.md) rule
  - 🟢 enabled [`unicorn/no-optional-chaining-on-undeclared-variable`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-optional-chaining-on-undeclared-variable.md) rule
  - 🟢 enabled [`unicorn/no-top-level-assignment-in-function`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-assignment-in-function.md) rule
  - 🟢 enabled [`unicorn/no-redundant-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-redundant-comparison.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-return-array-push`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-return-array-push.md) rule
  - 🟢 enabled [`unicorn/no-selector-as-dom-name`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-selector-as-dom-name.md) rule
  - 🟢 enabled [`unicorn/no-subtraction-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-subtraction-comparison.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-top-level-side-effects`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-top-level-side-effects.md) rule
  - 🟢 enabled [`unicorn/no-uncalled-method`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-uncalled-method.md) rule
  - 🟢 enabled [`unicorn/no-undeclared-class-members`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-undeclared-class-members.md) rule
  - 🟢 enabled [`unicorn/no-unnecessary-array-flat-map`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-flat-map.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-unnecessary-boolean-comparison`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-boolean-comparison.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-unnecessary-fetch-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-fetch-options.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-unnecessary-global-this`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-global-this.md) rule
  - 🟢 enabled [`unicorn/no-unnecessary-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-splice.md) rule
  - 🔴 not enabled [`unicorn/no-unreadable-for-of-expression`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unreadable-for-of-expression.md) rule
  - 🔴 not enabled [`unicorn/no-unreadable-new-expression`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unreadable-new-expression.md) rule
  - 🔴 not enabled [`unicorn/no-unreadable-object-destructuring`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unreadable-object-destructuring.md) rule
  - 🟢 enabled [`unicorn/no-unsafe-buffer-conversion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-buffer-conversion.md) rule
  - 🔴 not enabled [`unicorn/no-unsafe-dom-html`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-dom-html.md) rule
  - 🟢 enabled [`unicorn/no-unsafe-promise-all-settled-values`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-promise-all-settled-values.md) rule
  - 🟢 enabled [`unicorn/no-unsafe-property-key`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-property-key.md) rule
  - 🟢 enabled [`unicorn/no-unsafe-string-replacement`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unsafe-string-replacement.md) rule
  - 🟢 enabled [`unicorn/no-useless-boolean-cast`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-boolean-cast.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-compound-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-compound-assignment.md) rule
  - 🟢 enabled [`unicorn/no-useless-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-coercion.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-concat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-concat.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-continue`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-continue.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-delete-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-delete-check.md) rule
  - 🟢 enabled [`unicorn/no-useless-else`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-else.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-logical-operand`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-logical-operand.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-useless-override`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-override.md) rule
  - 🟢 enabled [`unicorn/no-useless-recursion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-recursion.md) rule
  - 🟢 enabled [`unicorn/no-useless-template-literals`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-template-literals.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/no-xor-as-exponentiation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-xor-as-exponentiation.md) rule
  - 🔴 not enabled [`unicorn/operator-assignment`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/operator-assignment.md) rule
  - 🟢 enabled [`unicorn/prefer-add-event-listener-options`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-add-event-listener-options.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-abort-signal-timeout`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-abort-signal-timeout.md) rule
  - 🟢 enabled [`unicorn/prefer-aggregate-error`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-aggregate-error.md) rule
  - 🟢 enabled [`unicorn/prefer-array-from-async`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-async.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-array-from-map`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-map.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-array-from-range`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-from-range.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-array-iterable-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-iterable-methods.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-array-slice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-slice.md) rule
  - 🔴 not enabled [`unicorn/prefer-await`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-await.md) rule
  - 🟢 enabled [`unicorn/prefer-block-statement-over-iife`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-block-statement-over-iife.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-boolean-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-boolean-return.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-continue`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-continue.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-direct-iteration`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-direct-iteration.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-dispose`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dispose.md) rule
  - 🔴 not enabled [`unicorn/prefer-dom-node-html-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dom-node-html-methods.md) rule
  - 🟢 enabled [`unicorn/prefer-dom-node-replace-children`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dom-node-replace-children.md) rule
  - 🟢 enabled [`unicorn/prefer-early-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-early-return.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/prefer-else-if`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-else-if.md) rule
  - 🔴 not enabled [`unicorn/prefer-error-is-error`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-error-is-error.md) rule
  - 🟢 enabled [`unicorn/prefer-flat-math-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-flat-math-min-max.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/prefer-global-number-constants`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-global-number-constants.md) rule
  - 🟢 enabled [`unicorn/prefer-group-by`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-group-by.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-identifier-import-export-specifiers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-identifier-import-export-specifiers.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-iterable-in-constructor`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterable-in-constructor.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-iterator-helpers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-helpers.md) rule
  - 🔴 not enabled [`unicorn/prefer-iterator-to-array`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-to-array.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-has-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-has-check.md) rule
  - 🟢 enabled [`unicorn/prefer-hoisting-branch-code`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-hoisting-branch-code.md) rule
  - 🟢 enabled [`unicorn/prefer-location-assign`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-location-assign.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-math-constants`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-constants.md) rule
  - 🟢 enabled [`unicorn/prefer-map-from-entries`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-map-from-entries.md) rule
  - 🟢 enabled [`unicorn/prefer-minimal-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-minimal-ternary.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/prefer-number-coercion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-coercion.md) rule
  - 🟢 enabled [`unicorn/prefer-number-is-safe-integer`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-number-is-safe-integer.md) rule
  - 🟢 enabled [`unicorn/prefer-promise-with-resolvers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-with-resolvers.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-object-define-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-define-properties.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-object-destructuring-defaults`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-destructuring-defaults.md) rule
  - 🟢 enabled [`unicorn/prefer-object-iterable-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-object-iterable-methods.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-observer-apis`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-observer-apis.md) rule
  - 🟢 enabled [`unicorn/prefer-path2d`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-path2d.md) rule
  - 🟢 enabled [`unicorn/prefer-private-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-private-class-fields.md) rule and ⚠️ disabled autofix for it
  - 🔴 not enabled [`unicorn/prefer-promise-try`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-promise-try.md) rule
  - 🔴 not enabled [`unicorn/prefer-regexp-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-regexp-escape.md) rule
  - 🟢 enabled [`unicorn/prefer-scoped-selector`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-scoped-selector.md) rule
  - 🟢 enabled [`unicorn/prefer-set-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-set-methods.md) rule
  - 🟢 enabled [`unicorn/prefer-short-arrow-method`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-short-arrow-method.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-simple-sort-comparator`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simple-sort-comparator.md) rule
  - 🟢 enabled [`unicorn/prefer-simplified-conditions`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simplified-conditions.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-single-array-predicate`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-array-predicate.md) rule
  - 🟢 enabled [`unicorn/prefer-single-object-destructuring`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-object-destructuring.md) rule
  - 🟢 enabled [`unicorn/prefer-smaller-scope`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-smaller-scope.md) rule
  - 🟢 enabled [`unicorn/prefer-single-replace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-replace.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/prefer-temporal`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-temporal.md) rule
  - 🟢 enabled [`unicorn/prefer-toggle-attribute`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-toggle-attribute.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/prefer-type-literal-last`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-type-literal-last.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-uint8array-base64`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-uint8array-base64.md) rule
  - 🟢 enabled [`unicorn/prefer-unary-minus`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-unary-minus.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-unicode-code-point-escapes`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-unicode-code-point-escapes.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-url-can-parse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-can-parse.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-url-href`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-href.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`unicorn/prefer-url-search-parameters`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-url-search-parameters.md) rule
  - 🟢 enabled [`unicorn/prefer-while-loop-condition`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-while-loop-condition.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`unicorn/require-array-sort-compare`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-array-sort-compare.md) rule
  - 🟢 enabled [`unicorn/require-proxy-trap-boolean-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-proxy-trap-boolean-return.md) rule
  - 🔄 [`unicorn/no-array-for-each`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v65.0.1/docs/rules/no-array-for-each.md) was renamed to [`unicorn/no-for-each`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-for-each.md)
  - 🔄 [`unicorn/prevent-abbreviations`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v67.0.0/docs/rules/prevent-abbreviations.md) was renamed to [`unicorn/name-replacements`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/name-replacements.md)
  - ⚠️ [`unicorn/no-hex-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v65.0.1/docs/rules/no-hex-escape.md) rule was disabled because got deprecated

- 7d5fd6f: <!-- cspell:ignore zipkeyed -->

  es: updated [`eslint-plugin-es-x` from v9.6.0 to v9.7.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v9.6.0...v9.7.0):

  - ❓ enabled conditionally the following rules:
    - [`es/no-atomics-pause`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-atomics-pause.html) rule
    - [`es/no-iterator-zip`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-zip.html) rule
    - [`es/no-iterator-zipkeyed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-zipkeyed.html) rule
  - The following ES features were moved to `2027` category:
    - `asyncDisposableStack`
    - `datePrototypeToTemporalInstant`
    - `disposableStack`
    - `suppressedError`
    - `symbolAsyncDispose`
    - `symbolDispose`
    - `temporal`
    - `using`

- b053ee2: ava: added a new `packageJson` sub-config, targeting `package.json` files, and moved [`ava/no-ava-in-dependencies`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-ava-in-dependencies.md) rule there
- 8912ad0: Added a new root option `packageAliases` to specify custom packages' names that eslint-config-un looks for in certain scenarios
- f47d3a7: [**BREAKING**] Renamed `fastImport` config to `importIntegrity` which now uses [`import-integrity-lint`](https://npmx.dev/import-integrity-lint)
  Renamed `useFastImport` root option to `useImportIntegrity`
- df0a685: - [**BREAKING**] Renamed `json` config (powered by `eslint-plugin-jsonc`) to `jsonc`
  - Added `json` config which uses [`@eslint/json`](https://npmx.dev/@eslint/json), ❌ disabled by default
- 4030a34: svelte:

  - updated [`eslint-plugin-svelte` from v3.19.0 to v3.20.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.19.0...eslint-plugin-svelte@3.20.0):
    - 🟢 enabled [`svelte/no-at-const-tags`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-const-tags) rule
  - updated [`@sveltejs/kit` from v2.66.0 to v2.69.1](https://github.com/sveltejs/kit/compare/%40sveltejs/kit%402.66.0...d89edcc5a37ffe45e768c3228683cd36ae1a4d73)

- 3fc9ada: betterTailwind: `settings` option is now not required. Previously, despite being non-optional, it ended up being undefined anyway when the config was enabled implicitly. However, if it's not specified, a runtime warning is printed calling to specify it, now also for Tailwind 3
- 9b895ac: ripple: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.72 to v0.3.86](https://github.com/Ripple-TS/ripple/compare/%40tsrx/eslint-plugin%400.3.72...%40tsrx/eslint-plugin%400.3.86)

  - 🟢 enabled `ripple/require-statement-container-body` rule

- 7b0546f: vitest: added a new option `additionalAssertions` that serves as a shortcut to settings `assertFunctionNames` option of [`vitest/expect-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/expect-expect.md)
- 8ff75cc: mdx: add proper types for the plugin settings
- dbea404: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.8.16 to v5.11.2](https://github.com/Rel1cx/eslint-react/compare/v5.8.16...v5.11.2):

  - 🟢 enabled [`eslint-react/web-api-no-leaked-intersection-observer`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-intersection-observer) rule in ⚙️ `dom` sub-config

- 3c3c844: sonar: updated [`eslint-plugin-sonarjs` from v4.0.3 to v4.1.0](https://github.com/SonarSource/SonarJS/blob/e3f182e1a9e4a3590cc834da492cf5cf74844f90/packages/analysis/src/jsts/rules/CHANGELOG.md#2026-06-18-version-410):

  - The following rules were enabled ❓ if `testsRules` option is set to `true`:
    - `sonarjs/async-test-assertions`
    - `sonarjs/hooks-before-test-cases`
    - `sonarjs/hooks-before-test-cases`
    - `sonarjs/no-duplicate-test-title`
    - `sonarjs/no-empty-test-title`
    - `sonarjs/no-forced-browser-interaction`
    - `sonarjs/no-incompatible-assertion-types`
    - `sonarjs/no-trivial-assertions`
    - `sonarjs/prefer-specific-assertions`
  - The following rules were ⚠️ disabled because got deprecated:
    - `sonarjs/confidential-information-logging`
    - `sonarjs/frame-ancestors`
    - `sonarjs/hidden-files`
    - `sonarjs/no-intrusive-permissions`
    - `sonarjs/no-ip-forward`
    - `sonarjs/no-mixed-content`
    - `sonarjs/os-command`
  - The following rules were 🟢 enabled:
    - `sonarjs/no-floating-point-equality`
    - `sonarjs/super-linear-regex`

- 0e79c7f: [**BREAKING**] ts: added a new sub-config `disableNoUnsafe`, which now replaces `disableNoUnsafeRules` option, and disabled all `ts/no-unsafe-*` rules
- cdca729: [**BREAKING**] tailwind: updated [`eslint-plugin-tailwindcss` from v3.18.3 to v4.0.5](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v3.18.3...v4.0.5), which now only supports Tailwind CSS v4
- f5dc123: e18e: updated [`@e18e/eslint-plugin` from v0.5.0 to v0.5.1](https://github.com/e18e/eslint-plugin/compare/0.5.0...0.5.1):

  - 🟢 enabled `e18e/prefer-flatmap-over-map-flat` rule and added it to the `noStylisticRules` config
  - 🔴 not enabled `e18e/prefer-get-or-insert` rule

### Patch Changes

- b1633c5: css: updated [`tailwind-csstree` from v0.3.2 to v0.3.3](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.3.2...tailwind-csstree-v0.3.3)
- 668dc2c: remeda: updated [`eslint-plugin-remeda` from v2.1.0 to v2.2.0](https://github.com/AndreaPontrandolfo/eslint-plugin-remeda/compare/v2.1.0...v2.2.0)
- 177fff0: markdown: updated [`@eslint/markdown` from v8.0.2 to v8.0.3](https://github.com/eslint/markdown/compare/v8.0.2...v8.0.3)
- a86579e: markdown: updated [`eslint-plugin-sentences-per-line` from v0.1.2 to v0.1.3](https://github.com/JoshuaKGoldberg/sentences-per-line/compare/eslint-plugin-sentences-per-line@v0.1.2...eslint-plugin-sentences-per-line@v0.1.3)
- 7441aff: import: updated [`eslint-plugin-import-x` from v4.17.0 to v4.17.1](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.17.0...v4.17.1)
- 7b541dc: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.2.4 to v7.2.5](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.2.4...v7.2.5)
  json: updated [`@eslint/json` from v2.0.0 to v2.0.1](https://github.com/eslint/json/compare/json-v2.0.0...json-v2.0.1)
  nextJs: updated [`@next/eslint-plugin-next` from v16.2.9 to v16.2.10](https://github.com/vercel/next.js/compare/v16.2.9...v16.2.10)
  nx: updated [`@nx/eslint-plugin` from v23.0.0 to v23.0.1](https://github.com/nrwl/nx/compare/23.0.0...23.0.1)
  tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.101.0 to v5.101.2](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.101.0...@tanstack/eslint-plugin-query@5.101.2)
  unocss: updated [`@unocss/eslint-plugin` from v66.7.2 to v66.7.4](https://github.com/unocss/unocss/compare/v66.7.2...v66.7.4)
  vitest: updated [`@vitest/eslint-plugin` from v1.6.20 to v1.6.21](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.20...v1.6.21)
  betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.6.0 to v4.6.1](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.6.0...v4.6.1)
  cypress: updated [`eslint-plugin-cypress` from v6.4.1 to v6.4.2](https://github.com/cypress-io/eslint-plugin-cypress/compare/v6.4.1...v6.4.2)
  eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.4.0 to v7.4.1](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.4.0...v7.4.1)
  formatJs: updated [`eslint-plugin-formatjs` from v6.4.15 to v6.4.16](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.15...eslint-plugin-formatjs@6.4.16)
  jest: updated [`eslint-plugin-jest` from v29.15.2 to v29.15.4](https://github.com/jest-community/eslint-plugin-jest/compare/v29.15.2...v29.15.4)
  tailwind: updated [`eslint-plugin-tailwindcss` from v4.0.5 to v4.0.6](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v4.0.5...v4.0.6)
  turbo: updated [`eslint-plugin-turbo` from v2.9.18 to v2.10.3](https://github.com/vercel/turborepo/compare/v2.9.18...v2.10.3)
  zod: updated [`eslint-plugin-zod` from v4.7.0 to v4.7.1](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.7.0...eslint-plugin-zod@4.7.1)
- 9bca56c: es: updated [`eslint-plugin-es-x` from v9.7.0 to v10.0.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v9.7.0...v10.0.0)
- ba1604d: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.6 to v63.0.12](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.6...v63.0.12)
- c82a672: css: updated [`@eslint/css` from v1.3.0 to v1.4.0](https://github.com/eslint/css/compare/css-v1.3.0...css-v1.4.0)
- f2139f3: nx: updated [`@nx/eslint-plugin` from v22.7.5 to v23.0.0](https://github.com/nrwl/nx/compare/22.7.5...23.0.0)
- edb6b5e: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.1 to v63.0.2](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.1...v63.0.2)
- 4f58ac9: html: updated [`@html-eslint/{eslint-plugin,parser}` from v0.61.0 to v0.63.0](https://github.com/yeonjuan/html-eslint/compare/v0.61.0...v0.63.0)
- 08a3d19: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.2 to v63.0.6](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.2...v63.0.6)
  perfectionist: updated [`eslint-plugin-perfectionist` from v5.9.0 to v5.9.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.9.0...v5.9.1)
  nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.2.1 to v7.2.4](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.2.1...v7.2.4)
  nextJs: updated [`@next/eslint-plugin-next` from v16.2.7 to v16.2.9](https://github.com/vercel/next.js/compare/v16.2.7...v16.2.9)
  ngrx: updated [`@ngrx/eslint-plugin` from v21.1.0 to v21.1.1](https://github.com/ngrx/platform/compare/21.1.0...21.1.1)
  unocss: updated [`@unocss/eslint-plugin` from v66.7.0 to v66.7.2](https://github.com/unocss/unocss/compare/v66.7.0...v66.7.2)
  vitest: updated [`@vitest/eslint-plugin` from v1.6.19 to v1.6.20](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.19...v1.6.20)
  ava: updated [`eslint-plugin-ava` from v17.0.0 to v17.0.1](https://github.com/avajs/eslint-plugin-ava/compare/v17.0.0...v17.0.1)
  erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.4.1 to v0.4.2](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.4.1...0.4.2)
  react: updated [`eslint-plugin-react-refresh` from v0.5.2 to v0.5.3](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.5.2...v0.5.3)
  react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v1.0.0 to v1.0.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v1.0.0...v1.0.1)
  storybook: updated [`eslint-plugin-storybook` from v10.4.2 to v10.4.6](https://github.com/storybookjs/storybook/compare/v10.4.2...v10.4.6)
  turbo: updated [`eslint-plugin-turbo` from v2.9.16 to v2.9.18](https://github.com/vercel/turborepo/compare/v2.9.16...v2.9.18)
- d6b5bf5: githubActions: updated [`eslint-plugin-github-action` from v0.2.0 to v0.3.0](https://github.com/ntnyq/eslint-plugin-github-action/compare/v0.2.0...v0.3.0):

  - 🔴 not enabled [`github-actions/no-unpinned-uses`](https://eslint-plugin-github-action.ntnyq.com/rules/no-unpinned-uses) rule
  - 🔴 not enabled [`github-actions/prefer-cancel-in-progress`](https://eslint-plugin-github-action.ntnyq.com/rules/prefer-cancel-in-progress) rule
  - 🔴 not enabled [`github-actions/require-concurrency-group`](https://eslint-plugin-github-action.ntnyq.com/rules/require-concurrency-group) rule

- c614472: preferArrowFunctions: updated [`eslint-plugin-prefer-arrow-functions` from v3.9.1 to v3.10.1](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/compare/3.9.1...3.10.1)
- b5166eb: regexp: updated [`eslint-plugin-regexp` from v3.1.0 to v3.1.1](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v3.1.0...v3.1.1)
- 93bf610: Previously, when the rule was disabled by us, a separate ESLint rule entry was created to disable `disable-autofix/` counterpart rule. Now it's only disabled when the original rule supports autofixes
- d56ff29: [**BREAKING**] un: removed a rule `un/prefer-early-return`, which gets replaced by [the same rule](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-early-return.md) in `unicorn` plugin
- 5135ded: import: updated [`eslint-plugin-import-x` from v4.16.2 to v4.17.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.16.2...v4.17.0)
- 22096b0: unicorn: updated [`eslint-plugin-unicorn` from v65.0.0 to v65.0.1](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v65.0.0...v65.0.1)
- c4dd5bb: node: updated [`eslint-plugin-n` from v18.1.0 to v18.2.1](https://github.com/eslint-community/eslint-plugin-n/compare/v18.1.0...v18.2.1)
- fd81732: [**BREAKING**] un: removed a rule `un/no-empty-object-ternary-spread`, which gets replaced by [`unicorn/consistent-conditional-object-spread`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-conditional-object-spread.md) rule
- 6e796d3: ts: updated [`typescript-eslint` from v8.60.1 to v8.61.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.60.1...v8.61.0)
- feb6c29: vue: updated [`@nuxt/eslint-plugin` from v1.15.2 to v1.16.0](https://github.com/nuxt/eslint/compare/v1.15.2...v1.16.0)
- 8ed2dfe: ember:

  - updated [`eslint-plugin-ember` from v13.3.2 to v13.4.1](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.3.2...v13.4.1)
  - updated [`ember-eslint-parser` from v0.13.0 to v0.14.3](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.13.0...v0.14.3)

- a80e464: ts: updated [`typescript-eslint` from v8.61.0 to v8.62.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.61.0...v8.62.1)
- 3d505a0: packageJson: updated [`eslint-plugin-package-json` from v1.3.0 to v1.4.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.3.0...v1.4.0)
- a22f746: node: updated [`eslint-plugin-n` from v18.0.1 to v18.1.0](https://github.com/eslint-community/eslint-plugin-n/compare/v18.0.1...v18.1.0)
- f278cf5: markdownLinks: updated [`eslint-plugin-markdown-links` from v0.9.0 to v0.9.1](https://github.com/ota-meshi/eslint-plugin-markdown-links/compare/v0.9.0...v0.9.1)
- bedd778: packageJson: updated [`eslint-plugin-package-json` from v1.4.0 to v1.5.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.4.0...v1.5.0)
- 942677f: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.5.0 to v4.6.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.5.0...v4.6.0)
- bab929e: security: updated [`eslint-plugin-security` from v4.0.0 to v4.0.1](https://github.com/eslint-community/eslint-plugin-security/compare/eslint-plugin-security-v4.0.0...eslint-plugin-security-v4.0.1)

## 1.0.0-beta.13

### Minor Changes

- 9536db6: tests: added a new config, enabled by default, which targets as much tests files as possible and disables a number of far less relevant rules. This config replaces the previous approach which involved disabling all such rules at the end of all configs related to testing (`ava`, `cypress`, `ember`, `eslintPlugin`, `jestDom`, `jest`, `playwright`, `storybook`, `testingLibrary`, `vitest`)
- f15c7b7: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.10.2 to v1.0.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.2...v1.0.0):
  - 🟢 enabled [`no-external-store-subscription`](https://react.dev/learn/you-might-not-need-an-effect#subscribing-to-an-external-store) rule

- 9d97a48: lockfile: updated [`eslint-plugin-lockfile` from v1.3.0 to v2.1.0](https://github.com/ljharb/lockfile-tools/compare/eslint-plugin-lockfile@1.3.0...eslint-plugin-lockfile@2.1.0):
  - New rules:
    - 🟢 enabled [`manifest-sync`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/manifest-sync.md) rule
    - 🔴 not enabled [`minimum-release-age`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/minimum-release-age.md) rule; added to the list of rules disabled in Offline mode
    - 🟢 enabled [`name-matches-resolved`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/name-matches-resolved.md) rule
    - 🟢 enabled [`no-install-scripts`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/no-install-scripts.md) rule
  - Added a new sub config ⚙️ `packageJson` targeting `package.json` files with the following new rules:
    - 🟢 enabled [`no-weakening-config`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/no-weakening-config.md) rule
    - 🟢 enabled [`tracked`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/tracked.md) rule

- 15b61bf: packageJson: updated [`eslint-plugin-package-json` from v1.1.0 to v1.3.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v1.1.0...v1.3.0):
  - 🟢 enabled [`no-local-dependencies`](https://eslint-plugin-package-json.dev/rules/no-local-dependencies) rule

- b13a900: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.3.3 to v7.4.0](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.3.3...v7.4.0):
  - 🟢 enabled [`require-test-error-positions`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/require-test-error-positions.md) rule

- 3ae93ca: unicorn: updated [`eslint-plugin-unicorn` from v64.0.0 to v65.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v64.0.0...v65.0.0):
  - 🟢 enabled [`better-dom-traversing`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/better-dom-traversing.md) rule
  - Added a new option `compoundWordsSuggestedReplacements` controlling 🟢 enabled by default [`consistent-compound-words`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-compound-words.md) rule
  - 🟢 enabled [`consistent-json-file-read`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-json-file-read.md) rule
  - Added a new option `domDataAttributesStyle` controlling 🟢 enabled by default [`dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/dom-node-dataset.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-array-fill-with-reference-type`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-fill-with-reference-type.md) rule
  - 🟢 enabled [`no-array-from-fill`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-from-fill.md) rule
  - 🟢 enabled [`no-blob-to-file`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-blob-to-file.md) rule
  - 🟢 enabled [`no-canvas-to-image`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-canvas-to-image.md) rule
  - 🟢 enabled [`no-confusing-array-splice`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-confusing-array-splice.md) rule
  - 🟢 enabled [`no-duplicate-set-values`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-duplicate-set-values.md) rule
  - 🟢 enabled [`no-exports-in-scripts`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-exports-in-scripts.md) rule
  - 🟢 enabled [`no-incorrect-query-selector`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-incorrect-query-selector.md) rule
  - 🟢 enabled [`no-invalid-file-input-accept`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-invalid-file-input-accept.md) rule
  - 🟢 enabled [`no-late-current-target-access`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-late-current-target-access.md) rule
  - 🔴 not enabled [`no-manually-wrapped-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-manually-wrapped-comments.md) rule
  - 🔴 not enabled [`no-this-outside-of-class`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-this-outside-of-class.md) rule
  - 🟢 enabled [`no-unnecessary-nested-ternary`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-nested-ternary.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-unused-array-method-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unused-array-method-return.md) rule
  - 🟢 enabled [`prefer-array-last-methods`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-array-last-methods.md) rule
  - 🟢 enabled [`prefer-get-or-insert-computed`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-get-or-insert-computed.md) rule
  - 🔴 not enabled [`prefer-https`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-https.md) rule
  - Added a new option `minimumComparisonsToPreferArrayIncludes` controlling 🟢 enabled by default [`prefer-includes-over-repeated-comparisons`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-includes-over-repeated-comparisons.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`prefer-iterator-concat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-concat.md) rule
  - 🟢 enabled [`prefer-iterator-to-array-at-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-iterator-to-array-at-end.md) rule
  - 🟢 enabled [`prefer-math-abs`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-abs.md) rule
  - 🟢 enabled [`prefer-queue-microtask`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-queue-microtask.md) rule
  - 🟢 enabled [`prefer-split-limit`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-split-limit.md) rule
  - 🟢 enabled [`prefer-string-match-all`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-match-all.md) rule
  - 🟢 enabled [`prefer-string-pad-start-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-pad-start-end.md) rule
  - Added a new option `minimumWhitespaceRepetitionsToPreferStringRepeat` controlling 🟢 enabled by default [`prefer-string-repeat`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-repeat.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`require-css-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-css-escape.md) rule
  - 🟢 enabled [`require-passive-events`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-passive-events.md) rule
  - 🔴 not enabled [`try-complexity`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/try-complexity.md) rule
  - ⚠️ [`better-regex`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v64.0.0/docs/rules/better-regex.md) rule got deprecated
  - ⚠️ [`prefer-dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v64.0.0/docs/rules/prefer-dom-node-dataset.md) rule got deprecated
  - ⚠️ [`prefer-json-parse-buffer`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/v64.0.0/docs/rules/prefer-json-parse-buffer.md) rule got deprecated

- aabd508: Added a new root option `noWarnings` that forbid specifying the warning severity (`'warn'` or `1`) at type level and promote all warnings set by us to errors
- 22b037b: Added a new root option `typeInfoRules`, which completely replaced `preventCreationOfConfigForRulesWithTypeInformation`. It allows to:
  - Precisely control how rules requiring type information are handled;
  - Specify which files should not request type information;
  - Configure `typescript-eslint` parser, namely its most useful option `allowDefaultProject` or all `parserOptions`.

- f9d7428: Improved plugins compatibility with ESLint 10 by passing them to `fixupPluginRules` from `@eslint/compat` upon loading
- 3be2148: zod:
  - updated [`eslint-plugin-zod` from v4.5.2 to v4.7.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod@4.5.2...eslint-plugin-zod@4.7.0):
    - 🟢 enabled [`no-coerce-boolean`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-coerce-boolean.md) rule
    - 🟢 enabled [`no-duplicate-schema-methods`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-duplicate-schema-methods.md) rule
  - updated [`eslint-plugin-zod-mini` from v1.2.0 to v1.4.0](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-mini@1.2.0...eslint-plugin-zod-mini@1.4.0):
    - 🟢 enabled [`no-coerce-boolean`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-coerce-boolean.md) rule
    - 🟢 enabled [`no-duplicate-schema-methods`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod-mini/docs/rules/no-duplicate-schema-methods.md) rule
  - updated [`eslint-plugin-zod-core` from v1.0.3 to v1.0.7](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.0.3...eslint-plugin-zod-core@1.0.7)

- 0cc875f: svelte:
  - updated [`eslint-plugin-svelte` from v3.17.1 to v3.19.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.17.1...eslint-plugin-svelte@3.19.0)
    - 🟢 enabled [`no-nested-style-tag`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-nested-style-tag) rule
    - 🟢 enabled [`prefer-derived-over-derived-by`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-derived-over-derived-by) rule
  - updated [`svelte-eslint-parser` from v1.6.1 to v1.8.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.6.1...v1.8.0)

### Patch Changes

- be65eb8: functional: updated [`eslint-plugin-functional` from v9.0.5 to v10.0.0](https://github.com/eslint-functional/eslint-plugin-functional/compare/v9.0.5...v10.0.0)
- 4ea0a29: import: updated [`eslint-import-resolver-typescript` from v4.4.4 to v4.4.5](https://github.com/import-js/eslint-import-resolver-typescript/compare/v4.4.4...v4.4.5)
- 1bd1946: angular: updated [`@angular-eslint/*` from v21.4.0 to v22.0.0](https://github.com/angular-eslint/angular-eslint/compare/v21.4.0...v22.0.0)
- b51d78c: css: updated [`@eslint/css` from v1.2.0 to v1.3.0](https://github.com/eslint/css/compare/css-v1.2.0...css-v1.3.0)
- 13e5d72: toml: updated [`eslint-plugin-toml` from v1.3.1 to v1.4.0](https://github.com/ota-meshi/eslint-plugin-toml/compare/v1.3.1...v1.4.0)
- f2572b3: nx: updated [`@nx/eslint-plugin` from v22.7.2 to v22.7.5](https://github.com/nrwl/nx/compare/22.7.2...22.7.5)
- 8ffe56b: cspell: updated [`@cspell/eslint-plugin` from v10.0.0 to v10.0.1](https://github.com/streetsidesoftware/cspell/compare/v10.0.0...v10.0.1)
  nextJs: updated [`@next/eslint-plugin-next` from v16.2.6 to v16.2.7](https://github.com/vercel/next.js/compare/v16.2.6...v16.2.7)
  formatJs: updated [`eslint-plugin-formatjs` from v6.4.12 to v6.4.15](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.12...eslint-plugin-formatjs@6.4.15)
  storybook: updated [`eslint-plugin-storybook` from v10.4.0 to v10.4.2](https://github.com/storybookjs/storybook/compare/v10.4.0...v10.4.2)
  turbo: updated [`eslint-plugin-turbo` from v2.9.14 to v2.9.16](https://github.com/vercel/turborepo/compare/v2.9.14...v2.9.16)
- 086a6f3: json: updated [`eslint-plugin-jsonc` from v3.1.2 to v3.2.0](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v3.1.2...v3.2.0)
- 5cec104: vue:
  - updated [`eslint-plugin-vue` from v10.9.1 to v10.9.2](https://github.com/vuejs/eslint-plugin-vue/compare/v10.9.1...v10.9.2)
  - updated [`vue-eslint-parser` from v10.4.0 to v10.4.1](https://github.com/vuejs/vue-eslint-parser/compare/v10.4.0...v10.4.1)

- a5e0432: mdx: updated [`eslint-plugin-mdx` from v3.7.0 to v3.8.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.7.0...eslint-plugin-mdx@3.8.1)
- 853566f: eslintComments: updated [`@eslint-community/eslint-plugin-eslint-comments` from v4.7.1 to v4.7.2](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.7.1...v4.7.2)
- 1d41805: vue: updated [`@intlify/eslint-plugin-vue-i18n` from v4.4.0 to v4.5.1](https://github.com/intlify/eslint-plugin-vue-i18n/compare/v4.4.0...v4.5.1)
- a349010: vitest: updated [`@vitest/eslint-plugin` from v1.6.18 to v1.6.19](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.18...v1.6.19)
- 2833088: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.100.14 to v5.101.0](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.100.14...@tanstack/eslint-plugin-query@5.101.0):
- 70a4f57: yaml: updated [`eslint-plugin-yml` from v3.3.2 to v3.4.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.3.2...v3.4.0)
- e5459ae: mdx: updated [`eslint-mdx` from v3.7.0 to v3.8.1](https://github.com/mdx-js/eslint-mdx/compare/eslint-mdx@3.7.0...eslint-mdx@3.8.1)
- 9323322: ts: updated [`@typescript-eslint/parser` from v8.60.0 to v8.60.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.60.0...v8.60.1)
- 7813e6c: jsdoc: updated [`eslint-plugin-jsdoc` from v63.0.0 to v63.0.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v63.0.0...v63.0.1)
- 9104f38: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v5.8.5 to v5.8.16](https://github.com/Rel1cx/eslint-react/compare/v5.8.5...v5.8.16)
- b85f6ba: ember:
  - updated [`eslint-plugin-ember` from v13.3.0 to v13.3.2](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.3.0...v13.3.2)
  - updated [`ember-eslint-parser` from v0.12.0 to v0.13.0](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.12.0...v0.13.0)

- 90040d5: ripple: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.61 to v0.3.72](https://github.com/Ripple-TS/ripple/compare/%40tsrx/eslint-plugin%400.3.61...%40tsrx/eslint-plugin%400.3.72):
  - ⚠️ [`no-return-in-component`](https://github.com/Ripple-TS/ripple/blob/d2bc54fcdac5b41ca3413b37c6479736d6e22d6a/packages/eslint-plugin/src/rules/no-return-in-component.ts) rule was disabled because got deprecated

- e83d9c9: vue: updated [`eslint-plugin-vue-scoped-css` from v3.1.0 to v3.1.1](https://github.com/future-architect/eslint-plugin-vue-scoped-css/compare/v3.1.0...v3.1.1)

<!-- cspell:disable - changesets are already checked file-by-file and commit hashes (like cafcbca) may cause false positives -->

## 1.0.0-beta.12

### Minor Changes

- fbe72a7: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v4.2.3 to v5.8.5](https://github.com/Rel1cx/eslint-react/compare/v4.2.3...v5.8.5):
  - 🟢 enabled [`@eslint-react/globals`](https://eslint-react.xyz/docs/rules/globals) rule
  - 🟢 enabled [`@eslint-react/static-components`](https://eslint-react.xyz/docs/rules/static-components) rule
  - 🟢 enabled [`@eslint-react/web-api-no-leaked-fetch`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-fetch) rule
  - ❌ `@eslint-react/no-redundant-should-component-update` rule was removed
  - ❌ `@eslint-react/no-unnecessary-use-callback` rule was removed
  - ❌ `@eslint-react/no-unnecessary-use-memo` rule was removed
  - ❌ `@eslint-react/prefer-destructuring-assignment` rule was removed
  - ❌ `@eslint-react/prefer-namespace-import` rule was removed
  - ❌ `react-debug/class-component` rule was removed
  - ❌ `@eslint-react/dom-prefer-namespace-import` rule was removed

- fee3efb: Now, unless `ts/setupTypeAware` config is enabled or a new `preventCreationOfConfigForRulesWithTypeInformation` option set to `true`, rules which are known to require type information will be moved to a separate config with the `typescript-eslint` parser
- 2fafabd: zod: updated [`eslint-plugin-zod` from v3.12.0 to v4.5.2](https://github.com/marcalexiei/eslint-zod/compare/v3.12.0...eslint-plugin-zod%404.5.2):
  - ❓ enabled the following rules if the resolved zod major version is >=4:
    - [`no-native-enum`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-native-enum.md)
    - [`no-promise-schema`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-promise-schema.md)
    - [`no-schema-with-is-nullable`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-schema-with-is-nullable.md)
    - [`no-schema-with-is-optional`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/no-schema-with-is-optional.md)
    - [`prefer-loose-object`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-loose-object.md)
    - [`prefer-strict-object`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-strict-object.md)
    - [`prefer-top-level-string-formats`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/prefer-top-level-string-formats.md)
  - ❌ `no-string-schema-with-uuid` rule was removed

- f26548c: Added a new config `zodOpenapi` which uses [`eslint-plugin-zod-openapi`](https://npmx.dev/eslint-plugin-zod-openapi), ❓ enabled if `zod-openapi` package is installed
- 6f14ff9: Added a new config `arrowReturnStyle` which uses [`eslint-plugin-arrow-return-style-x`](https://npmx.dev/eslint-plugin-arrow-return-style-x), ✅ enabled by default
- e747b61: packageJson: updated [`eslint-plugin-package-json` from v0.91.2 to v1.1.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v0.91.2...v1.1.0):
  - 🔴 not enabled the following rules:
    - [`require-browser`](https://eslint-plugin-package-json.dev/rules/require-properties/require-browser)
    - [`require-config`](https://eslint-plugin-package-json.dev/rules/require-properties/require-config)
    - [`require-gypfile`](https://eslint-plugin-package-json.dev/rules/require-properties/require-gypfile)
    - [`require-libc`](https://eslint-plugin-package-json.dev/rules/require-properties/require-libc)
    - [`require-peerDependenciesMeta`](https://eslint-plugin-package-json.dev/rules/require-properties/require-peerDependenciesMeta)
  - 🟢 enabled the following rules:
    - [`valid-browser`](https://eslint-plugin-package-json.dev/rules/valid-properties/valid-browser)
    - [`valid-gypfile`](https://eslint-plugin-package-json.dev/rules/valid-properties/valid-gypfile)
    - [`valid-libc`](https://eslint-plugin-package-json.dev/rules/valid-properties/valid-libc)
    - [`valid-peerDependenciesMeta`](https://eslint-plugin-package-json.dev/rules/valid-properties/valid-peerDependenciesMeta)
    - [`valid-peerDependenciesMeta-relationship`](https://eslint-plugin-package-json.dev/rules/valid-peerDependenciesMeta-relationship)

- f7ef1cc: un: added a new rule `un/no-empty-object-ternary-spread` that disallows spreading a conditional expression where one branch is an empty object literal, enabled by default:
  - `...(condition ? {foo: 'bar'} : {})` -> `...(condition && {foo: 'bar})`
  - `...(condition ? {} : {foo: 'bar'})` -> `...(!condition && {foo: 'bar})`

- 7964d8b: e18e: updated [`@e18e/eslint-plugin` from v0.4.1 to v0.5.0](https://github.com/e18e/eslint-plugin/compare/0.4.1...0.5.0):
  - 🔴 not enabled [`no-delete-property`](https://github.com/e18e/eslint-plugin/blob/main/src/rules/no-delete-property.ts) rule
  - 🟢 enabled [`no-spread-in-reduce`](https://github.com/e18e/eslint-plugin/blob/main/src/rules/no-spread-in-reduce.ts) rule
  - 🟢 enabled [`prefer-includes-over-regex-test`](https://github.com/e18e/eslint-plugin/blob/main/src/rules/prefer-includes-over-regex-test.ts) rule
  - 🟢 enabled [`prefer-static-collator`](https://github.com/e18e/eslint-plugin/blob/main/src/rules/prefer-static-collator.ts) rule
  - 🟢 enabled [`prefer-string-fromcharcode`](https://github.com/e18e/eslint-plugin/blob/main/src/rules/prefer-string-fromcharcode.ts) rule

- 8290156: zod:
  - [**BREAKING**] renamed `enforceNamespaceImport` option to `enforceConsistentImport` and start accepting any options [`consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/plugins/eslint-plugin-zod/docs/rules/consistent-import.md) accepts
  - Added a new sub-config `mini`, which uses [`eslint-plugin-zod-mini`](https://npmx.dev/eslint-plugin-zod-mini), ✅ enabled by default
  - Added a new sub-config `core`, which uses [`eslint-plugin-zod-core`](https://npmx.dev/eslint-plugin-zod-core), ✅ enabled by default

### Patch Changes

- 0244a05: ts: updated [`typescript-eslint` from v8.59.2 to v8.60.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.59.2...v8.60.0)
- 4dbbb73: ember: updated [`ember-eslint-parser` from v0.11.3 to v0.12.0](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.11.3...v0.12.0)
- f6c61da: html: updated [`@html-eslint/{eslint-plugin,parser}` from v0.60.0 to v0.61.0](https://github.com/yeonjuan/html-eslint/compare/v0.60.0...v0.61.0)
- 95e96ad: deMorgan: updated [`eslint-plugin-de-morgan` from v2.1.1 to v2.1.2](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v2.1.1...v2.1.2)
- c61c8dd: pnpm: updated [`eslint-plugin-pnpm` from v1.6.0 to v1.6.1](https://github.com/antfu/pnpm-workspace-utils/compare/v1.6.0...v1.6.1)
- 7c1c882: markdown: updated [`@eslint/markdown` from v8.0.1 to v8.0.2](https://github.com/eslint/markdown/compare/v8.0.1...v8.0.2)
- ab9e15c: vitest: updated [`@vitest/eslint-plugin` from v1.6.17 to v1.6.18](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.17...v1.6.18):
  - `vitest/prefer-vi-mocked` rule does not actually require type information; hence it was moved from `vitest/typescript` sub-config and no longer marked as such

- f836c29: turbo: updated [`eslint-plugin-turbo` from v2.9.6 to v2.9.14](https://github.com/vercel/turborepo/compare/v2.9.6...v2.9.14)
- 95c47a3: ripple: updated [`@tsrx/eslint-{plugin,parser}` from v0.3.48 to v0.3.61](https://github.com/Ripple-TS/ripple/compare/%40tsrx/eslint-plugin%400.3.49...%40tsrx/eslint-plugin%400.3.61)
- 011ae89: ember: updated [`eslint-plugin-ember` from v13.2.1 to v13.3.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.2.1...v13.3.0):
  - 🔴 not enabled [`template-no-template-lint-directives`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-template-lint-directives.md) rule

- d19b33d: playwright: updated [`eslint-plugin-playwright` from v2.10.2 to v2.10.4](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.10.2...v2.10.4)
- fd5b0d1: mocha: updated [`eslint-plugin-mocha` from v11.2.0 to v11.3.0](https://github.com/lo1tuma/eslint-plugin-mocha/compare/11.2.0...11.3.0)
- e8dc646: Config options are now merged with defaults shallowly, not deeply like it was before (erroneously)
- cafcbca: vue: updated [`eslint-plugin-vue-scoped-css` from v3.0.0 to v3.1.0](https://github.com/future-architect/eslint-plugin-vue-scoped-css/compare/v3.0.0...v3.1.0)
- b9e35c1: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.3.2 to v7.3.3](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.3.2...v7.3.3)
- f7bbddb: storybook: updated [`eslint-plugin-storybook` from v10.3.6 to v10.4.0](https://github.com/storybookjs/storybook/compare/v10.3.6...v10.4.0)
- 7d76c4e: lockfile: updated [`eslint-plugin-lockfile` from v1.1.0 to v1.3.0](https://github.com/ljharb/lockfile-tools/compare/eslint-plugin-lockfile@1.1.0...eslint-plugin-lockfile@1.3.0)
- 89e98ae: nx: updated [`@nx/eslint-plugin` from v22.7.1 to v22.7.2](https://github.com/nrwl/nx/compare/22.7.1...22.7.2)
- 0964387: deps: updated [`@angular-eslint/*` from v21.3.1 to v21.4.0](https://github.com/angular-eslint/angular-eslint/compare/v21.3.1...v21.4.0)
- 1893cf0: formatJs: updated [`eslint-plugin-formatjs` from v6.4.7 to v6.4.12](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.7...eslint-plugin-formatjs@6.4.12)
- 0ba0890: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.10.1 to v0.10.2](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.1...v0.10.2)
- 849a15f: ava: updated [`eslint-plugin-ava` from v16.0.1 to v17.0.0](https://github.com/avajs/eslint-plugin-ava/compare/v16.0.1...v17.0.0)
- 769689a: tanstackStart: updated [`@tanstack/eslint-plugin-start` from v0.0.1 to v0.1.0](https://github.com/TanStack/router/compare/release-2026-04-11-0121...%40tanstack/eslint-plugin-start%400.1.0)
- 1223470: functional: updated [`eslint-plugin-functional` from v9.0.4 to v9.0.5](https://github.com/eslint-functional/eslint-plugin-functional/compare/v9.0.4...v9.0.5)
- fb26b62: zod: updated [`eslint-plugin-zod-core` from v1.0.2 to v1.0.3](https://github.com/marcalexiei/eslint-zod/compare/eslint-plugin-zod-core@1.0.2...eslint-plugin-zod-core@1.0.3)
- a66abbd: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.100.6 to v5.100.14](https://github.com/TanStack/query/compare/@tanstack/eslint-plugin-query@5.100.6...@tanstack/eslint-plugin-query@5.100.14)
- cd1924c: nextJs: updated [`@next/eslint-plugin-next` from v16.2.4 to v16.2.6](https://github.com/vercel/next.js/compare/v16.2.4...v16.2.6)
- cb382b5: lit: updated [`eslint-plugin-lit` from v2.2.1 to v2.3.1](https://github.com/43081j/eslint-plugin-lit/compare/2.2.1...2.3.1):
  - 🟢 enabled [`prefer-query-decorators`](https://github.com/43081j/eslint-plugin-lit/blob/HEAD/docs/rules/prefer-query-decorators.md) rule

- d2eed4b: awsCdk: updated [`eslint-plugin-awscdk` from v4.3.2 to v4.3.3](https://github.com/ren-yamanashi/eslint-plugin-awscdk/compare/v4.3.2...v4.3.3)
- 1d52a21: cypress: updated [`eslint-plugin-cypress` from v6.4.0 to v6.4.1](https://github.com/cypress-io/eslint-plugin-cypress/compare/v6.4.0...v6.4.1)
- 5355029: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.31 to v7.2.1](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.31...v7.2.1)
- 5a74cd2: unocss: updated [`@unocss/eslint-plugin` from v66.6.8 to v66.7.0](https://github.com/unocss/unocss/compare/v66.6.8...v66.7.0)
- 8f74d61: vitest: updated [`@vitest/eslint-plugin` from v1.6.16 to v1.6.17](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.16...v1.6.17)
- 8d8042a: qwik: updated [`eslint-plugin-qwik` from v1.19.2 to v1.20.0](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.19.2...eslint-plugin-qwik@1.20.0)
- 1a8f0b6: antfu: updated [`eslint-plugin-antfu` from v3.2.2 to v3.2.3](https://github.com/antfu/eslint-plugin-antfu/compare/v3.2.2...v3.2.3)
- cec95da: jsxA11y: updated [`eslint-plugin-jsx-a11y-x` from v0.1.1 to v0.2.0](https://github.com/es-tooling/eslint-plugin-jsx-a11y-x/compare/v0.1.1...v0.2.0)
- 160940d: vue: updated [`@intlify/eslint-plugin-vue-i18n` from v4.3.0 to v4.4.0](https://github.com/intlify/eslint-plugin-vue-i18n/compare/v4.3.0...v4.4.0)
- 97b6789: jsdoc: updated [`eslint-plugin-jsdoc` from v62.9.0 to v63.0.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v62.9.0...v63.0.0)
- 2a49c29: tanstackRouter: updated [`@tanstack/eslint-plugin-router` from v1.161.6 to v1.162.0](https://github.com/TanStack/router/compare/%40tanstack/eslint-plugin-router%401.161.6...%40tanstack/eslint-plugin-router%401.162.0)

## 1.0.0-beta.11

### Minor Changes

- a151166: Added a new config `awsCdk` which uses [`eslint-plugin-awscdk`](https://npmx.dev/eslint-plugin-awscdk), ❓ enabled if `aws-cdk-lib` package is installed

### Patch Changes

- 471589c: vue: updated [`eslint-plugin-vue` from v10.9.0 to v10.9.1](https://github.com/vuejs/eslint-plugin-vue/compare/v10.9.0...v10.9.1)
- 50c79dc: ripple: updated [`@tsrx/eslint-plugin` from v0.3.39 to v0.3.48](https://github.com/Ripple-TS/ripple/compare/@tsrx/eslint-plugin@0.3.39...@tsrx/eslint-plugin@0.3.47)
- 9bda7b5: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.10.0 to v0.10.1](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.10.0...v0.10.1)

## 1.0.0-beta.10

### Minor Changes

- dbebd34: zod: updated [`eslint-plugin-zod` from v3.11.0 to v3.12.0](https://github.com/marcalexiei/eslint-zod/compare/v3.11.0...v3.12.0):
  - 🟢 enabled [`prefer-trim-before-string-length-checks`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/prefer-trim-before-string-length-checks.md) rule

- c5cdb14: regexp: added [`regexp/negation`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/negation.html) rule to the `noStylisticRules` config
- 40b311a: Added a new config `command` which uses [`eslint-plugin-no-relative-import-paths`](https://npmx.dev/eslint-plugin-no-relative-import-paths), ❌ disabled by default

### Patch Changes

- 98afe72: sonar: changed the default value of `testsRules` option to `false` because some rules enabled by this option produced non-high quality reports compared to the respective testing libraries' plugins
- f57ee74: ts: updated [`typescript-eslint` from v8.59.1 to v8.59.2](https://github.com/typescript-eslint/typescript-eslint/compare/v8.59.1...v8.59.2)
- eecead4: node: updated [`eslint-plugin-n` from v17.24.0 to v18.0.1](https://github.com/eslint-community/eslint-plugin-n/compare/v17.24.0...v18.0.1)

## 1.0.0-beta.9

### Minor Changes

- 9a94baf: Disabled autofix for `markdown-preferences/{heading,table-header}-casing` rules as they may change the meaning of the sentence by transforming the casing
- 5300c01: Added a new config `functional` which uses [`eslint-plugin-functional`](https://github.com/eslint-functional/eslint-plugin-functional#readme), ❌ disabled by default
- b001da0: Added a new config `tanstackStart` which uses [`@tanstack/eslint-plugin-start`](https://npmx.dev/@tanstack/eslint-plugin-start), ❓ enabled if `@tanstack/react-start` or `@tanstack/solid-start` package is installed
- e4bac38: Added a new config `ripple` which uses [`@tsrx/eslint-plugin`](https://npmx.dev/@tsrx/eslint-plugin), ❓ enabled if `ripple` package is installed
- 63a0b5a: zod: updated [`eslint-plugin-zod` from v3.7.0 to v3.8.0](https://github.com/marcalexiei/eslint-zod/compare/v3.7.0...v3.8.0):
  - 🟢 enabled [`consistent-schema-output-type-style`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/consistent-schema-output-type-style.md) rule and added it to the `noStylisticRules` config

- 0070206: Added a new config `remeda` which uses [`eslint-plugin-remeda`](https://npmx.dev/eslint-plugin-remeda), ❓ enabled if `remeda` package is installed
- f2ca7a0: zod: updated [`eslint-plugin-zod` from v3.8.0 to v3.11.0](https://github.com/marcalexiei/eslint-zod/compare/v3.8.0...v3.11.0):
  - `schemaSuffix` option was renamed to `schemaVariableName` and now supports specifying schema prefix, following the ⚠️ deprecation of `require-schema-suffix` rule in favor of a new [`consistent-schema-var-name`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/consistent-schema-var-name.md) rule
  - Enabled the following rules if the resolved zod major version is >=4:
    - [`no-number-schema-with-finite`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-number-schema-with-finite.md)
    - [`no-number-schema-with-is-int`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-number-schema-with-is-int.md)
    - [`no-number-schema-with-is-finite`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-number-schema-with-is-finite.md)
    - [`no-number-schema-with-safe`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-number-schema-with-safe.md)
    - [`no-number-schema-with-step`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-number-schema-with-step.md)

- ceaa157: ember: updated [`eslint-plugin-ember` from v13.1.0 to v13.2.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.1.0...v13.2.0):
  - 🟢 enabled [`template-require-input-type`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-input-type.md) rule

- 503de15: vue: updated [`eslint-plugin-vue` from v10.8.0 to v10.9.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.8.0...v10.9.0):
  - 🟢 enabled [`prefer-single-event-payload`](https://eslint.vuejs.org/rules/prefer-single-event-payload.html) rule
  - 🟢 enabled [`prefer-v-model`](https://eslint.vuejs.org/rules/prefer-v-model.html) rule

- 958d0b0: html: updated [`html-eslint/*` from v0.59.0 to v0.60.0](https://github.com/yeonjuan/html-eslint/compare/v0.59.0...v0.60.0):
  - ⚠️ [`no-extra-spacing-attrs`](https://html-eslint.org/docs/rules/no-extra-spacing-attrs) rule was disabled because got deprecated
  - Instead, 🟢 enabled [`no-extra-spacing-tags`](https://html-eslint.org/docs/rules/no-extra-spacing-tags) rule and added it to the `noStylisticRules` config

- 332b54a: packageJson: updated [`eslint-plugin-package-json` from v0.91.1 to v0.91.2](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v0.91.1...v0.91.2):
  - ❓ enabled conditionally [`restrict-top-level-properties`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-top-level-properties.md) rule based on how a new option `banTopLevelProperties` is configured

- c3d7c5c: Added a new config `ngrx` which uses [`@ngrx/eslint-plugin`](https://npmx.dev/@ngrx/eslint-plugin), ❓ enabled if `@ngrx/store` package is installed
- ad0f9a6: Added a new config `mobx` which uses [`eslint-plugin-mobx`](https://npmx.dev/eslint-plugin-mobx), ❓ enabled if `mobx` package is installed
- bc179e4: Added a new config `drizzle` which uses [`eslint-plugin-drizzle`](https://npmx.dev/eslint-plugin-drizzle), ❓ enabled if `drizzle-orm` package is installed

### Patch Changes

- ae19a46: storybook: updated [`eslint-plugin-storybook` from v10.3.5 to v10.3.6](https://github.com/storybookjs/storybook/compare/v10.3.5...v10.3.6)
- a4c9bfe: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.30 to v7.1.31](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.30...v7.1.31)
- e170ab9: cypress: updated [`eslint-plugin-cypress` from v6.3.1 to v6.4.0](https://github.com/cypress-io/eslint-plugin-cypress/compare/v6.3.1...v6.4.0)
- c579c0f: e18e: updated [`@e18e/eslint-plugin` from v0.3.0 to v0.4.1](https://github.com/e18e/eslint-plugin/compare/0.3.0...0.4.1)
- b553e0d: jsdoc: set [`objectFieldSeparator: 'semicolon'`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/type-formatting.md#objectfieldseparator) for [`type-formatting`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/type-formatting.md) rule
- ad49825: compat: updated [`eslint-plugin-compat` from v7.0.1 to v7.0.2](https://github.com/amilajack/eslint-plugin-compat/compare/v7.0.1...v7.0.2)
- c9b933a: promise: updated [`eslint-plugin-promise` from v7.2.1 to v7.3.0](https://github.com/eslint-community/eslint-plugin-promise/compare/v7.2.1...v7.3.0)
- 6e5f460: yaml: updated [`eslint-plugin-yml` from v3.3.1 to v3.3.2](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.3.1...v3.3.2)
- 98e904f: githubActions: default `<job>.steps.uses` style was changed from less secure `'release'` to `'commit'` (affects [`prefer-step-uses-style`](https://eslint-plugin-github-action.ntnyq.com/rules/prefer-step-uses-style) rule)
- b7c73e5: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.9.3 to v0.10.0](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.9.3...v0.10.0):
  - ❌ `no-empty-effect` rule was removed

- d497933: ember: updated [`ember-eslint-parser` from v0.10.0 to v0.11.3](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.10.0...v0.11.3)
- caeaef6: e18e: `prefer-static-regex` rule is now disabled in all tests-related configs
- 350745a: formatJs: updated [`eslint-plugin-formatjs` from v6.4.5 to v6.4.7](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.4.5...eslint-plugin-formatjs@6.4.7)
- fbf2bf0: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.4.1 to v4.5.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.4.1...v4.5.0)
- 41ae9f8: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.99.2 to v5.100.6](https://github.com/TanStack/query/compare/release-2026-04-19-1059...release-2026-04-28-1641)
- 9e301de: packageJson: removed `enforceAbsoluteVersion` option in favor of the equivalent option in `nodeDependencies` config
- 7a3ec94: noOnlyTests: updated [`eslint-plugin-no-only-tests` from v3.3.0 to v3.4.0](https://github.com/levibuzolic/eslint-plugin-no-only-tests/compare/v3.3.0...v3.4.0)
- 6e7ea7e: css: updated [`@eslint/css` from v1.1.0 to v1.2.0](https://github.com/eslint/css/compare/css-v1.1.0...css-v1.2.0)
- 0746dbd: ember: updated [`eslint-plugin-ember` from v13.2.0 to v13.2.1](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.2.0...v13.2.1)
- 274cd24: ember: updated [`eslint-plugin-ember` from v13.0.0 to v13.1.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v13.0.0...v13.1.0)
- f9d6a5b: erasableSyntaxOnly: updated [`eslint-plugin-erasable-syntax-only` from v0.4.0 to v0.4.1](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only/compare/0.4.0...0.4.1)
- 6ce99e6: ts: updated [`typescript-eslint` from v8.59.0 to v8.59.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.59.0...v8.59.1)
- daab422: svelte: updated [`eslint-plugin-svelte` from v3.17.0 to v3.17.1](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.17.0...eslint-plugin-svelte@3.17.1)
- 6a547a3: nx: updated [`@nx/eslint-plugin` from v22.6.5 to v22.7.1](https://github.com/nrwl/nx/compare/22.6.5...22.7.1)
- 3921ec8: docusaurus: updated [`@docusaurus/eslint-plugin` from v3.10.0 to v3.10.1](https://github.com/facebook/docusaurus/compare/v3.10.0...v3.10.1)

## 1.0.0-beta.8

### Minor Changes

- d4690dc: packageJson: updated [`eslint-plugin-package-json` from v0.88.3 to v0.91.0](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v0.88.3...v0.91.0):
  - 🔴 not enabled [`require-bin`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-bin.md) rule
  - 🔴 not enabled [`require-contributors`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-contributors.md) rule
  - 🔴 not enabled [`require-cpu`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-cpu.md) rule
  - 🔴 not enabled [`require-devEngines`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-devEngines.md) rule
  - 🔴 not enabled [`require-directories`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-directories.md) rule
  - 🔴 not enabled [`require-funding`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-funding.md) rule
  - 🔴 not enabled [`require-main`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-main.md) rule
  - 🔴 not enabled [`require-man`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-man.md) rule
  - 🔴 not enabled [`require-module`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-module.md) rule
  - 🔴 not enabled [`require-os`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-os.md) rule
  - 🔴 not enabled [`require-packageManager`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-packageManager.md) rule
  - 🔴 not enabled [`require-private`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-private.md) rule
  - 🔴 not enabled [`require-publishConfig`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/require-publishConfig.md) rule
  - 🟢 enabled [`valid-bugs`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-bugs.md) rule
  - 🟢 enabled [`valid-devEngines`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-devEngines.md) rule
  - 🟢 enabled [`valid-funding`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-funding.md) rule
  - 🟢 enabled [`valid-packageManager`](https://github.com/michaelfaith/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-packageManager.md) rule

- 5394ed5: html: updated [`@html-eslint/parser` from v0.54.0 to v0.57.1](https://github.com/yeonjuan/html-eslint/compare/v0.54.0...v0.57.1):
  - 🟢 enabled [`head-order`](https://html-eslint.org/docs/rules/head-order) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-invalid-attr-value`](https://html-eslint.org/docs/rules/no-invalid-attr-value) rule
  - 🟢 enabled [`no-redundant-role`](https://html-eslint.org/docs/rules/no-redundant-role) rule

- 5d1f779: zod: updated [`eslint-plugin-zod` from v3.5.4 to v3.7.0](https://github.com/marcalexiei/eslint-zod/compare/v3.5.4...v3.7.0):
  - 🟢 enabled [`no-transform-in-record-key`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-transform-in-record-key.md) rule

- eeb0310: html: updated [`@html-eslint/*` from v0.57.1 to v0.58.1](https://github.com/yeonjuan/html-eslint/compare/v0.57.1...v0.58.1):
  - 🟢 enabled [`require-details-summary`](https://html-eslint.org/docs/rules/require-details-summary) rule

- 672ebd2: perfectionist:
  - Updated [`eslint-plugin-perfectionist` from v5.3.1 to v5.4.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.3.1...v5.4.0)
  - Moved `eslint-plugin-perfectionist` to direct dependencies as the plugin is gaining popularity
  - Explained how to enable all `perfectionist` rules by default in README

- fefa6de: vue: updated [`@nuxt/eslint-plugin` from v1.12.1 to v1.15.1](https://github.com/nuxt/eslint/compare/v1.12.1...v1.15.1):
  - 🟢 enabled [`no-page-meta-runtime-values`](https://github.com/nuxt/eslint/blob/89618070025b4373e90b227eb478b33a13b34c8f/packages/eslint-plugin/src/rules/no-page-meta-runtime-values/no-page-meta-runtime-values.ts#L66) rule in ⚙️ `nuxt` sub-config

- 4644112: [**BREAKING**] react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v2.7.1 to v4.2.3](https://github.com/Rel1cx/eslint-react/compare/v2.7.1...v4.2.3):
  - All rules except for the debug ones were consolidated into `@eslint-react` namespace, so `@eslint-react/*` plugins are no longer available. The full rule names from those sub-plugins, though, now have `-` instead of `/` in their name, so `@eslint-react/dom/no-missing-button-type` now becomes `@eslint-react/dom-no-missing-button-type`
  - ⚙️ `hooks` sub-config now does not include the rules from `@eslint-react/eslint-plugin`
  - The following rules were removed (🔤-> was renamed to; 🔄-> has the replacement of):
    - `jsx-dollar`
    - `jsx-no-duplicate-props` 🔄->`react/jsx-no-duplicate-props`
    - `jsx-no-undef` 🔄->`react/jsx-no-undef`
    - `jsx-shorthand-boolean`
    - `jsx-shorthand-fragment`
    - `jsx-uses-react` 🔄->`react/jsx-uses-react`
    - `jsx-uses-vars` 🔄->`react/jsx-uses-vars`
    - `no-direct-set-state-in-use-effect` to [`set-state-in-effect`](https://eslint-react.xyz/docs/rules/set-state-in-effect)
    - `no-unnecessary-key`
    - `no-unnecessary-use-ref`
    - `prefer-read-only-props` 🔄->`react/prefer-read-only-props`
    - `unstable-rules-of-props`
    - `unstable-rules-of-state`
  - 🔄 renamed the following rules:
    - `dom/no-dangerously-set-innerhtml-with-children` to [`dom-no-dangerously-set-innerhtml-with-children`](https://eslint-react.xyz/docs/rules/dom-no-dangerously-set-innerhtml-with-children)
    - `dom/no-dangerously-set-innerhtml` to [`dom-no-dangerously-set-innerhtml`](https://eslint-react.xyz/docs/rules/dom-no-dangerously-set-innerhtml)
    - `dom/no-find-dom-node` to [`dom-no-find-dom-node`](https://eslint-react.xyz/docs/rules/dom-no-find-dom-node)
    - `dom/no-flush-sync` to [`dom-no-flush-sync`](https://eslint-react.xyz/docs/rules/dom-no-flush-sync)
    - `dom/no-hydrate` to [`dom-no-hydrate`](https://eslint-react.xyz/docs/rules/dom-no-hydrate)
    - `dom/no-missing-button-type` to [`dom-no-missing-button-type`](https://eslint-react.xyz/docs/rules/dom-no-missing-button-type)
    - `dom/no-missing-iframe-sandbox` to [`dom-no-missing-iframe-sandbox`](https://eslint-react.xyz/docs/rules/dom-no-missing-iframe-sandbox)
    - `dom/no-namespace` to [`jsx-no-namespace`](https://eslint-react.xyz/docs/rules/jsx-no-namespace)
    - `dom/no-render-return-value` to [`dom-no-render-return-value`](https://eslint-react.xyz/docs/rules/dom-no-render-return-value)
    - `dom/no-render` to [`dom-no-render`](https://eslint-react.xyz/docs/rules/dom-no-render)
    - `dom/no-script-url` to [`dom-no-script-url`](https://eslint-react.xyz/docs/rules/dom-no-script-url)
    - `dom/no-string-style-prop` to [`dom-no-string-style-prop`](https://eslint-react.xyz/docs/rules/dom-no-string-style-prop)
    - `dom/no-unknown-property` to [`dom-no-unknown-property`](https://eslint-react.xyz/docs/rules/dom-no-unknown-property)
    - `dom/no-unsafe-iframe-sandbox` to [`dom-no-unsafe-iframe-sandbox`](https://eslint-react.xyz/docs/rules/dom-no-unsafe-iframe-sandbox)
    - `dom/no-unsafe-target-blank` to [`dom-no-unsafe-target-blank`](https://eslint-react.xyz/docs/rules/dom-no-unsafe-target-blank)
    - `dom/no-use-form-state` to [`dom-no-use-form-state`](https://eslint-react.xyz/docs/rules/dom-no-use-form-state)
    - `dom/no-void-elements-with-children` to [`dom-no-void-elements-with-children`](https://eslint-react.xyz/docs/rules/dom-no-void-elements-with-children)
    - `dom/prefer-namespace-import` to [`dom-prefer-namespace-import`](https://eslint-react.xyz/docs/rules/dom-prefer-namespace-import)
    - `jsx-key-before-spread` to [`jsx-no-children-prop-with-children`](https://eslint-react.xyz/docs/rules/jsx-no-children-prop-with-children)
    - `naming-convention/context-name` to [`naming-convention-context-name`](https://eslint-react.xyz/docs/rules/naming-convention-context-name)
    - `naming-convention/id-name` to [`naming-convention-id-name`](https://eslint-react.xyz/docs/rules/naming-convention-id-name)
    - `naming-convention/ref-name` to [`naming-convention-ref-name`](https://eslint-react.xyz/docs/rules/naming-convention-ref-name)
    - `no-children-prop` to [`jsx-no-children-prop`](https://eslint-react.xyz/docs/rules/jsx-no-children-prop)
    - `no-useless-forward-ref` to [`no-forward-ref`](https://eslint-react.xyz/docs/rules/no-forward-ref)
    - `no-useless-fragment` to [`jsx-no-useless-fragment`](https://eslint-react.xyz/docs/rules/jsx-no-key-after-spread)
    - `prefer-use-state-lazy-initialization` to [`use-state`](https://eslint-react.xyz/docs/rules/use-state)
    - `web-api/no-leaked-event-listener` to [`web-api-no-leaked-event-listener`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-event-listener)
    - `web-api/no-leaked-interval` to [`web-api-no-leaked-interval`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-interval)
    - `web-api/no-leaked-resize-observer` to [`web-api-no-leaked-resize-observer`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-resize-observer)
    - `web-api/no-leaked-timeout` to [`web-api-no-leaked-timeout`](https://eslint-react.xyz/docs/rules/web-api-no-leaked-timeout)
  - 🟢 enabled the following rules:
    - [`component-hook-factories`](https://eslint-react.xyz/docs/rules/component-hook-factories)
    - [`error-boundaries`](https://eslint-react.xyz/docs/rules/error-boundaries)
    - [`exhaustive-deps`](https://eslint-react.xyz/docs/rules/exhaustive-deps)
    - [`immutability`](https://eslint-react.xyz/docs/rules/immutability)
    - [`jsx-no-key-after-spread`](https://eslint-react.xyz/docs/rules/jsx-no-key-after-spread)
    - [`jsx-no-leaked-dollar`](https://eslint-react.xyz/docs/rules/jsx-no-leaked-dollar)
    - [`jsx-no-leaked-semicolon`](https://eslint-react.xyz/docs/rules/jsx-no-leaked-semicolon)
    - [`no-implicit-children`](https://eslint-react.xyz/docs/rules/no-implicit-children) in ⚙️ `reactXTypeAwareRules` sub-config
    - [`no-implicit-key`](https://eslint-react.xyz/docs/rules/no-implicit-key) in ⚙️ `reactXTypeAwareRules` sub-config
    - [`no-implicit-ref`](https://eslint-react.xyz/docs/rules/no-implicit-ref) in ⚙️ `reactXTypeAwareRules` sub-config
    - [`purity`](https://eslint-react.xyz/docs/rules/purity)
    - [`refs`](https://eslint-react.xyz/docs/rules/refs)
    - [`rsc-function-definition`](https://eslint-react.xyz/docs/rules/rsc-function-definition)
    - [`rules-of-hooks`](https://eslint-react.xyz/docs/rules/rules-of-hooks)
    - [`set-state-in-render`](https://eslint-react.xyz/docs/rules/set-state-in-render)
    - [`unsupported-syntax`](https://eslint-react.xyz/docs/rules/unsupported-syntax)
    - [`use-memo`](https://eslint-react.xyz/docs/rules/use-memo)

- 05910ab: toml: updated [`eslint-plugin-toml` from v1.0.3 to v1.3.1](https://github.com/ota-meshi/eslint-plugin-toml/compare/v1.0.3...v1.3.1):
  - 🟢 enabled [`inline-table-curly-newline`](https://ota-meshi.github.io/eslint-plugin-toml/rules/inline-table-curly-newline.html) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`inline-table-key-value-newline`](https://ota-meshi.github.io/eslint-plugin-toml/rules/inline-table-key-value-newline.html) rule and added it to the `noStylisticRules` config

- 5e3aa32: unicorn: updated [`eslint-plugin-unicorn` from v63.0.0 to v64.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v63.0.0...v64.0.0):
  - 🟢 enabled [`consistent-template-literal-escape`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-template-literal-escape.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-useless-iterator-to-array`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-iterator-to-array.md) rule
  - 🟢 enabled [`prefer-simple-condition-first`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-simple-condition-first.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`switch-case-break-position`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/switch-case-break-position.md) rule

- fa584d4: <!-- cspell:ignore totemporalinstant plaindate plaindatetime plainmonthday plaintime plainyearmonth zoneddatetime -->

  es: updated [`eslint-plugin-es-x` from v9.5.0 to v9.6.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v9.5.0...v9.6.0):
  - ❓ enabled conditionally [`no-date-prototype-totemporalinstant`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-date-prototype-totemporalinstant.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-duration-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-duration-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-duration-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-duration-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-instant-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-instant-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-instant-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-instant-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-now-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-now-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaindate-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindate-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaindate-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindate-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaindatetime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindatetime-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaindatetime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaindatetime-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plainmonthday-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainmonthday-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plainmonthday-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainmonthday-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaintime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaintime-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plaintime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plaintime-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plainyearmonth-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainyearmonth-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-plainyearmonth-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-plainyearmonth-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-zoneddatetime-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-zoneddatetime-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-zoneddatetime-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-zoneddatetime-prototype-properties.html) rule
  - 🔴 not enabled [`no-nonstandard-temporal-instant-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-temporal-instant-prototype-properties.html) rule
  - ❓ enabled conditionally [`no-temporal`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-temporal.html) rule

- 5ce60a9: node: updated [`eslint-plugin-n` from v17.23.2 to v17.24.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.23.2...v17.24.0):
  - 🟢 enabled [`node/prefer-global/crypto`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-global/crypto.md) rule and added the corresponding `preferGlobal.crypto` setting
  - 🟢 enabled [`node/prefer-global/timers`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/prefer-global/timers.md) rule and added the corresponding `preferGlobal.timers` setting

- 7a7c955: astro: updated [`eslint-plugin-astro` from v1.6.0 to v1.7.0](https://github.com/ota-meshi/eslint-plugin-astro/compare/v1.6.0...v1.7.0):
  - 🟢 enabled [`no-prerender-export-outside-pages`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-prerender-export-outside-pages) rule

- cade667: [**BREAKING**] css: `customSyntax` option now supports object and function form. Previously, the object form was shallow-merged with the custom syntax implicitly set by us (to support TailwindCSS). Now, it fully take precedence; if one needs to merge it, use the function form which receives "our" syntax as a parameter
- 94d25e2: regexp: added `settings` option to specify `eslint-plugin-regexp` shared settings
- c6a6ff0: sonar: updated [`eslint-plugin-sonarjs` from v3.0.5 to v3.0.6](https://github.com/SonarSource/SonarJS/blob/77e1a2725158e2825b24911a8f36515426214e35/packages/jsts/src/rules/CHANGELOG.md#2026-01-27-version-306):
  - 🟢 enabled [`dynamically-constructed-templates`](https://sonarsource.github.io/rspec/#/rspec/S7790/javascript) rule
  - 🟢 enabled [`hardcoded-secret-signatures`](https://sonarsource.github.io/rspec/#/rspec/S6437/javascript) rule
  - 🟢 enabled [`review-blockchain-mnemonic`](https://sonarsource.github.io/rspec/#/rspec/S7639/javascript) rule

- cc5df77: angular: updated [`@angular-eslint/*` from v21.2.0 to v21.3.1](https://github.com/angular-eslint/angular-eslint/compare/v21.2.0...v21.3.1):
  - 🟢 enabled [`computed-must-return`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/computed-must-return.md) rule
  - 🔴 not enable [`template/no-non-null-assertion`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-non-null-assertion.md) rule

- 29fe191: e18e: updated [`@e18e/eslint-plugin` from v0.1.4 to v0.2.0](https://github.com/e18e/eslint-plugin/compare/0.1.4...0.2.0):
  - 🟢 enabled [`prefer-inline-equality`](https://github.com/e18e/eslint-plugin/blob/9a2eaa871de039b5c2932ab2707a0d01d3fe1519/src/rules/prefer-inline-equality.ts#L198) rule in ⚙️ `performanceImprovementsTypescript` and `performanceImprovements` sub-configs
  - 🟢 enabled [`prefer-static-regex`](https://github.com/e18e/eslint-plugin/blob/9a2eaa871de039b5c2932ab2707a0d01d3fe1519/src/rules/prefer-static-regex.ts#L24) rule in ⚙️ `performanceImprovements` and `performanceImprovements` sub-configs

- a4c2420: Updated [`eslint-plugin-jsonc` from v2.21.0 to v3.1.1](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v2.21.0...v3.1.1) and starting using [plugin languages](https://ota-meshi.github.io/eslint-plugin-jsonc/user-guide/#languages) instead of [`jsonc-eslint-parser`](https://npmx.dev/jsonc-eslint-parser) whenever JSON(5,C) parsing is required
- f30428c: playwright: updated [`eslint-plugin-playwright` from v2.5.0 to v2.10.2](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.5.0...v2.10.2):
  - 🟢 enabled [`no-duplicate-slow`](https://github.com/mskelton/eslint-plugin-playwright/tree/HEAD/docs/rules/no-duplicate-slow.md) rule
  - 🔴 not enabled [`no-restricted-roles`](https://github.com/mskelton/eslint-plugin-playwright/tree/HEAD/docs/rules/no-restricted-roles.md) rule
  - 🔴 not enabled [`require-tags`](https://github.com/mskelton/eslint-plugin-playwright/tree/HEAD/docs/rules/require-tags.md) rule
  - 🔴 not enabled [`require-to-pass-timeout`](https://github.com/mskelton/eslint-plugin-playwright/tree/HEAD/docs/rules/require-to-pass-timeout.md) rule

- 7b601ee: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.0.1 to v4.1.1](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.0.1...v4.1.1):
  - The plugin now supports linting CSS files. Following this, we now add `files` and `ignores` from `css` config to the corresponding fields of `betterTailwind` config, unless `cssLinting` option is set to `false`.

- 8706076: cypress: updated [`eslint-plugin-cypress` from v6.2.0 to v6.3.1](https://github.com/cypress-io/eslint-plugin-cypress/compare/v6.2.0...v6.3.1):
  - 🟢 enabled [`no-and`](https://github.com/cypress-io/eslint-plugin-cypress/blob/HEAD/docs/rules/no-and.md) rule and added it to the `noStylisticRules` config

- 54a3235: formatJs: updated [`eslint-plugin-formatjs` from v6.1.0 to v6.4.5](https://github.com/formatjs/formatjs/compare/eslint-plugin-formatjs@6.1.0...eslint-plugin-formatjs@6.4.5):
  - 🟢 enabled [`prefer-full-sentence`](https://formatjs.github.io/docs/tooling/linter/#prefer-full-sentence) rule

- 23c6674: sonar: updated [`eslint-plugin-sonarjs` from v3.0.6 to v4.0.0](https://github.com/SonarSource/SonarJS/blob/5cb55cfc15548a31ca0061eccb533ce8b409eb1c/packages/jsts/src/rules/CHANGELOG.md#2026-02-18-version-400#2026-02-18-version-400):
  - 🟢 enabled [`no-session-cookies-on-static-assets`](https://sonarsource.github.io/rspec/#/rspec/S8441/javascript) rule
  - ❌ `code-eval` rule was removed
  - ❌ `enforce-trailing-comma` rule was removed

- 024a011: nodeDependencies: updated [`eslint-plugin-node-dependencies` from v1.3.0 to v2.2.0](https://github.com/ota-meshi/eslint-plugin-node-dependencies/compare/v1.3.0...v2.2.0):
  - [`compat-engines`](https://github.com/ota-meshi/eslint-plugin-node-dependencies/blob/HEAD/docs/rules/compat-engines.md) rule: set `devDependencies: true`

- e696acc: angular: updated [`@angular-eslint/*` from v21.1.0 to v21.2.0](https://github.com/angular-eslint/angular-eslint/compare/v21.1.0...v21.2.0):
  - 🟢 enabled [`no-implicit-take-until-destroyed`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-implicit-take-until-destroyed.md) rule
  - 🟢 enabled [`template/prefer-class-binding`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-class-binding.md) rule

- 0bdd66e: ts: introduced `setup` and `typeAware/setup` sub-configs, allowing separately configuring on which files `typescript-eslint` plugin will be operating. These configs do not inherit `files` and `ignores` from their parents, but `typeAware/setup` config do inherit `files` and `ignores` from `setup` sub-config, unless the respective property is specified or `typeAware` config is disabled.
- d7c8d71: vue: updated [`@intlify/eslint-plugin-vue-i18n` from v4.1.1 to v4.3.0](https://github.com/intlify/eslint-plugin-vue-i18n/compare/v4.1.1...v4.3.0):
  - 🟢 enabled [`valid-plural-forms`](https://eslint-plugin-vue-i18n.intlify.dev/rules/valid-plural-forms.html#intlify-vue-i18n-valid-plural-forms) rule

- 62f84c1: ava: updated [`eslint-plugin-ava` from v15.1.0 to v16.0.1](https://github.com/avajs/eslint-plugin-ava/compare/v15.1.0...v16.0.1):
  - 🔴 not enabled [`failing-test-url`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/failing-test-url.md) rule
  - 🔴 not enabled [`no-ava-in-dependencies`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-ava-in-dependencies.md) rule
  - 🟡 enabled [`no-commented-tests`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-commented-tests.md) rule (warning)
  - 🟢 enabled [`no-conditional-assertion`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-conditional-assertion.md) rule
  - 🟢 enabled [`no-duplicate-hooks`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-duplicate-hooks.md) rule
  - ⚠️ [`no-duplicate-modifiers`](https://github.com/avajs/eslint-plugin-ava/blob/v16.0.1/docs/rules/no-duplicate-modifiers.md) rule was disabled because got deprecated
  - 🟢 enabled [`no-invalid-modifier-chain`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-invalid-modifier-chain.md) rule
  - 🟢 enabled [`no-negated-assertion`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-negated-assertion.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-nested-assertions`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-nested-assertions.md) rule
  - ⚠️ [`no-unknown-modifiers`](https://github.com/avajs/eslint-plugin-ava/blob/v16.0.1/docs/rules/no-unknown-modifiers.md) rule was disabled because got deprecated
  - 🟢 enabled [`no-useless-t-pass`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/no-useless-t-pass.md) rule
  - 🟢 enabled [`prefer-t-throws`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/prefer-t-throws.md) rule and added it to the `noStylisticRules` config
  - added [`prefer-t-regex`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/prefer-t-regex.md) to the `noStylisticRules` config
  - 🟢 enabled [`require-assertion`](https://github.com/avajs/eslint-plugin-ava/blob/HEAD/docs/rules/require-assertion.md) rule

- b2e0e49: header: added types for the single `eslint-plugin-header` rule, `header`
- 643d6e3: vitest: updated [`@vitest/eslint-plugin` from v1.6.9 to v1.6.16](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.9...v1.6.16):
  - 🟢 enabled [`unbound-method`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/unbound-method.md) rule in ⚙️ `typescript` sub-config

- 9f21ebe: sonar: updated [`eslint-plugin-sonarjs` from v4.0.0 to v4.0.3](https://github.com/SonarSource/SonarJS/blob/02bce2e6b6c75bac9e1bcf6c8641994dcb9df2d4/packages/analysis/src/jsts/rules/CHANGELOG.md):
  - 🟢 enabled [`dompurify-unsafe-config`](https://sonarsource.github.io/rspec/#/rspec/S5850/javascript) rule
  - ⚠️ [\`no-unsafe-unzip\`](https://sonarsource.github.io/rspec/#/rspec/S5042/javascript) rule was disabled because got deprecated

- 1d26b3e: stylistic: updated [`@stylistic/eslint-plugin` from v5.8.0 to v5.9.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v5.8.0...v5.9.0)
  - [`padding-line-between-statements`] rule is now configured by eslint-config-un to allow empty lines between normal and side-effects only imports (`import 'some-module'`).

- 24855cb: qwik: updated [`eslint-plugin-qwik` from v1.18.0 to v1.19.2](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik@1.18.0...eslint-plugin-qwik@1.19.2):
  - 🟢 enabled [`no-async-prevent-default`](https://qwik.dev/docs/core/events/#preventdefault--stoppropagation) rule

- a855d6f: html: updated [`@html-eslint/*` from v0.58.1 to v0.59.0](https://github.com/yeonjuan/html-eslint/compare/v0.58.1...v0.59.0):
  - 🟢 enabled [`require-content`](https://html-eslint.org/docs/rules/require-content) rule
  - 🟢 enabled [`svg-require-viewbox`](https://html-eslint.org/docs/rules/svg-require-viewbox) rule

- 752ff97: <!-- cspell:ignore subexpression linkto quoteless -->

  ember: updated [`eslint-plugin-ember` from v12.7.5 to v13.0.0](https://github.com/ember-cli/eslint-plugin-ember/compare/v12.7.5-eslint-plugin-ember...v13.0.0):
  - 🟢 enabled [`no-modifier-argument-destructuring`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-modifier-argument-destructuring.md) rule
  - 🟢 enabled [`no-tracked-built-ins`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/no-tracked-built-ins.md) rule
  - 🔴 not enabled [`template-attribute-indentation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-attribute-indentation.md) rule, but added it to the `noStylisticRules` config
  - 🟢 enabled [`template-attribute-order`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-attribute-order.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`template-block-indentation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-block-indentation.md) rule, but added it to the `noStylisticRules` config
  - 🟢 enabled [`template-builtin-component-arguments`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-builtin-component-arguments.md) rule
  - 🟢 enabled [`template-deprecated-inline-view-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-deprecated-inline-view-helper.md) rule
  - 🟢 enabled [`template-deprecated-render-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-deprecated-render-helper.md) rule
  - 🔴 not enabled [`template-eol-last`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-eol-last.md) rule, but added it to the `noStylisticRules` config
  - 🔴 not enabled [`template-linebreak-style`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-linebreak-style.md) rule, but added it to the `noStylisticRules` config
  - 🟢 enabled [`template-link-href-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-link-href-attributes.md) rule
  - 🟢 enabled [`template-link-rel-noopener`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-link-rel-noopener.md) rule
  - 🟢 enabled [`template-modifier-name-case`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-modifier-name-case.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-abstract-roles`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-abstract-roles.md) rule
  - 🟢 enabled [`template-no-accesskey-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-accesskey-attribute.md) rule
  - 🟢 enabled [`template-no-action-modifiers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-action-modifiers.md) rule
  - 🔴 not enabled [`template-no-action-on-submit-button`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-action-on-submit-button.md) rule
  - 🟢 enabled [`template-no-action`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-action.md) rule
  - 🟢 enabled [`template-no-args-paths`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-args-paths.md) rule
  - 🟢 enabled [`template-no-arguments-for-html-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-arguments-for-html-elements.md) rule
  - 🟢 enabled [`template-no-aria-hidden-body`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-aria-hidden-body.md) rule
  - 🟢 enabled [`template-no-aria-unsupported-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-aria-unsupported-elements.md) rule
  - 🟢 enabled [`template-no-array-prototype-extensions`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-array-prototype-extensions.md) rule
  - 🟢 enabled [`template-no-at-ember-render-modifiers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-at-ember-render-modifiers.md) rule
  - 🟢 enabled [`template-no-attrs-in-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-attrs-in-components.md) rule
  - 🟢 enabled [`template-no-autofocus-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-autofocus-attribute.md) rule
  - 🔴 not enabled [`template-no-bare-strings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-bare-strings.md) rule
  - 🟢 enabled [`template-no-bare-yield`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-bare-yield.md) rule
  - 🟢 enabled [`template-no-block-params-for-html-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-block-params-for-html-elements.md) rule
  - 🟢 enabled [`template-no-builtin-form-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-builtin-form-components.md) rule
  - 🟢 enabled [`template-no-capital-arguments`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-capital-arguments.md) rule
  - 🟢 enabled [`template-no-chained-this`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-chained-this.md) rule
  - 🟢 enabled [`template-no-class-bindings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-class-bindings.md) rule
  - 🟢 enabled [`template-no-curly-component-invocation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-curly-component-invocation.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-debugger`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-debugger.md) rule
  - 🟢 enabled [`template-no-deprecated`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-deprecated.md) rule
  - 🟢 enabled [`template-no-duplicate-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-duplicate-attributes.md) rule
  - 🟢 enabled [`template-no-duplicate-id`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-duplicate-id.md) rule
  - 🟢 enabled [`template-no-duplicate-landmark-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-duplicate-landmark-elements.md) rule
  - 🟢 enabled [`template-no-dynamic-subexpression-invocations`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-dynamic-subexpression-invocations.md) rule
  - 🟢 enabled [`template-no-element-event-actions`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-element-event-actions.md) rule
  - 🟢 enabled [`template-no-empty-headings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-empty-headings.md) rule
  - 🟢 enabled [`template-no-extra-mut-helper-argument`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-extra-mut-helper-argument.md) rule
  - 🟢 enabled [`template-no-forbidden-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-forbidden-elements.md) rule
  - 🟢 enabled [`template-no-heading-inside-button`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-heading-inside-button.md) rule
  - 🔴 not enabled [`template-no-html-comments`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-html-comments.md) rule
  - 🟢 enabled [`template-no-implicit-this`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-implicit-this.md) rule
  - 🟢 enabled [`template-no-index-component-invocation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-index-component-invocation.md) rule
  - 🟢 enabled [`template-no-inline-event-handlers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-inline-event-handlers.md) rule
  - 🟢 enabled [`template-no-inline-linkto`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-inline-linkto.md) rule
  - 🟢 enabled [`template-no-inline-styles`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-inline-styles.md) rule
  - 🟢 enabled [`template-no-input-block`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-input-block.md) rule
  - 🟢 enabled [`template-no-input-tagname`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-input-tagname.md) rule
  - 🟢 enabled [`template-no-invalid-aria-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-aria-attributes.md) rule
  - 🟢 enabled [`template-no-invalid-interactive`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-interactive.md) rule
  - 🔴 not enabled [`template-no-invalid-link-text`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-link-text.md) rule
  - 🟢 enabled [`template-no-invalid-link-title`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-link-title.md) rule
  - 🟢 enabled [`template-no-invalid-meta`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-meta.md) rule
  - 🟢 enabled [`template-no-invalid-role`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-invalid-role.md) rule
  - 🟢 enabled [`template-no-jsx-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-jsx-attributes.md) rule
  - 🟢 enabled [`template-no-link-to-positional-params`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-link-to-positional-params.md) rule
  - 🟢 enabled [`template-no-link-to-tagname`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-link-to-tagname.md) rule
  - 🟢 enabled [`template-no-log`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-log.md) rule
  - 🟢 enabled [`template-no-model-argument-in-route-templates`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-model-argument-in-route-templates.md) rule
  - 🟢 enabled [`template-no-multiple-empty-lines`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-multiple-empty-lines.md) rule
  - 🟢 enabled [`template-no-mut-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-mut-helper.md) rule
  - 🟢 enabled [`template-no-negated-condition`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-negated-condition.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-nested-interactive`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-nested-interactive.md) rule
  - 🟢 enabled [`template-no-nested-landmark`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-nested-landmark.md) rule
  - 🟢 enabled [`template-no-nested-splattributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-nested-splattributes.md) rule
  - 🟢 enabled [`template-no-obscure-array-access`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-obscure-array-access.md) rule
  - 🟢 enabled [`template-no-obsolete-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-obsolete-elements.md) rule
  - 🟢 enabled [`template-no-only-default-slot`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-only-default-slot.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-outlet-outside-routes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-outlet-outside-routes.md) rule
  - 🟢 enabled [`template-no-page-title-component`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-page-title-component.md) rule
  - 🟢 enabled [`template-no-passed-in-event-handlers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-passed-in-event-handlers.md) rule
  - 🟢 enabled [`template-no-pointer-down-event-binding`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-pointer-down-event-binding.md) rule
  - 🟢 enabled [`template-no-positional-data-test-selectors`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-positional-data-test-selectors.md) rule
  - 🟢 enabled [`template-no-positive-tabindex`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-positive-tabindex.md) rule
  - 🟢 enabled [`template-no-potential-path-strings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-potential-path-strings.md) rule
  - 🟢 enabled [`template-no-quoteless-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-quoteless-attributes.md) rule
  - 🟢 enabled [`template-no-redundant-fn`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-redundant-fn.md) rule
  - 🟢 enabled [`template-no-redundant-role`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-redundant-role.md) rule
  - 🔴 not enabled [`template-require-form-method`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-form-method.md) rule
  - 🔴 not enabled [`template-require-splattributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-splattributes.md) rule
  - 🔴 not enabled [`template-require-strict-mode`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-strict-mode.md) rule
  - 🟢 enabled [`template-no-restricted-invocations`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-restricted-invocations.md) rule
  - 🟢 enabled [`template-no-route-action`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-route-action.md) rule
  - 🟢 enabled [`template-no-scope-outside-table-headings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-scope-outside-table-headings.md) rule
  - 🟢 enabled [`template-no-shadowed-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-shadowed-elements.md) rule
  - 🟢 enabled [`template-no-splattributes-with-class`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-splattributes-with-class.md) rule
  - 🟢 enabled [`template-no-this-in-template-only-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-this-in-template-only-components.md) rule
  - 🟢 enabled [`template-no-trailing-spaces`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-trailing-spaces.md) rule
  - 🟢 enabled [`template-no-triple-curlies`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-triple-curlies.md) rule
  - 🟢 enabled [`template-no-unavailable-this`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unavailable-this.md) rule
  - 🟢 enabled [`template-no-unbalanced-curlies`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unbalanced-curlies.md) rule
  - 🟢 enabled [`template-no-unbound`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unbound.md) rule
  - 🟢 enabled [`template-no-unknown-arguments-for-builtin-components`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unknown-arguments-for-builtin-components.md) rule
  - 🟢 enabled [`template-no-unnecessary-component-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unnecessary-component-helper.md) rule
  - 🟢 enabled [`template-no-unnecessary-concat`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unnecessary-concat.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-unnecessary-curly-parens`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unnecessary-curly-parens.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-unnecessary-curly-strings`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unnecessary-curly-strings.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-no-unsupported-role-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unsupported-role-attributes.md) rule
  - 🟢 enabled [`template-no-unused-block-params`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-unused-block-params.md) rule
  - 🟢 enabled [`template-no-valueless-arguments`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-valueless-arguments.md) rule
  - 🟢 enabled [`template-no-whitespace-for-layout`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-whitespace-for-layout.md) rule
  - 🟡 enabled [`template-no-whitespace-within-word`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-whitespace-within-word.md) rule (warning)
  - 🟢 enabled [`template-no-with`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-with.md) rule
  - 🟢 enabled [`template-no-yield-block-params-to-else-inverse`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-yield-block-params-to-else-inverse.md) rule
  - 🟢 enabled [`template-no-yield-only`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-yield-only.md) rule
  - 🟢 enabled [`template-no-yield-to-default`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-no-yield-to-default.md) rule
  - 🟢 enabled [`template-quotes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-quotes.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-require-aria-activedescendant-tabindex`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-aria-activedescendant-tabindex.md) rule
  - 🟢 enabled [`template-require-button-type`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-button-type.md) rule
  - 🟢 enabled [`template-require-context-role`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-context-role.md) rule
  - 🟢 enabled [`template-require-each-key`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-each-key.md) rule
  - 🟢 enabled [`template-require-has-block-helper`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-has-block-helper.md) rule
  - 🟢 enabled [`template-require-iframe-src-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-iframe-src-attribute.md) rule
  - 🟢 enabled [`template-require-iframe-title`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-iframe-title.md) rule
  - 🟢 enabled [`template-require-input-label`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-input-label.md) rule
  - 🟢 enabled [`template-require-lang-attribute`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-lang-attribute.md) rule
  - 🟢 enabled [`template-require-mandatory-role-attributes`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-mandatory-role-attributes.md) rule
  - 🟢 enabled [`template-require-media-caption`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-media-caption.md) rule
  - 🟢 enabled [`template-require-presentational-children`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-presentational-children.md) rule
  - 🟢 enabled [`template-require-valid-alt-text`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-valid-alt-text.md) rule
  - 🟢 enabled [`template-require-valid-form-groups`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-valid-form-groups.md) rule
  - 🟢 enabled [`template-require-valid-named-block-naming-format`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-require-valid-named-block-naming-format.md) rule
  - 🟢 enabled [`template-self-closing-void-elements`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-self-closing-void-elements.md) rule
  - 🟢 enabled [`template-simple-modifiers`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-simple-modifiers.md) rule
  - 🟢 enabled [`template-simple-unless`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-simple-unless.md) rule
  - 🟢 enabled [`template-sort-invocations`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-sort-invocations.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`template-splat-attributes-only`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-splat-attributes-only.md) rule
  - 🟢 enabled [`template-style-concatenation`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-style-concatenation.md) rule
  - 🟢 enabled [`template-table-groups`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-table-groups.md) rule
  - 🔴 not enabled [`template-template-length`](https://github.com/ember-cli/eslint-plugin-ember/blob/HEAD/docs/rules/template-template-length.md) rule, but added it to the `noStylisticRules` config

- 2b21521: zod: updated [`eslint-plugin-zod` from v3.0.2 to v3.5.0](https://github.com/marcalexiei/eslint-zod/compare/v3.0.2...v3.5.0):
  - 🟢 enabled [`consistent-import`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/consistent-import.md) rule and added it to the `noStylisticRules` config
  - 🟢 enabled [`no-string-schema-with-uuid`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/no-string-schema-with-uuid.md) rule
  - ⚠️ [`prefer-namespace-import`](https://github.com/marcalexiei/eslint-zod/blob/v3.5.0/docs/rules/prefer-namespace-import.md) rule was disabled because got deprecated
  - - 🔴 not enabled [`prefer-string-schema-with-trim`](https://github.com/marcalexiei/eslint-zod/blob/HEAD/docs/rules/prefer-string-schema-with-trim.md) rule

- 024e641: e18e: updated [`@e18e/eslint-plugin` from v0.1.3 to v0.1.4](https://github.com/e18e/eslint-plugin/compare/0.1.3...0.1.4):
  - 🟢 enabled [`prefer-array-some`](https://github.com/e18e/eslint-plugin/blob/1dc399be6eb9dcee207e5cd63ef184bd6c902492/src/rules/prefer-array-some.ts#L115) rule

- 26ae481: [**BREAKING**] Dropped support for Node.js 20. While the config might continue to work in v20, the officially supported Node.js versions range is now `^22.18.0 || >=24`
- d1a8b97: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.3.2 to v4.4.1](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.3.2...v4.4.1):
  - ❓ enabled conditionally [`enforce-consistent-variant-order`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-consistent-variant-order.md) rule (only for Tailwind 4) and added it to the `noStylisticRules` config
  - 🔴 not enabled [`enforce-logical-properties`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-logical-properties.md) rule

- edf78aa: css: `customSyntax` in the function form now receives `defaultSyntax` property in its first argument, containing the default CSS syntax used in `@eslint/css`. It is coming from `@eslint/css-tree` package so if it cannot be resolved, you will be prompted to install it if you use this function form.
- 2d40b0e: lockfile: updated [`eslint-plugin-lockfile` from v1.0.0 to v1.1.0](https://github.com/ljharb/lockfile-tools/compare/eslint-plugin-lockfile@1.0.0...eslint-plugin-lockfile@1.1.0):
  - 🟢 enabled [`shrinkwrap`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/shrinkwrap.md) rule

- 6e033cc: react: updated [`eslint-plugin-react-hooks` from v7.0.1 to v7.1.1](https://github.com/facebook/react/blob/1ddff43c41147b880c22eb363e07aade5a71c5d9/packages/eslint-plugin-react-hooks/CHANGELOG.md):
  - ❓ enabled conditionally `exhaustive-effect-dependencies` and `memo-dependencies` rules in ⚙️ `hooks` sub-config
  - ❌ `automatic-effect-dependencies` and `fire` rule were removed
  - ⚠️ `component-hook-factories` rule was disabled because got deprecated

### Patch Changes

- 693db19: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v6.0.0 to v6.0.3](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v6.0.0...v6.0.3)
- d43ac61: html: updated [`@html-eslint/*` from v0.53.0 to v0.54.2](https://github.com/yeonjuan/html-eslint/compare/v0.53.0...v0.54.0)
- 87c3972: deMorgan: updated [`eslint-plugin-de-morgan` from v2.0.0 to v2.1.1](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v2.0.0...v2.1.1)
- 78a2737: markdown: updated [`eslint-plugin-sentences-per-line` from v0.1.0 to v0.1.2](https://github.com/JoshuaKGoldberg/sentences-per-line/compare/eslint-plugin-sentences-per-line@v0.1.0...eslint-plugin-sentences-per-line@v0.1.2)
- 3d6b7a7: clsx: updated [`eslint-plugin-clsx` from v0.0.12 to v0.1.0](https://github.com/temoncher/eslint-plugin-clsx/compare/v0.0.12...v0.1.0)
- bc56d23: yaml: updated [`eslint-plugin-yml` from v3.0.0 to v3.3.1](https://github.com/ota-meshi/eslint-plugin-yml/compare/v3.0.0...v3.3.1)
- e8a23bc: Set [`ignoreVBindObject: true`](https://eslint.vuejs.org/rules/attributes-order.html#ignorevbindobject-true) for [`attributes-order`](https://eslint.vuejs.org/rules/attributes-order.html) rule
- 2a2d101: regexp: updated [`eslint-plugin-regexp` from v2.10.0 to v3.0.0](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v2.10.0...v3.0.0)
- ad3a182: format: updated [`eslint-plugin-format` from v1.3.1 to v2.0.1](https://github.com/antfu/eslint-plugin-format/compare/v1.3.1...v2.0.1):
  - ❓ enabled conditionally [`oxfmt`](https://github.com/antfu/eslint-plugin-format/tree/main#formatoxfmt) rule based on what formatter is specified in `formatter` config option

- 857dd61: perfectionist: updated [`eslint-plugin-perfectionist` from v5.4.0 to v5.6.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.4.0...v5.6.0)
- 139d417: mdx: updated [`eslint-plugin-mdx` from v3.6.2 to v3.7.0](https://github.com/mdx-js/eslint-mdx/compare/eslint-plugin-mdx@3.6.2...eslint-plugin-mdx@3.7.0)
- de984e7: ts: updated [`typescript-eslint` from v8.56.1 to v8.59.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.56.1...v8.59.0)
- 36715e6: [**BREAKING**] markdownPreferences: option `extendedMarkdownSyntax` is now set to `false` by default because
  - It was causing all Markdown files parsed with `extended-syntax` language, likely overriding the language set in `markdown` config;
  - The extension supported by the plugin are not widely used.

  Now, if this option is enabled, ESLint config(s) produced by `markdownPreferences` plugin will be put after config(s) produced by `markdown` config, essentially overriding matching files' language. If this option is disabled, it will be put before `markdown` and therefore `markdown` config(s) will take precedence.

- e13a4f7: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.40.3 to v0.41.1](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.40.3...v0.41.1)
- 0dc3d30: fastImport: updated [`eslint-plugin-fast-import` from v2.0.0 to v2.2.1](https://github.com/nebrius/eslint-plugin-fast-import/compare/2.0.0...2.2.1)
- 89256ff: cspell: updated [`@cspell/eslint-plugin` from v9.6.0 to v9.7.0](https://github.com/streetsidesoftware/cspell/compare/v9.6.0...v9.7.0)
- 36d2ade: yaml, githubActions: move special GitHub Action files handling from `yaml` to `githubActions` config
- b8c49f8: vue: fixed an issue resulting in `enforceTypescriptInScriptSection` sub config ended up not being used
- af0b00f: <!-- cspell:ignore getorinsert getorinsertcomputed weakmap -->

  es: updated [`eslint-plugin-es-x` from v9.3.0 to v9.5.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v9.3.0...v9.5.0):
  - ❓ enabled conditionally [`no-map-prototype-getorinsert`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map-prototype-getorinsert.html) rule
  - ❓ enabled conditionally [`no-map-prototype-getorinsertcomputed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-map-prototype-getorinsertcomputed.html) rule
  - ❓ enabled conditionally [`no-weakmap-prototype-getorinsert`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weakmap-prototype-getorinsert.html) rule
  - ❓ enabled conditionally [`no-weakmap-prototype-getorinsertcomputed`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-weakmap-prototype-getorinsertcomputed.html) rule

- 613b8e2: jsdoc: updated [`eslint-plugin-jsdoc` from v62.8.0 to v62.9.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v62.8.0...v62.9.0)
- f323cc5: svelte: added a separate `setup` sub-config which configures parser for `.svelte` and `.svelte.{js,ts}` files and is completely independent from the main `svelte` config
- 934dac6: vitest: updated [`@vitest/eslint-plugin` from v1.6.6 to v1.6.9](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.6...v1.6.9)
- 7db9d81: packageJson: updated [`eslint-plugin-package-json` from v0.88.1 to v0.88.3](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.88.1...v0.88.3)
- 17fefd4: json: updated [`eslint-plugin-jsonc` from v3.1.1 to v3.1.2](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v3.1.1...v3.1.2)
- e5ae5a1: qunit: updated [`eslint-plugin-qunit` from v8.2.5 to v8.2.6](https://github.com/platinumazure/eslint-plugin-qunit/compare/v8.2.5...v8.2.6)
- a3b7ec6: eslintComments: updated [`@eslint-community/eslint-plugin-eslint-comments` from v4.6.0 to v4.7.1](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.6.0...v4.7.1)
- df175e9: noUnsanitized: updated [`eslint-plugin-no-unsanitized` from v4.1.4 to v4.1.5](https://github.com/mozilla/eslint-plugin-no-unsanitized/compare/v4.1.4...v4.1.5)
- 1935a7a: unicorn: updated [`eslint-plugin-unicorn` from v62.0.0 to v63.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v62.0.0...v63.0.0):
  - 🔴 not enabled [`isolated-functions`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/isolated-functions.md) rule

- bc3e063: ts: updated [`typescript-eslint` from v8.53.0 to v8.54.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.53.0...v8.54.0)
- f8cc84b: boundaries: updated [`eslint-plugin-boundaries` from v5.3.1 to v6.0.2](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v5.3.1...v6.0.2)
- 7ae8f6b: [**BREAKING**] toml: removed `doNotMergeFilesWithDefault` option
- 0fbb6db: vue: updated [`vue-eslint-parser` from v10.2.0 to v10.4.0](https://github.com/vuejs/vue-eslint-parser/compare/v10.2.0...v10.4.0)
- c6b307e: markdownLinks: updated [`eslint-plugin-markdown-links` from v0.7.1 to v0.9.0](https://github.com/ota-meshi/eslint-plugin-markdown-links/compare/v0.7.1...v0.9.0)
- dc13298: fastImport: updated [`eslint-plugin-fast-import` from v1.8.0 to v2.0.0](https://github.com/nebrius/eslint-plugin-fast-import/compare/1.8.0...2.0.0):
  - 🔴 not enabled [`no-node-builtins`](https://github.com/nebrius/eslint-plugin-fast-import/blob/HEAD/src/rules/no-node-builtins/README.md) rule
  - 🔴 not enabled [`prefer-alias-imports`](https://github.com/nebrius/eslint-plugin-fast-import/blob/HEAD/src/rules/prefer-alias-imports/README.md) rule and added it to the `noStylisticRules` config

- 5510e35: githubActions: updated [`eslint-plugin-github-action` from v0.1.0 to v0.2.0](https://github.com/ntnyq/eslint-plugin-github-action/compare/v0.1.0...v0.2.0)
- 7c44c70: testingLibrary: updated [`eslint-plugin-testing-library` from v7.15.4 to v7.16.2](https://github.com/testing-library/eslint-plugin-testing-library/compare/v7.15.4...v7.16.2)
- 483f54f: svelte: updated [`eslint-plugin-svelte` from v3.14.0 to v3.17.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte@3.14.0...eslint-plugin-svelte@3.17.0):
  - 🔴 not enabled [`max-lines-per-block`](https://sveltejs.github.io/eslint-plugin-svelte/rules/max-lines-per-block) rule

- 966adac: antfu: updated [`eslint-plugin-antfu` from v3.1.3 to v3.2.2](https://github.com/antfu/eslint-plugin-antfu/compare/v3.1.3...v3.2.2)
- b0300bc: webComponents: updated [`eslint-plugin-wc` from v3.0.2 to v3.1.0](https://github.com/43081j/eslint-plugin-wc/compare/3.0.2...3.1.0)
- 69c8acb: vue: applying config with default parameters on .vue files no longer crashes if Vue version cannot be determined. Additionally, now a console warning is printed if this happens
- 4bd61d8: vitest: set `fixable: false` for [`no-focused-tests`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-focused-tests.md) rule, which disables the autofix
- e539a2d: astro: updated [`astro-eslint-parser` from v1.2.2 to v1.3.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v1.2.2...v1.3.0)
- c2ace14: fastImport: plugin settings are now correctly assigned to `fast-import`, not `fastImport` property
- 8cd3211: stylistic: updated [`@stylistic/eslint-plugin` from v5.9.0 to v5.10.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v5.9.0...v5.10.0)
- 87e5ad8: stylistic: updated [`@stylistic/eslint-plugin` from v5.7.0 to v5.8.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v5.7.0...v5.8.0):
  - 🔴 not enabled [`exp-jsx-props-style`](https://github.com/eslint-stylistic/eslint-stylistic/blob/HEAD/packages/eslint-plugin/rules/jsx-props-style/README.md) rule

- 3872780: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.3.0 to v7.3.2](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.3.0...v7.3.2)
- 189a67a: storybook: updated [`eslint-plugin-storybook` from v10.1.11 to v10.3.5](https://github.com/storybookjs/storybook/compare/v10.1.11...v10.3.5)
- 56a653f: unusedImports: updated [`eslint-plugin-unused-imports` from v4.3.0 to v4.4.1](https://github.com/sweepline/eslint-plugin-unused-imports/compare/v4.3.0...v4.4.1)
- ba06fb3: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.14 to v7.1.18](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.14...v7.1.18)
- afca3eb: nx: updated [`@nx/eslint-plugin` from v22.3.3 to v22.6.5](https://github.com/nrwl/nx/compare/22.3.3...22.6.5)
- cec647d: depend: updated [`eslint-plugin-depend` from v1.4.0 to v1.5.0](https://github.com/es-tooling/eslint-plugin-depend/compare/1.4.0...1.5.0)
- 0ffa044: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v4.1.1 to v4.3.2](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v4.1.1...v4.3.2)
- e2422ff: regexp: updated [`eslint-plugin-regexp` from v3.0.0 to v3.1.0](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v3.0.0...v3.1.0)
- c690ce5: noSecrets: updated [`eslint-plugin-no-secrets` from v2.2.1 to v2.3.3](https://github.com/nickdeis/eslint-plugin-no-secrets/compare/46a916ac4970582bd1cd1ed334896368bc232514..fe95b10ac26be814327bb58ab97935c392adc4a1)
- e8ded39: jest: updated [`eslint-plugin-jest` from v29.12.1 to v29.15.2](https://github.com/jest-community/eslint-plugin-jest/compare/v29.12.1...v29.15.2)
- 7682215: jsInline: updated [`eslint-plugin-html` from v8.1.3 to v8.1.4](https://github.com/BenoitZugmeyer/eslint-plugin-html/compare/v8.1.3...v8.1.4)
- a42d1e3: e18e: updated [`@e18e/eslint-plugin` from v0.2.0 to v0.3.0](https://github.com/e18e/eslint-plugin/compare/0.2.0...0.3.0)
- 8bb885d: css: updated [`@eslint/css` from v0.14.1 to v1.0.0](https://github.com/eslint/css/compare/css-v0.14.1...css-v1.0.0)
- 446a14d: vue: updated [`@nuxt/eslint-plugin` from v1.15.1 to v1.15.2](https://github.com/nuxt/eslint/compare/v1.15.1...v1.15.2)
- e549518: import: updated [`eslint-plugin-import-x` from v4.16.1 to v4.16.2](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.16.1...v4.16.2)
- 85e9d1d: security: updated [`eslint-plugin-security` from v3.0.1 to v4.0.0](https://github.com/eslint-community/eslint-plugin-security/compare/v3.0.1...eslint-plugin-security-v4.0.0)
- ad310f8: jsdoc: updated [`eslint-plugin-jsdoc` from v62.7.1 to v62.8.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v62.7.1...v62.8.0)
- 5be848d: css: updated [`@eslint/css` from v1.0.0 to v1.1.0](https://github.com/eslint/css/compare/css-v1.0.0...css-v1.1.0)
- 16b66ea: fileProgress: updated [`eslint-plugin-file-progress` from v3.0.2 to v4.0.0](https://github.com/sibiraj-s/eslint-plugin-file-progress/compare/v3.0.2...v4.0.0)
- 9ba9875: ts: updated [`typescript-eslint` from v8.54.0 to v8.56.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.54.0...v8.56.1)
- 23d9b1c: svelte: updated [`svelte-eslint-parser` from v1.4.1 to v1.6.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.4.1...v1.6.0)
- 9714f19: astro: updated [`eslint-plugin-astro` from v1.5.0 to v1.6.0](https://github.com/ota-meshi/eslint-plugin-astro/compare/v1.5.0...v1.6.0)
- 31ccf61: packageJson: updated [`eslint-plugin-package-json` from v0.91.0 to v0.91.1](https://github.com/michaelfaith/eslint-plugin-package-json/compare/v0.91.0...v0.91.1)
- c91b8ca: tanstackQuery: updated [`@tanstack/eslint-plugin-query` from v5.91.2 to v5.99.2](https://github.com/TanStack/query/compare/%40tanstack/eslint-plugin-query%405.91.2...release-2026-04-19-1059):
  - 🔴 not enabled [`prefer-query-options`](https://tanstack.com/query/latest/docs/eslint/prefer-query-options) rule

- e7f0493: lit: updated [`eslint-plugin-lit` from v2.1.1 to v2.2.1](https://github.com/43081j/eslint-plugin-lit/compare/2.1.1...2.2.1)
- 248fdef: tailwind: updated [`eslint-plugin-tailwindcss` from v3.18.2 to v3.18.3](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v3.18.2...v3.18.3)
- 4924ffb: cssInJs: made sure that plugin settings are assigned to `css.target`, not just `css` property
- 8e5506f: cspell: updated [`@cspell/eslint-plugin` from v9.7.0 to v10.0.0](https://github.com/streetsidesoftware/cspell/compare/v9.7.0...v10.0.0)
- e4956ea: [**BREAKING**] yaml: removed `doNotMergeFilesWithDefault` option
- 8e0f4b3: perfectionist: updated [`eslint-plugin-perfectionist` from v5.6.0 to v5.9.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.6.0...v5.9.0):
  - 🔴 not enabled [`sort-arrays`](https://perfectionist.dev/rules/sort-arrays) rule, added corresponding `configSortArrays` sub-config

- 550ffc3: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v6.0.3 to v6.2.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v6.0.3...v6.2.0)
- bfda3af: command: updated [`eslint-plugin-command` from v3.4.0 to v3.5.2](https://github.com/antfu/eslint-plugin-command/compare/v3.4.0...v3.5.2)
- 473ef30: cssInJs: updated [`eslint-plugin-css` from v0.11.1 to v0.12.0](https://github.com/ota-meshi/eslint-plugin-css/compare/v0.11.1...v0.12.0)
- a126159: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.40.2 to v0.40.3](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.40.2...v0.40.3)
- d838874: astro: updated [`astro-eslint-parser` from v1.3.0 to v1.4.0](https://github.com/ota-meshi/astro-eslint-parser/compare/v1.3.0...v1.4.0)
- 5903d3e: tanstackRouter: updated [`@tanstack/eslint-plugin-router` from v1.141.0 to v1.161.6](https://github.com/TanStack/router/compare/7593e30a1d49f4f11f7833ca7c9a0d93d2da7f4a...release-2026-03-15-2243):
  - 🟢 enabled [`route-param-names`](https://github.com/TanStack/router/blob/0166fe8ba0f3492f26d32eeb50548beae6641a07/packages/eslint-plugin-router/src/rules/route-param-names/route-param-names.rule.ts) rule

- c103cb4: pnpm: updated [`eslint-plugin-pnpm` from v1.5.0 to v1.6.0](https://github.com/antfu/pnpm-workspace-utils/compare/v1.5.0...v1.6.0)
- 3562674: zod: updated [`eslint-plugin-zod` from v3.5.0 to v3.5.4](https://github.com/marcalexiei/eslint-zod/compare/v3.5.0...v3.5.4)
- 6515548: [**BREAKING**] rxjs: if array is passed to `banOperators`, it will now override default values (previously merged with the default values)
- 9da5c91: [**BREAKING**] json: removed `doNotMergeFilesWithDefault` option
- fd5e263: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.8.5 to v0.9.3](https://github.com/NickvanDyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.8.5...v0.9.3):
  - ❌ `no-pass-ref-to-parent` rule was removed

- 3178d97: react: updated [`eslint-plugin-react-refresh` from v0.4.26 to v0.5.0](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.4.26...v0.5.0)
- 9238649: astro: added a separate `setup` sub-config which configures parser for `.astro` files and is completely independent from the main `astro` config
- 7856a72: unocss: updated [`@unocss/eslint-plugin` from v66.6.0 to v66.6.8](https://github.com/unocss/unocss/compare/v66.6.0...v66.6.8)
- 42a6e26: nextJs: updated [`@next/eslint-plugin-next` from v16.1.3 to v16.2.4](https://github.com/vercel/next.js/compare/v16.1.3...v16.2.4)
- 91141fe: cypress: updated [`eslint-plugin-cypress` from v5.2.1 to v6.2.0](https://github.com/cypress-io/eslint-plugin-cypress/compare/v5.2.1...v6.2.0)
- 42a222e: react: updated [`eslint-plugin-react-refresh` from v0.5.0 to v0.5.2](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.5.0...v0.5.2)
- 8297f1d: markdown: updated [`@eslint/markdown` from v7.5.1 to v8.0.1](https://github.com/eslint/markdown/compare/v7.5.1...v8.0.1):
  - 🔴 not enabled [`fenced-code-meta`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/fenced-code-meta.md) rule

- 64d4fef: headers: updated [`eslint-plugin-headers` from v1.3.3 to v1.3.4](https://github.com/robmisasi/eslint-plugin-headers/compare/v1.3.3...v1.3.4)
- 1721e57: turbo: updated [`eslint-plugin-turbo` from v2.7.4 to v2.9.6](https://github.com/vercel/turborepo/compare/v2.7.4...v2.9.6)
- 37e6b99: jsdoc: updated [`eslint-plugin-jsdoc` from v62.3.0 to v62.7.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v62.3.0...v62.7.1)
- 38c9ec1: docusaurus: updated [`@docusaurus/eslint-plugin` from v3.9.2 to v3.10.0](https://github.com/facebook/docusaurus/compare/v3.9.2...v3.10.0)
- f97d4c9: vue: updated [`eslint-plugin-vuejs-accessibility` from v2.4.1 to v2.5.0](https://github.com/vue-a11y/eslint-plugin-vuejs-accessibility/compare/v2.4.1...v2.5.0)
- 0aee777: compat: updated [`eslint-plugin-compat` from v6.1.0 to v7.0.1](https://github.com/amilajack/eslint-plugin-compat/compare/v6.1.0...v7.0.1)
- 9d3f564: casePolice: updated [`eslint-plugin-case-police` from v2.1.1 to v2.2.1](https://github.com/antfu/case-police/compare/v2.1.1...v2.2.1)
- d78add9: compat: updated [`eslint-plugin-compat` from v6.0.2 to v6.1.0](https://github.com/amilajack/eslint-plugin-compat/compare/v6.0.2...v6.1.0)
- d762d27: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.18 to v7.1.30](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.18...v7.1.30)
- ce7ad17: ember: updated [`ember-eslint-parser` from v0.5.13 to v0.10.0](https://github.com/ember-tooling/ember-eslint-parser/compare/v0.5.13-ember-eslint-parser...v0.10.0)
- 5c57bd8: vue: updated [`eslint-plugin-vue-scoped-css` from v2.12.0 to v3.0.0](https://github.com/future-architect/eslint-plugin-vue-scoped-css/compare/v2.12.0...v3.0.0)

## 1.0.0-beta.7

### Minor Changes

- b97c2cc: cli: added `disabledRules` option to re-enable disabled rules
- be48e27: ts: updated [`typescript-eslint` from v8.52.0 to v8.53.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.52.0...v8.53.0):
  - 🟢 enabled [`strict-void-return`](https://typescript-eslint.io/rules/strict-void-return) rule
  - Added a new option, `extraVariableTypesToRemove`, to control which special variable types should be subject to removal by [`no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars).
    The default value is `{imports: true}`.
    The passed value gets merged with the default value.

- 7a3c4d5: html: updated [`@html-eslint/parser` from v0.52.0 to v0.53.0](https://github.com/yeonjuan/html-eslint/compare/v0.52.0...v0.53.0):
  - 🟢 enabled [`css-no-empty-blocks`](https://html-eslint.org/docs/rules/css-no-empty-blocks) rule

- 78354ad: vue: updated [`eslint-plugin-vue` from v10.6.2 to v10.7.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.6.2...v10.7.0):
  - 🟢 enabled [`no-undef-directives`](https://eslint.vuejs.org/rules/no-undef-directives.html) rule
  - 🔴 not enabled [`no-literals-in-template`](https://eslint.vuejs.org/rules/no-literals-in-template.html) rule

- c6ed572: lit: enabled the following previously missing entirely from the config rules:
  - [`accessible-name`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/accessible-name.md)
  - [`definition-list`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/definition-list.md)
  - [`heading-hidden`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/heading-hidden.md)
  - [`no-aria-slot`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/no-aria-slot.md)
  - [`obj-alt`](https://github.com/open-wc/open-wc/blob/HEAD/packages/eslint-plugin-lit-a11y/docs/rules/obj-alt.md)

- e0b0148: zod: `eslint-plugin-zod-x` was renamed to `eslint-plugin-zod` and updated [from v2.0.1 to v3.0.2](https://github.com/marcalexiei/eslint-zod/compare/v2.0.1...v3.0.2)
  - 🟢 enabled [`prefer-enum-over-literal-union`](https://github.com/marcalexiei/eslint-plugin-zod-x/blob/HEAD/docs/rules/prefer-enum-over-literal-union.md) rule

- ce2d79c: [**BREAKING**] betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v3.8.0 to v4.0.1](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v3.8.0...v4.0.1):
  - ❓ enabled [`enforce-canonical-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-canonical-classes.md) if resolved Tailwind version is >=4 and added it to the `noStylisticRules` config
    - disabled [`enforce-consistent-important-position`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-consistent-important-position.md), [`enforce-consistent-variable-syntax`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-consistent-variable-syntax.md) and [`enforce-shorthand-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/enforce-shorthand-classes.md) for Tailwind >=4
  - 🔄 `no-unregistered-classes` was renamed to [`no-unknown-classes`](https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/HEAD/docs/rules/no-unknown-classes.md)

- 1fb5533: Added `markdownCodeBlocksRules.{additionalDisabledRules,doNotDisable}` root options to control which rules are disabled/enabled in Markdown/MDX embedded ("fenced") code blocks
- 646c21f: noStylisticRules: added `additionalRules` option allowing to specify additional rules that should be considered stylistic
- 9ef4e48: playwright: updated [`eslint-plugin-playwright` from v2.4.1 to v2.5.0](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.4.1...v2.5.0):
  - 🟢 enabled [`consistent-spacing-between-blocks`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/consistent-spacing-between-blocks.md) rule and added it to `noStylisticRules` config
  - 🔴 not enabled [`no-restricted-locators`](https://github.com/mskelton/eslint-plugin-playwright/blob/HEAD/docs/rules/no-restricted-locators.md) rule

### Patch Changes

- 8a187a6: [**BREAKING**] yaml: updated [`eslint-plugin-yml` from v1.19.1 to v3.0.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v1.19.1...v3.0.0):
  - The plugin now provides `yaml` ESLint language are therefore does not require specifying `parser` (but instead you should now specify `language: '<plugin prefix (defaults to yaml)>/yaml'`). Thus, `yaml-eslint-parser` dependency has been removed.

- 075f173: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v2.5.5 to v2.7.1](https://github.com/Rel1cx/eslint-react/compare/v2.5.5...v2.7.1):
  - 🟢 enabled _experimental_ [`no-unnecessary-use-ref`](https://www.eslint-react.xyz/docs/rules/no-unnecessary-use-ref) rule

- 9583f59: cspell: updated [`@cspell/eslint-plugin` from v9.4.0 to v9.6.0](https://github.com/streetsidesoftware/cspell/compare/v9.4.0...v9.6.0)
- 1ea84b0: vue: updated [`@intlify/eslint-plugin-vue-i18n` from v4.1.0 to v4.1.1](https://github.com/intlify/eslint-plugin-vue-i18n/compare/v4.1.0...v4.1.1)
- 57ea13c: sql: updated [`eslint-plugin-sql` from v3.2.2 to v3.4.1](https://github.com/gajus/eslint-plugin-sql/compare/v3.2.2...v3.4.1)
- 10bca28: pnpm: updated [`eslint-plugin-pnpm` from v1.4.3 to v1.5.0](https://github.com/antfu/pnpm-workspace-utils/compare/v1.4.3...v1.5.0):
- 405370a: ts: disabled [`switch-exhaustiveness-check` rule](https://typescript-eslint.io/rules/switch-exhaustiveness-check) because oftentimes it's not possible to declare all union members, so the rule gets suppressed. To substitute the rule, put `<expression in switch statement> satisfies never` in the `default` clause.
- 18d9e49: noStylisticRules, yaml: added `sort-*` rules to `noStylisticRules` config
- 90c27dd: formatJs: updated [`eslint-plugin-formatjs` from v6.0.10 to v6.1.0](https://github.com/formatjs/formatjs/compare/v6.0.10...v6.1.0)
- 03f4f85: zod: updated [`eslint-plugin-zod-x` from v2.0.0 to v2.0.1](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v2.0.0...v2.0.1)
- 3b04d1b: mdx: fixed an issue resulting in some rules were not disabled in MDX code blocks
- c63a978: format: updated [`eslint-plugin-format` from v1.2.0 to v1.3.1](https://github.com/antfu/eslint-plugin-format/compare/v1.2.0...v1.3.1)
- 1fd1f65: toml: updated [`eslint-plugin-toml` from v1.0.0 to v1.0.3](https://github.com/ota-meshi/eslint-plugin-toml/compare/v1.0.0...v1.0.3)
- 9cc0267: Fixed an issue resulting in `pluginRenames` root option not respected in `language` flat config option
- ac5233a: eslintComments: updated [`@eslint-community/eslint-plugin-eslint-comments` from v4.5.0 to v4.6.0](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.5.0...v4.6.0)
- b7813fa: turbo: updated [`eslint-plugin-turbo` from v2.7.3 to v2.7.4](https://github.com/vercel/turborepo/compare/v2.7.3...v2.7.4)
- 6b7c89d: [**BREAKING**] unusedParams: make this config disabled by default and move `eslint-plugin-unused-imports` to optional peer dependencies
- 8cf7e6c: [**BREAKING**] toml: updated [`eslint-plugin-toml` from v0.13.1 to v1.0.0](https://github.com/ota-meshi/eslint-plugin-toml/compare/v0.13.1...v1.0.0):
  - The plugin now provides `toml` ESLint language are therefore does not require specifying `parser` (but instead you should now specify `language: '<plugin prefix (defaults to toml)>/toml'`).
    Thus, `toml-eslint-parser` dependency has been removed.

- 756369f: unocss: updated [`@unocss/eslint-plugin` from v66.5.12 to v66.6.0](https://github.com/unocss/unocss/compare/v66.5.12...v66.6.0)
- 5e5692b: node: updated [`eslint-plugin-n` from v17.23.1 to v17.23.2](https://github.com/eslint-community/eslint-plugin-n/compare/v17.23.1...v17.23.2)
- f7f90a4: fastImport, import: updated [`eslint-plugin-fast-import` from v1.7.1 to v1.8.0](https://github.com/nebrius/eslint-plugin-fast-import/compare/v1.7.1...v1.8.0)
- 32f568c: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v5.5.1 to v6.0.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.5.1...v6.0.0)
- d40c22b: [**BREAKING**] react: the following rules moved from `hooks` sub-config to `reactX` sub-config:
  - [`no-unnecessary-use-callback`](https://eslint-react.xyz/docs/rules/no-unnecessary-use-callback)
  - [`no-unnecessary-use-memo`](https://eslint-react.xyz/docs/rules/no-unnecessary-use-memo)
  - [`no-unnecessary-use-prefix`](https://eslint-react.xyz/docs/rules/no-unnecessary-use-prefix)
  - [`prefer-use-state-lazy-initialization`](https://eslint-react.xyz/docs/rules/prefer-use-state-lazy-initialization)

- 17f5f01: unicorn: disabled autofix for [`prefer-string-raw`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-string-raw.md) because changing a string literal to `String.raw` expression may lead to type errors
- 6006988: jsdoc: updated [`eslint-plugin-jsdoc` from v62.0.0 to v62.3.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v62.0.0...v62.3.0)
- 01030b9: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.13 to v7.1.14](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.13...v7.1.14)

## 1.0.0-beta.6

### Minor Changes

- fc2bee9: packageJson: updated [`eslint-plugin-package-json` from v0.87.1 to v0.88.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.87.1...v0.88.1):
  - ❓ enabled [`require-repository`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-repository.md) rule if `publishable` option is set to `true`
  - 🔴 not enabled [`require-scripts`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-scripts.md) rule

- 045ce49: vitest: updated [`@vitest/eslint-plugin` from v1.6.1 to v1.6.6](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.6.1...v1.6.6):
  - Set [`expectAssertions: true`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-conditional-expect.md#expectassertions) for [`no-conditional-expect`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-conditional-expect.md) rule
  - Set [`fixable: false`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-import-in-mock.md#options) for [`prefer-import-in-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-import-in-mock.md) rule and do not disable autofix globally
  - 🟢 enabled [`prefer-mock-return-shorthand`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md) rule and added it to `noStylistic` config
  - 🔴 not enabled [`require-test-timeout`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-test-timeout.md) rule

- 4570d43: eslintPlugin: updated [`eslint-plugin-eslint-plugin` from v7.2.0 to v7.3.0](https://github.com/eslint-community/eslint-plugin-eslint-plugin/compare/v7.2.0...v7.3.0):
  - 🟢 enabled [`no-matching-violation-suggest-message-ids`](https://github.com/eslint-community/eslint-plugin-eslint-plugin/blob/HEAD/docs/rules/no-matching-violation-suggest-message-ids.md) rule

- 51901c8: react: updated [`eslint-plugin-react-debug` from v2.3.13 to v2.5.5](https://github.com/Rel1cx/eslint-react/compare/v2.3.13...v2.5.5)
  - Set [`enforceAssignment: true`](https://www.eslint-react.xyz/docs/rules/naming-convention-use-state#enforceassignment) for [`use-state`](https://www.eslint-react.xyz/docs/rules/naming-convention-use-state)
  - 🟢 enabled [`ref-name`](https://www.eslint-react.xyz/docs/rules/naming-convention-ref-name) rule

### Patch Changes

- cc071af: e18e: disabled `performance-improvements/type-aware` config with type-aware rules on Markdown code blocks, otherwise rules might crash
- 643dd82: nx: updated [`@nx/eslint-plugin` from v22.3.1 to v22.3.3](https://github.com/nrwl/nx/compare/22.3.1...22.3.3)
- 57e015e: jest: updated [`eslint-plugin-jest` from v29.11.2 to v29.12.1](https://github.com/jest-community/eslint-plugin-jest/compare/v29.11.2...v29.12.1)
- 1daa60a: ts: updated [`typescript-eslint` from v8.51.0 to v8.52.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.51.0...v8.52.0)
- ee920d6: [**BREAKING**] toml: updated [`toml-eslint-parser` from v0.10.1 to v1.0.0](https://github.com/ota-meshi/toml-eslint-parser/compare/v0.10.1...v1.0.0):
  - Sets the default TOML version to `1.1.0`

- e72ecc6: format: updated [`eslint-plugin-format` from v1.1.0 to v1.2.0](https://github.com/antfu/eslint-plugin-format/compare/v1.1.0...v1.2.0)
- 0ad790d: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.8.1 to v0.8.5](https://github.com/NickvanDyke/eslint-plugin-react-you-might-not-need-an-effect/compare/v0.8.1...v0.8.5)
- c094fa1: perfectionist: updated [`eslint-plugin-perfectionist` from v5.0.0 to v5.3.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v5.0.0...v5.3.1):
  - Added [new shared settings](https://perfectionist.dev/guide/getting-started#settings): `newlinesBetween` and `newlinesInside`

- fa7da81: stylistic: updated [`@stylistic/eslint-plugin` from v5.6.1 to v5.7.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v5.6.1...v5.7.0):
  - ❌ [`jsx-sort-props`](https://github.com/eslint-stylistic/eslint-stylistic/tree/94ba6b3f25d8f92d300fe0eda87181d7115bb708/packages/eslint-plugin/rules/jsx-sort-props) rule was deprecated

- a634627: toml: updated [`eslint-plugin-toml` from v0.12.0 to v0.13.1](https://github.com/ota-meshi/eslint-plugin-toml/compare/v0.12.0...v0.13.1)
- 308528f: fastImport, import: updated [`eslint-plugin-fast-import` from v1.5.3 to v1.7.1](https://github.com/nebrius/eslint-plugin-fast-import/compare/v1.5.3...v1.7.1)
- c7af706: testingLibrary: updated [`eslint-plugin-testing-library` from v7.15.1 to v7.15.4](https://github.com/testing-library/eslint-plugin-testing-library/compare/v7.15.1...v7.15.4)
- 434cd0b: antfu: updated [`eslint-plugin-antfu` from v3.1.1 to v3.1.3](https://github.com/antfu/eslint-plugin-antfu/compare/v3.1.1...v3.1.3)
- 7a26d4e: svelte: updated [`eslint-plugin-svelte` from v3.13.1 to v3.14.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/v3.13.1...v3.14.0)
- 644a916: unocss: updated [`@unocss/eslint-plugin` from v66.5.10 to v66.5.12](https://github.com/unocss/unocss/compare/v66.5.10...v66.5.12)
- 5cb7a29: cypress: updated [`eslint-plugin-cypress` from v5.2.0 to v5.2.1](https://github.com/cypress-io/eslint-plugin-cypress/compare/v5.2.0...v5.2.1)
- c0a8665: jsonSchemaValidator: updated [`eslint-plugin-json-schema-validator` from v5.5.0 to v5.5.1](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.5.0...v5.5.1)
- 5d2f1dd: astro: fixed an issue resulting in `jsx-a11y` rules receiving `jsx-a11y` plugin options, despite them not supported in `astro` plugin
- fb87d6b: dependencies: updated [`globals` from v16.5.0 to v17.0.0](https://github.com/sindresorhus/globals/compare/v16.5.0...v17.0.0)
- 9ae5e40: playwright: updated [`eslint-plugin-playwright` from v2.4.0 to v2.4.1](https://github.com/mskelton/eslint-plugin-playwright/compare/v2.4.0...v2.4.1)
- 6cfd92e: jsdoc: updated [`eslint-plugin-jsdoc` from v61.5.0 to v62.0.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v61.5.0...v62.0.0):
- af28aca: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.2 to v7.1.13](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.2...v7.1.13)
- 98300d6: formatJs: updated [`eslint-plugin-formatjs` from v6.0.2 to v6.0.10](https://github.com/formatjs/formatjs/compare/v6.0.2...v6.0.10)
- 63d52ac: turbo: updated [`eslint-plugin-turbo` from v2.7.1 to v2.7.3](https://github.com/vercel/turborepo/compare/v2.7.1...v2.7.3)

## 1.0.0-beta.5

### Minor Changes

- 1ece5ed: html: updated [`@html-eslint/*` from v0.51.0 to v0.52.1](https://github.com/yeonjuan/html-eslint/compare/v0.51.0...v0.52.1):
  - 🟢 enabled [`class-spacing`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/rules/class-spacing.md) rule
  - 🟢 enabled [`no-obsolete-attrs`](https://github.com/yeonjuan/html-eslint/blob/HEAD/docs/rules/no-obsolete-attrs.md) rule

- 227d727: Added a new config `e18e` which uses [`@e18e/eslint-plugin`](https://npmx.dev/@e18e/eslint-plugin), ❓ enabled if `defaultConfigsStatus` is set to `misc-enabled`
- 54e7eed: packageJson: added a new option, `publishable`, to control whether additional rules meant for publishable `package.json`s should be turned on.
  You can also now specify multiple `packageJson` configs
- 7fcd33f: packageJson: updated [`eslint-plugin-package-json` from v0.85.0 to v0.87.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.85.0...v0.87.1):
  - 🟢 enabled [`valid-module`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-module.md) rule
  - 🔴 not enabled [`require-homepage`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-homepage.md) rule

- 7048892: Added a new config `tanstackRouter` which uses [`@tanstack/eslint-plugin-router`](https://npmx.dev/@tanstack/eslint-plugin-router), ❓ enabled automatically if `@tanstack/react-router` or `@tanstack/solid-router` package is installed
- 375da69: Added a new config `githubActions` which uses [`eslint-plugin-github-action`](https://npmx.dev/eslint-plugin-github-action), ❓ enabled if `.github/workflows` directory exists
- 4afcfdf: jest: updated [`eslint-plugin-jest` from v29.5.0 to v29.11.2](https://github.com/jest-community/eslint-plugin-jest/compare/v29.5.0...v29.11.2):
  - 🟢 enabled [`no-error-equal`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-error-equal.md) rule in ⚙️ `typescript` sub-config
  - 🟢 enabled [`no-unnecessary-assertion`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-unnecessary-assertion.md) rule in ⚙️ `typescript` sub-config
  - 🟢 enabled [`prefer-mock-return-shorthand`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-mock-return-shorthand.md)
  - 🟢 enabled [`valid-expect-with-promise`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-expect-with-promise.md) rule in ⚙️ `typescript` sub-config

- 2b6d4ed: Added a new config `sql` which uses [`eslint-plugin-sql`](https://npmx.dev/eslint-plugin-sql), ❌ disabled by default
- 0a1390d: [**BREAKING**] yaml: changed the default prefix of `eslint-plugin-yml` to `yaml` instead of `yml`
- 251afbb: Added a new package entrypoint, `globs`, which exports various globs that can be useful for specifying `files` or `ignores` ESLint config options
- 3411e57: [**BREAKING**] svelte, vue: renamed `enforceTypescriptInScriptSection` option to `configEnforceTypescriptInScriptSection` and made it a proper sub-config
- 4080234: Added a new config `lockfile` which uses [`eslint-plugin-lockfile`](https://npmx.dev/eslint-plugin-lockfile), ❓ enabled if `defaultConfigsStatus` is set to `misc-enabled`
- d8c0709: Added a new config `barrelFiles` which uses [`eslint-plugin-barrel-files`](https://npmx.dev/eslint-plugin-barrel-files), ❌ disabled by default
- 2b2beb4: Added a new config `format` which uses [`eslint-plugin-format`](https://npmx.dev/eslint-plugin-format), ❌ disabled by default, and supporting multiple configs
- 9ec9343: [**BREAKING**] zod: updated [`eslint-plugin-zod-x` from v1.13.2 to v2.0.0](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v1.13.2...v2.0.0):
  - 🔄 `no-any` rule was renamed to [`no-any-schema`](https://github.com/marcalexiei/eslint-plugin-zod-x/blob/HEAD/docs/rules/no-any-schema.md)

- c7da75e: Added a new config `clsx` which uses [`eslint-plugin-clsx`](https://npmx.dev/eslint-plugin-clsx), ❌ disabled by default

### Patch Changes

- ddfde86: `extraPlugins` can now be passed as objects
- 54ade9b: react: updated [`eslint-plugin-react-you-might-not-need-an-effect` from v0.7.0 to v0.8.1](https://github.com/NickvanDyke/eslint-plugin-react-you-might-not-need-an-effect/compare/8ed4285ccd5dfbed4ac4b61afc778e2e5ee90d4d...983312bec60a996f2d8ffb2e7a1bcd4292925880):
  - ❌ `no-manage-parent` rule was removed

- ce3cd08: ts: updated [`typescript-eslint` from v8.50.1 to v8.51.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.50.1...v8.51.0)
- 227d727: depend: removed from `misc-enabled` configs in favor of `e18e` config
- 7782adf: lockfile: added [`binary-conflicts`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/binary-conflicts.md) and [`integrity`](https://github.com/ljharb/lockfile-tools/blob/HEAD/packages/eslint-plugin/docs/rules/integrity.md) rules to the list of rules that will be disabled in offline mode
- 6e5d55c: [**BREAKING**] eslintComments: change default plugin prefix from `@eslint-community/eslint-comments` to `eslint-comments`
- 6b43d1c: clsx: updated [`eslint-plugin-clsx` from v0.0.11 to v0.0.12](https://github.com/temoncher/eslint-plugin-clsx/compare/v0.0.11...v0.0.12)
- 68838bf: ts: updated [`typescript-eslint` from v8.50.0 to v8.50.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.50.0...v8.50.1)
- 457b79c: barrelFiles: the config is now applied to all files by default
- a270080: turbo: updated [`eslint-plugin-turbo` from v2.6.3 to v2.7.1](https://github.com/vercel/turborepo/compare/v2.6.3...v2.7.1)
- 650c82c: vitest: updated [`@vitest/eslint-plugin` from v1.5.2 to v1.6.1](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.5.2...v1.6.1):
  - 🟢 enabled [`no-unneeded-async-expect-function`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-unneeded-async-expect-function.md) rule
  - 🟢 enabled [`prefer-to-have-been-called-times`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-to-have-been-called-times.md) rule
  - ❌ `require-import-vi-mock` rule was removed

- b461206: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v7.1.1 to v7.1.2](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v7.1.1...v7.1.2)

## 1.0.0-beta.4

### Minor Changes

- e97c231: [**BREAKING**] perfectionist: updated [`eslint-plugin-perfectionist` from v4.15.1 to v5.0.0](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.15.1...v5.0.0):
  - 🔴 not enabled [`sort-export-attributes`](https://perfectionist.dev/rules/sort-export-attributes) rule, but added a new sub config `sortExportAttributes` controlling it
  - 🔴 not enabled [`sort-import-attributes`](https://perfectionist.dev/rules/sort-import-attributes) rule, but added a new sub config `sortImportAttributes` controlling it

- 63379e7: ts: updated [`typescript-eslint` from v8.49.0 to v8.50.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.49.0...v8.50.0):
  - 🟢 enabled [`no-useless-default-assignment`](https://typescript-eslint.io/rules/no-useless-default-assignment) rule

### Patch Changes

- c628635: boundaries: updated [`eslint-plugin-boundaries` from v5.3.0 to v5.3.1](https://github.com/javierbrea/eslint-plugin-boundaries/compare/v5.3.0...v5.3.1)
- f86a47f: noStylisticRules: added missing stylistic rules from [`eslint-plugin-regexp`](https://npmx.dev/eslint-plugin-regexp)
- 0314235: react: updated [`eslint-plugin-react-refresh` from v0.4.24 to v0.4.26](https://github.com/rnaudBarre/eslint-plugin-react-refresh/compare/v0.4.24...v0.4.26)
- 01b5db3: testingLibrary: updated [`eslint-plugin-testing-library` from v7.13.5 to v7.15.1](https://github.com/testing-library/eslint-plugin-testing-library/compare/v7.13.5...v7.15.1):
  - 🟢 enabled [`prefer-user-event-setup`](https://github.com/testing-library/eslint-plugin-testing-library/blob/HEAD/docs/rules/prefer-user-event-setup.md) rule

- b1902ef: qwik: updated [`eslint-plugin-qwik` from v1.17.2 to v1.18.0](https://github.com/QwikDev/qwik/compare/v1.17.2...v1.18.0)
- 2caf282: nestJs: updated [`@darraghor/eslint-plugin-nestjs-typed` from v6.9.17 to v7.1.1](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/compare/v6.9.17...v7.1.1):
  - 🟢 enabled [`use-injectable-provided-token`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/use-injectable-provided-token.md) rule
  - 🟢 enabled [`api-operation-summary-description-capitalized`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-operation-summary-description-capitalized.md) rule
  - 🟢 enabled [`api-property-should-have-api-extra-models`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/api-property-should-have-api-extra-models.md) rule
  - 🟢 enabled [`validation-pipe-should-use-forbid-unknown`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/validation-pipe-should-use-forbid-unknown.md) rule
  - 🔴 not enabled [`use-dependency-injection`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/use-dependency-injection.md) rule
  - 🔴 not enabled [`use-correct-endpoint-naming-convention`](https://github.com/darraghoriordan/eslint-plugin-nestjs-typed/blob/HEAD/src/docs/rules/use-correct-endpoint-naming-convention.md) rule

- 8b5cbd3: nextJs: updated [`@next/eslint-plugin-next` from v16.0.7 to v16.1.0](https://github.com/vercel/next.js/compare/v16.0.7...v16.1.0)
- 68651e3: nx: updated [`@nx/eslint-plugin` from v22.1.3 to v22.3.1](https://github.com/nrwl/nx/compare/22.1.3...22.3.1)
- 35767d4: formatJs: updated [`eslint-plugin-formatjs` from v5.4.2 to v6.0.2](https://github.com/formatjs/formatjs/compare/v5.4.2...v6.0.2)
- 69658da: noSecrets: `json` sub config: ensure `**/package-lock.json` files are always ignored
- 4aa858b: storybook: updated [`eslint-plugin-storybook` from v10.1.4 to v10.1.10](https://github.com/storybookjs/storybook/compare/v10.1.4...v10.1.10)
- 483aeb0: css: do not assign `customSyntax` property if it is undefined, otherwise it will lead to config validation error
- 222e8ff: noStylisticRules: added missing stylistic rules from [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin)
- 87c9992: toml: updated [`toml-eslint-parser` from v0.10.0 to v0.10.1](https://github.com/ota-meshi/toml-eslint-parser/compare/v0.10.0...v0.10.1)
- 1f20326: vitest: updated [`@vitest/eslint-plugin` from v1.5.1 to v1.5.2](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.5.1...v1.5.2):
- 62f2d6d: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.40.1 to v0.40.2](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.40.1...v0.40.2)
- 5614ad9: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v2.3.12 to v2.3.13](https://github.com/Rel1cx/eslint-react/compare/v2.3.12...v2.3.13)
- cdcc8de: pnpm: updated [`eslint-plugin-pnpm` from v1.4.2 to v1.4.3](https://github.com/antfu/pnpm-workspace-utils/compare/v1.4.2...v1.4.3)
- a31c2d7: jest: updated [`eslint-plugin-jest` from v29.2.1 to v29.5.0](https://github.com/jest-community/eslint-plugin-jest/compare/v29.2.1...v29.5.0):
  - 🟢 enabled [`no-unneeded-async-expect-function`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/no-unneeded-async-expect-function.md) rule and added it to the `noStylisticRules` config
  - 🔴 not enabled [`prefer-to-have-been-called`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-to-have-been-called.md) rule
  - 🔴 not enabled [`prefer-to-have-been-called-times`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-to-have-been-called-times.md) rule

- 8226e4d: zod: updated [`eslint-plugin-zod-x` from v1.13.0 to v1.13.2](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v1.13.0...v1.13.2)

## 1.0.0-beta.3

### Minor Changes

- d9fec87: User provided `ignores` are now merged with the internal `ignores`, which primarily exist to ignore the files that the current config is not supposed to work with and might crash on
- df38077: [**BREAKING**] un: `allow` option now accepts an object instead of an array, and `undefined` is now allowed by default, and the provided value will be merged with the default
- e468454: regexp: [`letter-case`](https://ota-meshi.github.io/eslint-plugin-regexp/rules/letter-case.html): set `unicodeEscape` and `hexadecimalEscape` to `uppercase` to avoid conflicts with [`unicorn/escape-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/escape-case.md) and make such escapes more distinguishable

### Patch Changes

- 9a07d98: packageJson: enabled the config by default (was previously disabled by mistake)
- 6f5e1ea: jsdoc: updated [`eslint-plugin-jsdoc` from v61.4.1 to v61.5.0](https://github.com/gajus/eslint-plugin-jsdoc/compare/v61.4.1...v61.5.0)
- 2933f32: zod: updated [`eslint-plugin-zod-x` from v1.12.0 to v1.13.0](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v1.12.0...v1.13.0)
- d00a68c: Fixed an issue resulting in the config generated from the rule entry with `files` or `ignores` not having the `rules` property
- a5e4d6e: ts: updated [`typescript-eslint` from v8.48.1 to v8.49.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.48.1...v8.49.0)
- 7c2ce77: pnpm: updated [`eslint-plugin-pnpm` from v1.4.1 to v1.4.2](https://github.com/antfu/pnpm-workspace-utils/compare/v1.4.1...v1.4.2)
- 37a4be5: html: updated [`@html-eslint/*` from v0.50.0 to v0.51.0](https://github.com/yeonjuan/html-eslint/compare/v0.50.0...v0.51.0):
  - 🟢 enabled [`no-whitespace-only-children`](https://html-eslint.org/docs/rules/no-whitespace-only-children) rule

- e3cd46f: vue: regexes are no longer used in `no-undef-components` rule options to make the config serializable for caching purposes
- a3f3c4b: betterTailwind: updated [`eslint-plugin-better-tailwindcss` from v3.7.11 to v3.8.0](https://github.com/schoero/eslint-plugin-better-tailwindcss/compare/v3.7.11...v3.8.0)
- 1ac19ce: vue: `enforceTypescriptInScriptSection`: `files` and `ignores` from the parent config are now used if they're not explicitly set
- 9b2cdb5: vue: updated [`@nuxt/eslint-plugin` from v1.11.0 to v1.12.1](https://github.com/nuxt/eslint/compare/v1.11.0...v1.12.1):
  - 🟢 enabled [`no-nuxt-config-test-key`](https://github.com/nuxt/eslint/blob/HEAD/packages/eslint-plugin/src/rules/no-nuxt-config-test-key/index.ts) rule

## 1.0.0-beta.2

### Minor Changes

- e10b808: markdownPreferences: `delimitersStyle` option now accepts `false` value, allowing to disable enforcement of delimiters/strikethrough text style.
- aa2496c: markdown/sentencesPerLine: ignore `LICENSE.md` file in addition to the `ignores` provided by the parent config or explicitly.
  Added `ignoresAdditional` option to control if this `ignores` entry should be added.
- 05bdae2: un: config is now applied to all files by default.
- c063c3c: [**BREAKING**] un: `no-multiple-consecutive-spaces` rule: added a new option `allowSpacesOnly` and set it to `true` by default.
- 3f868c8: Added the ability to specify `files` and `ignores` on a rule level to override the parent's `files` and `ignores` for a specific rule
- 76fc52d: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.38.0 to v0.40.1](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.38.0...v0.40.1):
  - 🔴 not enabled [`max-len`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/max-len.html) rule
  - Added a new option `orderedLists` to conveniently control [`ordered-list-marker-sequence`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/ordered-list-marker-sequence.html), [`ordered-list-marker-start`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/ordered-list-marker-start.html) and [`ordered-list-marker-style`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/ordered-list-marker-style.html) rules

- 7978d95: checkFile: added 2 new options, `fileNamingConventions` and `folderNamingConventions`, to enforce file and folder naming conventions.
- 94af255: angular: updated [`@angular-eslint/template-parser` from v21.0.1 to v21.1.0](https://github.com/angular-eslint/angular-eslint/compare/v21.0.1...v21.1.0):
  - 🟢 enabled [`prefer-signal-model`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-signal-model.md) rule if Angular version is at least 19

- a51ba97: [**BREAKING**] toml, yaml: renamed `doNotIgnoreFilesByDefault` to `ignoresAdditional` and enhanced its type (added the ability to set `false` and require the full pattern string to be specified instead of just the file name).

### Patch Changes

- f51bb3c: noStylisticRules: removed [`vitest/no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md) since removing/adding imports may cause TypeScript errors
- cffc3b2: Improved `pluginOverrides` root option type to support accepting functions and promises
- 8cac922: markdownPreferences: fixed a bug where `enforceCasing` option was not working as expected if `null` is passed.
  Instead you should now use `false`.
- 4fe593e: Document to which files each root config is applied.
  Made config documentation format consistent & more readable.
- 011b3df: vitest: Disabled autofixes for [`prefer-lowercase-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-lowercase-title.md) and [`require-import-vi-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-import-vi-mock.md) rules because they are not safe:
  - In the first case, automatic test case rename might be undesirable.
  - In the second case, the rule may remove the import statements and cause runtime/TypeScript errors.

- f4f1562: markdownPreferences: updated [`eslint-plugin-markdown-links` from v0.7.0 to v0.7.1](https://github.com/ota-meshi/eslint-plugin-markdown-links/compare/v0.7.0...v0.7.1)
- 7325ae3: vitest: disabled [`require-import-vi-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-import-vi-mock.md) due to doing [absolutely the same](https://github.com/vitest-dev/eslint-plugin-vitest/issues/829) as [`prefer-import-in-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-import-in-mock.md)

## 1.0.0-beta.1

### Minor Changes

- 9c235e1: Added a new config `command` which uses [`eslint-plugin-command`](https://npmx.dev/eslint-plugin-command), ❌ disabled by default
- 72532ee: Added a new config `expectType` which uses [`eslint-plugin-expect-type`](https://npmx.dev/eslint-plugin-expect-type), ❌ disabled by default
- 0982fe0: Added a new config `treeShaking` which uses [`eslint-plugin-tree-shaking`](https://npmx.dev/eslint-plugin-tree-shaking), ❌ disabled by default
- 6cd4569: Added a new config `antfu` which uses [`eslint-plugin-antfu`](https://npmx.dev/eslint-plugin-antfu), ❌ disabled by default
- fb934f4: Added a new config `moduleInterop` which uses [`eslint-plugin-module-interop`](https://npmx.dev/eslint-plugin-module-interop), ✅ enabled by default
- 92a1901: Added a new config `noSecrets` which uses [`eslint-plugin-no-secrets`](https://npmx.dev/eslint-plugin-no-secrets), ✅ enabled by default
- 177c056: Added a new config `docusaurus` which uses [`@docusaurus/eslint-plugin`](https://npmx.dev/@docusaurus/eslint-plugin), ❓ enabled automatically if `@docusaurus/core` package is installed
- 9d46740: Added a new config `boundaries` which uses [`eslint-plugin-boundaries`](https://npmx.dev/eslint-plugin-boundaries), ❌ disabled by default
- 91b7041: Added a new config `nestJs` which uses [`@darraghor/eslint-plugin-nestjs-typed`](https://npmx.dev/@darraghor/eslint-plugin-nestjs-typed), ❓ enabled automatically if `@nestjs/core` package is installed
- a1e1589: Added a new config `jestDom` which uses [`eslint-plugin-jest-dom`](https://npmx.dev/eslint-plugin-jest-dom), ❓ enabled automatically if `@testing-library/jest-dom` package is installed

### Patch Changes

- 1454e2c: vue: updated [`eslint-plugin-vue` from v10.6.0 to v10.6.2](https://github.com/vuejs/eslint-plugin-vue/compare/v10.6.0...v10.6.2)
- 6b8459a: markdownPreferences: updated [`eslint-plugin-markdown-preferences` from v0.36.3 to v0.38.0](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/compare/v0.36.3...v0.38.0):
  - 🟢 enabled [`no-tabs`](https://github.com/ota-meshi/eslint-plugin-markdown-preferences/blob/HEAD/docs/rules/no-tabs.md) rule with the following default options: `{ignoreCodeBlocks: ['*'], codeBlockTabWidth: 2}`
  - 🟢 enabled [`no-heading-trailing-punctuation`](https://ota-meshi.github.io/eslint-plugin-markdown-preferences/rules/no-heading-trailing-punctuation.html) rule

- be0a185: playwright: updated [`eslint-plugin-playwright` from v2.3.0 to v2.4.0](https://github.com/playwright-community/eslint-plugin-playwright/compare/v2.3.0...v2.4.0)
- 13077c9: yaml: updated [`yaml-eslint-parser` from v1.3.0 to v1.3.2](https://github.com/ota-meshi/yaml-eslint-parser/compare/v1.3.0...v1.3.2)
- 5960178: zod: updated [`eslint-plugin-zod-x` from v1.11.2 to v1.12.0](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v1.11.2...v1.12.0):
  - 🔴 not enabled [`no-unknown-schema`](https://github.com/marcalexiei/eslint-plugin-zod-x/blob/HEAD/docs/rules/no-unknown-schema.md) rule

- 70c3f45: cspell: updated [`@cspell/eslint-plugin` from v9.3.2 to v9.4.0](https://github.com/streetsidesoftware/cspell/compare/v9.3.2...v9.4.0)
- 5fdd9f6: es: updated [`eslint-plugin-es-x` from v9.2.0 to v9.3.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v9.2.0...v9.3.0):
  - ❓ enabled conditionally [`no-json-israwjson`](https://eslint-community.github.io/eslint-plugin-rules/no-json-israwjson.html) rule
  - ❓ enabled conditionally [`no-json-parse-reviver-context-parameter`](https://eslint-communithub.io/eslint-plugin-es-x/rules/no-json-parse-reviver-context-parameter.html) rule
  - ❓ enabled conditionally [`no-json-rawjson`](https://eslint-communithub.io/eslint-plugin-es-x/rules/no-json-rawjson.html) rule

  <!-- cspell:ignore no-json-israwjson rawjson -->

- 4fcf74d: unocss: updated [`@unocss/eslint-plugin` from v66.5.9 to v66.5.10](https://github.com/unocss/unocss/compare/v66.5.9...v66.5.10)
- 27d1eeb: html: updated [`@html-eslint/*` from v0.49.0 to v0.50.0](https://github.com/yeonjuan/html-eslint/compare/v0.49.0...v0.50.0)
- b92d103: react: updated [`@eslint-react/eslint-plugin` and `eslint-plugin-react-debug` from v2.3.7 to v2.3.12](https://github.com/Rel1cx/eslint-react/compare/v2.3.7...v2.3.12)
- 87b9e8b: nx: updated [`@nx/eslint-plugin` from v22.1.0 to v22.1.3](https://github.com/nrwl/nx/compare/22.1.0...22.1.3)
- 0f176da: jest: updated [`eslint-plugin-jest` from v29.2.0 to v29.2.1](https://github.com/jest-community/eslint-plugin-jest/compare/v29.2.0...v29.2.1)
- 2be42ba: pnpm: updated [`eslint-plugin-pnpm` from v1.3.0 to v1.4.1](https://github.com/antfu/pnpm-workspace-utils/compare/v1.3.0...v1.4.1):
  - Added a new option `enforcePnpmWorkspaceSettings` of `pnpmWorkspace` sub-config, which controls if `yaml-enforce-settings` rule should be enabled

- 8edc578: markdownLinks: updated [`eslint-plugin-markdown-links` from v0.6.2 to v0.7.0](https://github.com/ota-meshi/eslint-plugin-markdown-links/compare/v0.6.2...v0.7.0)
- 4b22cc1: turbo: updated [`eslint-plugin-turbo` from v2.6.1 to v2.6.3](https://github.com/vercel/turborepo/compare/v2.6.1...v2.6.3)
- 7be4cb9: noStylisticRules: added `regexp/no-useless-character-class`, `sonarjs/single-character-alternation` and `vitest/padding-around-*` rules
- 5b25d88: nextJs: updated [`@next/eslint-plugin-next` from v16.0.3 to v16.0.7](https://github.com/vercel/next.js/compare/v16.0.3...v16.0.7)
- 32c070e: ts: updated [`typescript-eslint` from v8.47.0 to v8.48.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.47.0...v8.48.1)
- 36aded8: vue: updated [`@nuxt/eslint-plugin` from v1.10.0 to v1.11.0](https://github.com/nuxt/eslint/compare/v1.10.0...v1.11.0)
- ce76947: zod: updated [`eslint-plugin-zod-x` from v1.10.0 to v1.11.2](https://github.com/marcalexiei/eslint-plugin-zod-x/compare/v1.10.0...v1.11.2)
  - 🟢 enabled [`consistent-object-schema-type`](https://github.com/marcalexiei/eslint-plugin-zod-x/blob/HEAD/docs/rules/consistent-object-schema-type.md) rule and added config-level `allowedObjectSchemaTypes` option related to it

- 89a3eda: svelte: updated [`svelte-eslint-parser` from v1.4.0 to v1.4.1](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.4.0...v1.4.1)
- ab1d12d: vitest: updated [`@vitest/eslint-plugin` from v1.4.3 to v1.5.1](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.4.3...v1.5.1):
  - 🟢 enabled [`require-import-vi-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-import-vi-mock.md) rule
  - 🟢 enabled [`consistent-each-for`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-each-for.md) rule and added config-level `enforceEachOrFor` option related to it

- 2d0fc2e: svelte: updated [`eslint-plugin-svelte` from v3.13.0 to v3.13.1](https://github.com/sveltejs/eslint-plugin-svelte/compare/v3.13.0...v3.13.1)
- 9e7e28a: storybook: updated [`eslint-plugin-storybook` from v10.0.8 to v10.1.4](https://github.com/storybookjs/storybook/compare/v10.0.8...v10.1.4)

## 1.0.0-beta.0

### Major Changes

- 84981c5: Release first beta version

### Patch Changes

- 754ad26: Added 3 new root options, `linterOptions{NoInlineConfig,ReportUnusedDisableDirectives,ReportUnusedInlineConfigs}`, to more conveniently set `linterOptions`
- d694af0: Added the section about renaming rules in eslint configuration comments and made other improvements to the migration guide
- 2c2a388: markdownPreferences: added a new option `casingEnforcementIgnorePatterns` to control `ignorePatterns` option of `{heading,table-header}-casing` rules
- 2f53098: markdownPreferences: added `delimitersStyle` config option to more conveniently configure `emphasis-delimiters-style` and `strikethrough-delimiters-style` rules

## 1.0.0-alpha.46

### Patch Changes

- 1225a7b: vue: Fixed an issue resulting in irrelevant rules not disabled on vue files

## 1.0.0-alpha.45

### Patch Changes

- 0ed26cf: fix(vue): add nuxt rules only if nuxt config is enabled

## 1.0.0-alpha.44

### Patch Changes

- 84429c2: Ensure plugins with missing or bad version always have prefix
- 18807e7: vue: add nuxt rules only if nuxt config is enabled

## 1.0.0-alpha.43

### Patch Changes

- 12a4466: Setup changesets & GH action to publish new versions

<!-- cspell:enable -->

## 1.0.0

### New configs

- `noStylisticRules` which allows to (temporarily) disable most of the stylistic rules, which can be handy if this config is added to an existing project with big codebase.
- `un` with some unique rules provided by us, enabled by default.
- `graphql` via [`@graphql-eslint/eslint-plugin`](https://npmx.dev/@graphql-eslint/eslint-plugin), enabled automatically if `graphql` package is installed.
- `depend` via [`eslint-plugin-depend`](https://npmx.dev/eslint-plugin-depend), **<u>disabled</u>** by default.
- `math` via [`eslint-plugin-math`](https://npmx.dev/eslint-plugin-math), enabled by default.
- `erasableSyntaxOnly` via [`eslint-plugin-erasable-syntax-only`](https://npmx.dev/eslint-plugin-erasable-syntax-only), **<u>disabled</u>** by default.
- `tanstackQuery` via [`@tanstack/eslint-plugin-query`](https://npmx.dev/@tanstack/eslint-plugin-query), enabled automatically if `@tanstack/query-core` package is installed.
- `storybook` via [`eslint-plugin-storybook`](https://npmx.dev/eslint-plugin-storybook), enabled automatically if `storybook` package is installed.
- `ava` via [`eslint-plugin-ava`](https://npmx.dev/eslint-plugin-ava), enabled automatically if `ava` package is installed.
- `testingLibrary` via [`eslint-plugin-testing-library`](https://npmx.dev/eslint-plugin-testing-library), enabled automatically if `@testing-library/dom` package is installed.
- `ember` via [`eslint-plugin-ember`](https://npmx.dev/eslint-plugin-ember), enabled automatically if `ember-source` package is installed.
- `cypress` via [`eslint-plugin-cypress`](https://npmx.dev/eslint-plugin-cypress), enabled automatically if `cypress` package is installed.
- `turbo` via [`eslint-plugin-turbo`](https://npmx.dev/eslint-plugin-turbo), enabled automatically if `turbo` package is installed.
- `noUnsanitized` via [`eslint-plugin-no-unsanitized`](https://npmx.dev/eslint-plugin-no-unsanitized), enabled by default.
- [**BREAKING**] `betterTailwind` via [`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss), enabled automatically if `tailwindcss` package is installed, which replaces the old `tailwind` config (via `eslint-plugin-tailwindcss`), which is now **disabled** by default.
- `cspell` via [`@cspell/eslint-plugin`](https://npmx.dev/@cspell/eslint-plugin), **<u>disabled</u>** by default.
- `eslintPlugin` via [`eslint-plugin-eslint-plugin`](https://npmx.dev/eslint-plugin-eslint-plugin), **<u>disabled</u>** by default.
- `mdx` via [`eslint-plugin-mdx`](https://npmx.dev/eslint-plugin-mdx), enabled by default.
- `fileProgress` via [`eslint-plugin-file-progress`](https://npmx.dev/eslint-plugin-file-progress), **<u>disabled</u>** by default.
- `playwright` via [`eslint-plugin-playwright`](https://npmx.dev/eslint-plugin-playwright), enabled automatically if `playwright` package is installed.
- `youDontNeedLodashUnderscore` via [`eslint-plugin-you-dont-need-lodash-underscore`](https://npmx.dev/eslint-plugin-you-dont-need-lodash-underscore), enabled automatically if `lodash`, `lodash-es` or `lodash.*` package is installed.
- `lit` via [`eslint-plugin-lit`](https://npmx.dev/eslint-plugin-lit), enabled automatically if `lit` package is installed. Also, a new sub-config `lit/a11y` via [`eslint-plugin-lit-a11y`](https://npmx.dev/eslint-plugin-lit-a11y) is enabled by default.
- `noOnlyTests` via [`eslint-plugin-no-only-tests`](https://npmx.dev/eslint-plugin-no-only-tests), **<u>disabled</u>** by default. Also, the following sub-configs were added: `{ava,cypress,ember,jest,playwright,testingLibrary/{dom,angular,marko,react,svelte,vue},vitest}/noOnlyTests`.
- `compat` via [`eslint-plugin-compat`](https://npmx.dev/eslint-plugin-compat), **<u>disabled</u>** by default.
- `mocha` via [`eslint-plugin-mocha`](https://npmx.dev/eslint-plugin-mocha), enabled automatically if `mocha` package is installed.
- `qunit` via [`eslint-plugin-qunit`](https://npmx.dev/eslint-plugin-qunit), enabled automatically if `qunit` package is installed.
- `webComponents` via [`eslint-plugin-wc`](https://npmx.dev/eslint-plugin-wc), **<u>disabled</u>** by default.
- `header` via [`eslint-plugin-header`](https://npmx.dev/eslint-plugin-header), **<u>disabled</u>** by default.
- `headers` via [`eslint-plugin-headers`](https://npmx.dev/eslint-plugin-headers), **<u>disabled</u>** by default.
- `rxjs` via [`@smarttools/eslint-plugin-rxjs`](https://npmx.dev/@smarttools/eslint-plugin-rxjs), enabled automatically if `rxjs` package is installed.
- `nx` via [`@nx/eslint-plugin`](https://npmx.dev/@nx/eslint-plugin), enabled automatically if `nx` package is installed.
- `importZod` via [`eslint-plugin-import-zod`](https://npmx.dev/eslint-plugin-import-zod), **<u>disabled</u>** by default.
- `unocss` via [`@unocss/eslint-plugin`](https://npmx.dev/@unocss/eslint-plugin), enabled automatically if `unocss` package is installed.
- `unnecessaryAbstractions` via [`eslint-plugin-unnecessary-abstractions`](https://npmx.dev/eslint-plugin-unnecessary-abstractions), enabled by default.
- `markdownPreferences` via [`eslint-plugin-markdown-preferences`](https://npmx.dev/eslint-plugin-markdown-preferences), enabled by default.
- `markdownLinks` via [`eslint-plugin-markdown-links`](https://npmx.dev/eslint-plugin-markdown-links), enabled by default.
- `zod` via [`eslint-plugin-zod-x`](https://npmx.dev/eslint-plugin-zod-x), enabled automatically if `zod@>=4` package is installed.
- `fast-import` via [`eslint-plugin-fast-import`](https://npmx.dev/eslint-plugin-fast-import), **<u>disabled</u>** by default.
- `checkFile` via [`eslint-plugin-check-file`](https://npmx.dev/eslint-plugin-check-file), **<u>disabled</u>** by default.
- `formatJs` via [`eslint-plugin-formatjs`](https://npmx.dev/eslint-plugin-formatjs), enabled automatically if `@formatjs/icu-messageformat-parser` package is installed.

### Changes

- [**BREAKING**] eslint-config-un package is now distributed as ESM only.
- [**BREAKING**] Set the minimum supported Node.js version to 20.19, 22.16 and 24 respectively for these major versions.
- [**BREAKING**] Many plugins are now not direct dependencies of this package, but its' optional peer dependencies, for example, `@graphql-eslint/eslint-plugin`, `eslint-plugin-storybook` and `eslint-plugin-tailwindcss` to name a few.
- [**BREAKING**] You can now specify the method of disabling autofix: `prefixed` would create a plugin named `disable-autofix` and copy the rules for which the autofix is disabled. `unprefixed` would copy an entire plugin and replace the origin plugin with the copy. The default method is now `unprefixed`, which leaves full rule names unchanged. You can control the overall or per-plugin autofix disabling method via the `disableAutofixMethod` option.
- [**BREAKING**] Removed the ability to disable rule autofix by enabling `disable-autofix/*` rules. Instead, when configuring a rule, you can now return an object and set `disableAutofix: true` in it.
- [**BREAKING**] Removed the `errorsInsteadOfWarnings` root option in favor of `forceSeverity` that can now be set globally.
- [**BREAKING**] Changed the prefix of [`typescript-eslint` plugin](https://npmx.dev/typescript-eslint) from `@typescript-eslint` to `ts`.
- [**BREAKING**] **unicorn, cli** configs: [`prefer-top-level-await`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-top-level-await.md) rule is now off by default and enabled in `cli` config.
- [**BREAKING**] Start using [`eslint-plugin-jsx-a11y-x`](https://npmx.dev/eslint-plugin-jsx-a11y-x) plugin instead of [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y) for `jsx-a11y` config as it has much less dependencies.
- [**BREAKING**] `overrideIgnores` root option removed in favor of `ignores.override`.
- [**BREAKING**] [`@stylistic/eslint-plugin`](https://npmx.dev/@stylistic/eslint-plugin) rules have moved to a separate `stylistic` config.
- Added a new root option, `defaultConfigsStatus`, to control what configs are enabled or disabled by default. As a result, shared settings prefix has been changed from `jsx-a11y` to `jsx-a11y-x`.
- Added the ability to override any of the used plugins via `pluginOverrides` option.
- Exported `isInCi` helper from `ci-info` package.
- Introduced "Offline mode" which can be useful to (temporarily) disable rules performing network requests, such as [`markdown-links/no-dead-urls`](https://ota-meshi.github.io/eslint-plugin-markdown-links/rules/no-dead-urls.html). It can be enabled via `offlineMode` root option or by setting `ESLINT_CONFIG_UN_OFFLINE_MODE` environment variable to non-empty string.
- Added a new root option, `useFastImports`, to override certain [`eslint-plugin-import-x`](https://npmx.dev/eslint-plugin-import-x) plugin rules with implementations from [`eslint-plugin-fast-import`](https://npmx.dev/eslint-plugin-fast-import).
- Added a new root option, `cacheConfigs`, to enable flat config caching, which might improve performance when ESLint is running in editor (for example, from an ESLint extension).
- Added a new root option, `extraPlugins`, which allows to provide additional ESLint plugins.
- Added a new export, `/snippets`, which currently provides utilities to work with `no-restricted-*` rules.
- **ts, vue** configs: for extension rules, base rule options and severity are now smartly inherited from the corresponding base rules. Added an option to disable this behavior.
- **packageJson** config:
  - [**BREAKING**] It is not enabled by default.
  - Sort more package.json collections by default: added `resolutions`, `dependenciesMeta`, `pnpm.allowedDeprecatedVersions`, `pnpm.overrides`, `pnpm.packageExtensions`, `pnpm.patchedDependencies` and `pnpm.peerDependencyRules.allowedVersions`.
  - Added a new option `enforceAbsoluteVersion` to enforce to use or not to use absolute versions for dependencies.
  - Added a new option, `propertiesAllowedToBeEmpty`, passed to [`no-empty-fields`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md)'s [`ignoreProperties`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md#ignoreproperties), and set to `['browserslist']` by default.
  - [`require-name`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-name.md) and [`require-version`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-version.md) rules are now enabled by default, while all the other `require-*` rules are disabled, because the ones that are enabled now ignore the corresponding properties in package.json files with `"private": true`.
  - Enabled missed [`valid-package-definition`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-package-definition.md) rule.
- **markdown** config:
  - Added a new sub-config, `formatFencedCodeBlocks`, to use a patched version of [`eslint-plugin-prettier`](https://github.com/prettier/eslint-plugin-prettier) to lint fenced code blocks inside Markdown files.
  - [**BREAKING**] `language` is now set to `gfm` (GitHub Flavored Markdown) by default. Also, until [false positives on GFM Alerts are not fixed](https://github.com/eslint/markdown/issues/294), exceptions for them are added via `allowLabels` option of [`no-missing-label-refs`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-label-refs.md) rule.
- **ts** config:
  - Added a new sub-config, `sortTsconfigKeys`, to sort top-level and `compilerOptions` keys in tsconfig files.
  - [**BREAKING**] Enforced `PascalCase` for enum, enum members, interfaces and types.
- **unicorn** config:
  - Disabled [`prefer-json-parse-buffer`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-json-parse-buffer.md) rule as it [suggests bad fixes in TypeScript code](https://github.com/sindresorhus/eslint-plugin-unicorn/issues/2565).
  - Disabled [`prefer-dom-node-dataset`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-dom-node-dataset.md) because [it might hurt greppability of codebase](https://github.com/sindresorhus/eslint-plugin-unicorn/issues/2451).
  - Set [`checkArrowFunctionBody: false`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md#checkarrowfunctionbody) for [`no-useless-undefined`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-undefined.md) rule.
  - Added `enforceTextEncodingCaseAndNotation` option to control [`text-encoding-identifier-case`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/text-encoding-identifier-case.md) rule.
- **cli** config: included `**/cli.*` files by default and disabled [`no-await-in-loop`](https://eslint.org/docs/latest/rules/no-await-in-loop) rule. Disabled [`node/hashbang`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/hashbang.md) rule.
- **js** config:
  - Added a new option `allowedConsoleMethods` to control which `console` methods are allowed.
  - Enforced spaces around comments via [`@stylistic/spaced-comment`](https://eslint.style/rules/spaced-comment) rule.
  - Set [`no-console`](https://eslint.org/docs/latest/rules/no-console) rule severity to `error`.
- **jsdoc** config:
  - Added a new option `extraMultilineCommentsStartingWithToIgnore` to control which multiline comments should be ignored by [`no-bad-blocks`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/no-bad-blocks.md) rule. Added `__PURE__`, `__NO_SIDE_EFFECTS__` and `vite-ignore` to the default list.
  - Added a new option `customTags` to specify custom tags to be recognized as valid JSDoc tags.
- **casePolice** config: autofix is now disabled by default.
- **react** config:
  - `configTypeAwareRules` now uses `files` and `ignores` from `ts` config by default.
  - Added a new sub-config, `youMightNotNeedAnEffect` via [`eslint-plugin-react-you-might-not-need-an-effect`](https://npmx.dev/eslint-plugin-react-you-might-not-need-an-effect), enabled by default.
  - [**BREAKING**] Some `@eslint-react/eslint-plugin` rules have been renamed and removed. Please refer to [v2 migration guide](https://github.com/Rel1cx/eslint-react/releases/tag/v2.0.0) for more details.
  - [**BREAKING**] `eslint-plugin-react-compiler` have been replaced with [new "Compiler" rules from `eslint-plugin-react-hooks`](https://react.dev/blog/2025/10/01/react-19-2#eslint-plugin-react-hooks).
- **yaml** config:
  - Added a new config to target GitHub Actions workflow files, currently only disabling [`no-empty-mapping-value`](https://ota-meshi.github.io/eslint-plugin-yml/rules/no-empty-mapping-value.html) rule.
  - Added an option to not enforce the file extension.
- **vue** config:
  - Support Nuxt 4 new directory structure.
  - Added a new sub-config, `scopedCss` with the rules related to scoped CSS, via [`eslint-plugin-vue-scoped-css`](https://npmx.dev/eslint-plugin-vue-scoped-css) and enabled by default.
  - Enhanced the `nuxt` sub-config to support `files` and `ignores`, on which rules from [`@nuxt/eslint-config`](https://npmx.dev/@nuxt/eslint-config) will be applied. Additionally, added a `nuxt`'s sub-config called `nuxtConfig`, which targets specifically Nuxt config files.
  - Set `ignoreIncludesComment: true` and `ignoreStringEscape: true` for [`no-useless-v-bind`](https://eslint.vuejs.org/rules/no-useless-v-bind.html).
  - **a11y** sub-config: enabled [`no-aria-hidden-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-aria-hidden-on-focusable.html) and [`no-role-presentation-on-focusable`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility/rules/no-role-presentation-on-focusable.html) rules.
- **perfectionist** config: added a bunch of new sub-configs, corresponding to each rule of the plugin. Plugin shared settings are now also configurable via `settings` option.
- **vitest** config:
  - Rule [`prefer-describe-function-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-describe-function-title.md) is now disabled by default.
  - Added `paddingAround` option to control whether `padding-around-*` rules will be enabled.
  - Added `typescript` sub-config for the rules designed to work exclusively with TypeScript files.
- **angular** config: you are now expected to install `@angular-eslint/eslint-plugin` and `@angular-eslint/eslint-plugin-template` packages manually and only the rules from the installed packages will be used.
- **import** config:
  - [**BREAKING**] Plugin `settings` are now accepted in camel case and without the `import-x` prefix.
  - Added a new option `allowDevDependencies` to control if [`no-extraneous-dependencies`] should report dev dependencies usage and where.
  - Added a new option `extraneousDependenciesWhitelist` to prevent certain packages from being reported by [`no-extraneous-dependencies`] rule.
- **nodeDependencies** config: added a new option `enforceAbsoluteVersion` to enforce to use or not to use absolute versions for dependencies.
- **html** config:
  - Added a new option `parserOptions` to configure HTML parser options.
  - Enabled missed [`no-invalid-entity`](https://html-eslint.org/docs/rules/no-invalid-entity) rule.
- **ts** config:
  - Do not set [`disallowTemplateShorthand: true`](https://eslint.org/docs/latest/rules/no-implicit-coercion#disallowtemplateshorthand) for [`no-implicit-coercion`](https://eslint.org/docs/latest/rules/no-implicit-coercion) rule in TypeScript files.
  - Allow a single leading underscore for type parameters names.

### Dependencies

- `eslint` (peer dependency): [9.26.0 → 9.39.1](https://github.com/eslint/eslint/compare/v9.26.0...v9.39.1)
  - ❓ (enabled conditionally) [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars)
  - 🔴 (not enabled) [`preserve-caught-error`](https://eslint.org/docs/latest/rules/preserve-caught-error)
- `angular-eslint`: [19.4.0 → 21.0.1](https://github.com/angular-eslint/angular-eslint/compare/v19.4.0...v21.0.1)
  - Disabled [`no-conflicting-lifecycle`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-conflicting-lifecycle.md) by default since it was marked as deprecated since v21.
  - 🟢 (enabled) [`no-uncalled-signals`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-uncalled-signals.md)
  - 🟢 [`prefer-inject`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-inject.md)
  - 🟢 [`sort-keys-in-type-decorator`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/sort-keys-in-type-decorator.md)
  - 🟢 [`no-nested-tags`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/no-nested-tags.md)
  - 🟢 [`prefer-at-empty`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-at-empty.md)
  - 🟡 (enabled, warns) [`no-developer-preview`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-developer-preview.md)
  - 🟡 [`no-experimental`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/no-experimental.md)
  - ❓ [`prefer-host-metadata-property`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-host-metadata-property.md)
  - 🟢 [`prefer-at-else`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-at-else.md)
  - 🔴 [`prefer-built-in-pipes`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-built-in-pipes.md)
- `@eslint/css`: [0.7.0 → 0.14.1](https://github.com/eslint/css/compare/css-v0.7.0...css-v0.14.1)
  - 🟢 (enabled) [`relative-font-units`](https://github.com/eslint/css/blob/HEAD/docs/rules/relative-font-units.md)
  - 🟢 [`no-invalid-at-rule-placement`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-at-rule-placement.md)
  - 🟢 [`no-invalid-named-grid-areas`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-named-grid-areas.md)
  - 🟡 (enabled, warns) [`no-important`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-important.md)
  - 🟢 [`no-empty-blocks`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-empty-blocks.md)
  - 🟡 [`font-family-fallbacks`](https://github.com/eslint/css/blob/HEAD/docs/rules/font-family-fallbacks.md)
  - 🟢 [`no-duplicate-keyframe-selectors`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-duplicate-keyframe-selectors.md)
  - 🔴 (not enabled) [`selector-complexity`](https://github.com/eslint/css/blob/HEAD/docs/rules/selector-complexity.md)
  - 🟢 [`no-unmatchable-selectors`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-unmatchable-selectors.md)
  - Set `allowUnknownVariables: true` to [`no-invalid-properties`](https://github.com/eslint/css/blob/HEAD/docs/rules/no-invalid-properties.md)
  - Depending on the installed Tailwind version, enabled v3 or v4 Tailwind syntax support.
  - Added `allowedFeatures` option to conveniently set what CSS features will be ignored by [`use-baseline`](https://github.com/eslint/css/blob/HEAD/docs/rules/use-baseline.md) rule.
- `typescript-eslint`: [8.32.0 → 8.47.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.32.0...v8.47.0)
  - Set [`checkUnknown: true`](https://typescript-eslint.io/rules/no-base-to-string/#checkunknown) for [`no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string) rule.
  - 🟢 (enabled) [`no-unused-private-class-members`](https://typescript-eslint.io/rules/no-unused-private-class-members)
- `@eslint-react/eslint-plugin`: [1.49.0 → 2.3.7](https://github.com/Rel1cx/eslint-react/compare/v1.49.0...v2.3.7)
  - [**BREAKING**] Some rules have been renamed and removed. Please refer to [v2 migration guide](https://github.com/Rel1cx/eslint-react/releases/tag/v2.0.0) for more details.
  - [**BREAKING**] Debug rules have been moved to a separate [`eslint-plugin-react-debug`](https://npmx.dev/eslint-plugin-react-debug) package.
  - 🔴 (not enabled) [`jsx-no-iife`](https://eslint-react.xyz/docs/rules/jsx-no-iife)
  - 🟢 (enabled) [`no-unnecessary-key`](https://eslint-react.xyz/docs/rules/no-unnecessary-key)
  - 🟡 (enabled, warns) [`no-forbidden-props`](https://eslint-react.xyz/docs/rules/no-forbidden-props)
  - 🟡 [`no-unused-props`](https://eslint-react.xyz/docs/rules/no-unused-props)
  - 🔴 [`dom/no-string-style-prop`](https://eslint-react.xyz/docs/rules/dom-no-string-style-prop)
  - 🔴 [`dom/prefer-namespace-import`](https://eslint-react.xyz/docs/rules/dom-prefer-namespace-import)
  - 🟡 [`jsx-dollar`](https://eslint-react.xyz/docs/rules/jsx-dollar)
- `@eslint/markdown`: [6.4.0 → 7.5.1](https://github.com/eslint/markdown/compare/v6.4.0...v7.5.1)
  - 🟢 (enabled) [`no-duplicate-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-duplicate-definitions.md)
  - 🟢 [`no-empty-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-empty-definitions.md)
  - 🟢 [`no-empty-images`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-empty-images.md)
  - 🟢 [`no-missing-atx-heading-space`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-atx-heading-space.md)
  - 🟢 [`no-multiple-h1`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-multiple-h1.md)
  - 🟢 [`require-alt-text`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/require-alt-text.md)
  - 🟢 [`table-column-count`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/table-column-count.md)
  - 🔴 (not enabled) [`no-bare-urls`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-bare-urls.md)
  - 🟢 [`no-missing-link-fragments`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-link-fragments.md)
  - 🟢 [`no-reversed-media-syntax`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-reversed-media-syntax.md)
  - 🟢 [`no-unused-definitions`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-unused-definitions.md)
  - 🟢 [`no-space-in-emphasis`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-space-in-emphasis.md)
  - 🟢 [`no-reference-like-urls`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-reference-like-urls.md)
  - Set `checkMissingCells: true` for [`table-column-count`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/table-column-count.md) rule.
  - Set `checkClosedHeadings: true` for [`no-missing-atx-heading-space`](https://github.com/eslint/markdown/blob/HEAD/docs/rules/no-missing-atx-heading-space.md) rule.
- `eslint-plugin-import-x`: [4.11.1 → 4.16.1](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.11.1...v4.15.2)
- `eslint-import-resolver-typescript`: [4.3.4 → 4.4.4](https://github.com/import-js/eslint-import-resolver-typescript/compare/v4.3.4...v4.4.4)
- `@html-eslint/eslint-plugin`: [0.40.2 → 0.49.0](https://github.com/yeonjuan/html-eslint/compare/v0.40.2...v0.49.0)
  - 🟢 (enabled) [`no-aria-hidden-on-focusable`](https://html-eslint.org/docs/rules/no-aria-hidden-on-focusable)
  - 🟢 [`no-duplicate-in-head`](https://html-eslint.org/docs/rules/no-duplicate-in-head)
  - 🟢 [`no-empty-headings`](https://html-eslint.org/docs/rules/no-empty-headings)
  - 🟢 [`no-ineffective-attrs`](https://html-eslint.org/docs/rules/no-ineffective-attrs)
  - 🟢 [`no-restricted-tags`](https://html-eslint.org/docs/rules/no-restricted-tags). All deprecated or non-standard HTML tags are disallowed by default.
  - Set `enforceTemplatedAttrValue: true` for [`quotes`](https://html-eslint.org/docs/rules/quotes) rule.
- `@vitest/eslint-plugin`: [1.1.44 → 1.4.3](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.44...v1.4.3)
  - 🟢 (enabled) [`consistent-vitest-vi`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/consistent-vitest-vi.md)
  - 🟡 (enabled, warns) [`warn-todo`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/warn-todo.md)
  - ❓ (enabled conditionally) [`no-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/no-importing-vitest-globals.md)
  - ❓ [`prefer-importing-vitest-globals`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-importing-vitest-globals.md)
  - ❓ [`prefer-called-once`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-once.md)
  - ❓ [`prefer-called-times`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-times.md)
  - 🟢 [`hoisted-apis-on-top`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/hoisted-apis-on-top.md)
  - 🟢 [`prefer-import-in-mock`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-import-in-mock.md)
  - ❓ [`prefer-called-exactly-once-with`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-called-exactly-once-with.md)
  - 🟢 [`require-awaited-expect-poll`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-awaited-expect-poll.md)
- `eslint-plugin-de-morgan`: [1.2.1 → 2.0.0](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v1.2.1...v2.0.0)
- `eslint-plugin-es-x`: [8.6.2 → 9.2.0](https://github.com/eslint-community/eslint-plugin-es-x/compare/v8.6.2...v9.2.0)
  - ❓ (enabled conditionally) [`no-array-fromasync`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-array-fromasync.html)
  - ❓ [`no-asyncdisposablestack`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-asyncdisposablestack.html)
  - ❓ [`no-disposablestack`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-disposablestack.html)
  - ❓ [`no-error-iserror`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-error-iserror.html)
  - ❓ [`no-suppressederror`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-suppressederror.html)
  - ❓ [`no-using-declarations`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-using-declarations.html)
  - ❓ [`no-symbol-asyncdispose`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-asyncdispose.html)
  - ❓ [`no-symbol-dispose`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-dispose.html)
  - ❓ [`no-symbol-matchall`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-symbol-matchall.html)
  - 🔴 (not enabled) [`no-nonstandard-asyncdisposablestack-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-asyncdisposablestack-properties.html)
  - 🔴 [`no-nonstandard-asyncdisposablestack-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-asyncdisposablestack-prototype-properties.html)
  - 🔴 [`no-nonstandard-disposablestack-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-disposablestack-properties.html)
  - 🔴 [`no-nonstandard-disposablestack-prototype-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-disposablestack-prototype-properties.html)
  - 🔴 [`no-nonstandard-error-properties`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-nonstandard-error-properties.html)
  - ❓ [`no-math-sumprecise`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-math-sumprecise.html)
  - ❓ [`no-uint8array-frombase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-frombase64.html)
  - ❓ [`no-uint8array-fromhex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-fromhex.html)
  - ❓ [`no-uint8array-prototype-setfrombase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-setfrombase64.html)
  - ❓ [`no-uint8array-prototype-setfromhex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-setfromhex.html)
  - ❓ [`no-uint8array-prototype-tobase64`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-tobase64.html)
  - ❓ [`no-uint8array-prototype-tohex`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-uint8array-prototype-tohex.html)
  - ❓ [`no-intl-locale-prototype-firstdayofweek`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-firstdayofweek.html)
  - ❓ [`no-intl-locale-prototype-getcalendars`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getcalendars.html)
  - ❓ [`no-intl-locale-prototype-getcollations`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getcollations.html)
  - ❓ [`no-intl-locale-prototype-gethourcycles`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gethourcycles.html)
  - ❓ [`no-intl-locale-prototype-getnumberingsystems`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getnumberingsystems.html)
  - ❓ [`no-intl-locale-prototype-gettextinfo`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gettextinfo.html)
  - ❓ [`no-intl-locale-prototype-gettimezones`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-gettimezones.html)
  - ❓ [`no-intl-locale-prototype-getweekinfo`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-intl-locale-prototype-getweekinfo.html)
  - ❓ [`no-iterator-concat`](https://eslint-community.github.io/eslint-plugin-es-x/rules/no-iterator-concat.html)
- `eslint-plugin-html`: [8.1.2 → 8.1.3](https://github.com/BenoitZugmeyer/eslint-plugin-html/compare/v8.1.2...v8.1.3)
- `eslint-plugin-jest`: [28.11.0 → 29.2.0](https://github.com/jest-community/eslint-plugin-jest/compare/v28.11.0...v29.2.0)
  - 🟡 (enabled, warns) [`prefer-ending-with-an-expect`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/prefer-ending-with-an-expect.md)
  - 🟢 (enabled) [`valid-mock-module-path`](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/valid-mock-module-path.md)
- `eslint-plugin-jsdoc`: [50.6.14 → 61.4.1](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.14...v61.4.1)
  - 🟢 (enabled) [`escape-inline-tags`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/escape-inline-tags.md)
  - 🔴 (not enabled) [`prefer-import-tag`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/prefer-import-tag.md)
  - 🔴 [`reject-any-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/reject-any-type.md)
  - 🔴 [`reject-function-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/reject-function-type.md)
  - 🔴 [`require-next-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-next-description.md)
  - 🔴 [`require-tags`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-tags.md)
  - 🔴 [`require-template-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-template-description.md)
  - 🔴 [`require-throws-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws-description.md)
  - 🔴 [`require-yields-description`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields-description.md)
  - 🟡 (enabled, warns) [`require-next-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-next-type.md)
  - 🟡 [`require-throws-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-throws-type.md)
  - 🟡 [`require-yields-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-yields-type.md)
  - 🟢 [`type-formatting`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/type-formatting.md)
  - 🟢 [`ts-method-signature-style`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-method-signature-style.md)
  - 🟢 [`ts-no-empty-object-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-no-empty-object-type.md)
  - 🟢 [`ts-no-unnecessary-template-expression`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-no-unnecessary-template-expression.md)
  - 🟢 [`ts-prefer-function-type`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/ts-prefer-function-type.md)
  - 🔴 [`require-rejects`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/require-rejects.md)
  - Set [`allowIndentedSections: true`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-indentation.md#allowindentedsections) for [`check-indentation`](https://github.com/gajus/eslint-plugin-jsdoc/blob/HEAD/docs/rules/check-indentation.md).
- `@stylistic/eslint-plugin`: [4.2.0 → 5.6.1](https://github.com/eslint-stylistic/eslint-stylistic/compare/v4.2.0...v5.6.1)
- `eslint-plugin-json-schema-validator`: [5.4.0 → 5.5.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.4.0...v5.5.0)
- `eslint-plugin-jsonc`: [2.20.0 → 2.21.0](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v2.20.0...v2.21.0)
- `eslint-plugin-n`: [17.18.0 → 17.23.1](https://github.com/eslint-community/eslint-plugin-n/compare/v17.18.0...v17.23.1)
  - 🟢 (enabled) [`no-top-level-await`](https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-top-level-await.md)
- `eslint-plugin-node-dependencies`: [1.0.1 → 1.3.0](https://github.com/ota-meshi/eslint-plugin-node-dependencies/compare/v1.0.1...v1.3.0)
  - 🔴 (not enabled) [`require-provenance-deps`](https://ota-meshi.github.io/eslint-plugin-node-dependencies/rules/require-provenance-deps.html)
- `eslint-plugin-perfectionist`: [4.12.3 → 4.15.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.12.3...v4.15.1)
- `eslint-plugin-prettier`: [5.4.0 → 5.4.1](https://github.com/prettier/eslint-plugin-prettier/compare/v5.4.0...v5.4.1)
- `eslint-plugin-qwik`: 1.13.0 → 1.17.2
- `eslint-plugin-regexp`: [2.7.0 → 2.10.0](https://github.com/ota-meshi/eslint-plugin-regexp/compare/v2.7.0...v2.10.0)
- `eslint-plugin-svelte`: [3.5.1 → 3.13.0](https://github.com/sveltejs/eslint-plugin-svelte/compare/eslint-plugin-svelte%403.5.1...eslint-plugin-svelte%403.13.0)
  - 🟢 (enabled) [`no-top-level-browser-globals`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-top-level-browser-globals)
  - 🟢 [`no-add-event-listener`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-add-event-listener)
  - 🟢 [`prefer-writable-derived`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-writable-derived)
  - 🟢 [`prefer-svelte-reactivity`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-svelte-reactivity)
  - ❓ (enabled conditionally) [`require-event-prefix`](https://sveltejs.github.io/eslint-plugin-svelte/rules/require-event-prefix)
  - 🟢 [`no-navigation-without-resolve`](https://sveltejs.github.io/eslint-plugin-svelte/rules/no-navigation-without-resolve)
- `eslint-plugin-vue`: [10.1.0 → 10.6.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.1.0...v10.6.0)
  - 🟢 (enabled) [`no-negated-v-if-condition`](https://eslint.vuejs.org/rules/no-negated-v-if-condition.html)
  - 🟢 [`no-negated-condition`](https://eslint.vuejs.org/rules/no-negated-condition.html)
  - 🟢 [`no-duplicate-class-names`](https://eslint.vuejs.org/rules/no-duplicate-class-names.html)
- `eslint-plugin-package-json`: [0.31.0 → 0.85.0](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.31.0...v0.85.0)
  - Removed [`valid-package-definition`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-package-definition.md) as it has been marked as deprecated.
  - 🔴 (not enabled) [`require-type`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-type.md)
  - 🟢 (enabled) [`valid-bin`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-bin.md)
  - 🟢 [`valid-author`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-author.md)
  - 🟢 [`valid-type`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-type.md)
  - 🟢 [`valid-scripts`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-scripts.md)
  - 🟢 [`valid-bundleDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-bundleDependencies.md)
  - 🟢 [`valid-config`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-config.md)
  - 🟢 [`valid-license`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-license.md)
  - 🟢 [`valid-cpu`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-cpu.md)
  - 🟢 [`valid-dependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-dependencies.md)
  - 🟢 [`valid-devDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-devDependencies.md)
  - 🟢 [`valid-optionalDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-optionalDependencies.md)
  - 🟢 [`valid-peerDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-peerDependencies.md)
  - 🔴 [`require-bugs`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-bugs.md)
  - 🔴 [`require-bundleDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-bundleDependencies.md)
  - 🔴 [`require-dependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-dependencies.md)
  - 🔴 [`require-devDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-devDependencies.md)
  - 🔴 [`require-optionalDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-optionalDependencies.md)
  - 🔴 [`require-peerDependencies`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-peerDependencies.md)
  - 🟢 [`valid-description`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-description.md)
  - 🟢 [`valid-exports`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-exports.md)
  - 🟢 [`valid-directories`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-directories.md)
  - 🟢 [`exports-subpaths-style`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/exports-subpaths-style.md)
  - 🔴 [`require-license`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-license.md)
  - 🟢 [`bin-name-casing`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/bin-name-casing.md)
  - 🟢 [`no-redundant-publishConfig`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-redundant-publishConfig.md)
  - 🔴 [`restrict-private-properties`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-private-properties.md)
  - 🟢 [`scripts-name-casing`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/scripts-name-casing.md)
  - 🟢 [`valid-files`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-files.md)
  - 🟢 [`valid-homepage`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-homepage.md)
  - 🟢 [`valid-keywords`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-keywords.md)
  - 🟢 [`valid-main`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-main.md)
  - 🟢 [`valid-private`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-private.md)
  - 🟢 [`valid-os`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-os.md)
  - 🟢 [`valid-contributors`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-contributors.md)
  - 🟢 [`valid-man`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-man.md)
  - 🟢 [`valid-publishConfig`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-publishConfig.md)
  - 🟢 [`valid-workspaces`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-workspaces.md)
  - 🟢 [`valid-engines`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-engines.md)
  - 🟢 [`valid-repository`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-repository.md)
  - 🔴 [`require-exports`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-exports.md)
  - 🔴 [`require-attribution`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-attribution.md)
  - 🔴 [`require-sideEffects`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-sideEffects.md)
  - 🟢 [`specify-peers-locally`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/specify-peers-locally.md)
  - 🟢 [`valid-sideEffects`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/valid-sideEffects.md)
- `eslint-plugin-jest`: [28.13.5 → 28.14.0](https://github.com/jest-community/eslint-plugin-jest/compare/v28.13.5...v28.14.0)
- `eslint-plugin-prettier`: [5.4.1 → 5.5.0](https://github.com/prettier/eslint-plugin-prettier/compare/v5.4.1...v5.5.0)
- `eslint-plugin-pnpm`: [0.3.1 → 1.3.0](https://github.com/antfu/pnpm-workspace-utils/compare/v0.3.1...v1.3.0)
  - 🟢 (enabled) [`yaml-valid-packages`](https://github.com/antfu/pnpm-workspace-utils/blob/HEAD/packages/eslint-plugin-pnpm/src/rules/yaml/yaml-valid-packages.ts#L29)
- `eslint-plugin-tailwindcss`: [3.18.0 → 3.18.2](https://github.com/francoismassart/eslint-plugin-tailwindcss/compare/v3.18.0...v3.18.2)
- `eslint-plugin-unicorn`: [59.0.1 → 62.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v59.0.1...v62.0.0)
  - 🟢 (enabled) [`no-array-reverse`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-reverse.md)
  - 🟢 [`no-useless-error-capture-stack-trace`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-error-capture-stack-trace.md)
  - 🟢 [`prefer-class-fields`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-class-fields.md)
  - 🟢 [`require-module-specifiers`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-module-specifiers.md)
  - 🟢 [`prefer-bigint-literals`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-bigint-literals.md)
  - 🟢 [`prefer-classlist-toggle`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-classlist-toggle.md)
  - 🟢 [`require-module-attributes`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/require-module-attributes.md)
  - 🟢 [`no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-array-sort.md)
  - 🟢 [`no-immediate-mutation`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-immediate-mutation.md)
  - 🟢 [`no-useless-collection-argument`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-useless-collection-argument.md)
  - 🟢 [`prefer-response-static-json`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-response-static-json.md)
- `eslint-plugin-sonarjs`: [3.0.2 → 3.0.5](https://github.com/SonarSource/SonarJS/blob/HEAD/packages/jsts/src/rules/CHANGELOG.md)
  - `no-invalid-await` rule got removed.
  - `no-one-iteration-loop` rule got removed.
- `tailwind-csstree`: [0.1.2 → 0.1.4](https://github.com/humanwhocodes/tailwind-csstree/compare/tailwind-csstree-v0.1.2...tailwind-csstree-v0.1.4)
- `svelte-eslint-parser`: [1.3.0 → 1.4.0](https://github.com/sveltejs/svelte-eslint-parser/compare/v1.3.0...v1.4.0)
- `@next/eslint-plugin-next`: [15.3.2 → 16.0.3](https://github.com/vercel/next.js/compare/v15.3.2...v16.0.3)
- `eslint-plugin-unused-imports`: 4.1.4 → 4.3.0
- `eslint-plugin-yml`: [1.18.0 → 1.19.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v1.18.0...v1.19.0)
- `eslint-plugin-jest-extended`: [3.0.0 → 3.0.1](https://github.com/jest-community/eslint-plugin-jest-extended/compare/v3.0.0...v3.0.1)
- `eslint-plugin-prefer-arrow-functions`: [3.6.2 → 3.9.1](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions/compare/3.6.2...3.9.1)
- `eslint-plugin-react-hooks`: [5.2.0 → 7.0.1](https://github.com/facebook/react/blob/HEAD/packages/eslint-plugin-react-hooks/CHANGELOG.md)
  - 🟢 (enabled) `automatic-effect-dependencies`
  - 🟢 `capitalized-calls`
  - 🟢 `component-hook-factories`
  - 🟢 `config`
  - 🟢 `error-boundaries`
  - 🟢 `fbt`
  - 🟢 `fire`
  - 🟢 `gating`
  - 🟢 `globals`
  - 🟢 `immutability`
  - 🟢 `invariant`
  - 🟢 `memoized-effect-dependencies`
  - 🟢 `no-deriving-state-in-effects`
  - 🟢 `preserve-manual-memoization`
  - 🟢 `purity`
  - 🟢 `refs`
  - 🟢 `rule-suppression`
  - 🟢 `set-state-in-effect`
  - 🟢 `set-state-in-render`
  - 🟢 `static-components`
  - 🟢 `syntax`
  - 🟢 `use-memo`
  - 🟢 `void-use-memo`
  - 🟡 (enabled, warns) `unsupported-syntax`
  - 🟡 `incompatible-library`
  - 🔴 (not enabled) `hooks`
  - 🔴 `todo`
- `eslint-plugin-css`: [0.11.0 → 0.11.1](https://github.com/ota-meshi/eslint-plugin-css/compare/v0.11.0...v0.11.1)
- `eslint-plugin-react-refresh`: [0.4.23 → 0.4.24](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.4.23...v0.4.24)
- `eslint-plugin-astro`: [1.3.1 → 1.5.0](https://github.com/ota-meshi/eslint-plugin-astro/compare/v1.3.1...v1.5.0)
  - 🟢 (enabled) [`no-unsafe-inline-scripts`](https://ota-meshi.github.io/eslint-plugin-astro/rules/no-unsafe-inline-scripts)
- `eslint-plugin-case-police`: [2.0.0 → 2.1.1](https://github.com/antfu/case-police/compare/v2.1.0...v2.1.1)
- `eslint-plugin-pinia`: [0.4.1 → 0.4.2](https://github.com/lisilinhart/eslint-plugin-pinia/compare/v0.4.1...v0.4.2)

## 0.10.0

- New config: `svelte` via [`eslint-plugin-svelte`](https://npmx.dev/eslint-plugin-svelte), enabled automatically if `svelte` package is installed.
- New config: `es` via [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x), **<u>disabled</u>** by default.
- New config: `cloudfrontFunctions` for [Amazon CloudFront Functions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-functions.html), **<u>disabled</u>** by default.
- New config: `solid` via [`eslint-plugin-solid`](https://npmx.dev/eslint-plugin-solid), enabled automatically if `solid-js` package is installed.
- New config: `nodeDependencies` via [`eslint-plugin-node-dependencies`](https://npmx.dev/eslint-plugin-node-dependencies), **<u>disabled</u>** by default.
- New config: `jsInline` via [`eslint-plugin-html`](https://npmx.dev/eslint-plugin-html), enabled by default.
- New config: `html` via [`@html-eslint/eslint-plugin`](https://npmx.dev/@html-eslint/eslint-plugin), enabled by default unless `angular` config is enabled.
- [**BREAKING**] Minimum supported ESLint version is now `^9.15.0` as support for `meta.defaultOptions` is necessary for some rules to work.
- [**BREAKING**] Set the minimum supported Node.js version to 20.
- ESLint plugins are now loaded on demand, i.e. only if they are actually used anywhere in the config. You can opt out of this behavior by setting `loadPluginsOnDemand` option to `false`.
- Added an option to `import` config to specify `eslint-plugin-import-x` plugin settings.
- [**BREAKING**] Passing empty array to `files` will now disable the config.
- Set a new option `allowRethrowing: true` for [`@typescript-eslint/only-throw-error`](https://typescript-eslint.io/rules/only-throw-error) rule.
- Enabled [`vue/no-custom-modifiers-on-v-model`](https://eslint.vuejs.org/rules/no-custom-modifiers-on-v-model.html) and [`vue/no-multiple-template-root`](https://eslint.vuejs.org/rules/no-multiple-template-root.html) rules for Vue 2 codebases.
- Introduced a new root option `mode` with possible values of `app` and `lib`. It currently only controls whether you're allowed to import from `devDependencies` or not.
- [**BREAKING**] Importing from `peerDependencies` is now allowed by default (rule: [`no-extraneous-dependencies`]). Also disabled this rule in `cli` config.
- Added the ability to change plugin prefixes.
- `extraConfigs` now always get a name in the form of `eslint-config-un/extra-config/<provided name or "unnamed<config index>">`.
- Set a new option `reportGlobalThis: true` for [`no-shadow-restricted-names`](https://eslint.org/docs/latest/rules/no-shadow-restricted-names) rule.

### Dependencies

- `typescript-eslint`: [8.31.1 → 8.32.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.31.1...v8.32.0)
  - 🟢 (enabled) [`no-unnecessary-type-conversion`](https://typescript-eslint.io/rules/no-unnecessary-type-conversion).
- `angular-eslint`: [19.3.0 → 19.4.0](https://github.com/angular-eslint/angular-eslint/compare/v19.3.0...v19.4.0)
  - 🟢 (enabled) [`prefer-template-literal`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-template-literal.md)
  - 🟢 [`prefer-output-emitter-ref`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin/docs/rules/prefer-output-emitter-ref.md)
- `eslint-plugin-vue`: [10.0.1 → 10.1.0](https://github.com/vuejs/eslint-plugin-vue/compare/v10.0.1...v10.1.0)
  - 🟢 (enabled) [`define-props-destructuring`](https://eslint.vuejs.org/rules/define-props-destructuring.html). Enforced **no props destructuring** by default.
- `eslint-plugin-unicorn`: [59.0.0 → 59.0.1](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v59.0.0...v59.0.1)
- `@eslint-react/eslint-plugin`: [1.48.5 → 1.49.0](https://github.com/Rel1cx/eslint-react/compare/v1.48.5...v1.49.0)
  - 🟢 (enabled) [`jsx-key-before-spread`](https://eslint-react.xyz/docs/rules/jsx-key-before-spread)
- `@next/eslint-plugin-next`: [15.3.1 → 15.3.2](https://github.com/vercel/next.js/compare/v15.3.1...v15.3.2)
- `@vitest/eslint-plugin`: [1.1.43 → 1.1.44](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.43...v1.1.44)
- `eslint-config-prettier`: [10.1.2 → 10.1.5](https://github.com/prettier/eslint-config-prettier/compare/v10.1.2...v10.1.5)
- `eslint-plugin-import-x`: [4.11.0 → 4.11.1](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.11.0...v4.11.1)
- `eslint-plugin-jsdoc`: [50.6.11 → 50.6.14](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.11...v50.6.14)

## 0.9.0

- New config: `nextJs` via [`@next/eslint-plugin-next`](https://npmx.dev/@next/eslint-plugin-next), enabled automatically if `next` package is installed.
- New config: `casePolice` via [`eslint-plugin-case-police`](https://npmx.dev/eslint-plugin-case-police), **<u>disabled</u>** by default.
- New config: `astro` via [`eslint-plugin-astro`](https://npmx.dev/eslint-plugin-astro), enabled automatically if `astro` package is installed.
- `packageJson` config: added `requireFields` option to require the specified fields to be present in the package.json file.

### Dependencies

- `eslint-plugin-unicorn`: [58.0.0 → 59.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v58.0.0...v59.0.0)
  - 🟢 (enabled) [`prefer-import-meta-properties`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-import-meta-properties.md) enabled in `node` config if detected supported Node.js version is a subset of `>=20.11` version range.
  - 🟢 [`no-unnecessary-array-flat-depth`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-flat-depth.md)
  - 🟢 [`no-unnecessary-array-splice-count`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-array-splice-count.md)
  - [**BREAKING**] `no-array-push-push` renamed to [`prefer-single-call`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-single-call.md)
  - [**BREAKING**] `no-length-as-slice-end` renamed to [`no-unnecessary-slice-end`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-unnecessary-slice-end.md)
- `@eslint-react/eslint-plugin`: [1.48.4 → 1.48.5](https://github.com/Rel1cx/eslint-react/compare/v1.48.4...v1.48.5)
- `typescript-eslint`: [8.31.0 → 8.31.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.31.0...v8.31.1)
  - [**BREAKING**] [`no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition) autofix was previously disabled, but it's now downgraded to a suggestion, as a result it have lost the `disable-autofix` prefix.
- `eslint-plugin-import-x`: [4.10.6 → 4.11.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.10.6...v4.11.0)
- `eslint-plugin-jsdoc`: [50.6.9 → 50.6.11](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.9...v50.6.11)
- `eslint-plugin-package-json`: [0.29.1 → 0.31.0](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.29.1...v0.31.0)
  - 🔴 (off) [`restrict-dependency-ranges`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/restrict-dependency-ranges.md)
  - 🔴 [`require-description`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-description.md)
- `eslint-plugin-perfectionist`: [4.10.1 → 4.12.3](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.10.1...v4.12.3)
- `eslint-plugin-vue`: [10.0.0 → 10.0.1](https://github.com/vuejs/eslint-plugin-vue/compare/v10.0.0...v10.0.1)
- `eslint-plugin-yml`: [1.17.0 → 1.18.0](https://github.com/ota-meshi/eslint-plugin-yml/compare/v1.17.0...v1.18.0)
- `eslint-plugin-n`: [17.16.1 → 17.18.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.1...v17.18.0)

## 0.8.2

- Prevented a crash when Tailwind v4 is installed by completely disabling `tailwind` config and `eslint-plugin-tailwindcss` plugin, which tries to import `tailwindcss/resolveConfig` which doesn't exist anymore in v4.

## 0.8.1

- Fixed incorrect `@eslint-react/dom` rule name generation.

## 0.8.0

- New config: `react` via [`@eslint-react/eslint-plugin`](https://npmx.dev/@eslint-react/eslint-plugin), [`eslint-plugin-react`](https://npmx.dev/eslint-plugin-react), [`eslint-plugin-react-hooks`](https://npmx.dev/eslint-plugin-react-hooks), [`eslint-plugin-react-refresh`](https://npmx.dev/eslint-plugin-react-refresh) and [`eslint-plugin-react-compiler`](https://npmx.dev/eslint-plugin-react-compiler), enabled automatically if `react` package is installed.
- New config: `jsx-a11y` via [`eslint-plugin-jsx-a11y`](https://npmx.dev/eslint-plugin-jsx-a11y), enabled by default.
- New config: `pnpm` via [`eslint-plugin-pnpm`](https://npmx.dev/eslint-plugin-pnpm), enabled automatically if `pnpm` is detected as a used package manager by [`package-manager-detector`](https://npmx.dev/package-manager-detector).
- Set new options `ignoreOverrideMethods: true` and `ignoreClassesWithImplements: 'all'` to the base [`class-methods-use-this` rule](https://eslint.org/docs/latest/rules/class-methods-use-this).
- `overrides` can now accept a function that receives the severity and options possibly set by our config.

### Dependencies

- `typescript-eslint`: [8.26.1 → 8.31.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.26.1...v8.31.0)
  - [**BREAKING**] Re-enabled autofix for [`no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion) since [literal const assertions are now allowed by default](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/#checkliteralconstassertions).
- `angular-eslint`: [19.2.1 → 19.3.0](https://github.com/angular-eslint/angular-eslint/compare/v19.2.1...v19.3.0)
  - 🟢 (enabled) [`prefer-contextual-for-variables`](https://github.com/angular-eslint/angular-eslint/blob/HEAD/packages/eslint-plugin-template/docs/rules/prefer-contextual-for-variables.md)
- `@eslint-community/eslint-plugin-eslint-comments`: [4.4.1 → 4.5.0](https://github.com/eslint-community/eslint-plugin-eslint-comments/compare/v4.4.1...v4.5.0)
- `@eslint/css`: [0.5.0 → 0.7.0](https://github.com/eslint/css/compare/css-v0.5.0...css-v0.7.0)
  - [**BREAKING**] Includes the same breaking changes as outlined in release notes for [v0.6.0](https://github.com/eslint/css/releases/tag/css-v0.6.0) and [v0.7.0](https://github.com/eslint/css/releases/tag/css-v0.7.0).
- `@eslint/markdown`: [6.3.0 → 6.4.0](https://github.com/eslint/markdown/compare/v6.3.0...v6.4.0)
  - Enabled parsing of Front Matter in YAML format by default.
- `@vitest/eslint-plugin`: [1.1.37 → 1.1.43](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.37...v1.1.43)
  - 🟢 (enabled) [`prefer-describe-function-title`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-describe-function-title.md)
- `eslint-config-prettier`: [10.1.1 → 10.1.2](https://github.com/prettier/eslint-config-prettier/compare/v10.1.1...v10.1.2)
- `eslint-import-resolver-typescript`: [3.9.1 → 4.3.4](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.9.1...v4.3.4)
- `eslint-plugin-import-x`: [4.8.0 → 4.10.6](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.8.0...v4.10.6)
- `eslint-plugin-jsdoc`: [50.6.6 → 50.6.9](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.6...v50.6.9)
- `eslint-plugin-json-schema-validator`: [5.3.1 → 5.4.0](https://github.com/ota-meshi/eslint-plugin-json-schema-validator/compare/v5.3.1...v5.4.0)
- `eslint-plugin-jsonc`: [2.19.1 → 2.20.0](https://github.com/ota-meshi/eslint-plugin-jsonc/compare/v2.19.1...v2.20.0)
- `eslint-plugin-n:` [17.16.2 → 17.17.0](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.2...v17.17.0)
- `eslint-plugin-package-json`: [0.26.3 → 0.29.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.3...v0.29.1)
  - 🔴 (off) [`require-engines`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-engines.md)
  - 🔴 [`require-types`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-types.md)
- `eslint-plugin-unicorn`: [57.0.0 → 58.0.0](https://github.com/sindresorhus/eslint-plugin-unicorn/compare/v57.0.0...v58.0.0)
- `eslint-plugin-qwik`: [1.12.1 → 1.13.0](https://github.com/QwikDev/qwik/compare/eslint-plugin-qwik%401.12.1...eslint-plugin-qwik%401.13.0)
- `eslint-plugin-react-compiler`: 19.0.0-beta-ebf51a3-20250411 → 19.1.0-rc.1
- `eslint-plugin-react-refresh`: [0.4.19 → 0.4.23](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/compare/v0.4.19...v0.4.23)
- `vue-eslint-parser`: [10.1.1 → 10.1.3](https://github.com/vuejs/vue-eslint-parser/compare/v10.1.1...v10.1.3)

## 0.7.0

- New config: `angular` via [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin) and [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template), enabled automatically if `@angular/core` package is installed and is within the supported version range (from 13 to 19).
- New config: `css` via [`@eslint/css`](https://npmx.dev/@eslint/css), enabled by default unless `stylelint` package is installed.
- Set `allowWithDecorator: true` for [`@typescript-eslint/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class) rule, mostly to avoid unfixable reports in Angular projects.
- If TypeScript config (`ts`) is enabled, [`import/no-deprecated`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-deprecated.md) is now disabled because [the corresponding `@typescript-eslint` rule](https://typescript-eslint.io/rules/no-deprecated) works better (in particular, it accounts for function overloads).
- Override `@typescript-eslint/eslint-plugin` peer dependency of `eslint-plugin-jest` and `eslint-plugin-unused-imports` to avoid loading a wrong version of it.
- "Disable autofix" rules are now generated for all the vanilla ESLint rules.
- [**BREAKING**] "Disable autofix" rules are no longer generated for rules that do not provide fixes.
- Set [`sonarjs/no-clear-text-protocols`](https://sonarsource.github.io/rspec/#/rspec/S5332/javascript) rule severity to `warning` because it might produce many false positives.
- [**BREAKING**] `ts` config: added `configTypeAware` sub-config to replace `filesTypeAware`, `ignoresTypeAware` and `overridesTypeAware` options. Unless explicitly specified, it will use the same `ignores` as the parent config.
- [**BREAKING**] `ts` config: added `configNoTypeAssertion` sub-config to replace `noTypeAssertion` option.
- [**BREAKING**] Enabled [`@typescript-eslint/consistent-return`](https://typescript-eslint.io/rules/consistent-return) rule in `ts` config and disabled the same base rule [`consistent-return`](https://eslint.org/docs/latest/rules/consistent-return).
- [**BREAKING**] Removed `autofixToRemoveUnusedImports` option from `js` config in favor of a separate `unusedImports` config.
- [**BREAKING**] `vue` config: added `configA11y` sub-config to replace `a11y` and `overridesA11y` options.
- [**BREAKING**] `vue` config: added `configPinia` sub-config to replace `pinia` option.
- [**BREAKING**] In pursuit of consistent naming of sub-configs, renamed the following options:
  - `typescript` to `configTypescript` in `jsdoc` config
  - `jsonConfig` to `configJson` in `jsonc` config
  - `jsoncConfig` to `configJsonc` in `jsonc` config
  - `json5Config` to `configJson5` in `jsonc` config
  - `jestExtended` to `configJestExtended` in `jest` config
  - `typescript` to `configTypescript` in `jest` config

### Dependencies

- `typescript-eslint`: [8.26.0 → 8.26.1](https://github.com/typescript-eslint/typescript-eslint/compare/v8.26.0...v8.26.1)
- `@angular-eslint/*`: [19.2.0 → 19.2.1](https://github.com/angular-eslint/angular-eslint/compare/v19.2.0...v19.2.1)
- `@vitest/eslint-plugin`: [1.1.36 → 1.1.37](https://github.com/vitest-dev/eslint-plugin-vitest/compare/v1.1.36...v1.1.37)
- `eslint-plugin-de-morgan`: [1.2.0 → 1.2.1](https://github.com/azat-io/eslint-plugin-de-morgan/compare/v1.2.0...v1.2.1)
- `eslint-plugin-jsdoc`: [50.6.3 → 50.6.6](https://github.com/gajus/eslint-plugin-jsdoc/compare/v50.6.3...v50.6.6)
- `eslint-plugin-perfectionist`: [4.9.0 → 4.10.1](https://github.com/azat-io/eslint-plugin-perfectionist/compare/v4.9.0...v4.10.1)
- `eslint-import-resolver-typescript`: [3.7.0 → 3.9.1](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.7.0...v3.9.1)
- `eslint-plugin-import-x`: [4.6.1 → 4.8.0](https://github.com/un-ts/eslint-plugin-import-x/compare/v4.6.1...v4.8.0)

## 0.6.2

- Revert `eslint-import-resolver-typescript` to v3.7.0 due to [this issue](https://github.com/import-js/eslint-import-resolver-typescript/issues/364).
- Set newly added `ignoreOverloadsWithDifferentJSDoc: true` for [`@typescript-eslint/unified-signatures`](https://typescript-eslint.io/rules/unified-signatures) rule.

### Dependencies

- \[Downgrade] `@stylistic/eslint-plugin`: [3.8.3 → 3.7.0](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.8.3..v3.7.0)
- `typescript-eslint`: [8.25.0 → 8.26.0](https://github.com/typescript-eslint/typescript-eslint/compare/v8.25.0...v8.26.0)
- `@eslint/markdown`: [6.2.2 → 6.3.0](https://github.com/eslint/markdown/compare/v6.2.2...v6.3.0)
- `eslint-config-prettier`: [10.0.2 → 10.1.1](https://github.com/prettier/eslint-config-prettier/compare/v10.0.2...v10.1.1)
- `eslint-plugin-n:` [17.16.1 → 17.16.2](https://github.com/eslint-community/eslint-plugin-n/compare/v17.16.1...v17.16.2)
- `eslint-plugin-package-json`: [0.26.1 → 0.26.3](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.1...v0.26.3)
- `eslint-plugin-vue`: [9.32.0 → 10.0.0](https://github.com/vuejs/eslint-plugin-vue/compare/v9.32.0...v10.0.0)
  - 🟢 (enabled) [`no-import-compiler-macros`](https://eslint.vuejs.org/rules/no-import-compiler-macros.html)
- `vue-eslint-parser`: [9.4.3 → 10.1.1](https://github.com/vuejs/vue-eslint-parser/compare/v9.4.3...v10.1.1)

## 0.6.1

- Specify `project: '*/tsconfig*.json'` by default in `eslint-import-resolver-typescript` resolver for `import` config to avoid resolution issues in repositories with multiple tsconfigs ([upstream issue](https://github.com/import-js/eslint-import-resolver-typescript/issues/364)). Added an option to override the resolver settings.
- Set `overrides['eslint-processor-vue-blocks']['@vue/compiler-sfc']` to v3 in `package.json` to potentially avoid "Preprocessing error: Cannot read properties of undefined (reading 'styles')" error during Vue files linting, caused by `@vue/compiler-sfc` resolved to a different major version.

### Dependencies

- `@stylistic/eslint-plugin`: [4.1.0 → 4.2.0](https://github.com/eslint-stylistic/eslint-stylistic/compare/v4.1.0...v4.2.0)
- `eslint-plugin-package-json`: [0.26.0 → 0.26.1](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/compare/v0.26.0...v0.26.1)
- `eslint-plugin-n`: [17.15.1 → 17.16.1](https://github.com/eslint-community/eslint-plugin-n/compare/v17.15.1...v17.16.1)

## 0.6.0

- New config: `qwik` via [`eslint-plugin-qwik`](https://npmx.dev/eslint-plugin-qwik), enabled automatically if `@builder.io/qwik` or `@qwik.dev/core` package is installed.
- New config: `jsonSchemaValidator` via [`eslint-plugin-json-schema-validator`](https://npmx.dev/eslint-plugin-json-schema-validator), **<u>disabled</u>** by default.
- [**BREAKING**] Disabled `vitest/prefer-to-be-{falsy,truthy}` rules since their fixes don't result in the equivalent code and therefore cannot be suitable for most projects.
- [**BREAKING**] Set [`enforceForIfStatements: false`](https://eslint.org/docs/latest/rules/logical-assignment-operators#enforceforifstatements) for `logical-assignment-operators` since code enforced by this option might be harder to read and understand.
- Added a fully typed `node` config option to specify `eslint-plugin-n` plugin settings.
- For `jest` and `vitest` configs, an option `testDefinitionKeyword` now accepts a string that is used to set [all the properties of the object](https://github.com/jest-community/eslint-plugin-jest/blob/HEAD/docs/rules/consistent-test-it.md#options).
- For Vue files virtual files for `<style>` blocks are now created via [`eslint-processor-vue-blocks`](https://npmx.dev/eslint-processor-vue-blocks). Added an option to disable or customize this behavior.
- `<config>.overrides` type now includes `disable-autofix/*` rules.

### Dependencies

- `typescript-eslint`: 8.24.1 → 8.25.0
- `@stylistic/eslint-plugin`: 4.0.1 → 4.1.0
- `@vitest/eslint-plugin`: 1.1.31 → 1.1.36
- `eslint-config-prettier`: 10.0.1 → 10.0.2
- `eslint-plugin-de-morgan`: 1.1.0 → 1.2.0
- `yaml-eslint-parser`: 1.2.3 → 1.3.0

## 0.5.0

- [**BREAKING**] All used ESLint plugins are now loaded unconditionally, allowing the use of any of their rules without requiring that the corresponding config is enabled.
- Abandon [`eslint-plugin-disable-autofix`](https://npmx.dev/eslint-plugin-disable-autofix) in favor of manually adding the same functionality.
- [**BREAKING**] Disabled autofix for [`no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion) due to [this bug](https://github.com/typescript-eslint/typescript-eslint/issues/8721).
- New config: `deMorgan` via [`eslint-plugin-de-morgan`](https://npmx.dev/eslint-plugin-de-morgan), **<u>disabled</u>** by default.

### Dependencies

- `eslint-plugin-unicorn`: 56.0.1 → 57.0.0
  - [**BREAKING**] Claims to support only `eslint`>=9.20.0, but we haven't enforced this version range in `peerDependencies` in case it works fine with the older versions.
  - ESM only now.
  - ❌ (deprecated) `no-instanceof-builtins`
  - 🟡 (warns) [`consistent-assert`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-assert.md)
  - 🟢 (enabled) [`consistent-date-clone`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-date-clone.md)
  - 🟢 [`no-accessor-recursion`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-accessor-recursion.md)
  - 🟢 [`no-instanceof-builtins`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-instanceof-builtins.md)
  - 🟢 [`no-named-default`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-named-default.md)
- `@vitest/eslint-plugin`: 1.1.28 → 1.1.31
- `eslint-import-resolver-typescript`: [3.7.0 → 3.8.3](https://github.com/import-js/eslint-import-resolver-typescript/compare/v3.7.0...v3.8.3)
- `eslint-plugin-perfectionist`: 4.8.0 → 4.9.0
- `eslint-plugin-sonarjs`: 3.0.1 → 3.0.2
- `eslint-plugin-yml`: 1.16.0 → 1.17.0
- `@stylistic/eslint-plugin`: 3.1.0 → 4.0.1
  - ESM only now.
- `typescript-eslint`: 8.24.0 → 8.24.1
- `eslint-config-flat-gitignore`: [2.0.0 → 2.1.0](https://github.com/antfu/eslint-config-flat-gitignore/compare/v2.0.0...v2.1.0)

## 0.4.2

- New config: `cli` to disable a few rules for files in `bin`, `scripts` and `cli` directories, enabled by default.
- `jest`/`vitest`: by default include nested `__test(s)__` directories and `[-_].spec.*` files.
- `sonar`: change `prefer-single-boolean-return` default severity to `warn`.

### Dependencies

- `typescript-eslint`: 8.20.0 → 8.24.0
  - [`no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition): change `allowConstantLoopConditions` from `true` to [`only-allowed-literals`](https://typescript-eslint.io/rules/no-unnecessary-condition/#only-allowed-literals)
- `@eslint/markdown`: 6.2.1 → 6.2.2
- `@stylistic/eslint-plugin`: 2.13.0 → 3.1.0
- `@vitest/eslint-plugin`: 1.1.25 → 1.1.28
  - 🟡 (warns) [`require-mock-type-parameters`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/require-mock-type-parameters.md)
  - 🔴 (off) [`prefer-strict-boolean-matchers`](https://github.com/vitest-dev/eslint-plugin-vitest/blob/HEAD/docs/rules/prefer-strict-boolean-matchers.md)
- `eslint-config-flat-gitignore`: 1.0.0 → 2.0.0
- `eslint-merge-processors`: 1.0.0 → 2.0.0
- `eslint-plugin-jsdoc`: 50.6.2 → 50.6.3
- `eslint-plugin-jsonc`: 2.18.2 → 2.19.1
- `eslint-plugin-package-json`: 0.20.0 → 0.26.0
  - 🟢 (enabled) [`no-empty-fields`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-empty-fields.md)
  - 🟢 [`require-version`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-version.md)
  - 🟢 [`require-name`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-name.md)
  - 🔴 (off) [`require-author`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-author.md)
  - 🔴 (off) [`require-keywords`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-keywords.md)
  - 🔴 (off) [`require-files`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/require-files.md)
- `eslint-plugin-perfectionist`: 4.6.0 → 4.8.0

## 0.4.1

- In `typescript` config, setting `filesTypeAware: false` now fully disables the config for running type-aware rules. Same if an empty array is provided.
- Added the ability to disable running type-aware rules (or even any TypeScript rules) on the files specified in `enforceTypescriptInScriptSection` option.
- Exposed `isInEditor` utility from `is-in-editor` package that checks if the current process is running within a well known editor.

### Dependencies

- `@stylistic/eslint-plugin`: 2.12.1 → 2.13.0
- `typescript-eslint`: 8.19.1 → 8.20.0
  - Enabled a new [`no-misused-spread`](https://typescript-eslint.io/rules/no-misused-spread) rule.
- `eslint-config-prettier`: 9.1.0 → 10.0.1
  - In v10, `@stylistic/eslint-plugin` is supported, which disables some of `@stylistic/*` rules.
- `eslint-plugin-jest`: 28.10.0 → 28.11.0
- `eslint-plugin-jest-extended`: 2.4.0 → 3.0.0
- `eslint-plugin-jsdoc`: 50.6.1 → 50.6.2
- `eslint-plugin-package-json`: 0.19.0 → 0.20.0
  - Enabled a new [`no-redundant-files`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json/blob/HEAD/docs/rules/no-redundant-files.md) rule.
- `eslint-plugin-prefer-arrow-functions`: 3.6.0 → 3.6.2
- `eslint-plugin-tailwindcss`: 3.17.5 → 3.18.0

## 0.4.0

- New config: `perfectionist` via [`eslint-plugin-perfectionist`](https://npmx.dev/eslint-plugin-perfectionist), **<u>disabled</u>** by default.
- All dependency versions are now pinned (removed `^`).

### Dependencies

- `eslint-plugin-sonarjs`: 1.0.4 → 3.0.1
  - [**BREAKING**] Significantly changed `sonar` config: added a lot of new rules, some were disabled, some were enabled.
- `eslint-plugin-prefer-arrow-functions`: 3.4.1 → 3.6.0
- `@vitest/eslint-plugin`: 1.1.24 → 1.1.25

## 0.3.1

- New config: `jsdoc` via [`eslint-plugin-jsdoc`](https://npmx.dev/eslint-plugin-jsdoc), enabled by default.
- Changed the severity of all the `eslint-plugin-vue`'s recommended rules to `error` (which turned out to be `warn` by default).
- Disabled `import/no-default-export` rule for files starting with a dot and Storybook files (files inside `.storybook` directory and story files).

### Dependencies

- `typescript-eslint`: 8.18.1 → 8.19.1
- `@vitest/eslint-plugin`: 1.1.20 → 1.1.24
- `eslint-plugin-package-json`: 0.18.0 → 0.19.0

## 0.3.0

- [**BREAKING**] [`prefer-inline` option of `import/no-duplicates` rule](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-duplicates.md#inline-type-imports) is now set to `true`. Added an new option `noDuplicatesOptions` in `import` config to override this behavior.
- [**BREAKING**] Removed `overridesPinia` option from `vue` config in favor of adding the ability to pass more usual config options in `pinia` option.
- New config: `jest` via [`eslint-plugin-jest`](https://npmx.dev/eslint-plugin-jest), enabled automatically if `jest` package is installed.
- New config: `jest-extended` via [`eslint-plugin-jest-extended`](https://npmx.dev/eslint-plugin-jest-extended), enabled automatically if **both** `jest` and `jest-extended` packages are installed.
- New config: `vitest` via [`@vitest/eslint-plugin`](https://npmx.dev/@vitest/eslint-plugin), enabled automatically if `vitest` package is installed.

### Dependencies

- `eslint-plugin-import-x`: 4.4.2 → 4.6.1 & `eslint-import-resolver-typescript`: 3.6.3 → 3.7.0
  - Start using [new `eslint-plugin-import-x` resolver interface](https://github.com/un-ts/eslint-plugin-import-x/releases/tag/v4.6.0).
- `typescript-eslint`: 8.14.0 → 8.18.1
  - Fixes an ESLint 9.15 compatibility issue.
  - Enabled a new [`related-getter-setter-pairs`](https://typescript-eslint.io/rules/related-getter-setter-pairs) rule.
  - A new [`no-unsafe-type-assertion`](https://typescript-eslint.io/rules/no-unsafe-type-assertion) rule **was not enabled** by default.
- `eslint-plugin-jsonc`: 2.18.1 → 2.18.2
  - Fixes an ESLint 9.15 compatibility issue.
- `eslint-plugin-unicorn`: 56.0.0 → 56.0.1
  - Fixes an ESLint 9.15 compatibility issue.
- `@stylistic/eslint-plugin`: 2.10.1 → 2.12.1
- `eslint-plugin-jest`: 28.9.0 → 28.10.0
- `eslint-plugin-n`: 17.13.2 → 17.15.1
- `eslint-plugin-package-json`: 0.15.6 → 0.18.0
  - `overrides` collection is now sorted by default.
- `eslint-plugin-promise`: 7.1.0 → 7.2.1
  - [**BREAKING**] Replace `allowThen: true` with the new [`allowThenStrict: true`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/catch-or-return.md#allowthenstrict) in `catch-or-return` rule.
  - [**BREAKING**] Enabled a new [`prefer-catch`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/prefer-catch.md) rule.
- `eslint-plugin-toml`: 0.11.1 → 0.12.0
- `eslint-plugin-vue`: 9.31.0 → 9.32.0
  - [**BREAKING**] Enabled a new [`slot-name-casing`](https://eslint.vuejs.org/rules/slot-name-casing.html) rule, which enforces `camelCase` for slot names.
- `eslint-plugin-yml`: 1.15.0 → 1.16.0

## 0.2.4

- Fixed a wrong type of `config` `eslint-plugin-tailwindcss` plugin setting.

## 0.2.3

- Added an option to specify `eslint-plugin-tailwindcss` plugin settings.
- Allow default export in Nuxt's `app/router.options.ts` file.

## 0.2.2

- Fixed an issue resulting in files with any extensions being linted in Nuxt custom project directory.

## 0.2.1

- Fixed an issue resulting in `markdown` processor being applied to all files, effectively ignoring other processors like `vue`.

## 0.2.0

- New config: `markdown` via [`@eslint/markdown`](https://npmx.dev/@eslint/markdown), enabled by default.
- New config: `cssInJs` via [`eslint-plugin-css`](https://npmx.dev/eslint-plugin-css), enabled by default.
- Added a boolean option `overrideIgnores` to completely override global `ignores` provided by our config.
- Added a `node` config option to configure [`prefer-global`](https://github.com/eslint-community/eslint-plugin-n/tree/master/docs/rules/prefer-global) rule for each feature.
- Fixed an issue in `vue` config where Nuxt's `app.vue` and `error.vue` files in a custom project directory were not recognized.
- Dependencies:
  - `eslint-plugin-vue`@9.31.0
    - Enabled a new [`vue/prefer-use-template-ref`](https://eslint.vuejs.org/rules/prefer-use-template-ref.html) rule if vue>=3.5 is installed.

## 0.1.6

- Fixed an issue in `vue` config where recommended rules were not picked up.
- `yaml`: do not enforce casing by default.

## 0.1.5

- New config: `packageJson` via [`eslint-plugin-package-json`](https://npmx.dev/eslint-plugin-package-json).
- Dependencies:
  - `eslint-plugin-import-x`@4.4.0
    - Enable `checkTypeImports` option for [`import/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/extensions.md) rule.

## 0.1.4

- New config: `json` (for linting .json, .jsonc, .json5 files) via [`eslint-plugin-jsonc`](https://npmx.dev/eslint-plugin-jsonc).
- Support for merging default files with user-specified files via `doNotMergeFilesWithDefault` option for `yaml`, `toml` and `json` configs.
- Dependencies:
  - `typescript-eslint`@8.10.0
    - Support for TypeScript 5.6.

## 0.1.3

- New config: `eslintComments` via [`@eslint-community/eslint-plugin-eslint-comments`](https://npmx.dev/@eslint-community/eslint-plugin-eslint-comments).
- New config: `toml` via [`eslint-plugin-toml`](https://npmx.dev/eslint-plugin-toml).
- Dependencies:
  - `eslint-plugin-unicorn`@56.0.0
    - Enable [`unicorn/consistent-existence-index-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-existence-index-check.md) and [`unicorn/prefer-math-min-max`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/prefer-math-min-max.md) rules.
  - `eslint-plugin-vue`@9.29.0
    - Enable [`vue/no-deprecated-delete-set`](https://eslint.vuejs.org/rules/no-deprecated-delete-set.html) rule for Vue 3.

## 0.1.2

- Dependencies:
  - `typescript-eslint`@8.8.0
    - Set `checkTypePredicates: true` for [`@typescript-eslint/no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition/#checktypepredicates) rule.

## 0.1.1

- Vue: trailing slash in user-supplied paths (for example, in `nuxtOrVueProjectDir`) is now optional.
- Vue: fixed problems related to the rules applied to wrong files.

## 0.1.0

### Breaking changes

- Force no empty lines between import statements by default.

### Other changes

- New configs: `yaml` and `prefer-arrow-functions` (both disabled by default).
- New option to add an auto fix to remove unused imports (enabled by default).
- Ability to set the same severity for all rules of a config.
- Added an option to control `reportUnusedDisableDirectives` param of `vue/comment-directive` rule.
- Dependencies:
  - `eslint-plugin-vue`@9.28.0
    - Enabled a new [`vue/require-default-export`](https://eslint.vuejs.org/rules/require-default-export.html) rule.
    - Added unplugin-vue-router's [`definePage`](https://uvr.esm.is/guide/extending-routes.html#definepage) and nuxt's [`definePageMeta`](https://nuxt.com/docs/api/utils/define-page-meta) and [`defineRouteRules`](https://nuxt.com/docs/api/utils/define-route-rules) macros to `vue/define-macros-order`.
  - `typescript-eslint`@8.7.0
    - Enabled a new [`@typescript-eslint/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated) rule.
- Internal code refactoring.

## 0.0.7

- Update dependencies. Highlights:
  - Enable new rule: [`promise/spec-only`](https://github.com/eslint-community/eslint-plugin-promise/blob/HEAD/docs/rules/spec-only.md).
- Ensure type safety of `overrides` option.
- Set `allowChildren: true` for `vuejs-accessibility/label-has-for`.

## 0.0.6

- Update dependencies. Highlights:
  - Update `typescript-eslint` to v8.0.0.
- Disable `unicorn/no-magic-array-flat-depth` rule. Disallow `Infinity` literal.

## 0.0.5

- Update dependencies. Highlights:
  - Update `eslint-plugin-unicorn` to v55.0.0 and enable the new `unicorn/no-length-as-slice-end` rule.
  - `eslint-plugin-promise` to v7.0.0 and change the minimum node version to 18.18.0.
- Add an option to disable all the TypeScript type-aware `no-unsafe-*` rules.
- Make `FlatConfigEntry` type work with ESLint types for v8.

## 0.0.4

- Add types to all the rules via `eslint-typegen`.
- Update dependencies.

## 0.0.3

- Automatically add files from `.gitignore` to the list of ignored files.
- Allow to specify `.vue` files authored in TypeScript and JavaScript to apply different rules.
- Allow to specify pinia stores suffix.
- Added `router-link`, `router-view` and Nuxt-specific components to the list of known Vue components.
- Disabled `vue/no-boolean-default` rule.
- Make sure `prefer-const` rule does not report if any of the destructured variables is reassigned.
- Update dependencies.

## 0.0.2

Initial release.

[`no-extraneous-dependencies`]: https://github.com/un-ts/eslint-plugin-import-x/blob/HEAD/docs/rules/no-extraneous-dependencies.md
