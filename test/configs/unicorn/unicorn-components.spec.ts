import {ESLint} from 'eslint';

describe('unicorn: `unicorn/components` eslint config', () => {
  beforeEach(() => {
    addInstalledPackages({svelte: '5.0.0', vue: '3.5.0'});
  });

  it('creates `unicorn/components` eslint config when `svelte` or `vue` config is enabled', async () => {
    const configResult = await computeEslintConfig({svelte: true, unicorn: true, vue: true});

    expect(configResult.getConfigByUnPostfix('unicorn/components')?.files).toMatchInlineSnapshot(
      '["**/*.svelte", "**/*.vue"]',
    );
  });

  it('does not create `unicorn/components` eslint config when `svelte` and `vue` configs are disabled', async () => {
    const configResult = await computeEslintConfig('unicorn');

    expect(configResult.getConfigByUnPostfix('unicorn/components')).toBeUndefined();
  });

  it.each(['component.svelte', 'component.vue'])(
    'keeps the strings with a split or escaped closing script tag in `%s`',
    async (filePath) => {
      const {config} = await computeEslintConfig({
        js: true,
        svelte: true,
        unicorn: true,
        vue: true,
      });

      const [lintResult] = await new ESLint({
        fix: true,
        overrideConfigFile: true,
        overrideConfig: config,
      }).lintText(
        `<script>
export const tags = ['</scr' + 'ipt>', '\\x3C/script>'];
</script>
`,
        {filePath},
      );

      expect(lintResult?.fatalErrorCount).toBe(0);
      expect(lintResult).not.toHaveProperty('output');
    },
  );
});
