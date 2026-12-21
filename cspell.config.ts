import {cspellConfig} from '@andreww2012/cspell-config';

export default cspellConfig({
  cwd: import.meta.dirname,
  ignorePaths: [
    'test/**/*',
    '**/*.svg',
    'data/eslint-plugins-db.json',
    '.all-contributorsrc',
    '.changeset/*.json',
    '.agents/guidelines.md',
    'CHANGELOG.md',
  ],
  words: {
    names: [
      'awscdk',
      'devdeps',
      'qwik',
      'sonarjs',
      'klona',
      'nuxt',
      'vuejs',
      'unplugin',
      'jsdocs',
      'libxmljs',
      'kramed',
      'signale',
      'opensearchservice',
      'commonmark',
      'shiki',
      'shikijs',
      'defu',
      'turborepo',
      'marko',
      'momo', // The font of the titles on the site, Momo Trust Display
      'momoa',
      'intlify',
      'csstree',
      'smarttools',
      'destr',
      'unocss',
      'unhead',
      'attw',
      'tsgo',
      'tsrs',
      'tinyexec',
      'cleye',
      'utilery',
      'verkit',
      'knip',
      'tsdown',
      'yuku',
      'commitlint',
      'vitest',
      'formatjs',
      'messageformat',
      'obug',
      'darraghor',
      'oxfmt',
      'satteri', // Astro's Markdown processor
      'twoslash', // Type information in code samples
      'workerd', // Cloudflare's runtime
      'splattributes', // Ember
      'tsrx',
      'npmx',
      'gypfile', // `package.json` field
      'libc', // `package.json` field
      'oxlint',
      'TSES', // `TSESTree` type from `@typescript-eslint/types`
      'humanwhocodes',
      'scsstree',
      'safeql',
      'solidjs',
      'danielx', // `@danielx/civet`
      'cssicorn',
      'soml',
      'lycheeverse',
      'rambda',
      'mmd', // Mermaid file extension, `@mmd-toolkit/eslint-plugin`
      'pandacss',
      'lingui',
      'tolgee',
      'typesafe', // `typesafe-i18n`
      'valtio',
      'vike',
      'neondatabase', // `@neondatabase/serverless`
      'pglite', // `@electric-sql/pglite`
      'antebudimir', // `@antebudimir/eslint-plugin-vanilla-extract`
      'tsgolint', // `oxlint-tsgolint`
      'tarjan', // Tarjan's algorithm
      'fiori', // SAP Fiori
      'sapui', // SAPUI5
      'hana', // SAP S/4HANA
    ],
    terms: [
      'arrayify',
      'renamer',
      'nonconstructor',
      'nonoctal',
      'nonportable',
      'thenables',
      'callees',
      'pseudorandomness',
      'httponly',
      'lookarounds',
      'chunkname',
      'namepaths',
      'lockfiles',
      'worklet',
      'nums',
      'textnodes',
      'multilines',
      'greppability',
      'codemod',
      'worktrees',
      'networkidle',
      'noopener',
      'unitless',
      'extglob',
      'extglobs',
    ],
    misc: [
      'multicol',
      'subgrid',
      'bgsound',
      'noembed',
      'scopedslots',
      'setstate',
      'ctsx',
      'cjsx',
      'mtsx',
      'mjsx',
      'rrggbb',
      'ngsrc',
      'ngmodule',
      'andreww',
      'innerhtml',
      'labelledby',
      'activedescendant',
      'proptypes',
      'knipignore',
      'asyncdispose',
      'matchall',
      'typegen',
      'viewbox',
      'lychee',
      'smol',
      'sessionstorage',
      'jquerysap', // `jQuery.sap` namespace of SAPUI5
      'basemastercontroller',
      'autowait', // `autoWait` option of OPA5, the SAPUI5 test framework
    ],
    englishLike: [
      'uncategorized',
      'mischeck',
      'unthrown',
      'promisable',
      'requirable',
      'rethrowing',
      'dedented',
      'curlies',
      'unsanitized',
      'dont',
      'uncapitalize', // TS utility type
      'dups',
      'strikethrough',
      'unexpressible',
      'cooldown',
    ],
  },
  overrides: [
    {
      // Rule names come from the plugins, and the metadata generator rejects unknown ones
      filename: 'src/plugins/*.ts',
      ignoreRegExpList: [String.raw`/^\s*(?:'[\w@/-]+'|\w+)(?=:)/gm`],
    },
  ],
});
