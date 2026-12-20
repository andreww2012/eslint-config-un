/* eslint-disable vitest/require-hook -- `RuleTester` generates its own `describe`/`it` blocks */
/* eslint-disable no-template-curly-in-string -- Some test cases have template literal types */
import path from 'node:path';
import {Linter, RuleTester} from 'eslint';
import {parser as typescriptParser} from 'typescript-eslint';
import {preferLogicalOr} from '../../../src/plugin-un/rules/prefer-logical-or';

const RULE_NAME = 'prefer-logical-or';

const FIXTURES_DIRECTORY = path.join(import.meta.dirname, 'fixtures');

const TYPED_FILE_PATH = path.join(FIXTURES_DIRECTORY, 'file.ts');

const withFix = (code: string, output: string, errorCount = 1, messageId = 'preferLogicalOr') => ({
  code,
  output,
  errors: Array.from({length: errorCount}, () => ({messageId})),
});

const withFixForFalsyFallback = (code: string, output: string) =>
  withFix(code, output, 1, 'preferLogicalOrForFalsyFallback');

const withSuggestionForZero = (code: string, output: string) => ({
  code,
  errors: [
    {messageId: 'preferLogicalOrForZero', suggestions: [{messageId: 'replaceOperator', output}]},
  ],
});

const withTypedFile = <TestCase extends {code: string}>(testCase: TestCase) => ({
  ...testCase,
  filename: TYPED_FILE_PATH,
});

const typeAwareRuleTester = new RuleTester({
  languageOptions: {
    parser: typescriptParser,
    parserOptions: {projectService: true, tsconfigRootDir: FIXTURES_DIRECTORY},
  },
});

typeAwareRuleTester.run(RULE_NAME, preferLogicalOr, {
  valid: [
    'declare const value: object | undefined; value || {};',

    // Can be falsy without being nullish
    "declare const value: string | undefined; value ?? 'default';",
    'declare const value: number | null; value ?? 1;',
    'declare const value: bigint | undefined; value ?? 1n;',
    'declare const value: boolean | undefined; value ?? true;',
    'declare const value: false | undefined; value ?? true;',
    "declare const value: '' | 'text' | undefined; value ?? 'default';",
    'declare const value: 0 | 1 | undefined; value ?? 1;',
    'declare const value: 0n | undefined; value ?? 1n;',
    'declare const value: object | string | undefined; value ?? {};',
    "declare let value: string | undefined; value ??= 'default';",
    "declare const object: {key?: string}; object.key ??= 'default';",

    // Enums
    'enum Level { Off, On } declare const level: Level | undefined; level ?? Level.On;',
    "enum Text { Empty = '', Full = 'full' } declare const text: Text | undefined; text ?? Text.Full;",
    'declare function getLevel(): number; enum Level { Computed = getLevel() } declare const level: Level | undefined; level ?? 1;',
    // Any number can be assigned to a numeric enum, like a combination of flags
    'enum Permission { Read = 1, Write = 2 } declare const mask: Permission | undefined; mask ?? Permission.Read;',
    'enum Permission { Read = 1, Write = 2 } declare const mask: Permission.Read | undefined; mask ?? Permission.Read;',

    // Template literal and intrinsic string types that allow an empty string
    "declare const value: `${string}` | undefined; value ?? 'default';",
    "declare const value: Uppercase<string> | undefined; value ?? 'DEFAULT';",

    // Branded primitives are still primitives at runtime
    "declare const id: (string & {brand: 'id'}) | undefined; id ?? 'default';",
    "declare const count: (number & {brand: 'count'}) | undefined; count ?? 1;",
    "declare const id: (bigint & {brand: 'id'}) | undefined; id ?? 1n;",

    // Object types a primitive can be assigned to
    'declare const value: {} | undefined; value ?? 1;',
    'declare const value: Object | undefined; value ?? 1;',
    'declare const value: {length: number} | undefined; value ?? [];',
    'declare const value: {toFixed: () => string} | undefined; value ?? 1;',
    'interface HTMLAllCollection { item: (index: number) => unknown } declare const all: HTMLAllCollection | undefined; all ?? [];',

    // Can be anything
    'declare const value: any; value ?? 1;',
    'declare const value: unknown; value ?? 1;',
    'declare function getValue(): void; getValue() ?? 1;',
    'function foo<T>(value: T) { return value ?? 1; }',
    'function foo<T>(value: T & {}) { return value ?? 1; }',
    "function foo<T>(value: (T & {brand: 'id'}) | undefined) { return value ?? 1; }",

    // Generic types are judged by their constraints
    "function foo<T extends string | undefined>(value: T) { return value ?? 'default'; }",
    "function foo<T>(key: keyof T | undefined) { return key ?? 'default'; }",
    "function foo<T extends {key?: string}>(object: T) { return object.key ?? 'default'; }",

    // Always nullish, which is more likely a wrong type
    'declare const value: null; value ?? 1;',
    'declare const value: undefined; value ?? 1;',
    'declare const value: null | undefined; value ?? 1;',
    'declare const value: never; value ?? 1;',
    'declare const object: {key: 1}; declare const key: string; (key in object ? (object[key] as never) : null) ?? 1;',

    // The result of `a ?? b` can be falsy if `a` can be
    "declare const first: string | undefined; declare const second: object | undefined; first ?? second ?? 'default';",

    // `||` would replace a falsy value with a different one
    "declare const value: string | number | undefined; value ?? '';",
    'declare const value: string | number | undefined; value ?? 0;',
    "declare const value: boolean | string | undefined; value ?? '';",
    'declare const value: string | undefined; value ?? false;',
    'declare const value: number | undefined; value ?? 0n;',
    'declare const value: bigint | undefined; value ?? 0;',
    "declare const value: 0 | 1 | undefined; value ?? '';",
    "enum Text { Empty = '', Full = 'full' } declare const text: Text | undefined; text ?? 0;",
    "declare const value: any; value ?? '';",
    'declare const value: unknown; value ?? false;',
    "declare const value: {} | undefined; value ?? '';",
    "declare const value: {toString: () => string} | undefined; value ?? '';",
    "declare function getValue(): void; getValue() ?? '';",
    "function foo<T>(value: T) { return value ?? ''; }",
    "function foo<T>(value: T & {}) { return value ?? ''; }",
    "function foo<T extends string | number>(value: T | undefined) { return value ?? ''; }",
    "interface HTMLAllCollection { item: (index: number) => unknown } declare const all: HTMLAllCollection | undefined; all ?? '';",

    // The right side is not a falsy literal
    "declare const value: string | undefined; value ?? ' ';",
    'declare const value: string | undefined; value ?? null;',
    'declare const value: string | undefined; declare const key: string; value ?? `${key}`;',
    "declare const value: string | undefined; const EMPTY = ''; value ?? EMPTY;",
    'declare const value: boolean | undefined; value ?? !true;',
    'declare const value: number | undefined; value ?? -0;',

    // Assigning a property may call a setter, even if the value is the same
    "declare const object: {key?: string}; object.key ??= '';",
    'declare const counts: Record<string, number>; counts.first ??= 0;',

    // Always nullish
    "declare const value: undefined; value ?? '';",
  ].map((code) => withTypedFile({code})),
  invalid: [
    withFix(
      'declare const value: object | undefined; value ?? {};',
      'declare const value: object | undefined; value || {};',
    ),
    withFix(
      'declare const value: {key: number} | null; value ?? {key: 1};',
      'declare const value: {key: number} | null; value || {key: 1};',
    ),
    withFix(
      'declare const items: string[] | undefined; items ?? [];',
      'declare const items: string[] | undefined; items || [];',
    ),
    withFix(
      'declare const callback: (() => void) | undefined; callback ?? (() => {});',
      'declare const callback: (() => void) | undefined; callback || (() => {});',
    ),
    withFix(
      'declare const value: Date | null | undefined; value ?? new Date();',
      'declare const value: Date | null | undefined; value || new Date();',
    ),
    withFix(
      'declare const user: {address?: {city: string}} | undefined; user?.address ?? {};',
      'declare const user: {address?: {city: string}} | undefined; user?.address || {};',
    ),
    withFix(
      'function foo<T extends object>(value: T | undefined) { return value ?? {}; }',
      'function foo<T extends object>(value: T | undefined) { return value || {}; }',
    ),

    // No primitive has the members of both types
    withFix(
      "declare const value: ({length: number} & {brand: 1}) | undefined; value ?? '';",
      "declare const value: ({length: number} & {brand: 1}) | undefined; value || '';",
    ),

    // Truthy primitives
    withFix(
      'declare const value: true | undefined; value ?? false;',
      'declare const value: true | undefined; value || false;',
    ),
    withFix(
      "declare const value: 'first' | 'second' | undefined; value ?? 'first';",
      "declare const value: 'first' | 'second' | undefined; value || 'first';",
    ),
    withFix(
      'declare const value: 1 | -1 | null; value ?? 1;',
      'declare const value: 1 | -1 | null; value || 1;',
    ),
    withFix(
      'declare const value: 1n | undefined; value ?? 2n;',
      'declare const value: 1n | undefined; value || 2n;',
    ),
    withFix(
      'declare const value: symbol | undefined; value ?? Symbol();',
      'declare const value: symbol | undefined; value || Symbol();',
    ),
    withFix(
      "declare const value: `id-${string}` | undefined; value ?? 'id-0';",
      "declare const value: `id-${string}` | undefined; value || 'id-0';",
    ),
    withFix(
      "declare const value: ('id' & {brand: 'id'}) | undefined; value ?? 'id';",
      "declare const value: ('id' & {brand: 'id'}) | undefined; value || 'id';",
    ),
    withFix(
      "enum Color { Red = 'red' } declare const color: Color | undefined; color ?? Color.Red;",
      "enum Color { Red = 'red' } declare const color: Color | undefined; color || Color.Red;",
    ),
    withFix(
      "function foo<T extends 'first' | 'second'>(value: T | undefined) { return value ?? 'first'; }",
      "function foo<T extends 'first' | 'second'>(value: T | undefined) { return value || 'first'; }",
    ),

    // `||` would only replace `''` with `''`, `false` with `false` and so on
    ...(
      [
        ['string', "''"],
        ['string', "('')"],
        ['string', "'' as string"],
        ['string', "'' satisfies string"],
        ['string', "<string>''"],
        ['object | string', "''"],
        ["'' | 'text'", "''"],
        ['`${string}`', "''"],
        ['Uppercase<string>', "''"],
        ["string & {brand: 'id'}", "''"],
        ['{length: number}', "''"],
        ['boolean', 'false'],
        ['false', 'false'],
        ['bigint', '0n'],
        ['0n | 1n', '0n'],
        // Unlike a `number`, cannot be `NaN`
        ['0 | 1', '0'],
      ] satisfies [type: string, fallback: string][]
    ).map(([type, fallback]) =>
      withFixForFalsyFallback(
        `declare const value: (${type}) | undefined; value ?? ${fallback};`,
        `declare const value: (${type}) | undefined; value || ${fallback};`,
      ),
    ),
    withFixForFalsyFallback(
      "declare const value: string; value ?? '';",
      "declare const value: string; value || '';",
    ),
    withFixForFalsyFallback(
      "function foo<T>(value: (T & string) | undefined) { return value ?? ''; }",
      "function foo<T>(value: (T & string) | undefined) { return value || ''; }",
    ),
    withFixForFalsyFallback(
      "enum Text { Empty = '', Full = 'full' } declare const text: Text | undefined; text ?? '';",
      "enum Text { Empty = '', Full = 'full' } declare const text: Text | undefined; text || '';",
    ),
    withFixForFalsyFallback(
      "function foo<T extends string | undefined>(value: T) { return value ?? ''; }",
      "function foo<T extends string | undefined>(value: T) { return value || ''; }",
    ),
    withFixForFalsyFallback(
      "function foo<T extends {key?: string}>(object: T) { return object.key ?? ''; }",
      "function foo<T extends {key?: string}>(object: T) { return object.key || ''; }",
    ),

    // `||` would also replace `NaN`
    ...['number', "number & {brand: 'count'}", '{toFixed: () => string}'].map((type) =>
      withSuggestionForZero(
        `declare const value: (${type}) | undefined; value ?? 0;`,
        `declare const value: (${type}) | undefined; value || 0;`,
      ),
    ),
    withSuggestionForZero(
      'enum Level { Off, On } declare const level: Level | undefined; level ?? 0;',
      'enum Level { Off, On } declare const level: Level | undefined; level || 0;',
    ),
    withSuggestionForZero(
      'declare function getLevel(): number; enum Level { Computed = getLevel() } declare const level: Level | undefined; level ?? 0;',
      'declare function getLevel(): number; enum Level { Computed = getLevel() } declare const level: Level | undefined; level || 0;',
    ),
    withSuggestionForZero(
      'function foo<T extends number>(value: T | undefined) { return value ?? 0; }',
      'function foo<T extends number>(value: T | undefined) { return value || 0; }',
    ),

    // Logical assignment
    withFixForFalsyFallback(
      "declare let value: string | undefined; value ??= '';",
      "declare let value: string | undefined; value ||= '';",
    ),
    withFixForFalsyFallback(
      'declare let value: boolean | undefined; value ??= false;',
      'declare let value: boolean | undefined; value ||= false;',
    ),
    withSuggestionForZero(
      'declare let value: number | undefined; value ??= 0;',
      'declare let value: number | undefined; value ||= 0;',
    ),
    withFix(
      'declare let cache: Map<string, number> | undefined; cache ??= new Map();',
      'declare let cache: Map<string, number> | undefined; cache ||= new Map();',
    ),
    withFix(
      'declare const object: {items?: string[]}; object.items ??= [];',
      'declare const object: {items?: string[]}; object.items ||= [];',
    ),

    // Parentheses and comments
    withFix(
      'declare const value: object | undefined; (value) /* comment */ ?? {};',
      'declare const value: object | undefined; (value) /* comment */ || {};',
    ),
    withFix(
      'declare const value: object | undefined; declare const flag: boolean; flag && (value ?? {});',
      'declare const value: object | undefined; declare const flag: boolean; flag && (value || {});',
    ),
    withFix(
      "declare const first: object | undefined; declare const second: string | undefined; first ?? second ?? 'default';",
      "declare const first: object | undefined; declare const second: string | undefined; (first || second) ?? 'default';",
    ),
    withFix(
      'declare const first: object | undefined; declare const second: object | undefined; (first ?? second) ?? {};',
      'declare const first: object | undefined; declare const second: object | undefined; (first || second) || {};',
      2,
    ),
    withFix(
      'declare const first: object | undefined; declare const second: object | undefined; first ?? second ?? {};',
      'declare const first: object | undefined; declare const second: object | undefined; first || second || {};',
      2,
    ),
    withFix(
      'declare const first: object | undefined; declare const second: object | undefined; declare const third: object | undefined; first ?? second ?? third ?? {};',
      'declare const first: object | undefined; declare const second: object | undefined; declare const third: object | undefined; first || second || third || {};',
      3,
    ),
    withFix(
      "declare const first: object | undefined; declare const second: object | undefined; declare const text: string | undefined; first ?? second ?? text ?? 'default';",
      "declare const first: object | undefined; declare const second: object | undefined; declare const text: string | undefined; (first || second || text) ?? 'default';",
      2,
    ),
    withFix(
      'declare const nothing: null; declare const value: object | undefined; nothing ?? value ?? {};',
      'declare const nothing: null; declare const value: object | undefined; (nothing ?? value) || {};',
    ),
    withFix(
      'declare const first: object | undefined; declare const second: object | undefined; first ?? (second ?? {});',
      'declare const first: object | undefined; declare const second: object | undefined; first || (second || {});',
      2,
    ),

    // Chains where the operators can be replaced for different reasons
    {
      code: "declare const first: object | undefined; declare const second: string | undefined; first ?? second ?? '';",
      output:
        "declare const first: object | undefined; declare const second: string | undefined; first || second || '';",
      errors: [{messageId: 'preferLogicalOr'}, {messageId: 'preferLogicalOrForFalsyFallback'}],
    },
    withFixForFalsyFallback(
      "declare const nothing: null; declare const text: string | undefined; declare const last: object; nothing ?? text ?? '' ?? last;",
      "declare const nothing: null; declare const text: string | undefined; declare const last: object; ((nothing ?? text) || '') ?? last;",
    ),
    withSuggestionForZero(
      'declare const nothing: null; declare const count: number | undefined; declare const last: object; nothing ?? count ?? 0 ?? last;',
      'declare const nothing: null; declare const count: number | undefined; declare const last: object; ((nothing ?? count) || 0) ?? last;',
    ),
    {
      code: 'declare const first: object | undefined; declare const count: number | undefined; first ?? count ?? 0;',
      // The autofix leaves out the operator that only has a suggestion
      output:
        'declare const first: object | undefined; declare const count: number | undefined; (first || count) ?? 0;',
      errors: [
        {messageId: 'preferLogicalOr'},
        {
          messageId: 'preferLogicalOrForZero',
          suggestions: [
            {
              messageId: 'replaceOperator',
              output:
                'declare const first: object | undefined; declare const count: number | undefined; (first ?? count) || 0;',
            },
          ],
        },
      ],
    },
    {
      code: 'declare const value: number | undefined; value ?? 0 ?? 0;',
      errors: [
        {
          messageId: 'preferLogicalOrForZero',
          suggestions: [
            {
              messageId: 'replaceOperator',
              output: 'declare const value: number | undefined; (value || 0) ?? 0;',
            },
          ],
        },
        {
          messageId: 'preferLogicalOrForZero',
          suggestions: [
            {
              messageId: 'replaceOperator',
              output: 'declare const value: number | undefined; (value ?? 0) || 0;',
            },
          ],
        },
      ],
    },

    // Without a semicolon, the added parentheses would be a call of the value on the previous line
    withFixForFalsyFallback(
      "declare const first: string | undefined; declare const second: string | undefined; const copy = first\nfirst ?? second ?? ''",
      "declare const first: string | undefined; declare const second: string | undefined; const copy = first\n;(first ?? second) || ''",
    ),
    withFixForFalsyFallback(
      "declare const nothing: null; declare const text: string | undefined; declare const last: object; const copy = text\nnothing ?? text ?? '' ?? last",
      "declare const nothing: null; declare const text: string | undefined; declare const last: object; const copy = text\n;((nothing ?? text) || '') ?? last",
    ),
    withSuggestionForZero(
      'declare const count: number | undefined; declare const last: object; const copy = count\ncount ?? 0 ?? last',
      'declare const count: number | undefined; declare const last: object; const copy = count\n;(count || 0) ?? last',
    ),

    {
      code: 'declare const value: object | undefined;\nvalue ?? {};',
      output: 'declare const value: object | undefined;\nvalue || {};',
      errors: [
        {
          message:
            'Use `||` instead of `??`: they work the same here, because the left side cannot be `false`, `0`, `0n`, `NaN` or an empty string.',
          line: 2,
          column: 7,
          endColumn: 9,
        },
      ],
    },
    {
      code: 'declare let value: object | undefined;\nvalue ??= {};',
      output: 'declare let value: object | undefined;\nvalue ||= {};',
      errors: [
        {
          message:
            'Use `||=` instead of `??=`: they work the same here, because the left side cannot be `false`, `0`, `0n`, `NaN` or an empty string.',
          line: 2,
          column: 7,
          endColumn: 10,
        },
      ],
    },
    {
      code: "declare const value: string | undefined;\nvalue ?? '';",
      output: "declare const value: string | undefined;\nvalue || '';",
      errors: [
        {
          message:
            "Use `||` instead of `??`: they work the same here, because `||` would only replace `''` with `''`.",
        },
      ],
    },
    {
      code: 'declare let value: number | undefined;\nvalue ??= 0;',
      errors: [
        {
          message:
            'Use `||=` instead of `??=`: they only differ here if the left side is `NaN` or `-0`, which `||=` replaces with `0`.',
          suggestions: [
            {
              desc: 'Replace `??=` with `||=`, which also replaces `NaN` and `-0` with `0`',
              output: 'declare let value: number | undefined;\nvalue ||= 0;',
            },
          ],
        },
      ],
    },
  ].map(withTypedFile),
});

// Without node maps, the rule can't get the types of the nodes
const typeAwareRuleTesterWithoutNodeMaps = new RuleTester({
  languageOptions: {
    parser: typescriptParser,
    parserOptions: {
      projectService: true,
      tsconfigRootDir: FIXTURES_DIRECTORY,
      preserveNodeMaps: false,
    },
  },
});

typeAwareRuleTesterWithoutNodeMaps.run(
  `${RULE_NAME} (type information without node maps)`,
  preferLogicalOr,
  {
    valid: [withTypedFile({code: 'declare const value: object | undefined; value ?? {};'})],
    invalid: [],
  },
);

it('throws without type information', () => {
  expect(() =>
    new Linter().verify('value ?? {};', {
      plugins: {un: {rules: {[RULE_NAME]: preferLogicalOr}}},
      rules: {[`un/${RULE_NAME}`]: 'error'},
    }),
  ).toThrow('This rule requires type information');
});
