import type {OxlintConfig} from 'oxlint';
import {oxlintConfig} from '../../src/index';

describe('`oxlintConfig` (type level)', () => {
  it('accepts the options `eslintConfig` accepts', () => {
    void oxlintConfig({
      noWarnings: true,
      configs: {
        ts: {overrides: {'ts/array-type': ['error', {default: 'generic'}]}},
        unicorn: 'src/**',
      },
      plugins: {unicorn: {prefix: 'u', replacements: {'no-null': 'unicorn/no-useless-undefined'}}},
    });
  });

  it('checks the options the same way', () => {
    void oxlintConfig({
      noWarnings: true,
      // @ts-expect-error `warn` is forbidden by `noWarnings`
      forceSeverity: 'warn',
    });
  });

  it('gives a config oxlint accepts', () => {
    expectTypeOf<Awaited<ReturnType<typeof oxlintConfig>>>().toExtend<OxlintConfig>();
  });
});
