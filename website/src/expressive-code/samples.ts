import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ExpressiveCode,
  type ExpressiveCodeBlock,
  definePlugin,
} from '@astrojs/starlight/expressive-code';

const TWOSLASH_LANGUAGES: ReadonlySet<string> = new Set(['ts', 'tsx']);
const MODULE_STATEMENT_REGEX = /^(?:import|export)\s/m;
const META_FLAG_REGEX = /(?:^|\s)(?:no-)?twoslash(?=\s|$)/g;
const ENABLE_FLAG_REGEX = /(?:^|\s)twoslash(?=\s|$)/;
const DISABLE_FLAG_REGEX = /(?:^|\s)no-twoslash(?=\s|$)/;

/**
 * Decides whether a code block is type-checked, and leaves the decision in its meta as `twoslash`.
 *
 * A `ts` or `tsx` block that is a complete file, which means it has an `import` or `export`
 * statement, is checked unless its meta has `no-twoslash`.
 * Any other block is checked only if its meta has `twoslash`
 */
export const selectSample = (codeBlock: ExpressiveCodeBlock) => {
  const {meta} = codeBlock;
  const isEnabled =
    TWOSLASH_LANGUAGES.has(codeBlock.language) &&
    !DISABLE_FLAG_REGEX.test(meta) &&
    (ENABLE_FLAG_REGEX.test(meta) || MODULE_STATEMENT_REGEX.test(codeBlock.code));
  const otherMeta = meta.replaceAll(META_FLAG_REGEX, '').trim();
  codeBlock.meta = isEnabled ? `${otherMeta} twoslash`.trim() : otherMeta;
};

/**
 * Whether a code block was selected for type checking
 */
export const isTypeChecked = (codeBlock: ExpressiveCodeBlock) =>
  ENABLE_FLAG_REGEX.test(codeBlock.meta);

const ESLINT_CONFIG_CALL_REGEX = /\beslintConfig\(/;
const ESLINT_CONFIG_IMPORT_REGEX = /^import\s[^;]*\beslintConfig\b[^;]*\sfrom\s/m;

// The same notation that twoslash looks for
const FILE_NAME_REGEX = /^([\t\v\f ]*\/\/\s?@filename: )(.+)$/;

const DIRECTORY_NAME_LENGTH = 16;

/**
 * Adds the code that a type-checked sample needs out of sight, and puts its files into a directory
 * of their own: named after the code, so that identical samples share their files
 */
export const addHiddenCode = (codeBlock: ExpressiveCodeBlock) => {
  const {code, language} = codeBlock;

  const directory = createHash('sha256')
    .update(`${language}\n${code}`)
    .digest('hex')
    .slice(0, DIRECTORY_NAME_LENGTH);

  const fileNames = codeBlock.getLines().flatMap((line) => {
    const match = FILE_NAME_REGEX.exec(line.text);
    if (match == null) {
      return [];
    }

    line.editText(match[1].length, line.text.length, `${directory}/${match[2]}`);
    return match[2].trimEnd();
  });

  // Twoslash renames the code before the first file name the same way
  const mainFileName = fileNames.includes(`index.${language}`) ? '__index__' : 'index';

  codeBlock.insertLines(0, [
    `// @filename: ${directory}/${mainFileName}.${language}`,
    // Many samples leave out the import line to stay short
    ...(ESLINT_CONFIG_CALL_REGEX.test(code) && !ESLINT_CONFIG_IMPORT_REGEX.test(code)
      ? ["import {eslintConfig} from 'eslint-config-un';"]
      : []),
    '// ---cut---',
  ]);
};

const FILE_NAMES_REGEX = /^[\t\v\f ]*\/\/\s?@filename: (.+)$/gm;

/**
 * Splits the code of a type-checked sample into its files, the way twoslash does.
 * Returns the file paths relative to the root of the samples, with their contents
 */
export const splitSampleFiles = (codeBlock: ExpressiveCodeBlock) => {
  const {code} = codeBlock;
  // The code starts with a file name, added with the hidden code
  const matches = [...code.matchAll(FILE_NAMES_REGEX)];
  return matches.map(
    (match, i) => [match[1].trimEnd(), code.slice(match.index, matches[i + 1]?.index)] as const,
  );
};

const FENCE_REGEX = /^( *)(`{3,}|~{3,})([^\s`~]*)(?:\s(.*))?$/;
const LINE_BREAK_REGEX = /\r?\n/;

const DOCS_DIRECTORY = path.join(import.meta.dirname, '../content/docs');

const DOCS_PAGE_REGEX = /\.mdx?$/;

/**
 * Takes the `ts` and `tsx` code blocks of a Markdown or MDX page, with the indentation of their
 * fences removed like the Markdown parser does
 */
const readCodeBlocks = (markdown: string) => {
  const codeBlocks: {code: string; language: string; meta: string}[] = [];
  let openFence:
    | {indentation: RegExp; closing: RegExp; language: string; meta: string; lines: string[]}
    | undefined;
  markdown.split(LINE_BREAK_REGEX).forEach((line) => {
    if (openFence == null) {
      const match = FENCE_REGEX.exec(line);
      if (match) {
        const [, indentation = '', fence = '', language = '', meta = ''] = match;
        openFence = {
          indentation: new RegExp(`^ {0,${indentation.length}}`),
          closing: new RegExp(String.raw`^ *${fence[0]}{${fence.length},}\s*$`),
          language,
          meta: meta.trim(),
          lines: [],
        };
      }
    } else if (openFence.closing.test(line)) {
      if (TWOSLASH_LANGUAGES.has(openFence.language)) {
        codeBlocks.push({...openFence, code: openFence.lines.join('\n')});
      }

      openFence = undefined;
    } else {
      openFence.lines.push(line.replace(openFence.indentation, ''));
    }
  });
  return codeBlocks;
};

/**
 * Finds the type-checked samples of all docs pages, with the same plugins that change their code
 * before type checking.
 * Returns the files of the samples, keyed by their paths relative to the root of the samples
 */
export const findSampleFiles = async () => {
  const sampleFiles = new Map<string, string>();

  const engine = new ExpressiveCode({
    shiki: false,
    plugins: [
      definePlugin({
        name: 'find-type-checked-samples',
        hooks: {
          preprocessMetadata: ({codeBlock}) => selectSample(codeBlock),
          preprocessCode: ({codeBlock}) => {
            if (!isTypeChecked(codeBlock)) {
              return;
            }

            addHiddenCode(codeBlock);
            splitSampleFiles(codeBlock).forEach(([fileName, text]) => {
              sampleFiles.set(fileName, text);
            });
          },
        },
      }),
    ],
  });

  const pagePaths = (await fs.readdir(DOCS_DIRECTORY, {recursive: true})).filter((pagePath) =>
    DOCS_PAGE_REGEX.test(pagePath),
  );
  const pages = await Promise.all(
    pagePaths.map((pagePath) => fs.readFile(path.join(DOCS_DIRECTORY, pagePath), 'utf8')),
  );

  await Promise.all(pages.flatMap(readCodeBlocks).map((codeBlock) => engine.render(codeBlock)));
  return sampleFiles;
};
