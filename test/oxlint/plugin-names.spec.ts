// cspell:ignore deepscan
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {OXLINT_BIN_PATH} from '../../scripts/shared/oxlint';
import {RESERVED_PLUGIN_NAMES, getOxlintPluginName} from '../../src/config-un/oxlint/plugins';
import {PLUGIN_PREFIXES_LIST} from '../../src/loaders';
import {arrayUnique, exec} from '../../src/utils';

const REPORT_MESSAGE = 'Reported by a JS plugin';

/**
 * Lets oxlint lint a file with a rule of a JS plugin registered under each of the names, and
 * returns what it prints
 */
const runPluginsInOxlint = async (pluginNames: readonly string[]) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'oxlint-plugin-names-'));
  onTestFinished(async () => {
    await fs.rm(directory, {force: true, recursive: true});
  });

  await Promise.all([
    fs.writeFile(path.join(directory, 'file.js'), 'export const value = 1;\n'),
    // The same module can't be registered under two names
    ...pluginNames.map((_, index) =>
      fs.writeFile(
        path.join(directory, `plugin-${index}.mjs`),
        `export default {rules: {rule: {create: (context) => ({Program(node) {context.report({node, message: ${JSON.stringify(REPORT_MESSAGE)}})}})}}};\n`,
      ),
    ),
    fs.writeFile(
      path.join(directory, '.oxlintrc.json'),
      JSON.stringify({
        plugins: [],
        jsPlugins: pluginNames.map((name, index) => ({name, specifier: `./plugin-${index}.mjs`})),
        rules: Object.fromEntries(pluginNames.map((name) => [`${name}/rule`, 'error'])),
      }),
    ),
  ]);

  const {stdout, stderr} = await exec(process.execPath, [OXLINT_BIN_PATH, 'file.js'], {
    spawnOptions: {cwd: directory},
    throwOnNonZeroExitCode: false,
  });
  return `${stdout}${stderr}`;
};

describe('plugin names in oxlint', () => {
  it('oxlint runs the rules of the plugins under the names they get', async () => {
    const pluginNames = arrayUnique(
      [...PLUGIN_PREFIXES_LIST, ...RESERVED_PLUGIN_NAMES].map((pluginPrefix) =>
        getOxlintPluginName(pluginPrefix),
      ),
    );

    const output = await runPluginsInOxlint(pluginNames);

    expect(output.split(REPORT_MESSAGE)).toHaveLength(pluginNames.length + 1);
  });

  it.each([...RESERVED_PLUGIN_NAMES])(
    'oxlint runs no rules of a JS plugin named `%s`',
    async (pluginName) => {
      await expect(runPluginsInOxlint([pluginName])).resolves.toMatch(
        /Plugin name '\S+' is reserved|Rule 'rule' not found in plugin 'nextjs'/,
      );
    },
  );

  // oxlint takes these for its own plugins, though none of them has such a name
  it.each(['@next', 'deepscan', 'jsx_a11y-x', 'react_hooks', 'typescript_eslint'])(
    'a plugin with the `%s` prefix gets another name',
    (pluginPrefix) => {
      expect(getOxlintPluginName(pluginPrefix)).toBe(`${pluginPrefix}-js`);
    },
  );
});
