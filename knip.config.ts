import fs from 'node:fs';
import path from 'node:path';
import type {KnipConfig} from 'knip';

const config: KnipConfig = {
  ignore: [
    'test/**/fixtures/**',
    // Since v6.30.0, it reports unresolved imports in the `dist` directory for some reason
    ...(fs.existsSync(path.join(import.meta.dirname, 'dist')) ? ['dist/**'] : []),
  ],
  workspaces: {
    '.': {
      entry: [
        '.ncurc.js', // cspell:disable-line
        '.puppeteerrc.js', // cspell:disable-line
        // Gitignored, so not discovered on their own, and they are what references every Config
        // module
        'src/configs/index.gen.d.ts',
        'src/configs/manifests.gen.ts',
        // Read by the prep script through a dynamic import, never statically
        'src/plugins/*.ts',
      ],
      ignoreDependencies: [
        'lychee-config-nick2bad4u',
        // The `format/dprint` rule loads it by name, which tests pass in its options
        '@dprint/markdown',
        // Only exists when Yarn PnP runs the code
        'pnpapi', // cspell:disable-line
      ],
      vitest: {
        config: ['vitest.config.ts', 'vitest.e2e.config.ts'],
      },
    },
    website: {
      entry: [
        // Imported by the catalog pages, which the generator writes
        'src/components/catalog-filter.astro',
        // Loaded by the `src` of a `<script>` tag
        'src/components/catalog-filter-script.ts',
        'src/components/choice-toggle-script.ts',
        'src/components/rules-filter.ts',
        'src/components/show-more-lists.ts',
        'src/components/sticky-table-headers.ts',
        'src/components/type-popups.ts',
        'src/components/configs-list-script.ts',
      ],
      // Astro loads their files by the paths in its config
      ignoreDependencies: ['@fontsource-variable/dm-sans', '@fontsource-variable/google-sans-code'],
    },
  },
  tags: ['-knipignore'],
  treatConfigHintsAsErrors: true,
  cycles: {
    allow: [
      ['src/utils.ts', 'src/utils/array-or-boolean-record.ts'],
      ['src/utils.ts', 'src/utils/assign-defaults.ts'],
    ],
  },
};

export default config;
