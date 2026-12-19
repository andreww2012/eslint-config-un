import {commitlintConfig} from '@andreww2012/commitlint-config';

const config: ReturnType<typeof commitlintConfig> = commitlintConfig({
  spelling: {
    ignoreWords: [
      'subdependencies', // cspell:disable-line
      'vulns', // cspell:disable-line
    ],
  },
  coAuthors: {
    deny: ['ai'],
  },
});

export default config;
