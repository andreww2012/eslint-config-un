import {definePluginMetadata} from './shared';

const DOCS_URL = 'https://www.remotion.dev/docs';

// The rules have no docs pages of their own, so these are the pages their messages link to
const RULE_DOCS_PATHS: Readonly<Partial<Record<string, string>>> = {
  'deterministic-randomness': 'using-randomness',
  'no-background-image': 'troubleshooting/background-image',
  // cspell:disable-next-line
  'no-object-fit-on-media-video': 'media/video#objectfit',
  'no-string-assets': 'assets',
  'non-pure-animation': 'flickering',
  'slow-css-property': 'gpu',
  'staticfile-no-relative': 'staticfile-relative-paths',
  'staticfile-no-remote': 'staticfile-remote-urls',
  'use-gif-component': 'gif',
  'v4-config-import': '4-0-migration',
  'valid-tone-frequency': 'audio/pitch',
};

export default definePluginMetadata('remotion', {
  configs: ['remotion'],
  docsUrl: `${DOCS_URL}/eslint-plugin`,
  ruleDocsUrl: (ruleName) => `${DOCS_URL}/${RULE_DOCS_PATHS[ruleName] || 'eslint-plugin'}`,
  suggestedPrefix: ['@remotion', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'deterministic-randomness': {disableInCodeBlocks: 'runtimeOnly', disableInTestFiles: true},
    'duration-in-frames': {stylistic: true},
    'from-0': {stylistic: true},
    'no-background-image': {disableInCodeBlocks: 'runtimeOnly'},
    'no-string-assets': {disableInCodeBlocks: 'runtimeOnly'},
    'non-pure-animation': {disableInCodeBlocks: 'runtimeOnly'},
    'slow-css-property': {disableInCodeBlocks: 'performance'},
    'use-gif-component': {disableInCodeBlocks: 'runtimeOnly'},
    'warn-native-media-tag': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
