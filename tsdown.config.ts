import path from 'node:path';
import {type UserConfig, defineConfig} from 'tsdown';

// Their own dependencies get inlined as well, unless we also declare them in `dependencies`
export const ALWAYS_BUNDLED_DEPENDENCIES: readonly string[] = [
  'import-meta-resolve', // Patched
  'remeda', // Inlined to avoid always considered installed
  '@eslint/compat', // Patched
  'eslint-plugin-file-progress', // Patched
  'eslint-plugin-arrow-return-style-x', // Its `@typescript-eslint/utils` dependency is overridden to work with ESLint 10 by the one we declare, so it's not loaded twice with typescript-eslint's
  '@eslint-community/eslint-plugin-eslint-comments', // Inlined code gets a `require` with `cache`, which Yarn PnP doesn't provide: https://github.com/eslint-community/eslint-plugin-eslint-comments/issues/322
  'stylelint-config-clean-order', // Patched; only its property list is used, while the package requires `stylelint` as a peer
  'stylelint-config-recess-order', // Only its property list is used, while the package requires `stylelint` as a peer
  'utilery', // Its entrypoints load every utility, while we only use a few
];

// Inlined plugins spawn these by file path, so they're never part of the main module graph
const INLINED_PLUGIN_WORKERS: readonly string[] = [
  'eslint-plugin-arrow-return-style-x/dist/workers/prettier-worker.mjs',
];

const MJS_EXTENSION_REGEXP = /\.mjs$/;

export default defineConfig([
  {
    entry: ['src/index.ts', 'src/snippets.ts', 'src/globs.ts'],
    unbundle: true,
    dts: {
      // With `allowJs`, a package resolved to a JS file is treated as a source whose declarations
      // sit next to it, which fails for packages typed elsewhere (like `@types/*`). We have no JS
      // sources anyway
      // TODO remove once https://github.com/sxzz/rolldown-plugin-dts/issues/348 is fixed
      emitJs: false,
    },
    deps: {
      neverBundle: ['nuxt/kit'],
      alwaysBundle: [
        new RegExp(String.raw`^(?:${ALWAYS_BUNDLED_DEPENDENCIES.join('|')})(?:\/.+)?$`),
      ],
      // Types of packages we don't declare get inlined, except CommonJS ones, which is why
      // `browserslist` is an optional peer dependency
      dts: {
        // `is-immutable-type` imports `typescript` types, which
        // `rolldown-plugin-dts` cannot bundle as `typescript` ships CJS `.d.ts`.
        // But types we actually consume don't reference `typescript`, so keeping
        // it external drops the warning without leaking the import into our output
        neverBundle: [
          'typescript',
          // CommonJS as well, imported by the types of Jest packages that `jest` config options use
          'chalk',
          'stack-utils',
          'yargs',
          'yargs-parser',
        ],
      },
    },
    checks: {
      bundlerTimings: false,
    },
  },
  // Spawned by file path, so it's never part of the main module graph
  {
    entry: {'plugin-format/worker': 'src/plugin-format/worker.ts'},
    format: 'esm',
    dts: false,
    deps: {
      // Formatting uses the user's formatters
      neverBundle: ['prettier', 'oxfmt', '@dprint/formatter'],
    },
    checks: {
      bundlerTimings: false,
    },
  },
  // Built one by one, so each worker is a single file with its dependencies inlined
  ...INLINED_PLUGIN_WORKERS.map((workerPath): UserConfig => ({
    entry: {
      [path.join('node_modules', workerPath.replace(MJS_EXTENSION_REGEXP, ''))]: path.join(
        'node_modules',
        workerPath,
      ),
    },
    format: 'esm',
    dts: false,
    deps: {
      // Formatting uses the user's Prettier
      neverBundle: ['prettier'],
    },
    checks: {
      bundlerTimings: false,
    },
  })),
]);
