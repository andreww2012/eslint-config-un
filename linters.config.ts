import {optionalPeerDependencyVersionShouldMatchInstalledVersion} from './eslint-local-rules/optional-peer-dependency-version-should-match-installed-version';
import oxfmtConfig from './oxfmt.config';
import ourPackageJson from './package.json' with {type: 'json'};
import {type eslintConfig, isInCi, type oxlintConfig} from './src';
import {PLUGIN_METADATA_KEY_ORDER, RULE_METADATA_KEY_ORDER} from './src/plugins/shared';
import {createNoRestrictedSyntaxRule, forbidImportingFromUtilityLibraries} from './src/snippets';
import {ALWAYS_BUNDLED_DEPENDENCIES} from './tsdown.config';

const PLUGIN_METADATA_GROUP_ORDER: readonly string[] = [
  ...PLUGIN_METADATA_KEY_ORDER,
  ...RULE_METADATA_KEY_ORDER,
];

const FILES_WITH_SLOW_TYPES: readonly string[] = [
  'test/root-options/plugins-replacements.test-d.ts',
];

const noRestrictedSyntaxPlugin = createNoRestrictedSyntaxRule('local-rules', {
  name: 'no-catch-parameter-type-annotation',
  selector: 'CatchClause > .param[typeAnnotation]',
  message: 'Catch clause parameters are already `unknown`, so the annotation is redundant',
});

/**
 * Generates the config of this repository with the config function of ESLint or of oxlint
 */
export const defineLintersConfig = (defineConfig: typeof eslintConfig | typeof oxlintConfig) =>
  defineConfig({
    ignores: ['test/**/fixtures/**', '.agents/guidelines.md'],
    mode: 'lib',
    extraPlugins: {
      'local-rules': () => ({
        rules: {
          ...noRestrictedSyntaxPlugin.rules,
          'optional-peer-dependency-version-should-match-installed-version':
            optionalPeerDependencyVersionShouldMatchInstalledVersion,
        },
      }),
    },
    linterOptionsReportUnusedDisableDirectives: {
      ignores: [
        // Some rules are disabled in non-CI for this file
        isInCi ? null : '.agents/skills/eslint-config-un-new-eslint-plugin/SKILL.md',
        'src/configs/extra/no-prettier-incompatible-rules.ts',
      ].filter((value) => value != null),
    },
    typeInfoRules: {
      ignores: FILES_WITH_SLOW_TYPES,
      experimental: {
        // With the native backend, some parts of the TypeScript API are missing, and the rules
        // that need them are skipped. To ensure every rule runs there, CI uses the classic backend.
        // TODO switch to the native one in CI too once these are fixed:
        // https://github.com/typescript-eslint/typescript-eslint/issues/13407
        // https://github.com/sindresorhus/eslint-plugin-unicorn/issues/4105
        backend: isInCi ? undefined : 'tsrs',
      },
    },

    defaultConfigsStatus: 'misc-enabled',
    configs: {
      barrelFiles: true,
      casePolice: true,
      checkFile: {
        ignores: ['src/plugins/@.ts'],
        fileNamingConventions: {
          '{eslint-local-rules,src,scripts}/**': 'KEBAB_CASE',
        },
      },
      command: true,
      e18e: {
        configModuleReplacements: {
          options: {
            allowed: ['eslint-plugin-react'],
          },
        },
      },
      erasableSyntaxOnly: true,
      eslintComments: {
        requireDescriptions: true,
      },
      eslintPlugin: {
        files: ['eslint-local-rules/**', 'src/plugin-un/rules/**'],
      },
      expectType: true,
      format: {
        // Other files are formatted by oxfmt itself
        files: [],
        configFencedCodeBlocks: true,
        formatter: [
          'oxfmt',
          {
            bracketSpacing: oxfmtConfig.bracketSpacing,
            printWidth: oxfmtConfig.printWidth,
            singleQuote: oxfmtConfig.singleQuote,
          },
        ],
      },
      import: {
        extraneousDependenciesCheck: (defaultIgnorePatterns) => ({
          whitelist: [...ALWAYS_BUNDLED_DEPENDENCIES],
          checkDevDependencies: {
            ignorePatterns: [
              ...defaultIgnorePatterns,
              'eslint-local-rules/**',
              'test/**',
              // Never published, so everything it uses is a dev dependency
              'website/**',
            ],
          },
        }),
        configAllowDefaultExport: {
          files: ({filesDefault}) => [...filesDefault, 'src/configs/**/*.ts', 'src/plugins/*.ts'],
        },
      },
      js: {
        arrowFunctionBodyStyle: true,
      },
      jsdoc: {
        customTags: ['knipignore', 'until', 'aka'],
        overrides: {
          // Missing from the plugin's list of TypeScript globals
          'jsdoc/no-undefined-types': [2, {definedTypes: ['ReadonlySet']}],
        },
      },
      jsxA11y: false,
      lockfile: {
        configPackageJson: {
          ignores: ['website/package.json'],
        },
        overrides: {
          // TODO fetch full registry metadata of every locked package, which exhausts the heap in
          // CI
          'lockfile/binary-conflicts': 0,
          'lockfile/shrinkwrap': 0,
        },
      },
      markdown: {
        configSentencesPerLine: {
          ignores: [
            'CHANGELOG.md',
            // Putting every sentence on its own line causes line wraps in the changelog
            '.changeset/**/*.md',
          ],
        },
      },
      markdownPreferences: {
        ignores: ['LICENSE.md'],
        enforceCasing: true,
        wordsToPreserveCasingOf: [
          ourPackageJson.name,
          'Description/Notes',
          'Tailwind',
          'JSDoc',
          'MDX',
        ],
        casingEnforcementIgnorePatterns: [
          '/changes/i', // Added by changeset CLI to CHANGELOG.md
          // Capitalized on purpose when they mean our own terms
          "/^(?:Configs?|Config's|Sub-configs?)$/",
        ],
      },
      noUnsanitized: false, // Only useful for frontend code
      nodeDependencies: {
        enforceAbsoluteVersion: {
          dependencies: 'always',
          devDependencies: 'always',
          peerDependencies: 'never',
        },
        overrides: {
          'node-dependencies/compat-engines': (severity, options) => [
            severity,
            {
              ...options?.[0],
              allows: [
                // Requires Node.js 24+, but it's an optional peer dependency only needed by NestJS
                // projects, which have to meet its requirements anyway
                '@darraghor/eslint-plugin-nestjs-typed',
                // Requires Node.js 24+, but it's an optional peer dependency only needed by the
                // `preferArrowFunctions` Config, which is disabled by default
                'eslint-plugin-prefer-arrow-functions',
              ],
            },
          ],
        },
      },
      packageJson: {
        // `oxfmt` is installed, but doesn't sort `package.json` here
        order: 'sort-package-json',
      },
      perfectionist: {
        configSortInterfaces: {
          files: ['src/configs/index.ts'],
        },
        configSortObjects: {
          files: ['src/loaders/*.ts', 'scripts/shared/packages-meta.ts'],
          ignores: ['src/loaders/{index,shared}.ts'],
        },
      },
      sonar: {
        overrides: {
          // Reports derived types like `Options['key']` that include `undefined`, which is harmless
          'sonar/no-redundant-optional': 0,
        },
      },
      stylistic: {
        enforceBlankLineAfterBlocks: true,
      },
      svelte: false, // Only installed for the tests
      ts: {
        configSortTsconfigKeys: {
          orderCompilerOptions: {
            preset: 'totalTypescript',
          },
        },
      },
      un: {
        overrides: {
          'un/consistent-empty-string-check': 2,
          'un/consistent-nullish-comparison': 2,
          'un/no-type-assertion': 2,
          'un/prefer-array-for-each': 2,
        },
      },
      vitest: {
        additionalAssertions: [
          'expectConfigState',
          'expectExtraction',
          'expectSameReportsWithJsonConfig',
        ],
        useGlobalApis: 'always',
      },
    },

    extraConfigs: [
      {
        name: 'pnpm-workspace.yaml',
        files: ['pnpm-workspace.yaml'],
        rules: {
          'yaml/block-sequence': [2, 'always'],
        },
      },
      {
        name: 'plugins-metadata-key-order',
        files: ['src/plugins/*.ts'],
        rules: {
          'perfectionist/sort-objects': [
            2,
            {
              customGroups: PLUGIN_METADATA_GROUP_ORDER.map((key) => ({
                groupName: key,
                elementNamePattern: `^${key}$`,
              })),
              groups: [...PLUGIN_METADATA_GROUP_ORDER, 'unknown'],
            },
          ],
        },
      },
      {
        files: ['scripts/**'],
        rules: {
          'max-classes-per-file': 0,
          'e18e/prefer-static-collator': 0,
        },
      },
      {
        files: ['**/*.?([cm])ts?(x)'],
        rules: {
          'local-rules/no-catch-parameter-type-annotation': 2,
          'ts/no-restricted-types': [
            2,
            {
              types: {
                Omit: 'Please use `OmitStrict` utility instead',
              },
            },
          ],
        },
      },
      {
        files: ['package.json'],
        rules: {
          'local-rules/optional-peer-dependency-version-should-match-installed-version': [
            2,
            {
              ignore: [
                '@angular-eslint/eslint-plugin',
                '@angular-eslint/eslint-plugin-template',
                '@angular-eslint/template-parser',
                // oxfmt is pre-1.0 and released often: a caret range allows only one minor version
                'oxfmt',
                // Inlined plugins format with the user's Prettier, which can be any 3.x version
                'prettier',
                // Must stay a peer: under Yarn PnP, `typescript-eslint` can only get the
                // `typescript` it requires through us, and it checks the version itself
                'typescript',
              ],
            },
          ],
        },
      },
      {
        files: ['test/**/*'],
        rules: {
          'ts/no-shadow': 0,
          // Spies pass for boolean functions; options replace ours, hence the repeated defaults
          'unicorn/consistent-boolean-name': [
            2,
            {
              checkFunctions: 'prohibit',
              prefixes: {
                had: true,
                cannot: true,
                must: true,
                may: true,
                needs: true,
                allows: true,
                supports: true,
                contains: true,
                includes: true,
              },
              ignore: ['Spy$'],
            },
          ],
        },
      },
      {
        name: 'enforce-src-aliases-in-tests',
        files: ['test/**/*.ts'],
        // The plugin exits the process without it
        settings: {'import-integrity': {packageRootDir: import.meta.dirname}},
        rules: {'import-integrity/prefer-alias-imports': 2},
      },
      {
        name: 'forbid-utility-package-imports',
        ignores: [
          'src/utils.ts',
          'src/types.ts',
          'scripts/**',
          // Vite's config loader warns about the imports without file extensions if utilities
          // were imported from the shared files above
          'vitest.config.ts',
        ],
        rules: {
          'no-restricted-imports': [
            2,
            {
              patterns: [
                forbidImportingFromUtilityLibraries({
                  packageNames: {
                    'local-pkg': true,
                    klona: true,
                    defu: true,
                    destr: true,
                    utilery: true,
                  },
                  message:
                    'Please do not use this package directly, import utilities from `utils.ts` or `types.ts` instead',
                }),
              ],
            },
          ],
        },
      },
      {
        name: 'enforce-kebab-case-for-plugin-and-parser-prefixes',
        files: ['src/loaders/{plugins,parsers}.ts'],
        rules: {
          'ts/naming-convention': [
            2,
            {
              selector: 'objectLiteralProperty',
              format: null,
              custom: {
                match: true,
                regex: String.raw`^@?[a-z\d]+(-[a-z\d]+)*(?:/[a-z\d]+(-[a-z\d]+)*)?$`,
              },
            },
          ],
        },
      },
      {
        files: ['CHANGELOG.md'], // Partially auto-generated by Changesets
        rules: {
          'markdown-preferences/prefer-link-reference-definitions': 0,
          'markdown-preferences/padding-line-between-blocks': 0,
        },
      },
      {
        files: ['README.md/2_2.ts'],
        rules: {
          'ts/consistent-type-definitions': 0,
          'ts/no-empty-object-type': 0,
          'unicorn/no-accidental-bitwise-operator': 0,
        },
      },
      {
        files: ['lychee.toml'],
        rules: {
          // The `#:schema` directive must not have a space after `#`
          'toml/spaced-comment': 0,
        },
      },
    ],
  });
