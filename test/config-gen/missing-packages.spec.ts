import path from 'node:path';
import {
  detect as detectPackageManager,
  getUserAgent as getPackageManagerFromUserAgent,
} from 'package-manager-detector/detect';
import {pinTerminalStreams} from '../helpers/terminal-streams';

vi.mock(import('package-manager-detector/detect'), async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    detect: vi.fn<typeof original.detect>(original.detect),
    getUserAgent: vi.fn<typeof original.getUserAgent>(original.getUserAgent),
  };
});

let processOutput: ReturnType<typeof spyOnProcessOutput>;

beforeEach(() => {
  processOutput = spyOnProcessOutput();
});

const mockedPackageNames: string[] = [];

afterEach(() => {
  mockedPackageNames.forEach((packageName) => {
    vi.doUnmock(packageName);
  });
  mockedPackageNames.length = 0;
  vi.resetModules();
});

const ESCAPE_CHARACTER = '\u{1B}';

/**
 * Makes importing `packageName` fail as if it were not installed
 */
const mockUnresolvablePackage = (packageName: string, blamedPackageName = packageName) => {
  vi.resetModules();
  vi.doMock(packageName, () => ({
    get default() {
      throw Object.assign(new Error(`Cannot find module '${blamedPackageName}'`), {
        code: 'ERR_MODULE_NOT_FOUND',
      });
    },
  }));
  mockedPackageNames.push(packageName);
};

const stderrOutput = () => processOutput.getStderrOutput();

const DE_MORGAN_PACKAGE = 'eslint-plugin-de-morgan';
const CASE_POLICE_PACKAGE = 'eslint-plugin-case-police';
const VUE_PARSER_PACKAGE = 'vue-eslint-parser';
const SVELTE_PLUGIN_PACKAGE = 'eslint-plugin-svelte';
const JSON_PLUGIN_PACKAGE = '@eslint/json';
const IMPORT_INTEGRITY_PACKAGE = 'import-integrity-lint';

describe('a plugin listed in optional peer dependencies is not installed', () => {
  it('reports the package and exits', async () => {
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(processOutput.exit).toHaveBeenCalledWith(1);

    const output = stderrOutput();

    expect(output).toContain(DE_MORGAN_PACKAGE);
    expect(output).toContain('not installed');
    expect(output).toContain('Plugin listed in optional peer dependencies was used');
  });

  it('names the config that requested the package', async () => {
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain('deMorgan config');
  });

  it('names every config that requested the package', async () => {
    mockUnresolvablePackage(JSON_PLUGIN_PACKAGE);

    await computeEslintConfig({json: true, ava: true});

    expect(stderrOutput()).toContain('ava, json configs');
  });

  it('names the root option that requested the package', async () => {
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig(
      {},
      {un: {extraConfigs: [{rules: {'de-morgan/no-negated-conjunction': 'error'}}]}},
    );

    expect(stderrOutput()).toContain('extraConfigs option');
  });

  it('names every root option that requested the package', async () => {
    mockUnresolvablePackage(IMPORT_INTEGRITY_PACKAGE);

    await computeEslintConfig('import', {
      un: {useImportIntegrity: true, loadPluginsOnDemand: {alwaysLoad: ['import-integrity']}},
    });

    expect(stderrOutput()).toContain('loadPluginsOnDemand, useImportIntegrity options');
  });

  it('names both the configs and the options that requested the package', async () => {
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan', {
      un: {extraConfigs: [{rules: {'de-morgan/no-negated-conjunction': 'error'}}]},
    });

    expect(stderrOutput()).toContain('deMorgan config, extraConfigs option');
  });

  it('suggests an installation command for the required and the minimal version', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce({name: 'npm', agent: 'npm'});
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    const output = stderrOutput();

    expect(output).toContain('Install it in the package that depends on eslint-config-un, with:');
    expect(output).toContain(`npm i --save-dev ${DE_MORGAN_PACKAGE}`);
  });

  it.each([
    {
      packageManager: {name: 'npm', agent: 'npm'},
      command: `npm i --save-dev ${DE_MORGAN_PACKAGE}`,
      exactCommand: `npm i --save-dev --save-exact ${DE_MORGAN_PACKAGE}`,
    },
    {
      packageManager: {name: 'yarn', agent: 'yarn@berry'},
      command: `yarn add --dev ${DE_MORGAN_PACKAGE}`,
      exactCommand: `yarn add --dev --exact ${DE_MORGAN_PACKAGE}`,
    },
    {
      packageManager: {name: 'bun', agent: 'bun'},
      command: `bun i --dev ${DE_MORGAN_PACKAGE}`,
      exactCommand: `bun i --dev --exact ${DE_MORGAN_PACKAGE}`,
    },
    {
      packageManager: {name: 'deno', agent: 'deno'},
      command: `deno add --dev npm:${DE_MORGAN_PACKAGE}`,
      exactCommand: `deno add --dev --save-exact npm:${DE_MORGAN_PACKAGE}`,
    },
    {
      packageManager: {name: 'upm', agent: 'upm'},
      command: `upm add --dev ${DE_MORGAN_PACKAGE}`,
      exactCommand: `upm add --dev --exact ${DE_MORGAN_PACKAGE}`,
    },
    {
      packageManager: {name: 'vlt', agent: 'vlt'},
      command: `vlt i --save-dev ${DE_MORGAN_PACKAGE}`,
      exactCommand: `vlt i --save-dev --save-exact ${DE_MORGAN_PACKAGE}`,
    },
  ] as const)(
    'suggests installation commands supported by $packageManager.name',
    async ({packageManager, command, exactCommand}) => {
      vi.mocked(detectPackageManager).mockResolvedValueOnce(packageManager);
      mockUnresolvablePackage(DE_MORGAN_PACKAGE);

      await computeEslintConfig('deMorgan');

      const output = stderrOutput();

      expect(output).toContain(command);
      expect(output).toContain(exactCommand);
    },
  );

  it('additionally reports a dependency an eagerly loaded plugin failed to load', async () => {
    const MISSING_DEPENDENCY = 'some-uninstalled-dependency';

    mockUnresolvablePackage(SVELTE_PLUGIN_PACKAGE, MISSING_DEPENDENCY);

    await computeEslintConfig({});

    const output = stderrOutput();

    expect(output).toContain(MISSING_DEPENDENCY);
    expect(output).toContain('Package listed in optional peer dependencies was used');
    expect(output).toContain('Unknown');
    expect(output).toContain(`${MISSING_DEPENDENCY}@latest`);
    expect(output).toContain(`a dependency of ${SVELTE_PLUGIN_PACKAGE}`);
  });

  it('additionally reports a dependency a lazily loaded plugin failed to load', async () => {
    const MISSING_DEPENDENCY = 'some-uninstalled-dependency';

    mockUnresolvablePackage(DE_MORGAN_PACKAGE, MISSING_DEPENDENCY);

    await computeEslintConfig('deMorgan');

    const output = stderrOutput();

    expect(output).toContain(DE_MORGAN_PACKAGE);
    expect(output).toContain(MISSING_DEPENDENCY);
    // The two entries are of different kinds: one is a plugin, the other a plain package
    expect(output).toContain('Plugin and package listed in optional peer dependencies were');
  });

  it('reports a package a config loads on its own besides the plugin', async () => {
    mockUnresolvablePackage(SVELTE_PLUGIN_PACKAGE);

    await computeEslintConfig('svelte');

    expect(processOutput.exit).toHaveBeenCalledWith(1);
    expect(stderrOutput()).toContain(SVELTE_PLUGIN_PACKAGE);
  });

  it('reports several missing plugins at once', async () => {
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);
    mockUnresolvablePackage(CASE_POLICE_PACKAGE);

    await computeEslintConfig({deMorgan: true, casePolice: true});

    const output = stderrOutput();

    expect(output).toContain(DE_MORGAN_PACKAGE);
    expect(output).toContain(CASE_POLICE_PACKAGE);
    expect(output).toContain('Plugins listed in optional peer dependencies were used');
    expect(output).toContain('disable the corresponding configs');
  });

  it('suggests an installation command of the package manager running ESLint when no package manager is detected', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce(null);
    vi.mocked(getPackageManagerFromUserAgent).mockReturnValueOnce('npm');
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain(`npm i --save-dev ${DE_MORGAN_PACKAGE}`);
  });

  it('suggests an installation command of Yarn Berry running ESLint when no package manager is detected', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce(null);
    vi.mocked(getPackageManagerFromUserAgent).mockReturnValueOnce('yarn@berry');
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain(`yarn add --dev ${DE_MORGAN_PACKAGE}`);
  });

  it('falls back to a generic installation command when no package manager is detected and ESLint does not run through one', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce(null);
    vi.mocked(getPackageManagerFromUserAgent).mockReturnValueOnce(null);
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain('<your package manager> i --save-dev');
  });

  it('suggests adding the package to the root of a pnpm workspace', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce({name: 'pnpm', agent: 'pnpm'});
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    // This repository is a pnpm workspace root
    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain(`pnpm i --save-dev -w ${DE_MORGAN_PACKAGE}`);
  });

  it('suggests adding the package to the root of a Yarn Classic workspace', async () => {
    vi.mocked(detectPackageManager).mockResolvedValueOnce({name: 'yarn', agent: 'yarn'});
    const cwdSpy = vi
      .spyOn(process, 'cwd')
      .mockReturnValue(path.join(import.meta.dirname, 'fixtures', 'yarn-workspace-root'));
    onTestFinished(() => {
      cwdSpy.mockRestore();
    });
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain(`yarn add --dev -W ${DE_MORGAN_PACKAGE}`);
  });

  it('colors the table of packages along with the rest of the message when stderr is a terminal, even if stdout is not', async () => {
    pinTerminalStreams({stdout: false, stderr: true});
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    const output = stderrOutput();
    const tableHeader = output.split('\n').find((line) => line.includes('Required by'));

    expect(output).toContain(`${ESCAPE_CHARACTER}[33m${DE_MORGAN_PACKAGE}${ESCAPE_CHARACTER}[39m`);
    // The header has no colored text in it, so any colors there are the table's own
    expect(tableHeader).toContain(`${ESCAPE_CHARACTER}[`);
  });

  it('does not color the table of packages or the rest of the message when stderr is not a terminal, even if stdout is', async () => {
    pinTerminalStreams({stdout: true, stderr: false});
    mockUnresolvablePackage(DE_MORGAN_PACKAGE);

    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).not.toContain(`${ESCAPE_CHARACTER}[`);
  });

  it('reports a parser that cannot be loaded', async () => {
    addInstalledPackages({vue: '3.5.0'});
    mockUnresolvablePackage(VUE_PARSER_PACKAGE);

    await computeEslintConfig('vue');

    expect(processOutput.exit).toHaveBeenCalledWith(1);
    expect(stderrOutput()).toContain(VUE_PARSER_PACKAGE);
  });
});

const MERGE_PROCESSORS_PACKAGE = 'eslint-merge-processors';

describe('a package that is not an optional peer dependency cannot be loaded', () => {
  it('rethrows the error instead of reporting it', async () => {
    addInstalledPackages({vue: '3.5.0'});
    mockUnresolvablePackage(MERGE_PROCESSORS_PACKAGE);

    await expect(computeEslintConfig('vue')).rejects.toThrow(
      `Cannot find module '${MERGE_PROCESSORS_PACKAGE}'`,
    );
  });
});

describe('an installed plugin does not satisfy the supported version range', () => {
  beforeEach(() => {
    addInstalledPackages({[DE_MORGAN_PACKAGE]: '1.0.0'});
  });

  it('warns instead of exiting', async () => {
    await computeEslintConfig('deMorgan');

    const output = stderrOutput();

    expect(processOutput.exit).not.toHaveBeenCalled();
    expect(output).toContain('does not satisfy the supported version range');
    expect(output).toContain(DE_MORGAN_PACKAGE);
  });

  it('names the config that requested the package', async () => {
    await computeEslintConfig('deMorgan');

    expect(stderrOutput()).toContain('deMorgan config');
  });

  it('prints nothing when the internal `disableWarnings` option is set', async () => {
    await computeEslintConfig('deMorgan', {internalOptions: {disableWarnings: true}});

    expect(stderrOutput()).toBe('');
  });
});

describe('a plugin is only loaded to check whether a config depending on it can be enabled', () => {
  it('is not reported when it is not installed', async () => {
    mockUnresolvablePackage(SVELTE_PLUGIN_PACKAGE);

    await computeEslintConfig({});

    expect(processOutput.exit).not.toHaveBeenCalled();
    expect(stderrOutput()).not.toContain(SVELTE_PLUGIN_PACKAGE);
  });
});
