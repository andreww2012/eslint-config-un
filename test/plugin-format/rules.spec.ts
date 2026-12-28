/* eslint-disable vitest/require-hook -- `RuleTester` generates its own `describe`/`it` blocks */
import path from 'node:path';
import {RuleTester} from 'eslint';
import * as parserPlain from 'eslint-parser-plain';
import * as espree from 'espree';
import {formatRules} from '#src/plugin-format';

const FILE_NEXT_TO_PRETTIER_CONFIG = path.join(
  import.meta.dirname,
  'fixtures',
  'single-quote',
  'file.js',
);

// Formatters read the code as text, so the code of any language must be parsed
const ruleTester = new RuleTester({languageOptions: {parser: parserPlain}});

ruleTester.run('prettier', formatRules.prettier, {
  valid: [
    {code: 'const value = 1;\n', filename: 'file.js'},
    {
      code: 'const value = "a";\n',
      filename: FILE_NEXT_TO_PRETTIER_CONFIG,
      options: [{}, {readConfig: false}],
    },
    // The options passed to the rule take precedence over the config
    {
      code: 'const value = "a";\n',
      filename: FILE_NEXT_TO_PRETTIER_CONFIG,
      options: [{singleQuote: false}],
    },
    {code: 'not supported', filename: 'file.unknown'},
  ],
  invalid: [
    {
      code: 'const value = 1\n',
      filename: 'file.js',
      output: 'const value = 1;\n',
      errors: [{message: 'Insert `;`', line: 1, column: 16}],
    },
    {
      code:
        // eslint-disable-next-line un/no-multiple-consecutive-spaces -- The formatter removes the extra one
        'const value  = 1;\n',
      filename: 'file.js',
      output: 'const value = 1;\n',
      errors: [{message: 'Delete `·`', line: 1, column: 13}],
    },
    {
      code: "const value = 'a';\n",
      filename: 'file.js',
      output: 'const value = "a";\n',
      errors: [{message: 'Replace `\'a\'` with `"a"`'}],
    },
    {
      code: 'const value = "a";\n',
      filename: FILE_NEXT_TO_PRETTIER_CONFIG,
      output: "const value = 'a';\n",
      errors: [{message: 'Replace `"a"` with `\'a\'`'}],
    },
    {
      code: 'const = 1;\n',
      filename: 'file.js',
      errors: [{message: 'Parsing error: Unexpected token', line: 1, column: 7}],
    },
    // The lines with the disabled reports are not fixed along with the other ones
    {
      code: "const a = 'a'\n// eslint-disable-next-line rule-to-test/prettier\nconst b = 'b'\nconst c = 'c'\n",
      filename: 'file.js',
      languageOptions: {parser: espree},
      output:
        'const a = "a";\n// eslint-disable-next-line rule-to-test/prettier\nconst b = \'b\'\nconst c = "c";\n',
      errors: [{message: 'Replace `\'a\'` with `"a";`'}, {message: 'Replace `\'c\'` with `"c";`'}],
    },
    // The comment disables the reports after it, but not the ones before it on its line
    {
      code: 'const a = () => {\n\t/* eslint-disable rule-to-test/prettier */\n\treturn 1\n};\n',
      filename: 'file.js',
      languageOptions: {parser: espree},
      output: 'const a = () => {\n  /* eslint-disable rule-to-test/prettier */\n\treturn 1\n};\n',
      errors: [{message: 'Replace `↹` with `··`'}],
    },
    // The parser passed to the rule makes any file supported
    {
      code: 'const value = 1\n',
      filename: 'file.unknown',
      options: [{parser: 'babel'}],
      output: 'const value = 1;\n',
      errors: [{message: 'Insert `;`'}],
    },
  ],
});

ruleTester.run('oxfmt', formatRules.oxfmt, {
  valid: [
    {code: 'const value = 1;\n', filename: 'file.js'},
    {code: 'not supported', filename: 'file.unknown'},
  ],
  invalid: [
    {
      code: 'const value = "a";\n',
      filename: 'file.js',
      options: [{singleQuote: true}],
      output: "const value = 'a';\n",
      errors: [{message: 'Replace `"a"` with `\'a\'`'}],
    },
    {
      code: 'const = 1;\n',
      filename: 'file.js',
      errors: [{message: 'Failed to format the code: Unexpected token'}],
    },
  ],
});

const DPRINT_MARKDOWN_PLUGINS_OPTIONS = {plugins: [{plugin: '@dprint/markdown'}]} as const;

ruleTester.run('dprint', formatRules.dprint, {
  valid: [
    {code: '- item\n', filename: 'file.md', options: [{language: 'markdown'}]},
    {code: '* item\n', filename: 'file.unknown', options: [DPRINT_MARKDOWN_PLUGINS_OPTIONS]},
  ],
  invalid: [
    {
      code: '* item\n',
      filename: 'file.md',
      options: [{language: 'markdown'}],
      output: '- item\n',
      errors: [{message: 'Replace `*` with `-`'}],
    },
    {
      code: '* item\n',
      filename: 'file.md',
      options: [DPRINT_MARKDOWN_PLUGINS_OPTIONS],
      output: '- item\n',
      errors: [{message: 'Replace `*` with `-`'}],
    },
    {
      code: '* item\n',
      filename: 'file.md',
      options: [{language: 'missing-plugin.wasm'}],
      errors: [
        {
          // On Windows, Node.js puts the absolute path into the message
          message:
            /^Failed to format the code: ENOENT: no such file or directory, open '(?:.+[/\\])?missing-plugin\.wasm'$/,
        },
      ],
    },
  ],
});
