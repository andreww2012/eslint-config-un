import {detect as detectPackageManager} from 'package-manager-detector/detect';
import type {GetRuleOptions} from '#src/eslint/eslint-types';
import {allKeyed} from '#src/utils';
import {expectSameReportsWithJsonConfig} from '../../helpers/json-config';

const DETECTED_PACKAGE_MANAGER = {name: 'pnpm', agent: 'pnpm', version: '11.0.0'} as const;

vi.mock(import('package-manager-detector/detect'));

// Set at module load too (not just in `beforeEach`), so the package manager is also detected
// during collection, when the describe-level `computeEslintConfig` calls run
vi.mocked(detectPackageManager).mockResolvedValue(DETECTED_PACKAGE_MANAGER);

beforeEach(() => {
  vi.mocked(detectPackageManager).mockResolvedValue(DETECTED_PACKAGE_MANAGER);
});

describe('basic tests', () => {
  it('creates `package-json` eslint config and loads `package-json` plugin if set to `true`', async () => {
    const configResult = await computeEslintConfig('packageJson');

    const config = configResult.getConfigByUnPostfix('package-json');

    expect(config).toBeDefined();
    expect(config?.files).toMatchInlineSnapshot('["**/package.json"]');
    expect(config?.ignores?.length).toBeGreaterThan(0);

    expect(configResult.getLoadedPlugin('package-json')).toBeDefined();
  });

  it('does not create `package-json` eslint config and does not load `package-json` plugin if set to `false`', async () => {
    const configResult = await computeEslintConfig({packageJson: false});

    expect(configResult.getConfigByUnPostfix('package-json')).toBeUndefined();
    expect(configResult.getLoadedPlugin('package-json')).toBeUndefined();
  });

  describe('mode: all configs are disabled', () => {
    it('does not create `package-json` eslint config', async () => {
      await expectConfigState({}, 'package-json', false);
    });

    it('creates `package-json` eslint config if explicitly enabled', async () => {
      await expectConfigState('packageJson', 'package-json', true);
    });
  });

  describe('mode: all configs are not explicitly enabled or disabled', () => {
    it('creates `package-json` eslint config by default', async () => {
      await expectConfigState({}, 'package-json', true, 'default');
    });

    it('creates `package-json` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('packageJson', 'package-json', ['packageJson', true], 'default');
    });

    it('does not create `package-json` eslint config if explicitly disabled', async () => {
      await expectConfigState({packageJson: false}, 'package-json', false, 'default');
    });
  });

  describe('mode: misc configs are enabled', () => {
    it('creates `package-json` eslint config', async () => {
      await expectConfigState({}, 'package-json', true, 'misc-enabled');
    });

    it('creates `package-json` eslint config and prints a warning if explicitly enabled', async () => {
      await expectConfigState('packageJson', 'package-json', ['packageJson', true], 'misc-enabled');
    });

    it('does not create `package-json` eslint config if explicitly disabled', async () => {
      await expectConfigState({packageJson: false}, 'package-json', false, 'misc-enabled');
    });
  });
});

const FIXTURES = {
  distTagDependency: 'dist-tag-dependency/package.json',
  packageManagerField: 'package-manager-field/package.json',
  redundantFiles: 'redundant-files/package.json',
} as const;

describe('rules', async () => {
  const configResult = await computeEslintConfig('packageJson');

  it('correctly sets severities by default', () => {
    expect(configResult.getRuleSeverities('package-json')).toMatchObject({
      'package-json/no-nonportable-scripts': 2,
      'package-json/no-redundant-files': 2,
      'package-json/require-author': 0,
    });
  });

  it('`package-json/no-redundant-files` rule works', async () => {
    const results = await testEslintConfig(
      'packageJson',
      FIXTURES.redundantFiles,
      import.meta.dirname,
    );

    const error = findLintMessageFromLintResults(
      results,
      FIXTURES.redundantFiles,
      'package-json/no-redundant-files',
    );

    expect(error?.message).toMatchInlineSnapshot(
      `"Explicitly declaring "README.md" in "files" is unnecessary; it's included by default."`,
    );
  });

  it('reports the same with `package-json/no-redundant-files` if `json` config is enabled', async () => {
    await expectSameReportsWithJsonConfig(
      'packageJson',
      'package-json/no-redundant-files',
      FIXTURES.redundantFiles,
      import.meta.dirname,
    );
  });
});

describe('un options', () => {
  describe('option: `files`', () => {
    it('uses user-provided `files` in `package-json` eslint config', async () => {
      const FILES = ['package.json'] as const;

      const configResult = await computeEslintConfig({packageJson: {files: FILES}});

      expect(configResult.getConfigByUnPostfix('package-json')?.files).toStrictEqual(FILES);
    });

    it('disables `package-json` eslint config when set to empty array', async () => {
      const configResult = await computeEslintConfig({packageJson: {files: []}});

      expect(configResult.getConfigByUnPostfix('package-json')).toBeUndefined();
    });
  });

  describe('option: `ignores`', () => {
    it('uses user-provided `ignores` in `package-json` eslint config and merges them with defaults', async () => {
      const IGNORES = ['**/fixtures/**'] as const;

      const configResult = await computeEslintConfig({packageJson: {ignores: IGNORES}});

      const ignores = configResult.getConfigByUnPostfix('package-json')?.ignores;

      expect(ignores).toIncludeAllMembers(IGNORES);
      expect(ignores?.length).toBeGreaterThan(IGNORES.length);
    });
  });

  it('respects `overrides` and `overridesAny` in `package-json` eslint config', async () => {
    const configResult = await computeEslintConfig({
      packageJson: {
        overrides: {'package-json/no-redundant-files': 1},
        overridesAny: {'no-console': 0},
      },
    });

    expect(
      configResult.getRuleEntrySeverity('package-json', 'package-json/no-redundant-files'),
    ).toBe(1);
    expect(configResult.getRuleEntrySeverity('package-json', 'no-console')).toBe(0);
  });
});

describe('options', () => {
  describe('option: `settings`', async () => {
    const PLUGIN_SETTINGS = {enforceForPrivate: true} as const;

    const configResult = await computeEslintConfig('packageJson', {
      un: {plugins: {'package-json': {settings: PLUGIN_SETTINGS}}},
    });

    it('sets plugin settings on `package-json` eslint config', () => {
      expect(
        configResult.getConfigByUnPostfix('package-json')?.settings?.['packageJson'],
      ).toStrictEqual(PLUGIN_SETTINGS);
    });
  });

  describe('option: `order`', () => {
    it('uses default order (`sort-package-json`) in `package-json/order-properties` rule', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntry('package-json', 'package-json/order-properties'),
      ).toMatchInlineSnapshot('[2, {"order": "sort-package-json"}]');
    });

    it('uses provided order in `package-json/order-properties` rule', async () => {
      const ORDER = ['name', 'version'] as const;

      const configResult = await computeEslintConfig({packageJson: {order: [...ORDER]}});

      expect(
        configResult.getRuleEntryOptions('package-json', 'package-json/order-properties'),
      ).toStrictEqual([{order: ORDER}]);
    });

    it('disables `package-json/order-properties` rule if `oxfmt` is installed and option is not set', async () => {
      addInstalledPackages({oxfmt: '0.60.0'});

      const {byDefault, withOrder} = await allKeyed({
        byDefault: computeEslintConfig('packageJson'),
        withOrder: computeEslintConfig({packageJson: {order: 'sort-package-json'}}),
      });

      expect(byDefault.getRuleEntrySeverity('package-json', 'package-json/order-properties')).toBe(
        0,
      );
      expect(withOrder.getRuleEntrySeverity('package-json', 'package-json/order-properties')).toBe(
        2,
      );
    });
  });

  describe('option: `repositoryShorthand`', () => {
    it('uses default form (`object`) in `package-json/repository-shorthand` rule', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntry('package-json', 'package-json/repository-shorthand'),
      ).toMatchInlineSnapshot('[2, {"form": "object"}]');
    });

    it('uses `shorthand` form in `package-json/repository-shorthand` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {repositoryShorthand: 'shorthand'},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/repository-shorthand'),
      ).toMatchInlineSnapshot('[2, {"form": "shorthand"}]');
    });
  });

  describe('option: `collectionsToSort`', () => {
    it('uses default collections in `package-json/sort-collections` rule', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntry('package-json', 'package-json/sort-collections'),
      ).toMatchInlineSnapshot(
        '[2, ["devDependencies", "dependencies", "peerDependencies", "peerDependenciesMeta", "optionalDependencies", "overrides", "resolutions", "dependenciesMeta", "pnpm.allowedDeprecatedVersions", "pnpm.overrides", "pnpm.packageExtensions", "pnpm.patchedDependencies", "pnpm.peerDependencyRules.allowedVersions"]]',
      );
    });

    it('merges user-provided collections with defaults in `package-json/sort-collections` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {collectionsToSort: {scripts: true}},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/sort-collections'),
      ).toMatchInlineSnapshot(
        '[2, ["devDependencies", "dependencies", "peerDependencies", "peerDependenciesMeta", "optionalDependencies", "overrides", "resolutions", "dependenciesMeta", "pnpm.allowedDeprecatedVersions", "pnpm.overrides", "pnpm.packageExtensions", "pnpm.patchedDependencies", "pnpm.peerDependencyRules.allowedVersions", "scripts"]]',
      );
    });

    it('allows disabling a default collection in `package-json/sort-collections` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {collectionsToSort: {dependencies: false}},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/sort-collections'),
      ).toMatchInlineSnapshot(
        '[2, ["devDependencies", "peerDependencies", "peerDependenciesMeta", "optionalDependencies", "overrides", "resolutions", "dependenciesMeta", "pnpm.allowedDeprecatedVersions", "pnpm.overrides", "pnpm.packageExtensions", "pnpm.patchedDependencies", "pnpm.peerDependencyRules.allowedVersions"]]',
      );
    });
  });

  describe('option: `propertiesAllowedToBeEmpty`', () => {
    it('ignores `browserslist` property in `package-json/no-empty-fields` rule by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntry('package-json', 'package-json/no-empty-fields'),
      ).toMatchInlineSnapshot('[2, {"ignoreProperties": ["browserslist"]}]');
    });

    it('uses user-provided properties in `package-json/no-empty-fields` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {propertiesAllowedToBeEmpty: ['config']},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/no-empty-fields'),
      ).toMatchInlineSnapshot('[2, {"ignoreProperties": ["config"]}]');
    });

    it('does not allow any empty properties in `package-json/no-empty-fields` rule when set to empty array', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {propertiesAllowedToBeEmpty: []},
      });

      expect(
        configResult.getRuleEntryOptions('package-json', 'package-json/no-empty-fields'),
      ).toStrictEqual([{ignoreProperties: []}]);
    });

    it('merges a record with the default list in `package-json/no-empty-fields` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {propertiesAllowedToBeEmpty: {config: true}},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/no-empty-fields'),
      ).toMatchInlineSnapshot('[2, {"ignoreProperties": ["browserslist", "config"]}]');
    });

    it('disables a default property via the record form in `package-json/no-empty-fields` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {propertiesAllowedToBeEmpty: {config: true, browserslist: false}},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/no-empty-fields'),
      ).toMatchInlineSnapshot('[2, {"ignoreProperties": ["config"]}]');
    });

    it('does not allow any empty properties in `package-json/no-empty-fields` rule when the default is disabled via the record form', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {propertiesAllowedToBeEmpty: {browserslist: false}},
      });

      expect(
        configResult.getRuleEntryOptions('package-json', 'package-json/no-empty-fields'),
      ).toStrictEqual([{ignoreProperties: []}]);
    });
  });

  describe('option: `publishable`', () => {
    it('disables publishable-specific rules by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntrySeverity('package-json', 'package-json/require-description'),
      ).toBe(0);
    });

    it('enables publishable-specific rules when set to `true`', async () => {
      const configResult = await computeEslintConfig({packageJson: {publishable: true}});

      expect(
        configResult.getRuleEntrySeverity('package-json', 'package-json/require-description'),
      ).toBe(2);
    });
  });

  describe('option: `requireFields`', () => {
    it('disables `package-json/require-author` rule when option is not set', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntrySeverity('package-json', 'package-json/require-author')).toBe(
        0,
      );
    });

    it('enables the rule of every field set to `true`', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {requireFields: {author: true, keywords: true}},
      });

      expect(configResult.getRuleSeverities('package-json')).toMatchObject({
        'package-json/require-author': 2,
        'package-json/require-keywords': 2,
      });
    });

    it('disables the rule of a field set to `false` even if it is enabled by default', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {requireFields: {name: false}},
      });

      expect(configResult.getRuleEntrySeverity('package-json', 'package-json/require-name')).toBe(
        0,
      );
    });

    it('takes precedence over `publishable`', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {publishable: true, requireFields: {description: false}},
      });

      expect(
        configResult.getRuleEntrySeverity('package-json', 'package-json/require-description'),
      ).toBe(0);
    });
  });

  describe('option: `disallowUnnecessaryPropertiesInPrivatePackages`', () => {
    it('disables `package-json/restrict-private-properties` rule by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntrySeverity(
          'package-json',
          'package-json/restrict-private-properties',
        ),
      ).toBe(0);
    });

    it('enables `package-json/restrict-private-properties` rule when set to `true`', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {disallowUnnecessaryPropertiesInPrivatePackages: true},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'package-json',
          'package-json/restrict-private-properties',
        ),
      ).toBe(2);
    });

    it('enables `package-json/restrict-private-properties` rule with custom blocked properties when set to a string array', async () => {
      const PROPERTIES = ['funding', 'bugs'] as const;

      const configResult = await computeEslintConfig({
        packageJson: {disallowUnnecessaryPropertiesInPrivatePackages: [...PROPERTIES]},
      });

      expect(
        configResult.getRuleEntryOptions(
          'package-json',
          'package-json/restrict-private-properties',
        ),
      ).toStrictEqual([{blockedProperties: PROPERTIES}]);
    });

    it('merges an object with the default blocked properties of `package-json/restrict-private-properties` rule', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {
          disallowUnnecessaryPropertiesInPrivatePackages: {files: false, funding: true},
        },
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/restrict-private-properties'),
      ).toStrictEqual([2, {blockedProperties: ['publishConfig', 'funding']}]);
    });
  });

  describe('option: `banTopLevelProperties`', () => {
    it('disables `package-json/restrict-top-level-properties` rule by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntrySeverity(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toBe(0);
    });

    it("enables `package-json/restrict-top-level-properties` rule with all popular tools when set to `'popularTools'`", async () => {
      const configResult = await computeEslintConfig({
        packageJson: {banTopLevelProperties: 'popularTools'},
      });

      expect(
        configResult.getRuleEntry('package-json', 'package-json/restrict-top-level-properties'),
      ).toMatchInlineSnapshot(
        '[2, {"ban": [{"message": "Configure AVA in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "ava"}, {"message": "Configure Babel in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "babel"}, {"message": "Configure Browserslist in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "browserslist"}, {"message": "Configure c8 in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "c8"}, {"message": "Configure commitlint in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "commitlint"}, {"message": "Configure ESLint in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "eslintConfig"}, {"message": "Configure Jest in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "jest"}, {"message": "Configure lint-staged in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "lint-staged"}, {"message": "Configure Mocha in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "mocha"}, {"message": "Configure nano-staged in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "nano-staged"}, {"message": "Configure nodemon in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "nodemonConfig"}, {"message": "Configure np in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "np"}, {"message": "Configure nyc in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "nyc"}, {"message": "Configure oclif in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "oclif"}, {"message": "Configure pnpm in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "pnpm"}, {"message": "Configure Prettier in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "prettier"}, {"message": "Configure semantic-release in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "release"}, {"message": "Configure release-it in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "release-it"}, {"message": "Configure Renovate in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "renovate"}, {"message": "Configure simple-git-hooks in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "simple-git-hooks"}, {"message": "Configure Size Limit in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "size-limit"}, {"message": "Configure Stylelint in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "stylelint"}, {"message": "Configure tsd in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "tsd"}, {"message": "Configure TypeDoc in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "typedoc"}, {"message": "Configure Volta in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "volta"}, {"message": "Configure Wireit in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "wireit"}, {"message": "Configure XO in a dedicated config file to avoid bloating package.json and mixing concerns.", "property": "xo"}]}]',
      );
    });

    it('enables `package-json/restrict-top-level-properties` rule when set to an array of strings', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {banTopLevelProperties: ['prettier', 'babel']},
      });

      expect(
        configResult.getRuleEntryOptions(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toStrictEqual([{ban: [{property: 'prettier'}, {property: 'babel'}]}]);
    });

    it('enables `package-json/restrict-top-level-properties` rule when set to an object with `true` values', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {banTopLevelProperties: {prettier: true, babel: true}},
      });

      expect(
        configResult.getRuleEntryOptions(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toStrictEqual([{ban: [{property: 'prettier'}, {property: 'babel'}]}]);
    });

    it('enables `package-json/restrict-top-level-properties` rule with custom messages when set to an object with string values', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {
          banTopLevelProperties: {
            prettier: 'Use .prettierrc instead',
            babel: 'Use babel.config.js instead',
          },
        },
      });

      expect(
        configResult.getRuleEntryOptions(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toStrictEqual([
        {
          ban: [
            {property: 'prettier', message: 'Use .prettierrc instead'},
            {property: 'babel', message: 'Use babel.config.js instead'},
          ],
        },
      ]);
    });

    it('excludes `false` entries when set to an object with mixed `true`/`false` values', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {banTopLevelProperties: {prettier: true, babel: false}},
      });

      expect(
        configResult.getRuleEntryOptions(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toStrictEqual([{ban: [{property: 'prettier'}]}]);
    });

    it('disables `package-json/restrict-top-level-properties` rule when set to an object with all `false` values', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {banTopLevelProperties: {prettier: false}},
      });

      expect(
        configResult.getRuleEntrySeverity(
          'package-json',
          'package-json/restrict-top-level-properties',
        ),
      ).toBe(0);
    });
  });

  describe('option: `allowedDistTags`', () => {
    it('enables `package-json/restrict-dist-tags` rule with no allowed dist-tags by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(
        configResult.getRuleEntry('package-json', 'package-json/restrict-dist-tags'),
      ).toMatchInlineSnapshot('[2, {"allowed": []}]');
    });

    it('enables `package-json/restrict-dist-tags` rule with no allowed dist-tags when option is `true`', async () => {
      const configResult = await computeEslintConfig({packageJson: {allowedDistTags: true}});

      expect(
        configResult.getRuleEntry('package-json', 'package-json/restrict-dist-tags'),
      ).toMatchInlineSnapshot('[2, {"allowed": []}]');
    });

    it('disables `package-json/restrict-dist-tags` rule when option is `false`', async () => {
      const configResult = await computeEslintConfig({packageJson: {allowedDistTags: false}});

      expect(
        configResult.getRuleEntrySeverity('package-json', 'package-json/restrict-dist-tags'),
      ).toBe(0);
    });

    it('enables `package-json/restrict-dist-tags` rule with custom allowed dist-tags when set to a string array', async () => {
      const DIST_TAGS = ['next', 'beta'] as const;

      const configResult = await computeEslintConfig({
        packageJson: {allowedDistTags: [...DIST_TAGS]},
      });

      expect(
        configResult.getRuleEntryOptions('package-json', 'package-json/restrict-dist-tags'),
      ).toStrictEqual([{allowed: DIST_TAGS}]);
    });

    it('passes rule options as-is when set to an object', async () => {
      const RULE_OPTIONS: Readonly<GetRuleOptions<'package-json', 'restrict-dist-tags'>> = {
        allowedFor: ['devDependencies'],
      };

      const configResult = await computeEslintConfig({
        packageJson: {allowedDistTags: RULE_OPTIONS},
      });

      expect(
        configResult.getRuleEntryOptions('package-json', 'package-json/restrict-dist-tags'),
      ).toStrictEqual([RULE_OPTIONS]);
    });

    it('reports a dependency with a dist-tag version by default', async () => {
      const results = await testEslintConfig(
        'packageJson',
        FIXTURES.distTagDependency,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.distTagDependency,
        'package-json/restrict-dist-tags',
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"The "latest" dist-tag is not allowed for dependencies."',
      );
    });
  });

  describe('option: `packageManagerDeclaration`', () => {
    const RULE_NAME = 'package-json/consistent-package-manager-declaration';

    it('enforces `devEngines` in `package-json/consistent-package-manager-declaration` rule by default', async () => {
      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntry('package-json', RULE_NAME)).toMatchInlineSnapshot(
        '[2, {"prefer": "devEngines"}]',
      );
    });

    it('enforces `devEngines` in `package-json/consistent-package-manager-declaration` rule by default when the version of the detected package manager is unknown', async () => {
      vi.mocked(detectPackageManager).mockResolvedValue({name: 'npm', agent: 'npm'});

      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntry('package-json', RULE_NAME)).toMatchInlineSnapshot(
        '[2, {"prefer": "devEngines"}]',
      );
    });

    it('disables `package-json/consistent-package-manager-declaration` rule by default when the version of the detected package manager does not support `devEngines.packageManager`', async () => {
      vi.mocked(detectPackageManager).mockResolvedValue({
        name: 'npm',
        agent: 'npm',
        version: '10.8.2',
      });

      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntrySeverity('package-json', RULE_NAME)).toBe(0);
    });

    it('disables `package-json/consistent-package-manager-declaration` rule by default when the detected package manager does not support `devEngines.packageManager`', async () => {
      vi.mocked(detectPackageManager).mockResolvedValue({
        name: 'yarn',
        agent: 'yarn@berry',
        version: 'berry',
      });

      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntrySeverity('package-json', RULE_NAME)).toBe(0);
    });

    it('disables `package-json/consistent-package-manager-declaration` rule by default when no package manager is detected', async () => {
      vi.mocked(detectPackageManager).mockResolvedValue(null);

      const configResult = await computeEslintConfig('packageJson');

      expect(configResult.getRuleEntrySeverity('package-json', RULE_NAME)).toBe(0);
    });

    it('disables `package-json/consistent-package-manager-declaration` rule when option is `false`', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {packageManagerDeclaration: false},
      });

      expect(configResult.getRuleEntrySeverity('package-json', RULE_NAME)).toBe(0);
    });

    it('enforces `devEngines` in `package-json/consistent-package-manager-declaration` rule when option is `devEngines`, even if the detected package manager does not support it', async () => {
      vi.mocked(detectPackageManager).mockResolvedValue({
        name: 'yarn',
        agent: 'yarn@berry',
        version: 'berry',
      });

      const configResult = await computeEslintConfig({
        packageJson: {packageManagerDeclaration: 'devEngines'},
      });

      expect(configResult.getRuleEntry('package-json', RULE_NAME)).toMatchInlineSnapshot(
        '[2, {"prefer": "devEngines"}]',
      );
    });

    it('enforces `packageManager` in `package-json/consistent-package-manager-declaration` rule when option is `packageManager`', async () => {
      const configResult = await computeEslintConfig({
        packageJson: {packageManagerDeclaration: 'packageManager'},
      });

      expect(configResult.getRuleEntry('package-json', RULE_NAME)).toMatchInlineSnapshot(
        '[2, {"prefer": "packageManager"}]',
      );
    });

    it('reports the `packageManager` field by default', async () => {
      const results = await testEslintConfig(
        'packageJson',
        FIXTURES.packageManagerField,
        import.meta.dirname,
      );

      const error = findLintMessageFromLintResults(
        results,
        FIXTURES.packageManagerField,
        RULE_NAME,
      );

      expect(error?.message).toMatchInlineSnapshot(
        '"Declare the package manager in `devEngines.packageManager` instead of `packageManager`."',
      );
    });
  });
});
