import fs from 'node:fs/promises';
import path from 'node:path';
import {allKeyed, arrayWithoutFalsy, invariant, keyedBy, parseNpmPackageSpecifier} from 'utilery';
import type {ConfigEnabledBy} from '../../../src/config-un/define-config';
import {PACKAGES_INSTALLED_THROUGH} from '../../../src/constants';
import {pluralize} from '../../../src/utils';
import {PLUGIN_PACKAGES_META, type PluginPackageMeta} from '../../shared/packages-meta';
import {
  CASCADE_LAYOUT,
  CONFIG_PHASES,
  type DiscoveredConfig,
  discoverConfigs,
  isCascadeAnchor,
  readDocumentedMiscGroupConfigs,
} from './configs-reader';

const npmxLink = (packageName: string) => `[\`${packageName}\`](https://npmx.dev/${packageName})`;

const joinWithOr = (items: readonly string[]) =>
  arrayWithoutFalsy([items.slice(0, -1).join(', '), items.at(-1)]).join(' or ');

const parsePackageCondition = (packageNameAndMaybeRange: string) =>
  parseNpmPackageSpecifier(packageNameAndMaybeRange) || {
    name: packageNameAndMaybeRange,
    version: undefined,
  };

const renderPackageCondition = (packageNameAndMaybeRange: string) => {
  const {name: packageName, version: versionRange} =
    parsePackageCondition(packageNameAndMaybeRange);
  return `${npmxLink(packageName)}${versionRange ? ` matching \`${versionRange}\`` : ''}`;
};

// Also the packages bringing those in, and so on
const getPackagesInstalledThrough = (packageName: string): string[] =>
  (PACKAGES_INSTALLED_THROUGH[packageName] || []).flatMap((name) => [
    name,
    ...getPackagesInstalledThrough(name),
  ]);

/** The packages bringing in the given ones, like "(also through `@playwright/test`)" */
const renderIndirectInstallations = (packageNamesAndMaybeRanges: readonly string[]) => {
  const notes = packageNamesAndMaybeRanges.flatMap((packageNameAndMaybeRange) => {
    const {name: packageName} = parsePackageCondition(packageNameAndMaybeRange);
    const subject = packageNamesAndMaybeRanges.length > 1 ? `${npmxLink(packageName)} ` : '';
    const packagesInstalledThrough = getPackagesInstalledThrough(packageName);
    return packagesInstalledThrough.length > 0
      ? `${subject}also through ${joinWithOr(packagesInstalledThrough.map(npmxLink))}`
      : [];
  });
  return notes.length > 0 ? ` (${notes.join('; ')})` : '';
};

/**
 * The part of the `@default` line that follows `// if`.
 * `null` means the Config is unconditionally enabled or disabled
 */
export const deriveEnabledByCondition = (enabledBy: ConfigEnabledBy): string | null => {
  if (typeof enabledBy === 'boolean' || 'default' in enabledBy) {
    return null;
  }

  if ('package' in enabledBy) {
    return `${renderPackageCondition(enabledBy.package)} package is installed${renderIndirectInstallations([enabledBy.package])}`;
  }

  if ('packages' in enabledBy) {
    return `${joinWithOr(enabledBy.packages.map(renderPackageCondition))} package is installed${renderIndirectInstallations(enabledBy.packages)}`;
  }

  if ('packageAbsent' in enabledBy) {
    return `${renderPackageCondition(enabledBy.packageAbsent)} package is NOT installed`;
  }

  if ('pathExists' in enabledBy) {
    return `\`${enabledBy.pathExists}\` directory exists`;
  }

  if ('packageManager' in enabledBy) {
    return `${enabledBy.packageManager} is detected as a used package manager by ${npmxLink('package-manager-detector')}`;
  }

  return 'configDisabled' in enabledBy
    ? `\`${enabledBy.configDisabled}\` config is **disabled**`
    : '`defaultConfigsStatus` is set to `misc-enabled`';
};

const PLUGINS_BY_CONFIG_KEY: ReadonlyMap<
  string,
  readonly {configKey: string; meta: PluginPackageMeta; packageName: string}[]
> = Map.groupBy(
  Object.entries(PLUGIN_PACKAGES_META).flatMap(([packageName, meta]) =>
    meta.configs.map((configKey) => ({configKey, meta, packageName})),
  ),
  ({configKey}) => configKey,
);

/**
 * The plugin the `🧩 Main plugin` line of a Config names
 */
export const resolveMainPlugin = (configKey: string) => {
  const plugins = PLUGINS_BY_CONFIG_KEY.get(configKey) || [];
  // A Config served by several plugins says which of them is the main one in the packages
  // metadata, since a manifest knows nothing about plugins
  const mainPlugins = plugins.filter(({meta}) => meta.isMainPlugin);

  if (plugins.length < 2) {
    return {
      plugin: plugins[0],
      error:
        mainPlugins.length > 0
          ? 'is served by a single plugin, whose `isMainPlugin` marker in `packages-meta.ts` is therefore redundant'
          : null,
    };
  }

  return mainPlugins.length === 1
    ? {plugin: mainPlugins[0], error: null}
    : {
        plugin: undefined,
        error: `is served by ${plugins.length} plugins, exactly one of which must be marked with \`isMainPlugin\` in \`packages-meta.ts\` (${mainPlugins.length} currently marked)`,
      };
};

const renderMainPluginLines = (configKey: string) => {
  const {plugin} = resolveMainPlugin(configKey);
  if (!plugin?.packageName) {
    return [];
  }

  const {pluginDocsUrl} = plugin.meta;
  const docs =
    typeof pluginDocsUrl === 'string' ? {label: 'docs', url: pluginDocsUrl} : pluginDocsUrl;
  return [
    '',
    `🧩 Main plugin: ${npmxLink(plugin.packageName)}`,
    ...(docs ? [`([${docs.label}](${docs.url}))`] : []),
  ];
};

const renderJsDoc = (lines: readonly string[], indent: string) =>
  [
    `${indent}/**`,
    ...lines.map((line) => `${indent} *${line ? ` ${line}` : ''}`),
    `${indent} */`,
  ].join('\n');

const CONFIG_KEY_REGEX = /^[a-z][\dA-Za-z]*$/;

const CONFIG_REFERENCE_PROPERTIES = ['after', 'needs'] as const;

const topologicallySort = <Item>(
  items: readonly Item[],
  getKey: (item: Item) => string,
  getDependencies: (item: Item) => readonly string[],
) => {
  const itemsByKey = keyedBy(items, getKey);
  const visited = new Set<string>();
  const inProgress = new Set<string>();
  const cycles: (readonly string[])[] = [];
  const sorted: Item[] = [];

  const visit = (key: string, trail: readonly string[]) => {
    if (visited.has(key)) {
      return;
    }

    if (inProgress.has(key)) {
      cycles.push([...trail.slice(trail.indexOf(key)), key]);
      return;
    }

    const item = itemsByKey.get(key);
    if (!item) {
      return;
    }

    inProgress.add(key);
    getDependencies(item).forEach((dependencyKey) => {
      visit(dependencyKey, [...trail, key]);
    });
    inProgress.delete(key);
    visited.add(key);
    sorted.push(item);
  };

  items.forEach((item) => {
    visit(getKey(item), []);
  });

  return {sorted, cycles};
};

const isConfigInMiscGroup = ({enabledBy}: DiscoveredConfig['manifest']) =>
  typeof enabledBy === 'object' && 'group' in enabledBy;

const validate = (
  configs: readonly DiscoveredConfig[],
  {documentedMiscGroupConfigs}: {documentedMiscGroupConfigs: readonly string[]},
) => {
  const errors: string[] = [];
  const report = (key: string, message: string) => {
    errors.push(`\`${key}\`: ${message}`);
  };

  const knownKeys = new Set(configs.map(({key}) => key));
  const keysExposingResults = new Set(
    configs.filter(({resultInterfaceName}) => resultInterfaceName).map(({key}) => key),
  );
  const seenKeys = new Set<string>();
  const optionsInterfaceOwners = new Map<string, string>();

  configs.forEach((config) => {
    const {key, manifest, optionsInterfaceName} = config;

    if (!CONFIG_KEY_REGEX.test(key)) {
      report(key, 'the key must be a non-empty camelCase identifier');
    }

    if (seenKeys.has(key)) {
      report(key, 'duplicate key (also declared in another module)');
    }

    seenKeys.add(key);

    const optionsInterfaceId = `${config.optionsInterfaceFilePath}#${optionsInterfaceName}`;
    const previousOwner = optionsInterfaceOwners.get(optionsInterfaceId);
    if (previousOwner) {
      report(
        key,
        `options interface \`${optionsInterfaceName}\` is already used by the \`${previousOwner}\` Config`,
      );
    }

    optionsInterfaceOwners.set(optionsInterfaceId, key);

    // The generated `UnConfigs` entry references the interface as `import('<module>').<name>`
    if (config.optionsInterfaceFilePath !== config.filePath) {
      report(
        key,
        `options interface \`${optionsInterfaceName}\` must be declared in the Config module itself`,
      );
    }

    if (!config.isOptionsInterfaceExported) {
      report(key, `options interface \`${optionsInterfaceName}\` must be exported`);
    }

    if (config.prose.length === 0) {
      report(
        key,
        `options interface \`${optionsInterfaceName}\` must have a doc comment describing the Config`,
      );
    }

    if (config.prose.some((line) => line.startsWith('@default'))) {
      report(key, 'the `@default` tag is generated, please remove it and use `enabledBy` instead');
    }

    if (config.prose.some((line) => line.startsWith('⚙️ Sub config'))) {
      report(key, 'the `⚙️ Sub config(s)` line is generated, please remove it');
    }

    if (config.prose.some((line) => line.startsWith('🧩 Main plugin'))) {
      report(key, 'the `🧩 Main plugin` line is generated, please remove it');
    }

    const mainPluginError = resolveMainPlugin(key).error;
    if (mainPluginError) {
      report(key, mainPluginError);
    }

    if (manifest.requires && manifest.enabledBy == null) {
      report(key, '`requires` is only meaningful together with an explicit `enabledBy`');
    }

    if (
      config.manifestProperties?.length === 1 &&
      config.manifestProperties[0] === 'enabledBy' &&
      typeof manifest.enabledBy === 'boolean'
    ) {
      report(
        key,
        `the manifest only sets \`enabledBy\`, please pass \`${manifest.enabledBy}\` as the second \`defineUnConfig\` argument instead`,
      );
    }

    if (manifest.phase != null && !CONFIG_PHASES.includes(manifest.phase)) {
      report(key, `unknown phase \`${manifest.phase}\``);
    }

    if (typeof manifest.enabledBy === 'object') {
      const {text: conditionText, textAddendum} = manifest.enabledBy;
      if (conditionText != null && textAddendum != null) {
        report(
          key,
          '`enabledBy.text` replaces the generated text and `enabledBy.textAddendum` appends to it, please keep only one',
        );
      }

      if (conditionText === deriveEnabledByCondition(manifest.enabledBy)) {
        report(key, '`enabledBy.text` repeats the generated text, please remove it');
      }

      if (textAddendum?.trim().length === 0) {
        report(key, '`enabledBy.textAddendum` adds nothing, please remove it');
      }
    }

    if (
      typeof manifest.enabledBy === 'object' &&
      'configDisabled' in manifest.enabledBy &&
      !knownKeys.has(manifest.enabledBy.configDisabled)
    ) {
      report(
        key,
        `\`enabledBy.configDisabled\` names an unknown Config \`${manifest.enabledBy.configDisabled}\``,
      );
    }

    if (manifest.requires && !config.isRequiredPluginKnown) {
      report(
        key,
        `\`requires.pluginLoadable\` names an unknown plugin \`${manifest.requires.pluginLoadable}\``,
      );
    }

    CONFIG_REFERENCE_PROPERTIES.forEach((property) => {
      const referencedKeys = manifest[property] || [];
      const seenReferences = new Set<string>();
      referencedKeys.forEach((referencedKey) => {
        if (!knownKeys.has(referencedKey)) {
          report(key, `\`${property}\` names an unknown Config \`${referencedKey}\``);
        }

        if (referencedKey === key) {
          report(key, `\`${property}\` must not name the Config itself`);
        }

        if (seenReferences.has(referencedKey)) {
          report(key, `\`${property}\` lists \`${referencedKey}\` more than once`);
        }

        seenReferences.add(referencedKey);
      });
    });

    (manifest.needs || []).forEach((neededKey) => {
      if (knownKeys.has(neededKey) && !keysExposingResults.has(neededKey)) {
        report(key, `\`needs\` names \`${neededKey}\`, which does not export a result interface`);
      }
    });
  });

  const phaseIndexByKey = new Map(
    configs.map(({key, manifest}) => [key, CONFIG_PHASES.indexOf(manifest.phase || 'default')]),
  );
  configs.forEach(({key, manifest}) => {
    (manifest.after || []).forEach((afterKey) => {
      const ownPhase = phaseIndexByKey.get(key);
      const afterPhase = phaseIndexByKey.get(afterKey);
      if (ownPhase != null && afterPhase != null && ownPhase < afterPhase) {
        report(
          key,
          `\`after\` names \`${afterKey}\`, which belongs to a later phase (\`${manifest.phase || 'default'}\` < \`${configs.find((item) => item.key === afterKey)?.manifest.phase || 'default'}\`)`,
        );
      }
    });
  });

  const documentedMiscGroup = new Set(documentedMiscGroupConfigs);
  const actualMiscGroup = new Set(
    configs.filter(({manifest}) => isConfigInMiscGroup(manifest)).map(({key}) => key),
  );
  actualMiscGroup.difference(documentedMiscGroup).forEach((key) => {
    report(key, 'is in the misc group but is not listed in the `defaultConfigsStatus` option docs');
  });
  documentedMiscGroup.difference(actualMiscGroup).forEach((key) => {
    report(key, 'is listed in the `defaultConfigsStatus` option docs but is not in the misc group');
  });

  CONFIG_REFERENCE_PROPERTIES.forEach((property) => {
    const {cycles} = topologicallySort(
      configs,
      ({key}) => key,
      ({manifest}) => manifest[property] || [],
    );
    cycles.forEach((cycle) => {
      errors.push(`\`${property}\` cycle detected: ${cycle.join(' → ')}`);
    });
  });

  return errors;
};

/**
 * Configs are laid out band by band, in the order the cascade layout lists them: inside a phase,
 * `after` edges decide the order and everything else is sorted by key.
 * The anchors belong to no phase, and so are emitted on the phase boundaries the layout puts them
 * on
 */
const resolveCascadeOrder = (configs: readonly DiscoveredConfig[]) => {
  const byKey = configs.toSorted((a, b) => a.key.localeCompare(b.key));

  return CASCADE_LAYOUT.flatMap((entry) => {
    if (isCascadeAnchor(entry)) {
      return entry;
    }

    const configsInPhase = byKey.filter(({manifest}) => (manifest.phase || 'default') === entry);
    const keysInPhase = new Set(configsInPhase.map(({key}) => key));
    return topologicallySort(
      configsInPhase,
      ({key}) => key,
      ({manifest}) => (manifest.after || []).filter((afterKey) => keysInPhase.has(afterKey)),
    ).sorted.map(({key}) => key);
  });
};

const renderDefaultTag = (enabledBy: ConfigEnabledBy = true) => {
  const overrides = typeof enabledBy === 'boolean' ? null : enabledBy;
  // A conditional Config without an explicit default is enabled when its condition holds
  const isEnabledByDefault =
    typeof enabledBy === 'boolean' ? enabledBy : !('default' in enabledBy) || enabledBy.default;
  const condition = arrayWithoutFalsy([
    overrides?.text || deriveEnabledByCondition(enabledBy),
    overrides?.textAddendum,
  ]).join(' ');
  return `@default ${isEnabledByDefault}${condition ? ` // if ${condition}` : ''}`;
};

const renderIndexDts = (configs: readonly DiscoveredConfig[], allConfigKeys: readonly string[]) => {
  const properties = configs.map(
    ({key, manifest, optionsInterfaceName, modulePath, prose, subConfigs}) => {
      const subConfigsLine =
        subConfigs.length > 0
          ? [
              '',
              `⚙️ Sub ${pluralize(subConfigs.length, 'config')}: ${subConfigs.map((name) => `\`${name}\``).join(', ')}`,
            ]
          : [];
      return `${renderJsDoc([...prose, ...renderMainPluginLines(key), ...subConfigsLine, renderDefaultTag(manifest.enabledBy)], '  ')}
  ${key}: import('${modulePath}').${optionsInterfaceName}<ExtraPlugins>;`;
    },
  );

  const configResultLines = configs
    .filter(({resultInterfaceName}) => resultInterfaceName)
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(
      ({key, modulePath, resultInterfaceName}) =>
        `  ${key}: import('${modulePath}').${resultInterfaceName} | null;`,
    );

  const configsSupportingArrays = configs
    .filter(({manifest}) => manifest.supportsMultipleConfigs)
    .map(({key}) => `'${key}'`);

  return `import type {ExtraPluginsType} from '../config-un/shared';

export type ConfigKey =
${allConfigKeys.map((key) => `  | '${key}'`).join('\n')};

/**
 * Configs already owning a manifest
 */
export type ManifestConfigKey =${configs.length > 0 ? `\n${configs.map(({key}) => `  | '${key}'`).join('\n')}` : ' never'};

/**
 * Configs the user may configure several times by passing an array of options
 */
export type UnConfigsSupportingArraysGenerated =${configsSupportingArrays.length > 0 ? `\n${configsSupportingArrays.map((key) => `  | ${key}`).join('\n')}` : ' never'};

/**
 * What every Config that is read by another Config makes available to it.
 * \`null\` means the Config was disabled
 */
export interface UnConfigResults {
${configResultLines.join('\n') || `${' '.repeat(2)}// no Config results yet`}
}

export interface UnConfigsGenerated<ExtraPlugins extends ExtraPluginsType = never> {
${properties.join('\n\n')}
}
`;
};

const STATIC_MANIFEST_PROPERTIES = [
  'enabledBy',
  'requires',
  'phase',
  'after',
  'needs',
  'supportsMultipleConfigs',
] as const;

const renderManifests = (configs: readonly DiscoveredConfig[], cascadeOrder: readonly string[]) => {
  const miscGroupConfigs = configs
    .filter(({manifest}) => isConfigInMiscGroup(manifest))
    .map(({key}) => key);

  const serializeStaticFacts = ({manifest}: DiscoveredConfig) =>
    STATIC_MANIFEST_PROPERTIES.flatMap((property) =>
      manifest[property] == null ? [] : `    ${property}: ${JSON.stringify(manifest[property])},`,
    ).join('\n');

  // We explicitly map the config import to the default export, because otherwise knip
  // would count every export of a module as used
  return `import type {
  CascadeAnchor,
  ConfigModuleLoader,
  SubConfigOptionsTree,
} from '../config-un/define-config';
import type {ConfigKey} from './index.gen';

export const CONFIG_MANIFESTS: Readonly<Partial<Record<ConfigKey, ConfigModuleLoader>>> = {
${configs
  .map(
    (config) => `  ${config.key}: {
${serializeStaticFacts(config)}
    load: () => import('${config.modulePath}').then(({default: manifest}) => manifest),
  },`,
  )
  .join('\n')}
};

/**
 * The Sub-config options of every Config having any
 */
export const SUB_CONFIG_OPTIONS: Readonly<Partial<Record<ConfigKey, SubConfigOptionsTree>>> = {
${configs
  .filter(({subConfigOptions}) => Object.keys(subConfigOptions).length > 0)
  .map(({key, subConfigOptions}) => `  ${key}: ${JSON.stringify(subConfigOptions)},`)
  .join('\n')}
};

/**
 * Configs enabled by \`defaultConfigsStatus: 'misc-enabled'\`
 */
export const MISC_GROUP_CONFIGS: readonly ConfigKey[] = [
${miscGroupConfigs.map((key) => `  '${key}',`).join('\n')}
];

/**
 * Resolved cascade order: every Config, plus the anchors marking the places held by the cascade
 * entries that are not Configs
 */
export const CONFIG_ORDER: readonly (CascadeAnchor | ConfigKey)[] = [
${cascadeOrder.map((entry) => `  '${entry}',`).join('\n')}
];
`;
};

const CONFIGS_DIRECTORY = path.join(import.meta.dirname, '../../../src/configs');

const generateConfigArtifacts = async () => {
  const {
    documentedMiscGroupConfigs,
    discovery: {configs, errors: discoveryErrors},
  } = await allKeyed({
    documentedMiscGroupConfigs: readDocumentedMiscGroupConfigs(),
    discovery: discoverConfigs(),
  });

  const errors = [...discoveryErrors, ...validate(configs, {documentedMiscGroupConfigs})];
  invariant(
    errors.length === 0,
    `Invalid Config manifests:\n${errors.map((error) => `- ${error}`).join('\n')}`,
  );

  const cascadeOrder = resolveCascadeOrder(configs);
  const configsByKey = keyedBy(configs, (config) => config.key);
  const orderedConfigs = cascadeOrder
    .map((key) => configsByKey.get(key))
    .filter((config) => config != null);

  const allConfigKeys = configs.map(({key}) => key).sort();

  return {
    indexDtsCode: renderIndexDts(configs, allConfigKeys),
    manifestsCode: renderManifests(orderedConfigs, cascadeOrder),
    configsCount: orderedConfigs.length,
  };
};

export const writeConfigArtifacts = async (format: (code: string) => Promise<string>) => {
  const {indexDtsCode, manifestsCode, configsCount} = await generateConfigArtifacts();

  await Promise.all([
    format(indexDtsCode).then((code) =>
      fs.writeFile(path.join(CONFIGS_DIRECTORY, 'index.gen.d.ts'), code),
    ),
    format(manifestsCode).then((code) =>
      fs.writeFile(path.join(CONFIGS_DIRECTORY, 'manifests.gen.ts'), code),
    ),
  ]);

  return {configsCount};
};
