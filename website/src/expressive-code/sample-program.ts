import path from 'node:path';
import type {
  ExpressiveCodeBlock,
  ExpressiveCodeHookContext,
} from '@astrojs/starlight/expressive-code';
import type {PluginTwoslashOptions} from 'expressive-code-twoslash';
import {addHiddenCode, findSampleFiles, splitSampleFiles} from './samples.ts';

type Logger = ExpressiveCodeHookContext['config']['logger'];

const REPORT_DELAY_MS = 1000;
const MAX_REPORTED_SAMPLES = 3;
const WEBSITE_DIRECTORY = path.join(import.meta.dirname, '../..');

type EnvironmentMap = Extract<
  NonNullable<PluginTwoslashOptions['twoslashOptions']>['cache'],
  Map<string, unknown>
>;
type Environment = EnvironmentMap extends Map<string, infer Value> ? Value : never;

interface SharedEnvironmentsOptions {
  root: string;
  getFiles: () => ReadonlyMap<string, string>;
  measure: <Result>(work: () => Result) => Result;
}

/**
 * The TypeScript environments of twoslash, keyed by compiler options.
 * A new environment starts with the given files, writing a file with the text it already has
 * changes nothing, and the time spent in TypeScript is measured
 */
class SharedEnvironments extends Map<string, Environment> {
  readonly #options: SharedEnvironmentsOptions;

  constructor(options: SharedEnvironmentsOptions) {
    super();
    this.#options = options;
  }

  override set(key: string, environment: Environment) {
    const {root, getFiles, measure} = this.#options;
    // Twoslash keeps using the object it stores, so it is changed in place
    const texts = new Map<string, string>();
    const skipNoOpWrites =
      (write: (fileName: string, text: string) => void) => (fileName: string, text: string) => {
        const existingText = texts.get(fileName);
        // Twoslash empties the files of a sample after checking it
        if (text === existingText || (existingText != null && text.length === 0)) {
          return;
        }

        texts.set(fileName, text);
        measure(() => write(fileName, text));
      };

    environment.createFile = skipNoOpWrites(environment.createFile);
    environment.updateFile = skipNoOpWrites(environment.updateFile);

    const {getSourceFile} = environment;

    environment.getSourceFile = (fileName) => measure(() => getSourceFile(fileName));

    environment.languageService = new Proxy(environment.languageService, {
      get: (target, property) => {
        const value: unknown = Reflect.get(target, property);
        return typeof value === 'function'
          ? (...args: unknown[]) => measure((): unknown => Reflect.apply(value, target, args))
          : value;
      },
    });

    getFiles().forEach((text, fileName) => {
      environment.createFile(`${root}/${fileName}`, text);
    });
    return super.set(key, environment);
  }
}

/**
 * Keeps all type-checked samples in one TypeScript program that never changes, so that one type
 * checker serves them all.
 *
 * Every sample has files of its own, and the files of all samples on the docs pages are created
 * before the first one is checked.
 * Any other sample still works, but makes TypeScript build a new program
 */
export class SampleProgram {
  /**
   * The value for the `cache` option of twoslash
   */
  readonly environments: Map<string, Environment>;

  #files: ReadonlyMap<string, string> = new Map();
  #filesPromise: Promise<void> | undefined;
  #durationMs = 0;
  #checkedCount = 0;
  #missedSamples: string[] = [];
  #reportTimeout: ReturnType<typeof setTimeout> | undefined;

  /**
   * @param root The directory of the sample files, which should not exist
   */
  constructor(root: string) {
    this.environments = new SharedEnvironments({
      root,
      getFiles: () => this.#files,
      measure: (work) => {
        const startTime = performance.now();
        try {
          return work();
        } finally {
          this.#durationMs += performance.now() - startTime;
        }
      },
    });
  }

  /**
   * Adds the hidden code to a sample that twoslash is going to check
   */
  async prepare(codeBlock: ExpressiveCodeBlock) {
    const firstLine = codeBlock.getLine(0)?.text || '';

    addHiddenCode(codeBlock);
    await (this.#filesPromise ||= this.#findFiles());

    const sampleFiles = splitSampleFiles(codeBlock);

    if (sampleFiles.every(([fileName, text]) => this.#files.get(fileName) === text)) {
      return;
    }

    const pagePath = codeBlock.parentDocument?.sourceFilePath;
    this.#missedSamples.push(
      pagePath == null ? firstLine : `${path.relative(WEBSITE_DIRECTORY, pagePath)}: ${firstLine}`,
    );
    this.#files = new Map([...this.#files, ...sampleFiles]);
  }

  /**
   * Call after twoslash has checked a sample: prints the totals once no sample is checked for a
   * while
   */
  afterCheck(logger: Logger) {
    this.#checkedCount++;
    clearTimeout(this.#reportTimeout);
    this.#reportTimeout = setTimeout(() => this.#report(logger), REPORT_DELAY_MS).unref();
  }

  async #findFiles() {
    const startTime = performance.now();
    this.#files = await findSampleFiles();
    this.#durationMs += performance.now() - startTime;
  }

  #report(logger: Logger) {
    logger.info(
      `Type-checked ${this.#checkedCount} code samples in ${(this.#durationMs / 1000).toFixed(1)} s`,
    );
    if (this.#missedSamples.length === 0) {
      return;
    }

    logger.warn(
      [
        `${this.#missedSamples.length} code samples were not found in advance, so TypeScript rebuilt its program for them:`,
        ...this.#missedSamples.slice(0, MAX_REPORTED_SAMPLES).map((sample) => `- ${sample}`),
      ].join('\n'),
    );
    this.#missedSamples = [];
  }
}
