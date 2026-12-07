import consola from 'consola';
import ourPackageJson from '../package.json' with {type: 'json'};
import {eslintConfigInternal} from '../src/config-un/config-eslint';
import {CONFIG_MANIFESTS, MISC_GROUP_CONFIGS} from '../src/configs/manifests.gen';
import {
  arrayPartition,
  arrayWithoutFalsy,
  arrayify,
  pluralize,
  styleConfigName,
  stylePackageName,
} from '../src/utils';
import {ALWAYS_BUNDLED_DEPENDENCIES} from '../tsdown.config';
import {generateAngularPluginsWithOldRules} from './shared';
import {CONFIGS_META, PACKAGES_META} from './shared/packages-meta';
import {PANDACSS_PLUGIN_OPTIONS} from './shared/pandacss';

const {plugin: pluginAngular, pluginTemplate: pluginAngularTemplate} =
  await generateAngularPluginsWithOldRules();

const {errors} = await eslintConfigInternal(
  {
    loadPluginsOnDemand: false,
    plugins: {
      angular: {plugin: pluginAngular},
      'angular-template': {plugin: pluginAngularTemplate},
      pandacss: PANDACSS_PLUGIN_OPTIONS,
    },
    configs: {
      // Ensure all rules are enabled
      es: {
        ecmaVersion: 5,
        ecmaFeatures: {5: {default: false}},
      },
    },
  },
  {testMode: true},
);

const packagesToMoveToDirectDependencies = Array.from(
  Map.groupBy(
    MISC_GROUP_CONFIGS.flatMap((config) => {
      const configPackages = CONFIGS_META[config]?.packages || [];
      return configPackages
        .map((packageName) =>
          packageName in ourPackageJson.dependencies ||
          // Inlined packages ship with our code, just like direct dependencies
          ALWAYS_BUNDLED_DEPENDENCIES.includes(packageName) ||
          PACKAGES_META[packageName]?.optionalPeerDependencyReason != null
            ? null
            : {config, packageName},
        )
        .filter((value) => value != null);
    }),
    (item) => item.packageName,
  ),
  ([packageName, configsInfo]) => ({packageName, configs: configsInfo.map(({config}) => config)}),
);

if (packagesToMoveToDirectDependencies.length > 0) {
  errors.push({
    severity: 'error',
    message: [
      'The following packages should be moved to direct dependencies because they are used in configs from the `misc-enabled` group, or their plugin metadata should explain why they stay optional peer dependencies:',
      ...packagesToMoveToDirectDependencies.map(
        ({packageName, configs}) =>
          `\n- ${stylePackageName(packageName)} (used in ${pluralize(configs.length, 'config')}: ${configs.map((config) => styleConfigName(config)).join(', ')})`,
      ),
    ],
  });
}

const packagesWithNeedlessOptionalPeerDependencyReason = Object.keys(PACKAGES_META).filter(
  (packageName) =>
    PACKAGES_META[packageName]?.optionalPeerDependencyReason != null &&
    packageName in ourPackageJson.dependencies,
);

if (packagesWithNeedlessOptionalPeerDependencyReason.length > 0) {
  errors.push({
    severity: 'error',
    message: [
      'The following packages needlessly explain why they are optional peer dependencies as they are direct dependencies:',
      ...packagesWithNeedlessOptionalPeerDependencyReason.map(
        (packageName) => `\n- ${stylePackageName(packageName)}`,
      ),
    ],
  });
}

const directDependenciesServingOnlyDisabledConfigs = Object.entries(PACKAGES_META).flatMap(
  ([packageName, {configs, directDependencyReason}]) => {
    if (!(packageName in ourPackageJson.dependencies) || configs.length === 0) {
      return [];
    }

    const doesServeOnlyDisabledConfigs = configs.every(
      (config) => CONFIG_MANIFESTS[config]?.enabledBy === false,
    );
    return doesServeOnlyDisabledConfigs === (directDependencyReason != null)
      ? []
      : {packageName, configs, isReasonNeedless: !doesServeOnlyDisabledConfigs};
  },
);

const [packagesWithNeedlessDirectDependencyReason, packagesToMoveToOptionalPeerDependencies] =
  arrayPartition(
    directDependenciesServingOnlyDisabledConfigs,
    ({isReasonNeedless}) => isReasonNeedless,
  );
if (packagesToMoveToOptionalPeerDependencies.length > 0) {
  errors.push({
    severity: 'error',
    message: [
      'The following packages should be moved to optional peer dependencies because every config they serve is disabled by default, or their plugin metadata should explain why they stay direct dependencies:',
      ...packagesToMoveToOptionalPeerDependencies.map(
        ({packageName, configs}) =>
          `\n- ${stylePackageName(packageName)} (used in ${pluralize(configs.length, 'config')}: ${configs.map((config) => styleConfigName(config)).join(', ')})`,
      ),
    ],
  });
}

if (packagesWithNeedlessDirectDependencyReason.length > 0) {
  errors.push({
    severity: 'error',
    message: [
      'The following packages needlessly explain why they stay direct dependencies as some config they serve is enabled by default:',
      ...packagesWithNeedlessDirectDependencyReason.map(
        ({packageName, configs}) =>
          `\n- ${stylePackageName(packageName)} (used in ${pluralize(configs.length, 'config')}: ${configs.map((config) => styleConfigName(config)).join(', ')})`,
      ),
    ],
  });
}

const logger = consola.withTag('config-checker');

let errorsCount = 0;
let warningsCount = 0;
errors.forEach(({severity, message}) => {
  const isError = severity === 'error';
  isError ? (errorsCount += 1) : (warningsCount += 1);
  logger[isError ? 'error' : 'warn'](
    // @ts-expect-error This will work
    ...arrayify(message),
  );
});

if (errorsCount + warningsCount > 0) {
  logger[errorsCount > 0 ? 'fatal' : 'error'](
    `Test failed with ${arrayWithoutFalsy([errorsCount > 0 && `${errorsCount} ${pluralize(errorsCount, 'error')}`, warningsCount > 0 && `${warningsCount} ${pluralize(warningsCount, 'warning')}`]).join(' and ')}`,
  );
}

process.exit(errorsCount > 0 ? 1 : 0);
