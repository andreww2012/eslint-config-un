import {allKeyed} from 'utilery';
import {castTsEslintTypedPlugin} from '../../src/loaders/plugins';
import {interopDefault} from '../../src/utils';

// Both take over the process when their prerequisites are missing, which kills the probe
export const PLUGINS_BREAKING_THE_PROBE: ReadonlySet<string> = new Set([
  'file-progress',
  'import-integrity',
]);

export const generateAngularPluginsWithOldRules = async () => {
  const {
    angularEslintPlugin,
    angularTemplateEslintPlugin,
    angularTemplateEslintPlugin15,
    angularTemplateEslintPlugin17,
    angularEslintPlugin18,
  } = await allKeyed({
    angularEslintPlugin: interopDefault(import('@angular-eslint/eslint-plugin')),
    angularTemplateEslintPlugin: interopDefault(import('@angular-eslint/eslint-plugin-template')),
    angularTemplateEslintPlugin15: interopDefault(import('angular-eslint-plugin-template15')),
    // `angular-eslint-plugin-template17` bundles `@typescript-eslint/utils` which extends
    // `LegacyESLint` from `eslint/use-at-your-own-risk`, which ESLint 10 removed
    angularTemplateEslintPlugin17: interopDefault(import('angular-eslint-plugin-template17')).catch(
      () => null,
    ),
    angularEslintPlugin18: interopDefault(import('angular-eslint-plugin18')),
  });

  const plugin = castTsEslintTypedPlugin({
    ...angularEslintPlugin,
    rules: {
      ...angularEslintPlugin18.rules,
      ...angularEslintPlugin.rules,
    },
  });

  const pluginTemplate = castTsEslintTypedPlugin({
    ...angularTemplateEslintPlugin,
    rules: {
      ...angularTemplateEslintPlugin15.rules,
      ...angularTemplateEslintPlugin17?.rules,
      ...angularTemplateEslintPlugin.rules,
    },
  });

  return {
    plugin,
    pluginTemplate,
  };
};
