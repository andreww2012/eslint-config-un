// cspell:ignore findlast formatrange displaynames durationformat groupby finalizationregistry weakref subclassing asyncdisposablestack disposablestack plaindate plaindatetime plainmonthday plaintime plainyearmonth zoneddatetime getorinsert getorinsertcomputed
import type {UnConfigContext} from '../config-un/shared';
import {ERROR, OFF} from '../constants';
import type {OmitStrict, Prettify} from '../types';
import {memoize} from '../utils';
import {
  type ExtraPluginsType,
  type UnFlatConfigEntryBase,
  assignDefaults,
  defineUnConfig,
} from './index';

/**
 * [`eslint-plugin-es-x`](https://npmx.dev/eslint-plugin-es-x) plugin
 * [shared settings](https://eslint.org/docs/latest/use/configure/configuration-files#configure-shared-settings)
 * that will be assigned to the `es-x` property of the `settings` flat config option
 */
export interface EsPluginSettings {
  /**
   * "This plugin never reports prototype methods by default.
   * Because it's hard to know the type of objects, it will cause false positives.
   * If you configured the `aggressive` mode, this plugin reports prototype methods even if the
   * rules couldn't know the type of objects"
   * - [plugin docs](https://eslint-community.github.io/eslint-plugin-es-x#the-aggressive-mode)
   */
  aggressive?: boolean;

  /**
   * "This plugin has rules to report forbidden property accesses.
   * These rules report all forbidden property accesses by default, but if you want to allow
   * existence-tested properties in your scripts, you can use the `allowTestedProperty` mode"
   * - [plugin docs](https://eslint-community.github.io/eslint-plugin-es-x#the-allowtestedproperty-mode)
   */
  allowTestedProperty?: boolean;
}

interface EcmaFeatures {
  2027:
    | 'asyncDisposableStack'
    | 'atomicsPause'
    | 'datePrototypeToTemporalInstant'
    | 'disposableStack'
    | 'iteratorPrototypeChunks'
    | 'iteratorPrototypeIncludes'
    | 'iteratorPrototypeJoin'
    | 'iteratorPrototypeWindows'
    | 'iteratorZip'
    | 'iteratorZipKeyed'
    | 'suppressedError'
    | 'symbolAsyncDispose'
    | 'symbolDispose'
    | 'temporal'
    | 'using';
  2026:
    | 'arrayFromAsync'
    | 'errorIsError'
    | 'mathSumPrecise'
    | 'uint8ArrayFromBase64'
    | 'uint8ArrayFromHex'
    | 'uint8ArrayPrototypeSetFromBase64'
    | 'uint8ArrayPrototypeSetFromHex'
    | 'uint8ArrayPrototypeToBase64'
    | 'uint8ArrayPrototypeToHex'
    | 'intlLocalePrototypeFirstDayOfWeek'
    | 'intlLocalePrototypeGetCalendars'
    | 'intlLocalePrototypeGetCollations'
    | 'intlLocalePrototypeGetHourCycles'
    | 'intlLocalePrototypeGetNumberingSystems'
    | 'intlLocalePrototypeGetTextInfo'
    | 'intlLocalePrototypeGetTimeZones'
    | 'intlLocalePrototypeGetWeekInfo'
    | 'iteratorConcat'
    | 'jsonIsRawJson'
    | 'jsonParseReviverContextParameter'
    | 'jsonRawJson'
    | 'mapPrototypeGetOrInsert'
    | 'mapPrototypeGetOrInsertComputed'
    | 'weakMapPrototypeGetOrInsert'
    | 'weakMapPrototypeGetOrInsertComputed';
  2025:
    | 'dataviewPrototypeGetFloat16SetFloat16'
    | 'dynamicImportOptions'
    | 'float16array'
    | 'importAttributes'
    | 'iteratorPrototypeDrop'
    | 'iteratorPrototypeEvery'
    | 'iteratorPrototypeFilter'
    | 'iteratorPrototypeFind'
    | 'iteratorPrototypeFlatMap'
    | 'iteratorPrototypeForEach'
    | 'iteratorPrototypeMap'
    | 'iteratorPrototypeReduce'
    | 'iteratorPrototypeSome'
    | 'iteratorPrototypeTake'
    | 'iteratorPrototypeToArray'
    | 'iterator'
    | 'jsonModules'
    | 'mathF16round'
    | 'promiseTry'
    | 'regexpDuplicateNamedCapturingGroups'
    | 'regexpEscape'
    | 'regexpModifiers'
    | 'setPrototypeDifference'
    | 'setPrototypeIntersection'
    | 'setPrototypeIsDisjointFrom'
    | 'setPrototypeIsSubsetOf'
    | 'setPrototypeIsSupersetOf'
    | 'setPrototypeSymmetricDifference'
    | 'setPrototypeUnion'
    | 'trailingDynamicImportCommas'
    | 'intlDurationFormat';
  2024:
    | 'arrayBufferPrototypeTransfer'
    | 'atomicsWaitAsync'
    | 'mapGroupBy'
    | 'objectGroupBy'
    | 'promiseWithResolvers'
    | 'regexpVFlag'
    | 'resizableAndGrowableArrayBuffers'
    | 'stringPrototypeIsWellFormed'
    | 'stringPrototypeToWellFormed';
  2023:
    | 'arrayPrototypeFindlastFindLastIndex'
    | 'arrayPrototypeToReversed'
    | 'arrayPrototypeToSorted'
    | 'arrayPrototypeToSpliced'
    | 'arrayPrototypeWith'
    | 'hashbang'
    | 'regexpUnicodePropertyEscapes2023'
    | 'intlNumberFormatPrototypeFormatRange'
    | 'intlNumberFormatPrototypeFormatRangeToParts'
    | 'intlPluralRulesPrototypeSelectRange';
  2022:
    | 'arbitraryModuleNamespaceNames'
    | 'arrayPrototypeAt'
    | 'classInstanceFields'
    | 'classPrivateFields'
    | 'classPrivateMethods'
    | 'classStaticBlock'
    | 'classStaticFields'
    | 'errorCause'
    | 'objectHasOwn'
    | 'privateIn'
    | 'regexpDFlag'
    | 'regexpUnicodePropertyEscapes2022'
    | 'stringPrototypeAt'
    | 'topLevelAwait'
    | 'intlSegmenter'
    | 'intlSupportedValuesOf';
  2021:
    | 'logicalAssignmentOperators'
    | 'numericSeparators'
    | 'promiseAny'
    | 'regexpUnicodePropertyEscapes2021'
    | 'stringPrototypeReplaceAll'
    | 'weakRefs'
    | 'intlDateTimeFormatPrototypeFormatRange'
    | 'intlDisplayNames'
    | 'intlListFormat';
  2020:
    | 'bigint'
    | 'dynamicImport'
    | 'exportNsFrom'
    | 'globalThis'
    | 'importMeta'
    | 'nullishCoalescingOperators'
    | 'optionalChaining'
    | 'promiseAllSettled'
    | 'regexpUnicodePropertyEscapes2020'
    | 'stringPrototypeMatchAll'
    | 'symbolMatchAll'
    | 'intlLocale'
    | 'intlRelativeTimeFormat';
  2019:
    | 'arrayPrototypeFlat'
    | 'jsonSuperset'
    | 'objectFromEntries'
    | 'optionalCatchBinding'
    | 'regexpUnicodePropertyEscapes2019'
    | 'stringPrototypeTrimStartTrimEnd'
    | 'symbolPrototypeDescription';
  2018:
    | 'asyncIteration'
    | 'malformedTemplateLiterals'
    | 'promisePrototypeFinally'
    | 'regexpLookbehindAssertions'
    | 'regexpNamedCaptureGroups'
    | 'regexpSFlag'
    | 'regexpUnicodePropertyEscapes'
    | 'restSpreadProperties'
    | 'intlNumberFormatPrototypeFormatToParts'
    | 'intlPluralRules';
  2017:
    | 'asyncFunctions'
    | 'atomics'
    | 'objectEntries'
    | 'objectGetOwnPropertyDescriptors'
    | 'objectValues'
    | 'sharedArrayBuffer'
    | 'stringPrototypePadStartPadEnd'
    | 'trailingFunctionCommas'
    | 'intlDateTimeFormatPrototypeFormatToParts';
  2016: 'arrayPrototypeIncludes' | 'exponentialOperators' | 'intlGetCanonicalLocales';
  2015:
    | 'arrayFrom'
    | 'arrayOf'
    | 'arrayPrototypeCopyWithin'
    | 'arrayPrototypeEntries'
    | 'arrayPrototypeFill'
    | 'arrayPrototypeFind'
    | 'arrayPrototypeFindIndex'
    | 'arrayPrototypeKeys'
    | 'arrayPrototypeValues'
    | 'arrowFunctions'
    | 'binaryNumericLiterals'
    | 'blockScopedFunctions'
    | 'blockScopedVariables'
    | 'classes'
    | 'computedProperties'
    | 'defaultParameters'
    | 'destructuring'
    | 'forOfLoops'
    | 'generators'
    | 'map'
    | 'mathAcosh'
    | 'mathAsinh'
    | 'mathAtanh'
    | 'mathCbrt'
    | 'mathClz32'
    | 'mathCosh'
    | 'mathExpm1'
    | 'mathFround'
    | 'mathHypot'
    | 'mathImul'
    | 'mathLog10'
    | 'mathLog1p'
    | 'mathLog2'
    | 'mathSign'
    | 'mathSinh'
    | 'mathTanh'
    | 'mathTrunc'
    | 'modules'
    | 'newTarget'
    | 'numberEpsilon'
    | 'numberIsFinite'
    | 'numberIsInteger'
    | 'numberIsNan'
    | 'numberIsSafeInteger'
    | 'numberMaxSafeInteger'
    | 'numberMinSafeInteger'
    | 'numberParseFloat'
    | 'numberParseInt'
    | 'objectAssign'
    | 'objectGetOwnPropertySymbols'
    | 'objectIs'
    | 'objectSetPrototypeOf'
    | 'objectSuperProperties'
    | 'octalNumericLiterals'
    | 'promise'
    | 'propertyShorthands'
    | 'proxy'
    | 'reflect'
    | 'regexpPrototypeFlags'
    | 'regexpUFlag'
    | 'regexpYFlag'
    | 'restParameters'
    | 'set'
    | 'spreadElements'
    | 'stringFromCodePoint'
    | 'stringPrototypeCodePointAt'
    | 'stringPrototypeEndsWith'
    | 'stringPrototypeIncludes'
    | 'stringPrototypeNormalize'
    | 'stringPrototypeRepeat'
    | 'stringPrototypeStartsWith'
    | 'stringRaw'
    | 'subclassingBuiltins'
    | 'symbol'
    | 'templateLiterals'
    | 'typedArrays'
    | 'unicodeCodepointEscapes'
    | 'weakMap'
    | 'weakSet';
  5:
    | 'accessorProperties'
    | 'arrayIsArray'
    | 'arrayPrototypeEvery'
    | 'arrayPrototypeFilter'
    | 'arrayPrototypeForEach'
    | 'arrayPrototypeIndexOf'
    | 'arrayPrototypeLastIndexOf'
    | 'arrayPrototypeMap'
    | 'arrayPrototypeReduce'
    | 'arrayPrototypeReduceRight'
    | 'arrayPrototypeSome'
    | 'dateNow'
    | 'functionPrototypeBind'
    | 'json'
    | 'keywordProperties'
    | 'objectCreate'
    | 'objectDefineProperties'
    | 'objectDefineProperty'
    | 'objectFreeze'
    | 'objectGetOwnPropertyDescriptor'
    | 'objectGetOwnPropertyNames'
    | 'objectGetPrototypeOf'
    | 'objectIsExtensible'
    | 'objectIsFrozen'
    | 'objectIsSealed'
    | 'objectKeys'
    | 'objectPreventExtensions'
    | 'objectSeal'
    | 'stringPrototypeTrim'
    | 'trailingCommas';
}

type EcmaVersion = keyof EcmaFeatures;

/**
 * An ESLint plugin to forbid certain JS syntax.
 *
 * 📁 Default `files`: all files
 */
export interface EsEslintConfigOptions<
  ExtraPlugins extends ExtraPluginsType = never,
> extends UnFlatConfigEntryBase<ExtraPlugins, 'es'> {
  /**
   * Max supported ECMAScript version
   * @default 'latest'
   */
  ecmaVersion?: EcmaVersion | 'latest';

  /**
   * Specify more granularly than `ecmaVersion` which ECMAScript features are **supported** in the
   * codebase
   */
  ecmaFeatures?: Partial<{
    [Version in EcmaVersion]:
      | boolean
      | Prettify<
          {
            /**
             * Whether the features of this version that are not listed explicitly are supported
             * @default true // if this version is not newer than `ecmaVersion`
             */
            default?: boolean;
          } & Partial<Record<EcmaFeatures[Version], boolean>>
        >;
  }>;
}

// Separate from the Config setup because another Config reuses these rules under its own prefix
export const buildEsConfigs = (
  context: Readonly<UnConfigContext>,
  optionsRawFromParameters:
    | boolean
    | OmitStrict<EsEslintConfigOptions, 'overrides' | 'overridesAny'>
    | undefined,
  customConfig?: {
    prefix: string;
    options: EsEslintConfigOptions;
  },
) => {
  const optionsResolved = assignDefaults(customConfig?.options || optionsRawFromParameters, {
    ecmaVersion: 'latest',
  });

  const {ecmaVersion, ecmaFeatures = {}} = optionsResolved;

  const getEsVersionFeatures = memoize((version: EcmaVersion) => {
    const isOverallVersionSupported = ecmaVersion === 'latest' || version <= ecmaVersion;
    const esFeatures = ecmaFeatures[version] ?? isOverallVersionSupported;
    return typeof esFeatures === 'boolean'
      ? {default: esFeatures}
      : {default: isOverallVersionSupported, ...esFeatures};
  });

  const configBuilder = context.createConfigBuilder(optionsResolved, 'es');

  const isEsVersionFullySupported = memoize((version: EcmaVersion) => {
    const esFeatures = getEsVersionFeatures(version);
    return (
      (ecmaVersion === 'latest' || version <= ecmaVersion) &&
      Object.values(esFeatures).every(Boolean)
    );
  });
  // `grs` means "get rule severity"
  const grs = <Version extends EcmaVersion>(version: Version, feature: EcmaFeatures[Version]) => {
    const esFeatures: Prettify<{default: boolean} & Partial<Record<string, boolean>>> =
      getEsVersionFeatures(version);
    return (esFeatures[feature] ?? esFeatures.default) ? OFF : ERROR;
  };

  const pluginSettings = context.getPluginSettings('es');
  const mainConfig = configBuilder?.addConfig([
    customConfig?.prefix || 'es',
    {
      settings: {
        'es-x': pluginSettings,
      },
    },
  ]);

  if (!isEsVersionFullySupported(2027)) {
    mainConfig
      ?.markCategory('ES2027')
      .addRule('no-asyncdisposablestack', grs(2027, 'asyncDisposableStack'))
      .addRule('no-atomics-pause', grs(2027, 'atomicsPause'))
      .addRule(
        'no-date-prototype-totemporalinstant', // cspell:disable-line
        grs(2027, 'datePrototypeToTemporalInstant'),
      )
      .addRule('no-disposablestack', grs(2027, 'disposableStack'))
      .addRule('no-iterator-prototype-chunks', grs(2027, 'iteratorPrototypeChunks'))
      .addRule('no-iterator-prototype-includes', grs(2027, 'iteratorPrototypeIncludes'))
      .addRule('no-iterator-prototype-join', grs(2027, 'iteratorPrototypeJoin'))
      .addRule('no-iterator-prototype-windows', grs(2027, 'iteratorPrototypeWindows'))
      .addRule('no-iterator-zip', grs(2027, 'iteratorZip'))
      .addRule(
        'no-iterator-zipkeyed', // cspell:disable-line
        grs(2027, 'iteratorZipKeyed'),
      )
      .addRule(
        'no-suppressederror', // cspell:disable-line
        grs(2027, 'suppressedError'),
      )
      .addRule('no-symbol-asyncdispose', grs(2027, 'symbolAsyncDispose'))
      .addRule('no-symbol-dispose', grs(2027, 'symbolDispose'))
      .addRule('no-temporal', grs(2027, 'temporal'))
      .addRule('no-using-declarations', grs(2027, 'using'));
  }

  if (!isEsVersionFullySupported(2026)) {
    mainConfig
      ?.markCategory('ES2026')
      .addRule(
        'no-array-fromasync', // cspell:disable-line
        grs(2026, 'arrayFromAsync'),
      )
      .addRule('no-error-iserror', grs(2026, 'errorIsError'))
      .addRule(
        'no-json-israwjson', // cspell:disable-line
        grs(2026, 'jsonIsRawJson'),
      )
      .addRule(
        'no-json-parse-reviver-context-parameter',
        grs(2026, 'jsonParseReviverContextParameter'),
      )
      .addRule(
        'no-json-rawjson', // cspell:disable-line
        grs(2026, 'jsonRawJson'),
      )
      .addRule(
        'no-math-sumprecise', // cspell:disable-line
        grs(2026, 'mathSumPrecise'),
      )
      .addRule(
        'no-uint8array-frombase64', // cspell:disable-line
        grs(2026, 'uint8ArrayFromBase64'),
      )
      .addRule(
        'no-uint8array-fromhex', // cspell:disable-line
        grs(2026, 'uint8ArrayFromHex'),
      )
      .addRule(
        'no-uint8array-prototype-setfrombase64', // cspell:disable-line
        grs(2026, 'uint8ArrayPrototypeSetFromBase64'),
      )
      .addRule(
        'no-uint8array-prototype-setfromhex', // cspell:disable-line
        grs(2026, 'uint8ArrayPrototypeSetFromHex'),
      )
      .addRule(
        'no-uint8array-prototype-tobase64', // cspell:disable-line
        grs(2026, 'uint8ArrayPrototypeToBase64'),
      )
      .addRule(
        'no-uint8array-prototype-tohex', // cspell:disable-line
        grs(2026, 'uint8ArrayPrototypeToHex'),
      )
      .markCategory('2026-intl')
      .addRule(
        'no-intl-locale-prototype-firstdayofweek', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeFirstDayOfWeek'),
      )
      .addRule(
        'no-intl-locale-prototype-getcalendars', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetCalendars'),
      )
      .addRule(
        'no-intl-locale-prototype-getcollations', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetCollations'),
      )
      .addRule(
        'no-intl-locale-prototype-gethourcycles', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetHourCycles'),
      )
      .addRule(
        'no-intl-locale-prototype-getnumberingsystems', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetNumberingSystems'),
      )
      .addRule(
        'no-intl-locale-prototype-gettextinfo', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetTextInfo'),
      )
      .addRule(
        'no-intl-locale-prototype-gettimezones', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetTimeZones'),
      )
      .addRule(
        'no-intl-locale-prototype-getweekinfo', // cspell:disable-line
        grs(2026, 'intlLocalePrototypeGetWeekInfo'),
      )
      .addRule('no-iterator-concat', grs(2026, 'iteratorConcat'))
      .addRule('no-map-prototype-getorinsert', grs(2026, 'mapPrototypeGetOrInsert'))
      .addRule('no-map-prototype-getorinsertcomputed', grs(2026, 'mapPrototypeGetOrInsertComputed'))
      .addRule('no-weakmap-prototype-getorinsert', grs(2026, 'weakMapPrototypeGetOrInsert'))
      .addRule(
        'no-weakmap-prototype-getorinsertcomputed',
        grs(2026, 'weakMapPrototypeGetOrInsertComputed'),
      );
  }

  if (!isEsVersionFullySupported(2025)) {
    mainConfig
      ?.markCategory('ES2025')
      .addRule(
        'no-dataview-prototype-getfloat16-setfloat16', // cspell:disable-line
        grs(2025, 'dataviewPrototypeGetFloat16SetFloat16'),
      )
      .addRule('no-dynamic-import-options', grs(2025, 'dynamicImportOptions'))
      .addRule('no-float16array', grs(2025, 'float16array'))
      .addRule('no-import-attributes', grs(2025, 'importAttributes'))
      .addRule('no-iterator', grs(2025, 'iterator'))
      .addRule('no-iterator-prototype-drop', grs(2025, 'iteratorPrototypeDrop'))
      .addRule('no-iterator-prototype-every', grs(2025, 'iteratorPrototypeEvery'))
      .addRule('no-iterator-prototype-filter', grs(2025, 'iteratorPrototypeFilter'))
      .addRule('no-iterator-prototype-find', grs(2025, 'iteratorPrototypeFind'))
      .addRule('no-iterator-prototype-flatmap', grs(2025, 'iteratorPrototypeFlatMap'))
      .addRule('no-iterator-prototype-foreach', grs(2025, 'iteratorPrototypeForEach'))
      .addRule('no-iterator-prototype-map', grs(2025, 'iteratorPrototypeMap'))
      .addRule('no-iterator-prototype-reduce', grs(2025, 'iteratorPrototypeReduce'))
      .addRule('no-iterator-prototype-some', grs(2025, 'iteratorPrototypeSome'))
      .addRule('no-iterator-prototype-take', grs(2025, 'iteratorPrototypeTake'))
      .addRule(
        'no-iterator-prototype-toarray', // cspell:disable-line
        grs(2025, 'iteratorPrototypeToArray'),
      )
      .addRule('no-json-modules', grs(2025, 'jsonModules'))
      .addRule('no-math-f16round', grs(2025, 'mathF16round'))
      .addRule('no-promise-try', grs(2025, 'promiseTry'))
      .addRule(
        'no-regexp-duplicate-named-capturing-groups',
        grs(2025, 'regexpDuplicateNamedCapturingGroups'),
      )
      .addRule('no-regexp-escape', grs(2025, 'regexpEscape'))
      .addRule('no-regexp-modifiers', grs(2025, 'regexpModifiers'))
      .addRule('no-set-prototype-difference', grs(2025, 'setPrototypeDifference'))
      .addRule('no-set-prototype-intersection', grs(2025, 'setPrototypeIntersection'))
      .addRule(
        'no-set-prototype-isdisjointfrom', // cspell:disable-line
        grs(2025, 'setPrototypeIsDisjointFrom'),
      )
      .addRule(
        'no-set-prototype-issubsetof', // cspell:disable-line
        grs(2025, 'setPrototypeIsSubsetOf'),
      )
      .addRule(
        'no-set-prototype-issupersetof', // cspell:disable-line
        grs(2025, 'setPrototypeIsSupersetOf'),
      )
      .addRule(
        'no-set-prototype-symmetricdifference', // cspell:disable-line
        grs(2025, 'setPrototypeSymmetricDifference'),
      )
      .addRule('no-set-prototype-union', grs(2025, 'setPrototypeUnion'))
      .addRule('no-trailing-dynamic-import-commas', grs(2025, 'trailingDynamicImportCommas'))
      .markCategory('2025-intl')
      .addRule('no-intl-durationformat', grs(2025, 'intlDurationFormat'));
  }

  if (!isEsVersionFullySupported(2024)) {
    mainConfig
      ?.markCategory('ES2024')
      .addRule('no-arraybuffer-prototype-transfer', grs(2024, 'arrayBufferPrototypeTransfer'))
      .addRule(
        'no-atomics-waitasync', // cspell:disable-line
        grs(2024, 'atomicsWaitAsync'),
      )
      .addRule('no-map-groupby', grs(2024, 'mapGroupBy'))
      .addRule('no-object-groupby', grs(2024, 'objectGroupBy'))
      .addRule(
        'no-promise-withresolvers', // cspell:disable-line
        grs(2024, 'promiseWithResolvers'),
      )
      .addRule('no-regexp-v-flag', grs(2024, 'regexpVFlag'))
      .addRule(
        'no-resizable-and-growable-arraybuffers',
        grs(2024, 'resizableAndGrowableArrayBuffers'),
      )
      .addRule(
        'no-string-prototype-iswellformed', // cspell:disable-line
        grs(2024, 'stringPrototypeIsWellFormed'),
      )
      .addRule(
        'no-string-prototype-towellformed', // cspell:disable-line
        grs(2024, 'stringPrototypeToWellFormed'),
      );
  }

  if (!isEsVersionFullySupported(2023)) {
    mainConfig
      ?.markCategory('ES2023')
      .addRule(
        'no-array-prototype-findlast-findlastindex', // cspell:disable-line
        grs(2023, 'arrayPrototypeFindlastFindLastIndex'),
      )
      .addRule(
        'no-array-prototype-toreversed', // cspell:disable-line
        grs(2023, 'arrayPrototypeToReversed'),
      )
      .addRule(
        'no-array-prototype-tosorted', // cspell:disable-line
        grs(2023, 'arrayPrototypeToSorted'),
      )
      .addRule(
        'no-array-prototype-tospliced', // cspell:disable-line
        grs(2023, 'arrayPrototypeToSpliced'),
      )
      .addRule('no-array-prototype-with', grs(2023, 'arrayPrototypeWith'))
      .addRule('no-hashbang', grs(2023, 'hashbang'))
      .addRule(
        'no-regexp-unicode-property-escapes-2023',
        grs(2023, 'regexpUnicodePropertyEscapes2023'),
      )
      .markCategory('2023-intl')
      .addRule(
        'no-intl-numberformat-prototype-formatrange',
        grs(2023, 'intlNumberFormatPrototypeFormatRange'),
      )
      .addRule(
        'no-intl-numberformat-prototype-formatrangetoparts', // cspell:disable-line
        grs(2023, 'intlNumberFormatPrototypeFormatRangeToParts'),
      )
      .addRule(
        'no-intl-pluralrules-prototype-selectrange', // cspell:disable-line
        grs(2023, 'intlPluralRulesPrototypeSelectRange'),
      );
  }

  if (!isEsVersionFullySupported(2022)) {
    mainConfig
      ?.markCategory('ES2022')
      .addRule('no-arbitrary-module-namespace-names', grs(2022, 'arbitraryModuleNamespaceNames'))
      .addRule('no-array-prototype-at', grs(2022, 'arrayPrototypeAt'))
      .addRule('no-class-instance-fields', grs(2022, 'classInstanceFields'))
      .addRule('no-class-private-fields', grs(2022, 'classPrivateFields'))
      .addRule('no-class-private-methods', grs(2022, 'classPrivateMethods'))
      .addRule('no-class-static-block', grs(2022, 'classStaticBlock'))
      .addRule('no-class-static-fields', grs(2022, 'classStaticFields'))
      .addRule('no-error-cause', grs(2022, 'errorCause'))
      .addRule('no-object-hasown', grs(2022, 'objectHasOwn'))
      .addRule('no-private-in', grs(2022, 'privateIn'))
      .addRule('no-regexp-d-flag', grs(2022, 'regexpDFlag'))
      .addRule(
        'no-regexp-unicode-property-escapes-2022',
        grs(2022, 'regexpUnicodePropertyEscapes2022'),
      )
      .addRule('no-string-prototype-at', grs(2022, 'stringPrototypeAt'))
      .addRule('no-top-level-await', grs(2022, 'topLevelAwait'))
      .markCategory('2022-intl')
      .addRule('no-intl-segmenter', grs(2022, 'intlSegmenter'))
      .addRule(
        'no-intl-supportedvaluesof', // cspell:disable-line
        grs(2022, 'intlSupportedValuesOf'),
      );
  }

  if (!isEsVersionFullySupported(2021)) {
    mainConfig
      ?.markCategory('ES2021')
      .addRule('no-logical-assignment-operators', grs(2021, 'logicalAssignmentOperators'))
      .addRule('no-numeric-separators', grs(2021, 'numericSeparators'))
      .addRule('no-promise-any', grs(2021, 'promiseAny'))
      .addRule(
        'no-regexp-unicode-property-escapes-2021',
        grs(2021, 'regexpUnicodePropertyEscapes2021'),
      )
      .addRule(
        'no-string-prototype-replaceall', // cspell:disable-line
        grs(2021, 'stringPrototypeReplaceAll'),
      )
      .addRule(
        'no-weakrefs', // cspell:disable-line
        grs(2021, 'weakRefs'),
      )
      .markCategory('2021-intl')
      .addRule(
        'no-intl-datetimeformat-prototype-formatrange',
        grs(2021, 'intlDateTimeFormatPrototypeFormatRange'),
      )
      .addRule('no-intl-displaynames', grs(2021, 'intlDisplayNames'))
      .addRule('no-intl-listformat', grs(2021, 'intlListFormat'));
  }

  if (!isEsVersionFullySupported(2020)) {
    mainConfig
      ?.markCategory('ES2020')
      .addRule('no-bigint', grs(2020, 'bigint'))
      .addRule('no-dynamic-import', grs(2020, 'dynamicImport'))
      .addRule('no-export-ns-from', grs(2020, 'exportNsFrom'))
      .addRule('no-global-this', grs(2020, 'globalThis'))
      .addRule('no-import-meta', grs(2020, 'importMeta'))
      .addRule('no-nullish-coalescing-operators', grs(2020, 'nullishCoalescingOperators'))
      .addRule('no-optional-chaining', grs(2020, 'optionalChaining'))
      .addRule('no-promise-all-settled', grs(2020, 'promiseAllSettled'))
      .addRule(
        'no-regexp-unicode-property-escapes-2020',
        grs(2020, 'regexpUnicodePropertyEscapes2020'),
      )
      .addRule('no-string-prototype-matchall', grs(2020, 'stringPrototypeMatchAll'))
      .addRule('no-symbol-matchall', grs(2020, 'symbolMatchAll'))
      .markCategory('2020-intl')
      .addRule('no-intl-locale', grs(2020, 'intlLocale'))
      .addRule('no-intl-relativetimeformat', grs(2020, 'intlRelativeTimeFormat'));
  }

  if (!isEsVersionFullySupported(2019)) {
    mainConfig
      ?.markCategory('ES2019')
      .addRule('no-array-prototype-flat', grs(2019, 'arrayPrototypeFlat'))
      .addRule('no-json-superset', grs(2019, 'jsonSuperset'))
      .addRule(
        'no-object-fromentries', // cspell:disable-line
        grs(2019, 'objectFromEntries'),
      )
      .addRule('no-optional-catch-binding', grs(2019, 'optionalCatchBinding'))
      .addRule(
        'no-regexp-unicode-property-escapes-2019',
        grs(2019, 'regexpUnicodePropertyEscapes2019'),
      )
      .addRule(
        'no-string-prototype-trimstart-trimend', // cspell:disable-line
        grs(2019, 'stringPrototypeTrimStartTrimEnd'),
      )
      .addRule('no-symbol-prototype-description', grs(2019, 'symbolPrototypeDescription'));
  }

  if (!isEsVersionFullySupported(2018)) {
    mainConfig
      ?.markCategory('ES2018')
      .addRule('no-async-iteration', grs(2018, 'asyncIteration'))
      .addRule('no-malformed-template-literals', grs(2018, 'malformedTemplateLiterals'))
      .addRule('no-promise-prototype-finally', grs(2018, 'promisePrototypeFinally'))
      .addRule('no-regexp-lookbehind-assertions', grs(2018, 'regexpLookbehindAssertions'))
      .addRule('no-regexp-named-capture-groups', grs(2018, 'regexpNamedCaptureGroups'))
      .addRule('no-regexp-s-flag', grs(2018, 'regexpSFlag'))
      .addRule('no-regexp-unicode-property-escapes', grs(2018, 'regexpUnicodePropertyEscapes'))
      .addRule('no-rest-spread-properties', grs(2018, 'restSpreadProperties'))
      .markCategory('2018-intl')
      .addRule(
        'no-intl-numberformat-prototype-formattoparts',
        grs(2018, 'intlNumberFormatPrototypeFormatToParts'),
      )
      .addRule('no-intl-pluralrules', grs(2018, 'intlPluralRules'));
  }

  if (!isEsVersionFullySupported(2017)) {
    mainConfig
      ?.markCategory('ES2017')
      .addRule('no-async-functions', grs(2017, 'asyncFunctions'))
      .addRule('no-atomics', grs(2017, 'atomics'))
      .addRule('no-object-entries', grs(2017, 'objectEntries'))
      .addRule('no-object-getownpropertydescriptors', grs(2017, 'objectGetOwnPropertyDescriptors'))
      .addRule('no-object-values', grs(2017, 'objectValues'))
      .addRule('no-shared-array-buffer', grs(2017, 'sharedArrayBuffer'))
      .addRule('no-string-prototype-padstart-padend', grs(2017, 'stringPrototypePadStartPadEnd'))
      .addRule('no-trailing-function-commas', grs(2017, 'trailingFunctionCommas'))
      .markCategory('2017-intl')
      .addRule(
        'no-intl-datetimeformat-prototype-formattoparts',
        grs(2017, 'intlDateTimeFormatPrototypeFormatToParts'),
      );
  }

  if (!isEsVersionFullySupported(2016)) {
    mainConfig
      ?.markCategory('ES2016')
      .addRule('no-array-prototype-includes', grs(2016, 'arrayPrototypeIncludes'))
      .addRule('no-exponential-operators', grs(2016, 'exponentialOperators'))
      .markCategory('2016-intl')
      .addRule('no-intl-getcanonicallocales', grs(2016, 'intlGetCanonicalLocales'));
  }

  if (!isEsVersionFullySupported(2015)) {
    mainConfig
      ?.markCategory('ES2015')
      .addRule('no-array-from', grs(2015, 'arrayFrom'))
      .addRule('no-array-of', grs(2015, 'arrayOf'))
      .addRule('no-array-prototype-copywithin', grs(2015, 'arrayPrototypeCopyWithin'))
      .addRule('no-array-prototype-entries', grs(2015, 'arrayPrototypeEntries'))
      .addRule('no-array-prototype-fill', grs(2015, 'arrayPrototypeFill'))
      .addRule('no-array-prototype-find', grs(2015, 'arrayPrototypeFind'))
      .addRule('no-array-prototype-findindex', grs(2015, 'arrayPrototypeFindIndex'))
      .addRule('no-array-prototype-keys', grs(2015, 'arrayPrototypeKeys'))
      .addRule('no-array-prototype-values', grs(2015, 'arrayPrototypeValues'))
      .addRule('no-arrow-functions', grs(2015, 'arrowFunctions'))
      .addRule('no-binary-numeric-literals', grs(2015, 'binaryNumericLiterals'))
      .addRule('no-block-scoped-functions', grs(2015, 'blockScopedFunctions'))
      .addRule('no-block-scoped-variables', grs(2015, 'blockScopedVariables'))
      .addRule('no-classes', grs(2015, 'classes'))
      .addRule('no-computed-properties', grs(2015, 'computedProperties'))
      .addRule('no-default-parameters', grs(2015, 'defaultParameters'))
      .addRule('no-destructuring', grs(2015, 'destructuring'))
      .addRule('no-for-of-loops', grs(2015, 'forOfLoops'))
      .addRule('no-generators', grs(2015, 'generators'))
      .addRule('no-map', grs(2015, 'map'))
      .addRule('no-math-acosh', grs(2015, 'mathAcosh'))
      .addRule('no-math-asinh', grs(2015, 'mathAsinh'))
      .addRule('no-math-atanh', grs(2015, 'mathAtanh'))
      .addRule('no-math-cbrt', grs(2015, 'mathCbrt'))
      .addRule('no-math-clz32', grs(2015, 'mathClz32'))
      .addRule('no-math-cosh', grs(2015, 'mathCosh'))
      .addRule('no-math-expm1', grs(2015, 'mathExpm1'))
      .addRule('no-math-fround', grs(2015, 'mathFround'))
      .addRule('no-math-hypot', grs(2015, 'mathHypot'))
      .addRule('no-math-imul', grs(2015, 'mathImul'))
      .addRule('no-math-log10', grs(2015, 'mathLog10'))
      .addRule('no-math-log1p', grs(2015, 'mathLog1p'))
      .addRule('no-math-log2', grs(2015, 'mathLog2'))
      .addRule('no-math-sign', grs(2015, 'mathSign'))
      .addRule('no-math-sinh', grs(2015, 'mathSinh'))
      .addRule('no-math-tanh', grs(2015, 'mathTanh'))
      .addRule('no-math-trunc', grs(2015, 'mathTrunc'))
      .addRule('no-modules', grs(2015, 'modules'))
      .addRule('no-new-target', grs(2015, 'newTarget'))
      .addRule('no-number-epsilon', grs(2015, 'numberEpsilon'))
      .addRule('no-number-isfinite', grs(2015, 'numberIsFinite'))
      .addRule('no-number-isinteger', grs(2015, 'numberIsInteger'))
      .addRule('no-number-isnan', grs(2015, 'numberIsNan'))
      .addRule('no-number-issafeinteger', grs(2015, 'numberIsSafeInteger'))
      .addRule(
        'no-number-maxsafeinteger', // cspell:disable-line
        grs(2015, 'numberMaxSafeInteger'),
      )
      .addRule(
        'no-number-minsafeinteger', // cspell:disable-line
        grs(2015, 'numberMinSafeInteger'),
      )
      .addRule('no-number-parsefloat', grs(2015, 'numberParseFloat'))
      .addRule('no-number-parseint', grs(2015, 'numberParseInt'))
      .addRule('no-object-assign', grs(2015, 'objectAssign'))
      .addRule('no-object-getownpropertysymbols', grs(2015, 'objectGetOwnPropertySymbols'))
      .addRule('no-object-is', grs(2015, 'objectIs'))
      .addRule('no-object-setprototypeof', grs(2015, 'objectSetPrototypeOf'))
      .addRule('no-object-super-properties', grs(2015, 'objectSuperProperties'))
      .addRule('no-octal-numeric-literals', grs(2015, 'octalNumericLiterals'))
      .addRule('no-promise', grs(2015, 'promise'))
      .addRule('no-property-shorthands', grs(2015, 'propertyShorthands'))
      .addRule('no-proxy', grs(2015, 'proxy'))
      .addRule('no-reflect', grs(2015, 'reflect'))
      .addRule('no-regexp-prototype-flags', grs(2015, 'regexpPrototypeFlags'))
      .addRule('no-regexp-u-flag', grs(2015, 'regexpUFlag'))
      .addRule('no-regexp-y-flag', grs(2015, 'regexpYFlag'))
      .addRule('no-rest-parameters', grs(2015, 'restParameters'))
      .addRule('no-set', grs(2015, 'set'))
      .addRule('no-spread-elements', grs(2015, 'spreadElements'))
      .addRule('no-string-fromcodepoint', grs(2015, 'stringFromCodePoint'))
      .addRule('no-string-prototype-codepointat', grs(2015, 'stringPrototypeCodePointAt'))
      .addRule('no-string-prototype-endswith', grs(2015, 'stringPrototypeEndsWith'))
      .addRule('no-string-prototype-includes', grs(2015, 'stringPrototypeIncludes'))
      .addRule('no-string-prototype-normalize', grs(2015, 'stringPrototypeNormalize'))
      .addRule('no-string-prototype-repeat', grs(2015, 'stringPrototypeRepeat'))
      .addRule('no-string-prototype-startswith', grs(2015, 'stringPrototypeStartsWith'))
      .addRule('no-string-raw', grs(2015, 'stringRaw'))
      .addRule('no-subclassing-builtins', grs(2015, 'subclassingBuiltins'))
      .addRule('no-symbol', grs(2015, 'symbol'))
      .addRule('no-template-literals', grs(2015, 'templateLiterals'))
      .addRule('no-typed-arrays', grs(2015, 'typedArrays'))
      .addRule('no-unicode-codepoint-escapes', grs(2015, 'unicodeCodepointEscapes'))
      .addRule('no-weak-map', grs(2015, 'weakMap'))
      .addRule('no-weak-set', grs(2015, 'weakSet'));
  }

  if (!isEsVersionFullySupported(5)) {
    mainConfig
      ?.markCategory('ES5')
      .addRule('no-accessor-properties', grs(5, 'accessorProperties'))
      .addRule('no-array-isarray', grs(5, 'arrayIsArray'))
      .addRule('no-array-prototype-every', grs(5, 'arrayPrototypeEvery'))
      .addRule('no-array-prototype-filter', grs(5, 'arrayPrototypeFilter'))
      .addRule('no-array-prototype-foreach', grs(5, 'arrayPrototypeForEach'))
      .addRule('no-array-prototype-indexof', grs(5, 'arrayPrototypeIndexOf'))
      .addRule('no-array-prototype-lastindexof', grs(5, 'arrayPrototypeLastIndexOf'))
      .addRule('no-array-prototype-map', grs(5, 'arrayPrototypeMap'))
      .addRule('no-array-prototype-reduce', grs(5, 'arrayPrototypeReduce'))
      .addRule('no-array-prototype-reduceright', grs(5, 'arrayPrototypeReduceRight'))
      .addRule('no-array-prototype-some', grs(5, 'arrayPrototypeSome'))
      .addRule('no-date-now', grs(5, 'dateNow'))
      .addRule('no-function-prototype-bind', grs(5, 'functionPrototypeBind'))
      .addRule('no-json', grs(5, 'json'))
      .addRule('no-keyword-properties', grs(5, 'keywordProperties'))
      .addRule('no-object-create', grs(5, 'objectCreate'))
      .addRule('no-object-defineproperties', grs(5, 'objectDefineProperties'))
      .addRule('no-object-defineproperty', grs(5, 'objectDefineProperty'))
      .addRule('no-object-freeze', grs(5, 'objectFreeze'))
      .addRule('no-object-getownpropertydescriptor', grs(5, 'objectGetOwnPropertyDescriptor'))
      .addRule('no-object-getownpropertynames', grs(5, 'objectGetOwnPropertyNames'))
      .addRule('no-object-getprototypeof', grs(5, 'objectGetPrototypeOf'))
      .addRule('no-object-isextensible', grs(5, 'objectIsExtensible'))
      .addRule('no-object-isfrozen', grs(5, 'objectIsFrozen'))
      .addRule('no-object-issealed', grs(5, 'objectIsSealed'))
      .addRule('no-object-keys', grs(5, 'objectKeys'))
      .addRule('no-object-preventextensions', grs(5, 'objectPreventExtensions'))
      .addRule('no-object-seal', grs(5, 'objectSeal'))
      .addRule('no-string-prototype-trim', grs(5, 'stringPrototypeTrim'))
      .addRule('no-trailing-commas', grs(5, 'trailingCommas'));
  }

  mainConfig
    ?.markCategory('Legacy')
    .addRule('no-date-prototype-getyear-setyear', OFF)
    .addRule('no-date-prototype-togmtstring', OFF)
    .addRule('no-escape-unescape', OFF)
    .addRule('no-function-declarations-in-if-statement-clauses-without-block', OFF)
    .addRule('no-initializers-in-for-in', OFF)
    .addRule('no-labelled-function-declarations', OFF)
    .addRule('no-legacy-object-prototype-accessor-methods', OFF)
    .addRule('no-regexp-prototype-compile', OFF)
    .addRule('no-shadow-catch-param', OFF)
    .addRule('no-string-create-html-methods', OFF)
    .addRule('no-string-prototype-substr', OFF)
    .addRule('no-string-prototype-trimleft-trimright', OFF)
    .markCategory('Non-standards')
    .addRule('no-nonstandard-array-properties', OFF)
    .addRule('no-nonstandard-array-prototype-properties', OFF)
    .addRule('no-nonstandard-arraybuffer-properties', OFF)
    .addRule('no-nonstandard-arraybuffer-prototype-properties', OFF)
    .addRule('no-nonstandard-asyncdisposablestack-properties', OFF)
    .addRule('no-nonstandard-asyncdisposablestack-prototype-properties', OFF)
    .addRule('no-nonstandard-atomics-properties', OFF)
    .addRule('no-nonstandard-bigint-properties', OFF)
    .addRule('no-nonstandard-bigint-prototype-properties', OFF)
    .addRule('no-nonstandard-boolean-properties', OFF)
    .addRule('no-nonstandard-boolean-prototype-properties', OFF)
    .addRule('no-nonstandard-dataview-properties', OFF)
    .addRule('no-nonstandard-dataview-prototype-properties', OFF)
    .addRule('no-nonstandard-date-properties', OFF)
    .addRule('no-nonstandard-date-prototype-properties', OFF)
    .addRule('no-nonstandard-disposablestack-properties', OFF)
    .addRule('no-nonstandard-disposablestack-prototype-properties', OFF)
    .addRule('no-nonstandard-error-properties', OFF)
    .addRule('no-nonstandard-finalizationregistry-properties', OFF)
    .addRule('no-nonstandard-finalizationregistry-prototype-properties', OFF)
    .addRule('no-nonstandard-function-properties', OFF)
    .addRule('no-nonstandard-intl-collator-properties', OFF)
    .addRule('no-nonstandard-intl-collator-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-datetimeformat-properties', OFF)
    .addRule('no-nonstandard-intl-datetimeformat-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-displaynames-properties', OFF)
    .addRule('no-nonstandard-intl-displaynames-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-durationformat-properties', OFF)
    .addRule('no-nonstandard-intl-durationformat-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-listformat-properties', OFF)
    .addRule('no-nonstandard-intl-listformat-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-locale-properties', OFF)
    .addRule('no-nonstandard-intl-locale-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-numberformat-properties', OFF)
    .addRule('no-nonstandard-intl-numberformat-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-pluralrules-properties', OFF)
    .addRule('no-nonstandard-intl-pluralrules-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-properties', OFF)
    .addRule('no-nonstandard-intl-relativetimeformat-properties', OFF)
    .addRule('no-nonstandard-intl-relativetimeformat-prototype-properties', OFF)
    .addRule('no-nonstandard-intl-segmenter-properties', OFF)
    .addRule('no-nonstandard-intl-segmenter-prototype-properties', OFF)
    .addRule('no-nonstandard-iterator-properties', OFF)
    .addRule('no-nonstandard-iterator-prototype-properties', OFF)
    .addRule('no-nonstandard-json-properties', OFF)
    .addRule('no-nonstandard-map-properties', OFF)
    .addRule('no-nonstandard-map-prototype-properties', OFF)
    .addRule('no-nonstandard-math-properties', OFF)
    .addRule('no-nonstandard-number-properties', OFF)
    .addRule('no-nonstandard-number-prototype-properties', OFF)
    .addRule('no-nonstandard-object-properties', OFF)
    .addRule('no-nonstandard-promise-properties', OFF)
    .addRule('no-nonstandard-promise-prototype-properties', OFF)
    .addRule('no-nonstandard-proxy-properties', OFF)
    .addRule('no-nonstandard-reflect-properties', OFF)
    .addRule('no-nonstandard-regexp-properties', OFF)
    .addRule('no-nonstandard-regexp-prototype-properties', OFF)
    .addRule('no-nonstandard-set-properties', OFF)
    .addRule('no-nonstandard-set-prototype-properties', OFF)
    .addRule('no-nonstandard-sharedarraybuffer-properties', OFF)
    .addRule('no-nonstandard-sharedarraybuffer-prototype-properties', OFF)
    .addRule('no-nonstandard-string-properties', OFF)
    .addRule('no-nonstandard-string-prototype-properties', OFF)
    .addRule('no-nonstandard-symbol-properties', OFF)
    .addRule('no-nonstandard-symbol-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-duration-properties', OFF)
    .addRule('no-nonstandard-temporal-duration-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-instant-properties', OFF)
    .addRule('no-nonstandard-temporal-instant-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-now-properties', OFF)
    .addRule('no-nonstandard-temporal-plaindate-properties', OFF)
    .addRule('no-nonstandard-temporal-plaindate-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-plaindatetime-properties', OFF)
    .addRule('no-nonstandard-temporal-plaindatetime-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-plainmonthday-properties', OFF)
    .addRule('no-nonstandard-temporal-plainmonthday-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-plaintime-properties', OFF)
    .addRule('no-nonstandard-temporal-plaintime-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-plainyearmonth-properties', OFF)
    .addRule('no-nonstandard-temporal-plainyearmonth-prototype-properties', OFF)
    .addRule('no-nonstandard-temporal-properties', OFF)
    .addRule('no-nonstandard-temporal-zoneddatetime-properties', OFF)
    .addRule('no-nonstandard-temporal-zoneddatetime-prototype-properties', OFF)
    .addRule('no-nonstandard-typed-array-properties', OFF)
    .addRule('no-nonstandard-typed-array-prototype-properties', OFF)
    .addRule('no-nonstandard-weakmap-properties', OFF)
    .addRule('no-nonstandard-weakmap-prototype-properties', OFF)
    .addRule('no-nonstandard-weakref-properties', OFF)
    .addRule('no-nonstandard-weakref-prototype-properties', OFF)
    .addRule('no-nonstandard-weakset-properties', OFF)
    .addRule('no-nonstandard-weakset-prototype-properties', OFF)
    .enableConfigTesterForPlugin('es')
    .addOverrides();
};

export default defineUnConfig<EsEslintConfigOptions>('es', {
  enabledBy: false,
  phase: 'late',
  after: ['ts'],
})((context, optionsRaw) => buildEsConfigs(context, optionsRaw));
