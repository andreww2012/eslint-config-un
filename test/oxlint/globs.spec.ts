import {
  convertEslintConfigEntryIgnoresPatterns,
  convertExtglobs,
  convertFilesPatterns,
  convertGlobalIgnoresPatterns,
  expandBraces,
  getPatternsOfClientScriptsOwners,
  getPatternsOfFilesEslintSkips,
} from '../../src/config-un/oxlint/globs';

describe('convertExtglobs', () => {
  it('turns the extglobs listing alternatives into braces', () => {
    expect(convertExtglobs('**/*.?([cm])[jt]s?(x)')).toBe('**/*.{,[cm]}[jt]s{,x}');
    expect(convertExtglobs('**/*.@(js|ts)')).toBe('**/*.{js,ts}');
    expect(convertExtglobs('**/*.?(a|@(b|c))')).toBe('**/*.{,a,{b,c}}');
  });

  it('keeps the commas of braces inside an extglob', () => {
    expect(convertExtglobs('**/*.?({a,b}|c)')).toBe('**/*.{,{a,b},c}');
  });

  it('returns `null` for the extglobs without a brace counterpart', () => {
    expect(convertExtglobs('**/+([0-9]).js')).toBeNull();
    expect(convertExtglobs('**/!(foo).js')).toBeNull();
    expect(convertExtglobs('**/*(a).js')).toBeNull();
  });

  it('keeps the patterns without extglobs as they are', () => {
    expect(convertExtglobs('src/**/*.{js,ts}')).toBe('src/**/*.{js,ts}');
  });
});

describe('expandBraces', () => {
  it('returns every alternative', () => {
    expect(expandBraces('a.{,c,m}ts{,x}')).toStrictEqual([
      'a.ts',
      'a.tsx',
      'a.cts',
      'a.ctsx',
      'a.mts',
      'a.mtsx',
    ]);
  });
});

describe('convertFilesPatterns', () => {
  it('converts the extglobs', () => {
    expect(convertFilesPatterns(['**/*.?([cm])ts?(x)'])).toStrictEqual({
      patterns: ['**/*.{,[cm]}ts{,x}'],
      unsupported: [],
    });
  });

  it('anchors the patterns without a slash to the root, as ESLint matches them there', () => {
    expect(convertFilesPatterns(['*.config.js']).patterns).toStrictEqual(['./*.config.js']);
  });

  it('leaves out the patterns that never match a file oxlint lints', () => {
    expect(
      convertFilesPatterns(['**/*.json', '**/*.md/**/*.js', '**/*.{css,ts}']).patterns,
    ).toStrictEqual(['**/*.{css,ts}']);
  });

  it('leaves out the virtual files of processors without reporting them', () => {
    expect(convertFilesPatterns(['**/*.*/+([0-9])_script-+([0-9]).js'])).toStrictEqual({
      patterns: [],
      unsupported: [],
    });
  });

  it('reports the patterns that have no counterpart', () => {
    expect(convertFilesPatterns(['src/+(a|b).js'])).toStrictEqual({
      patterns: [],
      unsupported: ['src/+(a|b).js'],
    });
  });

  describe('patterns combined with AND', () => {
    it('intersects a pattern with a pattern matching by the file name', () => {
      expect(
        convertFilesPatterns([['**/*.svelte.{js,ts}', '**/*.?([cm])ts?(x)']]).patterns,
      ).toStrictEqual(['**/*.svelte.ts']);
      expect(convertFilesPatterns([['src/**', '**/*.ts']]).patterns).toStrictEqual(['src/**/*.ts']);
      expect(convertFilesPatterns([['src/*.ts', '**/*.ts']]).patterns).toStrictEqual(['src/*.ts']);
      expect(convertFilesPatterns([['**/src/**', '**/*.ts']]).patterns).toStrictEqual([
        '**/src/**/*.ts',
      ]);
      expect(convertFilesPatterns([['**/*.ts', '**/src/**']]).patterns).toStrictEqual([
        '**/src/**/*.ts',
      ]);
    });

    it('leaves out the intersections that match nothing', () => {
      expect(convertFilesPatterns([['**/*.vue', '**/*.svelte']])).toStrictEqual({
        patterns: [],
        unsupported: [],
      });
    });

    it('reports the intersections that a pattern cannot express', () => {
      expect(convertFilesPatterns([['src/**', 'lib/**']])).toStrictEqual({
        patterns: [],
        unsupported: [['src/**', 'lib/**']],
      });
    });
  });
});

describe('getPatternsOfFilesEslintSkips', () => {
  it('returns the files with the extensions no pattern names', () => {
    expect(getPatternsOfFilesEslintSkips(['**/*.?([cm])ts', ['src/**', '**/*.vue']])).toStrictEqual(
      ['**/*.jsx', '**/*.tsx', '**/*.svelte', '**/*.astro'],
    );
  });

  it('does not count the patterns ESLint does not lint a file for', () => {
    expect(getPatternsOfFilesEslintSkips(['**/*', 'src/**', '*', '**/*.md/**/*.ts'])).toStrictEqual(
      [
        '**/*.jsx',
        '**/*.ts',
        '**/*.mts',
        '**/*.cts',
        '**/*.tsx',
        '**/*.vue',
        '**/*.svelte',
        '**/*.astro',
      ],
    );
  });

  it('returns nothing when a pattern may match the files with any extension', () => {
    expect(getPatternsOfFilesEslintSkips(['src/*.config.*'])).toStrictEqual([]);
  });
});

describe('getPatternsOfClientScriptsOwners', () => {
  it('returns the Astro files whose client scripts the patterns match', () => {
    expect(
      getPatternsOfClientScriptsOwners([
        '**/*.astro/*.ts',
        'src/pages/*.astro/**',
        '*.astro/+([0-9])_*.?(c)ts',
      ]),
    ).toStrictEqual(['**/*.astro', 'src/pages/*.astro', './*.astro']);
  });

  it('returns nothing for the patterns matching no client script', () => {
    expect(
      getPatternsOfClientScriptsOwners([
        '**/*.astro',
        '**/*.astro/*.js',
        '**/*.vue/*.ts',
        '**/*.md/**/*.astro/*.ts',
        '!**/*.astro/*.ts',
      ]),
    ).toStrictEqual([]);
  });
});

describe('convertEslintConfigEntryIgnoresPatterns', () => {
  it('converts the patterns and leaves out the ones that never match a file oxlint lints', () => {
    expect(
      convertEslintConfigEntryIgnoresPatterns([
        '**/*.y?(a)ml',
        '**/*.d.?([cm])ts',
        'dist/',
        'foo.js',
      ]),
    ).toStrictEqual({patterns: ['**/*.d.{,[cm]}ts', './foo.js'], unsupported: []});
  });

  it('reports the negated patterns', () => {
    expect(convertEslintConfigEntryIgnoresPatterns(['**/*.ts', '!**/keep.ts'])).toStrictEqual({
      patterns: ['**/*.ts'],
      unsupported: ['!**/keep.ts'],
    });
  });

  it('leaves out the negated patterns that have nothing to undo', () => {
    expect(
      convertEslintConfigEntryIgnoresPatterns(['**/*.xml', '!**/keep/**', '**/*.ts']),
    ).toStrictEqual({patterns: ['**/*.ts'], unsupported: []});
  });
});

describe('convertGlobalIgnoresPatterns', () => {
  it('anchors the patterns without a slash to the root, and keeps the negated ones', () => {
    expect(
      convertGlobalIgnoresPatterns(['dist/', 'foo', '**/.yarn/{plugins,sdks}', '!**/.env.example']),
    ).toStrictEqual({
      patterns: ['/dist/', '/foo', '**/.yarn/{plugins,sdks}', '!**/.env.example'],
      unsupported: [],
    });
  });

  it('converts the extglobs', () => {
    expect(convertGlobalIgnoresPatterns(['**/*.?(m)ts']).patterns).toStrictEqual(['**/*.{,m}ts']);
  });
});
