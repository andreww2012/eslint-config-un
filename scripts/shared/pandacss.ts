import path from 'node:path';
import type {PandacssPluginSettings} from '../../src/configs/pandacss';

/**
 * Options of the `pandacss` plugin that point it to the Panda config of the test fixtures
 */
// The plugin cannot be loaded without a Panda config, and this repository has none of its own
export const PANDACSS_PLUGIN_OPTIONS: Readonly<{settings: PandacssPluginSettings}> = {
  settings: {
    configPath: path.join(
      import.meta.dirname,
      '../../test/configs/pandacss/fixtures/panda.config.ts',
    ),
  },
};
