import type {CSSLanguageOptions} from '@eslint/css';
import type {MarkdownLanguageOptions} from '@eslint/markdown';
import type {ParserOptions as HtmlEslintParserOptions} from '@html-eslint/parser';
import {
  GLOB_ASTRO,
  GLOB_CIVET,
  GLOB_CSS,
  GLOB_EMBER_GLIMMER,
  GLOB_FIORI,
  GLOB_GRAPHQL,
  GLOB_HTM_HTML,
  GLOB_JSON,
  GLOB_JSON5,
  GLOB_JSONC,
  GLOB_MARKDOWN,
  GLOB_MDX,
  GLOB_MD_X_CODE_BLOCKS,
  GLOB_MERMAID,
  GLOB_RIPPLE,
  GLOB_SCSS,
  GLOB_SOML,
  GLOB_SQL,
  GLOB_SVELTE,
  GLOB_SVELTE_SCRIPT,
  GLOB_TOML,
  GLOB_TSRX,
  GLOB_TS_X,
  GLOB_VUE,
  GLOB_YML_YAML,
} from '../constants';
import type {EslintFlatConfigEntry} from '../eslint/eslint-types';
import {generateFlatConfigEntryName, resolvePluginPrefix} from '../eslint/eslint-utils';
import {
  type LoadablePackagePrefix,
  type PackageToLoadInfo,
  type ParserPrefix,
  type PluginPrefix,
  generatePackageToLoadProperty,
  packageToLoadSymbol,
} from '../loaders';
import type {ObjectValues} from '../types';
import {
  type MaybeReadonlyArray,
  arrayIsSubset,
  arrayUnion,
  arrayUnique,
  arrayify,
  isObject,
  mapGetOrInsert,
  objectKeysUnsafe,
} from '../utils';
import {doesConfigRequestTypeInformation, savePackagesToLoadFromConfig} from './config-utils';
import {generateDefaultCssLanguageOptions} from './css-syntax';
import {
  type PackageRequester,
  type UnConfigContext,
  intersectParentConfigFilesWithProvidedFiles,
} from './shared';

type ParsingMechanism =
  | {
      language: readonly [plugin: Exclude<PluginPrefix, ''>, languageName: string];
    }
  | {
      parser: ParserPrefix;
    }
  | {
      /**
       * A parser that ships inside a package we already load for other reasons
       */
      parserPackage: LoadablePackagePrefix;
    }
  | {
      /**
       * Compiles the files to code that the other languages then parse
       */
      processorPackage: LoadablePackagePrefix;
    };

export interface ParsingDialectDefinition {
  mechanism: ParsingMechanism;
  filesDefault: string[];

  /**
   * Files the dialect only parses when a Config requests them, as they need extra language options
   */
  filesOnRequest?: readonly string[];

  /**
   * How the dialect is parsed unless a Config or the `parsing` option says otherwise.
   * Cannot defer loading a package if the mechanism already does
   */
  // Only one deferred property fits in an object, so one of the two would be silently dropped
  languageOptionsDefault?: (context: UnConfigContext) => Record<string, unknown> | null;
}

// Checks that every default dialect is one of the language's own
const defineParsingLanguages = <
  Languages extends {
    [Key in keyof Languages]: {
      dialects: Record<string, ParsingDialectDefinition>;
      dialectDefault: keyof Languages[Key]['dialects'];
      lintedByOtherConfigs?: true | readonly (keyof Languages)[];
    };
  },
>(
  languages: Languages,
): Readonly<Languages> => languages;

/**
 * The single source of truth for how every supported custom file type may be parsed.
 *
 * ⚠️ Languages declaration order matters: it is also the order the resulting flat config entries
 * are emitted in (later entries, if all matched, win).
 * Hence the general rule for this list: the more opt-in a language is, the later it goes
 */
export const PARSING_LANGUAGES = defineParsingLanguages({
  // Must go first so that every framework whose files embed TypeScript can take the parsing over
  ts: {
    dialects: {
      ts: {
        mechanism: {parserPackage: 'typescriptEslintParser'},
        filesDefault: [GLOB_TS_X],
      },
    },
    dialectDefault: 'ts',
    lintedByOtherConfigs: true,
  },

  css: {
    dialects: {
      css: {
        mechanism: {language: ['css', 'css']},
        filesDefault: [GLOB_CSS],
        filesOnRequest: [GLOB_SCSS],
        languageOptionsDefault: generateDefaultCssLanguageOptions,
      },
    },
    dialectDefault: 'css',
  },

  jsonc: {
    dialects: {
      auto: {
        mechanism: {language: ['jsonc', 'x']},
        filesDefault: [GLOB_JSON, GLOB_JSONC, GLOB_JSON5],
      },
      json: {
        mechanism: {language: ['jsonc', 'json']},
        filesDefault: [GLOB_JSON],
      },
      jsonc: {
        mechanism: {language: ['jsonc', 'jsonc']},
        filesDefault: [GLOB_JSONC],
      },
      json5: {
        mechanism: {language: ['jsonc', 'json5']},
        filesDefault: [GLOB_JSON5],
      },
    },
    dialectDefault: 'auto',
  },

  json: {
    dialects: {
      json: {
        mechanism: {language: ['json', 'json']},
        filesDefault: [GLOB_JSON],
      },
      jsonc: {
        mechanism: {language: ['json', 'jsonc']},
        filesDefault: [GLOB_JSONC],
        languageOptionsDefault: () => ({allowTrailingCommas: true}),
      },
      json5: {
        mechanism: {language: ['json', 'json5']},
        filesDefault: [GLOB_JSON5],
      },
    },
    dialectDefault: 'json',
  },

  yaml: {
    dialects: {
      yaml: {
        mechanism: {language: ['yaml', 'yaml']},
        filesDefault: [GLOB_YML_YAML],
      },
    },
    dialectDefault: 'yaml',
  },

  toml: {
    dialects: {
      toml: {
        mechanism: {language: ['toml', 'toml']},
        filesDefault: [GLOB_TOML],
      },
    },
    dialectDefault: 'toml',
  },

  soml: {
    dialects: {
      soml: {
        mechanism: {language: ['soml', 'soml']},
        filesDefault: [GLOB_SOML],
      },
    },
    dialectDefault: 'soml',
  },

  mermaid: {
    dialects: {
      mermaid: {
        mechanism: {language: ['mermaid', 'mermaid']},
        filesDefault: [GLOB_MERMAID],
      },
    },
    dialectDefault: 'mermaid',
  },

  sql: {
    dialects: {
      postgresql: {
        mechanism: {parser: 'postgresql-eslint-parser'},
        filesDefault: [GLOB_SQL],
      },
    },
    dialectDefault: 'postgresql',
  },

  // Goes after the JSON languages, as the last language matching a file is the one that parses it,
  // and the manifest of the app is a JSON file
  fiori: {
    dialects: {
      fiori: {
        mechanism: {language: ['fiori-tools', 'fiori']},
        filesDefault: [GLOB_FIORI],
      },
    },
    dialectDefault: 'fiori',
    // The Configs linting JSON files can lint the manifest of the app too, because this language
    // parses it the same way as `@eslint/json`, which the rules of both JSON plugins support
    lintedByOtherConfigs: ['json', 'jsonc'],
  },

  markdown: {
    dialects: {
      commonmark: {
        mechanism: {language: ['markdown', 'commonmark']},
        filesDefault: [GLOB_MARKDOWN],
      },
      gfm: {
        mechanism: {language: ['markdown', 'gfm']},
        filesDefault: [GLOB_MARKDOWN],
      },
      extendedSyntax: {
        mechanism: {language: ['markdown-preferences', 'extended-syntax']},
        filesDefault: [GLOB_MARKDOWN],
      },
    },
    dialectDefault: 'gfm',
  },

  html: {
    dialects: {
      html: {
        mechanism: {parser: '@html-eslint/parser'},
        filesDefault: [GLOB_HTM_HTML],
      },
    },
    dialectDefault: 'html',
  },

  mdx: {
    dialects: {
      mdx: {
        mechanism: {parser: 'mdx-eslint-parser'},
        filesDefault: [GLOB_MDX],
      },
    },
    dialectDefault: 'mdx',
  },

  vue: {
    dialects: {
      vue: {
        mechanism: {parser: 'vue-eslint-parser'},
        filesDefault: [GLOB_VUE],
      },
    },
    dialectDefault: 'vue',
    lintedByOtherConfigs: true,
  },

  svelte: {
    dialects: {
      svelte: {
        mechanism: {parser: 'svelte-eslint-parser'},
        // The parser reads the runes modules too, unlike the rules
        filesDefault: [GLOB_SVELTE, GLOB_SVELTE_SCRIPT],
      },
    },
    dialectDefault: 'svelte',
    lintedByOtherConfigs: true,
  },

  astro: {
    dialects: {
      astro: {
        mechanism: {parser: 'astro-eslint-parser'},
        filesDefault: [GLOB_ASTRO],
      },
    },
    dialectDefault: 'astro',
    lintedByOtherConfigs: true,
  },

  graphql: {
    dialects: {
      graphql: {
        mechanism: {parser: 'graphql-eslint-parser'},
        filesDefault: [GLOB_GRAPHQL],
      },
    },
    dialectDefault: 'graphql',
  },

  ember: {
    dialects: {
      ember: {
        mechanism: {parser: 'ember-eslint-parser'},
        filesDefault: [GLOB_EMBER_GLIMMER],
        // ESLint doesn't pass `settings` to parsers, so the version goes in as a parser option
        // Without the explicit return type, the type of this object depends on the type of the root
        // options, which depends on it too, so TypeScript may resolve both to `any`
        languageOptionsDefault: (context): Record<string, unknown> | null => {
          const version = context.getPluginSettings('ember')?.version;
          return version == null ? null : {parserOptions: {emberSourceVersion: version}};
        },
      },
    },
    dialectDefault: 'ember',
    lintedByOtherConfigs: true,
  },

  tsrx: {
    dialects: {
      tsrx: {
        mechanism: {parser: '@tsrx/eslint-parser'},
        filesDefault: [GLOB_TSRX, GLOB_RIPPLE],
      },
    },
    dialectDefault: 'tsrx',
    lintedByOtherConfigs: true,
  },

  civet: {
    dialects: {
      ts: {
        mechanism: {processorPackage: 'civetTsProcessor'},
        filesDefault: [GLOB_CIVET],
      },
      js: {
        mechanism: {processorPackage: 'civetJsProcessor'},
        filesDefault: [GLOB_CIVET],
      },
    },
    dialectDefault: 'ts',
    lintedByOtherConfigs: true,
  },

  angularTemplate: {
    dialects: {
      angularTemplate: {
        mechanism: {parser: '@angular-eslint/template-parser'},
        filesDefault: [GLOB_HTM_HTML],
      },
    },
    dialectDefault: 'angularTemplate',
  },

  plain: {
    dialects: {
      plain: {
        mechanism: {parser: 'eslint-parser-plain'},
        filesDefault: [],
      },
    },
    dialectDefault: 'plain',
  },
});

export type ParsingLanguages = keyof typeof PARSING_LANGUAGES;

interface ParsingLanguageDefinition {
  dialects: Record<string, ParsingDialectDefinition>;
  dialectDefault: string;

  /**
   * Which other Configs lint the files of the language too:
   * - `true`: all of them, as rules written for JS work on the files;
   * - a list of languages (not a language with its dialect): only the Configs written for any of
   *   them, as their rules work on the files too.
   *   The rest ignore the files, but only while the language parses them.
   *   The language doesn't parse the files that the Config written for it ignores;
   * - not set: none of them, so they always ignore the files
   */
  lintedByOtherConfigs?: true | readonly ParsingLanguages[];
}

/**
 * The files a Config written for the language may lint, so it must not ignore them.
 * Without a dialect, any of them may be the one that ends up set up
 */
export const getLanguageFiles = (language: ParsingLanguages, dialect?: string) => {
  const {dialects}: ParsingLanguageDefinition = PARSING_LANGUAGES[language];
  return (dialect == null ? Object.values(dialects) : [dialects[dialect]]).flatMap(
    (dialectDefinition) =>
      dialectDefinition
        ? [...dialectDefinition.filesDefault, ...(dialectDefinition.filesOnRequest || [])]
        : [],
  );
};

/**
 * Every Config ignores these files unless it's written for their language or opts out
 */
export const GLOBS_IGNORED_UNLESS_PARSED: readonly string[] = arrayUnique(
  objectKeysUnsafe(PARSING_LANGUAGES).flatMap((language) => {
    const {lintedByOtherConfigs}: ParsingLanguageDefinition = PARSING_LANGUAGES[language];
    return lintedByOtherConfigs ? [] : getLanguageFiles(language);
  }),
);

/**
 * Returns the languages whose files a Config has to ignore, but only while these languages parse
 * them.
 * `languagesOfConfig` are the languages the rules of the Config work with
 */
export const getLanguagesIgnoredWhileParsed = (languagesOfConfig: ReadonlySet<ParsingLanguages>) =>
  objectKeysUnsafe(PARSING_LANGUAGES).filter((language) => {
    const {lintedByOtherConfigs}: ParsingLanguageDefinition = PARSING_LANGUAGES[language];
    return (
      typeof lintedByOtherConfigs === 'object' &&
      [language, ...lintedByOtherConfigs].every(
        (languageLinted) => !languagesOfConfig.has(languageLinted),
      )
    );
  });

/**
 * Returns the text that stands in the `ignores` of a Config for the files the language parses,
 * until their globs are known
 */
export const getParsedFilesPlaceholder = (language: ParsingLanguages) =>
  // The globs depend on the options of other Configs, which may not be created yet
  `<files parsed as ${language}>`;

/**
 * A Config declares which language its rules are written for, optionally pinning a dialect.
 * The bare key form means "whatever dialect this language resolves to"
 */
export type ParsingLanguagesWithDialects = ObjectValues<{
  [Key in ParsingLanguages]:
    | Key
    | readonly [language: Key, dialect: keyof (typeof PARSING_LANGUAGES)[Key]['dialects']];
}>;

interface ParsingLanguageCustomOptions {
  css: CSSLanguageOptions;
  html: {
    /**
     * [`@html-eslint/parser`](https://npmx.dev/@html-eslint/parser) parser options
     */
    parserOptions?: HtmlEslintParserOptions;
  };
  markdown: MarkdownLanguageOptions;
  yaml: {
    /**
     * [`yaml-eslint-parser`](https://npmx.dev/yaml-eslint-parser) parser options
     * @see https://ota-meshi.github.io/eslint-plugin-yml/user-guide#parser-options
     */
    parserOptions?: {
      /**
       * The YAML version the parser assumes when the document does not declare one
       * @see https://github.com/ota-meshi/yaml-eslint-parser#advanced-configuration
       */
      defaultYAMLVersion?: '1.1' | '1.2';
    };
  };
}

interface ParsingEntry<Key extends ParsingLanguages = ParsingLanguages> {
  /**
   * Files parsed with this language.
   *
   * Defaults to the union of the `files` of every enabled Config whose rules target this language,
   * which keeps the set of linted files exactly what the enabled Configs requested.
   * Providing it switches the entry to fully explicit mode
   */
  files?: string[];

  /**
   * Files excluded from this language.
   *
   * They are also added to the `ignores` of every Config targeting this language, which is what
   * makes a single entry here enough to stop ESLint from tripping over a file it cannot parse
   */
  ignores?: string[];

  /**
   * Which flavor of the language to parse with
   */
  dialect?: keyof (typeof PARSING_LANGUAGES)[Key]['dialects'];

  /**
   * Merged into the `languageOptions` of the emitted flat config entry
   */
  languageOptions?: Key extends keyof ParsingLanguageCustomOptions
    ? ParsingLanguageCustomOptions[Key]
    : EslintFlatConfigEntry['languageOptions'];
}

export type ParsingOptions = {
  [Key in ParsingLanguages]?: boolean | MaybeReadonlyArray<ParsingEntry<Key>>;
};

export interface ParsingRequest {
  /**
   * - `writtenFor` - widens the language's files, and stops linting once it is turned off
   * - `splitOff` - follows the config it was split off from
   * - `runsOn` - only follows the `ignores`: another language may parse the same files
   * - `setUpOnly` - lints nothing, so it neither widens the files nor reacts to `false`
   * - `augments` - emits an entry of its own (so it needs a name suffix) on top of every entry the
   *   language emits for other reasons, without setting the language up by itself
   */
  kind: 'writtenFor' | 'splitOff' | 'runsOn' | 'setUpOnly' | 'augments';

  /**
   * The config to propagate the `ignores` to.
   * A `setUpOnly` request should have none
   */
  config?: EslintFlatConfigEntry;

  dialect?: string;

  /** Merged into the emitted entry, underneath the user's own */
  languageOptions?: Record<string, unknown>;

  /**
   * Spread into the emitted entry, which is how a processor gets there
   */
  // Loosely typed because the lazy loading marker is spread in rather than assigned
  entryProperties?: Record<string, unknown>;

  /**
   * Emits an entry of its own instead of merging in.
   * For settings only part of the parsed files can take, like the TypeScript project service
   */
  nameSuffix?: string;

  /**
   * Defaults to the files the language parses.
   * Only read alongside a name suffix
   */
  files?: EslintFlatConfigEntry['files'];

  /** Only read alongside a name suffix */
  ignores?: readonly string[];

  /** Filled in by the context the request came through */
  requestedBy?: PackageRequester;
}

interface LanguageOptions {
  [key: string]: unknown;
  [packageToLoadSymbol]?: PackageToLoadInfo;
}

interface ResolvedParsingEntry {
  dialect: string;

  /** What the packages the entry ends up needing are attributed to */
  requesters: PackageRequester[];
  files?: EslintFlatConfigEntry['files'];
  ignores?: string[];
  languageOptions?: LanguageOptions;

  // The options of the user are kept apart, because the layers are emitted over the entry and must
  // not override them
  languageOptionsFromUser?: LanguageOptions;

  entryProperties?: Record<string, unknown>;

  /** Requests that need an entry of their own on top of this one */
  layers?: readonly ParsingRequest[];

  /**
   * The entry only carries the `ignores` to propagate: no config entry is emitted for it
   */
  isDisabled?: boolean;
}

// Several sources write into these at once, so they are merged rather than replaced
const LANGUAGE_OPTIONS_MERGED_KEYS = ['parserOptions', 'globals'] as const;

const mergeLanguageOptions = (lower: LanguageOptions, higher: LanguageOptions | undefined) => {
  if (higher == null) {
    return lower;
  }

  const merged = LANGUAGE_OPTIONS_MERGED_KEYS.reduce<LanguageOptions>(
    (result, key) => {
      const lowerValue = lower[key];
      const higherValue = higher[key];
      if (isObject(lowerValue) && isObject(higherValue)) {
        result[key] = {...lowerValue, ...higherValue};
      }

      return result;
    },
    {...lower, ...higher},
  );

  // A deferred property is only written when its package loads, long after it would have lost here
  const deferredProperty = lower[packageToLoadSymbol]?.property;
  if (
    deferredProperty != null &&
    higher[packageToLoadSymbol] == null &&
    deferredProperty in higher
  ) {
    Reflect.deleteProperty(merged, packageToLoadSymbol);
  }

  return merged;
};

const resolveEntriesForLanguage = (
  language: ParsingLanguages,
  // Indexing with the whole key union drops the per-language narrowing, gone once the language
  // stops being a literal
  option: ParsingOptions[ParsingLanguages],
  requests: readonly ParsingRequest[],
): readonly ResolvedParsingEntry[] => {
  const definition: ParsingLanguageDefinition = PARSING_LANGUAGES[language];

  if (option === false) {
    return [
      {dialect: definition.dialectDefault, requesters: [], ignores: ['**/*'], isDisabled: true},
    ];
  }

  const userEntries = option == null || typeof option === 'boolean' ? [] : arrayify(option);
  const dialectFromUser = userEntries.findLast((entry) => entry.dialect != null)?.dialect;

  const requestsByDialect = new Map<string, ParsingRequest[]>();
  const requestsRequiringLanguage = requests.filter(
    ({kind}) => kind === 'writtenFor' || kind === 'setUpOnly',
  );
  requestsRequiringLanguage.forEach((request) => {
    const dialect = dialectFromUser || request.dialect || definition.dialectDefault;
    mapGetOrInsert(requestsByDialect, dialect, []).push(request);
  });

  const augmentingLayers = requests.filter(({kind}) => kind === 'augments');

  const requestersOfDialect = (dialect: string) =>
    (requestsByDialect.get(dialect) || [])
      .map(({requestedBy}) => requestedBy)
      .filter((value) => value != null);

  const contributorsOfDialect = (dialect: string) =>
    (requestsByDialect.get(dialect) || []).filter(({nameSuffix}) => nameSuffix == null);

  const layersOfDialect = (dialect: string) => [
    ...(requestsByDialect.get(dialect) || []).filter(({nameSuffix}) => nameSuffix != null),
    ...augmentingLayers,
  ];

  // A Config without `files` contributes nothing rather than everything: an unscoped parser would
  // take the whole project over, and the language's own defaults are the closest safe answer
  const filesFromRequests = (dialect: string) => {
    const dialectRequests = contributorsOfDialect(dialect);
    const requestsWrittenForDialect = dialectRequests.filter(({kind}) => kind === 'writtenFor');
    const filesDefault = definition.dialects[dialect]?.filesDefault || [];

    const files: NonNullable<EslintFlatConfigEntry['files']> = [
      // Narrowing what a Config lints must not narrow what gets parsed
      ...(dialectRequests.some(({kind}) => kind === 'setUpOnly') ? filesDefault : []),
      ...requestsWrittenForDialect.flatMap(({config}) => config?.files || []),
    ];

    if (files.length === 0) {
      return filesDefault;
    }

    const seenFiles = new Set<string>();
    return files.filter((filesEntry) => {
      const key = JSON.stringify(filesEntry);
      const isSeen = seenFiles.has(key);
      seenFiles.add(key);
      return !isSeen;
    });
  };

  const languageOptionsFromRequests = (dialect: string) =>
    contributorsOfDialect(dialect).reduce<Record<string, unknown>>(
      (accumulated, {languageOptions}) => mergeLanguageOptions(accumulated, languageOptions),
      {},
    );

  const entryPropertiesFromRequests = (dialect: string) =>
    contributorsOfDialect(dialect).reduce<Record<string, unknown>>(
      (accumulated, {entryProperties}) => Object.assign(accumulated, entryProperties),
      {},
    );

  // Naming `files` anywhere makes every entry stand on its own; without it they are modifiers
  // applied to every dialect the Configs requested
  if (userEntries.some((entry) => entry.files != null)) {
    // Naming `files` collapses the dialects, so the one the Configs requested beats the default
    const [dialectRequested, ...otherDialectsRequested] = requestsByDialect.keys();
    const dialectFallback =
      dialectRequested && otherDialectsRequested.length === 0
        ? dialectRequested
        : definition.dialectDefault;

    return userEntries.map((userEntry) => {
      const dialect = userEntry.dialect || dialectFallback;
      return {
        dialect,
        requesters: requestersOfDialect(dialect),
        files: userEntry.files || filesFromRequests(dialect),
        ignores: userEntry.ignores,
        languageOptions: mergeLanguageOptions(
          languageOptionsFromRequests(dialect),
          userEntry.languageOptions,
        ),
        languageOptionsFromUser: userEntry.languageOptions,
        entryProperties: entryPropertiesFromRequests(dialect),
        layers: layersOfDialect(dialect),
      };
    });
  }

  const ignoresFromUser = arrayUnique(userEntries.flatMap((entry) => entry.ignores || []));
  const languageOptionsFromUser = userEntries.reduce<LanguageOptions>(
    (accumulated, entry) => mergeLanguageOptions(accumulated, entry.languageOptions),
    {},
  );

  const dialectsToEmit =
    requestsByDialect.size > 0
      ? Object.keys(definition.dialects).filter((dialect) => requestsByDialect.has(dialect))
      : // Nothing targets the language, so it is only set up when explicitly requested
        option === true
        ? [dialectFromUser || definition.dialectDefault]
        : [];

  return dialectsToEmit.map((dialect) => ({
    dialect,
    requesters: requestersOfDialect(dialect),
    files: filesFromRequests(dialect),
    ignores: ignoresFromUser,
    languageOptions: mergeLanguageOptions(
      languageOptionsFromRequests(dialect),
      languageOptionsFromUser,
    ),
    languageOptionsFromUser,
    entryProperties: entryPropertiesFromRequests(dialect),
    layers: layersOfDialect(dialect),
  }));
};

const configNameCollator = new Intl.Collator('en');

const EXTENSION_GLOB_REGEX = /^\*\*\/\*\.([^./{}]+|\{[^./{}]+\})$/u;

/**
 * Returns the `ignores` patterns that make a Config skip the files a language parses.
 * `configsOfLanguage` are the ESLint configs that assign the language to files
 */
const getIgnoresOfParsedFiles = (configsOfLanguage: readonly EslintFlatConfigEntry[]) => {
  // `files` can also have nested lists, whose globs all have to match. `ignores` have nothing like
  // that, so the nested lists are skipped
  const globsParsed = configsOfLanguage.flatMap(({files = []}) =>
    files.filter((glob) => typeof glob === 'string'),
  );
  if (globsParsed.length === 0) {
    return [];
  }

  // A Config must not skip the files the language itself ignores, so `!` patterns bring them back.
  // Only the `ignores` that all configs of the language have, and have after their last `!`
  // pattern, are sure to never match a file the language parses
  const [ignoresOfFirstEntry = [], ...ignoresOfOtherEntries] = configsOfLanguage.map(
    ({ignores = []}) => ignores.slice(ignores.findLastIndex((glob) => glob.startsWith('!')) + 1),
  );
  return [
    ...globsParsed,
    ...ignoresOfFirstEntry
      .filter((glob) => ignoresOfOtherEntries.every((ignores) => ignores.includes(glob)))
      .map((glob) => `!${glob}`),
  ];
};

// This must be the only place a language, a parser or a processor is ever assigned
export const resolveParsingConfigs = (
  context: UnConfigContext,
  configEntries: readonly EslintFlatConfigEntry[],
) => {
  const parsingOptions = context.rootOptions.parsing || {};
  const resultConfigs: EslintFlatConfigEntry[] = [];
  const occurrences = new Map<string, number>();

  // The `ignores` are propagated only once every language has said which files it parses
  const resolved: {
    language: ParsingLanguages;
    requests: readonly ParsingRequest[];
    entries: readonly ResolvedParsingEntry[];
    configsOfLanguage: readonly EslintFlatConfigEntry[];
  }[] = [];

  const configsKeptOffCodeBlocks = new Set<EslintFlatConfigEntry>();

  objectKeysUnsafe(PARSING_LANGUAGES).forEach((language) => {
    // Configs resolve concurrently, so request order differs between runs
    const requests = (context.parsingRequests.get(language) || []).toSorted(
      ({config: configA}, {config: configB}) =>
        configNameCollator.compare(configA?.name || '', configB?.name || ''),
    );

    const {lintedByOtherConfigs}: ParsingLanguageDefinition = PARSING_LANGUAGES[language];

    // The files ignored by the Config written for such a language are left to the other Configs, so
    // the language must not parse them
    const ignoresOfConfig =
      typeof lintedByOtherConfigs === 'object'
        ? requests.flatMap(({config, kind}) => (kind === 'writtenFor' && config?.ignores) || [])
        : [];

    const parsingEntries = resolveEntriesForLanguage(language, parsingOptions[language], requests);
    const configsOfLanguage: EslintFlatConfigEntry[] = [];

    parsingEntries.forEach((parsingEntry) => {
      if (parsingEntry.isDisabled) {
        return;
      }

      // Nothing requested any file, and an entry without `files` would claim all of them
      const entryFiles = parsingEntry.files;
      if (!entryFiles?.length) {
        return;
      }

      const {dialects}: ParsingLanguageDefinition = PARSING_LANGUAGES[language];
      const dialectDefinition = dialects[parsingEntry.dialect];
      /* v8 ignore next The dialect is validated by the option types */
      if (!dialectDefinition) {
        return;
      }

      const {mechanism} = dialectDefinition;
      // Whoever provided a parser meant it, so the dialect's own is neither loaded nor assigned
      const hasParserAlready =
        isObject(parsingEntry.languageOptions) && 'parser' in parsingEntry.languageOptions;

      const languageOptions = mergeLanguageOptions(
        {
          ...(!hasParserAlready &&
            'parserPackage' in mechanism &&
            generatePackageToLoadProperty('parser', mechanism.parserPackage)),
          ...dialectDefinition.languageOptionsDefault?.(context),
        },
        parsingEntry.languageOptions,
      );

      const occurrenceKey = `${language}/${parsingEntry.dialect}`;
      const occurrence = occurrences.get(occurrenceKey) || 0;

      occurrences.set(occurrenceKey, occurrence + 1);

      const hasSingleDialect = Object.keys(PARSING_LANGUAGES[language].dialects).length === 1;
      const ignores = [...ignoresOfConfig, ...(parsingEntry.ignores || [])];

      const configEntry: EslintFlatConfigEntry = {
        name: generateFlatConfigEntryName(
          `parsing/${language}${hasSingleDialect ? '' : `/${parsingEntry.dialect}`}${occurrence > 0 ? `#${occurrence}` : ''}`,
        ),
        files: entryFiles,
        ...(ignores.length > 0 && {ignores}),
        ...('language' in mechanism && {
          language: `${resolvePluginPrefix(context, mechanism.language[0])}/${mechanism.language[1]}`,
        }),
        ...('processorPackage' in mechanism &&
          generatePackageToLoadProperty('processor', mechanism.processorPackage)),
        ...parsingEntry.entryProperties,
        ...(Reflect.ownKeys(languageOptions).length > 0 && {languageOptions}),
      };

      const requesters: PackageRequester[] =
        parsingEntry.requesters.length > 0 ? parsingEntry.requesters : ['option:parsing'];

      if ('language' in mechanism) {
        context.registerUsedPlugin(mechanism.language[0], requesters);
      }

      if (!hasParserAlready && 'parser' in mechanism) {
        mapGetOrInsert(context.usedParsers, mechanism.parser, []).push(configEntry);
        context.recordPackageRequester('parser', mechanism.parser, requesters);
      }

      savePackagesToLoadFromConfig(context, configEntry, requesters);

      resultConfigs.push(configEntry);
      configsOfLanguage.push(configEntry);
      if (ignoresOfConfig.includes(GLOB_MD_X_CODE_BLOCKS)) {
        configsKeptOffCodeBlocks.add(configEntry);
      }

      parsingEntry.layers?.forEach((layer) => {
        const layerIgnores = arrayUnion(parsingEntry.ignores || [], layer.ignores || []);
        const layerLanguageOptions = mergeLanguageOptions(
          {...layer.languageOptions},
          parsingEntry.languageOptionsFromUser,
        );
        // A layer only ever covers part of what the entry parses, so it cannot reach past it
        const layerFiles = layer.files?.length
          ? arrayIsSubset(entryFiles, layer.files)
            ? layer.files
            : intersectParentConfigFilesWithProvidedFiles(entryFiles, layer.files)
          : entryFiles;
        const layerConfig: EslintFlatConfigEntry = {
          name: generateFlatConfigEntryName(
            `parsing/${language}/${layer.nameSuffix}${occurrence > 0 ? `#${occurrence}` : ''}`,
          ),
          ...(layerFiles.length > 0 && {files: layerFiles}),
          ...(layerIgnores.length > 0 && {ignores: layerIgnores}),
          ...layer.entryProperties,
          ...(Reflect.ownKeys(layerLanguageOptions).length > 0 && {
            languageOptions: layerLanguageOptions,
          }),
        };

        const typeInfoIgnores = context.typeInfoRulesResolved.ignores;
        if (typeInfoIgnores?.length && doesConfigRequestTypeInformation(layerConfig)) {
          layerConfig.ignores = [...(layerConfig.ignores || []), ...typeInfoIgnores];
        }

        savePackagesToLoadFromConfig(context, layerConfig, [layer.requestedBy || 'option:parsing']);

        resultConfigs.push(layerConfig);
      });
    });

    resolved.push({language, requests, entries: parsingEntries, configsOfLanguage});
  });

  const filesParsedByAnyLanguage = new Set(resultConfigs.flatMap(({files = []}) => files));

  // A code block is a virtual file named after its language, so only an extension glob matches it
  const extensionsParsed = arrayUnique(
    resultConfigs
      .filter((config) => !configsKeptOffCodeBlocks.has(config))
      .flatMap(({files = []}) => files)
      .flatMap((glob) => {
        const extension =
          typeof glob === 'string' ? EXTENSION_GLOB_REGEX.exec(glob)?.[1] : undefined;
        return extension?.startsWith('{') ? extension.slice(1, -1).split(',') : extension || [];
      }),
  );
  if (extensionsParsed.length > 0) {
    const extensionsGlob =
      extensionsParsed.length > 1 ? `{${extensionsParsed.join(',')}}` : extensionsParsed[0];
    context.codeBlocksConfigs.forEach(({config, documentsGlob}) => {
      config.files = [...(config.files || []), `${documentsGlob}/**/*.${extensionsGlob}`];
    });
  }

  resolved.forEach(({language, requests, entries}) => {
    const ignoresToPropagate = arrayUnique(entries.flatMap((entry) => entry.ignores || []));
    // A `runsOn` config may still be served by another language parsing the same files, so a
    // disabled language only keeps it off the files nothing is left to parse
    const ignoresToPropagateToInheritingConfigs = arrayUnique([
      ...entries.flatMap((entry) => (entry.isDisabled ? [] : entry.ignores || [])),
      ...(entries.some(({isDisabled}) => isDisabled)
        ? Object.values<ParsingDialectDefinition>(PARSING_LANGUAGES[language].dialects)
            .flatMap(({filesDefault}) => filesDefault)
            .filter((glob) => !filesParsedByAnyLanguage.has(glob))
        : []),
    ]);

    requests.forEach(({config, kind}) => {
      const ignores =
        kind === 'runsOn' ? ignoresToPropagateToInheritingConfigs : ignoresToPropagate;
      // A `setUpOnly` request has no config to keep off anything
      if (config && ignores.length > 0) {
        config.ignores = [...(config.ignores || []), ...ignores];
      }
    });
  });

  // It's known now which files every language parses, so the placeholders in `ignores` are replaced
  // with their globs. This changes the ESLint configs of all Configs, not only the ones created
  // here
  resolved.forEach(({language, configsOfLanguage}) => {
    const placeholder = getParsedFilesPlaceholder(language);
    const ignoresOfParsedFiles = getIgnoresOfParsedFiles(configsOfLanguage);
    [...configEntries, ...resultConfigs].forEach((configEntry) => {
      if (!configEntry.ignores?.includes(placeholder)) {
        return;
      }

      const ignores = [
        // These patterns go first, as some may start with `!`, which brings back the files ignored
        // by any pattern before it
        ...ignoresOfParsedFiles,
        ...configEntry.ignores.filter((glob) => glob !== placeholder),
      ];

      if (ignores.length > 0) {
        configEntry.ignores = ignores;
      } else {
        delete configEntry.ignores;
      }
    });
  });

  return resultConfigs;
};

export const createRequestParsing =
  (
    parsingRequests: UnConfigContext['parsingRequests'],
    requestedBy?: PackageRequester,
  ): UnConfigContext['requestParsing'] =>
  (language, request) => {
    mapGetOrInsert(parsingRequests, language, []).push(
      requestedBy ? {requestedBy, ...request} : request,
    );
  };
