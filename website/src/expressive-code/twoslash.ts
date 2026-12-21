import path from 'node:path';
import {type ExpressiveCodePlugin, definePlugin} from '@astrojs/starlight/expressive-code';
import {selectAll} from '@astrojs/starlight/expressive-code/hast';
import ecTwoSlash from 'expressive-code-twoslash';
import ts from 'typescript';
import {NEW_TAB_LINK_ATTRIBUTES, isExternalUrl} from '../data/external-links.ts';
import {SampleProgram} from './sample-program.ts';
import {isTypeChecked, selectSample} from './samples.ts';

const ROOT_DIRECTORY = path.join(import.meta.dirname, '../../..');
// Doesn't exist, so that the relative imports of a sample resolve only to its hidden files
const SAMPLES_DIRECTORY = path.join(ROOT_DIRECTORY, 'website/samples');

/**
 * Decides which code blocks are type-checked, and adds the code they need out of sight
 */
const pluginSelectSamples = (program: SampleProgram): ExpressiveCodePlugin =>
  definePlugin({
    name: 'select-type-checked-samples',
    hooks: {
      preprocessMetadata: ({codeBlock}) => selectSample(codeBlock),
      preprocessCode: async ({codeBlock}) => {
        if (isTypeChecked(codeBlock)) {
          await program.prepare(codeBlock);
        }
      },
    },
  });

/**
 * Makes the words with a type popup reachable with the keyboard: the popup shows on focus
 */
const pluginKeyboardPopups = (): ExpressiveCodePlugin =>
  definePlugin({
    name: 'keyboard-type-popups',
    hooks: {
      postprocessRenderedBlock: ({renderData}) => {
        selectAll('.twoslash-hover', renderData.blockAst).forEach((element) => {
          element.properties.tabIndex = 0;
        });
      },
    },
  });

/**
 * Makes the links to other sites in the type popups open in a new tab, like the links of the pages
 */
const pluginExternalPopupLinks = (): ExpressiveCodePlugin =>
  definePlugin({
    name: 'external-links-in-type-popups',
    hooks: {
      postprocessRenderedBlock: ({renderData}) => {
        selectAll('.twoslash-popup-container a', renderData.blockAst).forEach((element) => {
          if (isExternalUrl(element.properties.href)) {
            Object.assign(element.properties, NEW_TAB_LINK_ATTRIBUTES);
          }
        });
      },
    },
  });

/**
 * Type-checks the code samples and shows the types of their words in popups.
 * The package resolves to its source in this repository
 */
export const pluginsTwoslash = (): ExpressiveCodePlugin[] => {
  const program = new SampleProgram(SAMPLES_DIRECTORY);
  return [
    pluginSelectSamples(program),
    {
      ...ecTwoSlash({
        cwd: ROOT_DIRECTORY,
        twoslashOptions: {
          vfsRoot: SAMPLES_DIRECTORY,
          // Otherwise guessed as the `lib` directory of the `typescript` package, which TypeScript 6
          // only wraps
          tsLibDirectory: path.dirname(ts.getDefaultLibFilePath({})),
          cache: program.environments,
          compilerOptions: {
            paths: Object.fromEntries(
              [
                ['eslint-config-un', 'index'],
                ['eslint-config-un/globs', 'globs'],
                ['eslint-config-un/snippets', 'snippets'],
              ].map(([specifier, fileName]) => [
                specifier,
                [path.join(ROOT_DIRECTORY, 'src', `${fileName}.ts`)],
              ]),
            ),
            types: ['node'],
            skipLibCheck: true,
            // All samples stay in one program, so they must not share a global scope
            moduleDetection: ts.ModuleDetectionKind.Force,
          },
        },
      }),
      // The popups are shown by our own script, `type-popups.ts`, which replaces the plugin's
      jsModules: [],
    },
    definePlugin({
      name: 'report-type-checked-samples',
      hooks: {
        preprocessCode: ({codeBlock, config}) => {
          if (isTypeChecked(codeBlock)) {
            program.afterCheck(config.logger);
          }
        },
      },
    }),
    pluginKeyboardPopups(),
    pluginExternalPopupLinks(),
  ];
};
