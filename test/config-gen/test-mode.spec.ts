import {PANDACSS_PLUGIN_OPTIONS} from '../../scripts/shared/pandacss';
import {eslintConfigInternal} from '../../src/config-un/config-eslint';

describe('internal option: `testMode`', () => {
  it('returns the resolved configs along with the collected errors', async () => {
    const {configs, errors} = await eslintConfigInternal(
      {
        defaultConfigsStatus: 'all-disabled',
        cacheConfigs: false,
        plugins: {pandacss: PANDACSS_PLUGIN_OPTIONS},
      },
      {testMode: true},
    );

    expect(configs.length).toBeGreaterThan(0);
    expect(errors).toBeInstanceOf(Array);
  });

  it('turns on every Sub-config left unset at any depth, even if its package is not installed, and keeps the ones turned off by the user off', async () => {
    const {configs} = await eslintConfigInternal(
      {
        defaultConfigsStatus: 'all-disabled',
        cacheConfigs: false,
        plugins: {pandacss: PANDACSS_PLUGIN_OPTIONS},
        configs: {
          css: {configScss: false},
          vue: {configNuxt: {configNuxtConfig: false}},
        },
      },
      {testMode: true},
    );

    const configNames = configs.map(({name}) => name);

    expect(configNames).toIncludeAllMembers([
      'eslint-config-un/testing-library/marko',
      'eslint-config-un/vue/nuxt',
      'eslint-config-un/angular/template/html',
    ]);
    expect(configNames).not.toIncludeAnyMembers([
      'eslint-config-un/css/scss',
      'eslint-config-un/vue/nuxt/nuxt-config',
    ]);
  });
});
