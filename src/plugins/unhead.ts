import {definePluginMetadata} from './shared';

const RULE_FILE_NAMES: Readonly<Partial<Record<string, string>>> = {
  'defer-on-module-script': 'script-rules',
  'invalid-input-shape': 'input-shape',
  'no-html-in-title': 'title-rules',
  'non-absolute-canonical': 'canonical-rules',
  'preload-font-crossorigin': 'preload-rules',
  'preload-missing-as': 'preload-rules',
  'script-src-with-content': 'script-rules',
};

export default definePluginMetadata('unhead', {
  configs: ['unhead'],
  locations: {
    repoUrl: 'https://github.com/unjs/unhead',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/packages/eslint-plugin/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs: null,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/rules/${RULE_FILE_NAMES[ruleName] || ruleName}.ts`,
      published: 'dist/index.mjs',
    }),
  },
  suggestedPrefix: ['@unhead', 'more concise and convenient to use; `@` feels redundant'],
  rules: {
    'defer-on-module-script': {stylistic: true},
    'empty-meta-content': {disableInCodeBlocks: 'emptiness'},
    'numeric-tag-priority': {
      stylistic: [false, 'since the suggested aliases resolve to different priorities'],
    },
    'prefer-define-helpers': {stylistic: true},
    'viewport-user-scalable': {disableInCodeBlocks: 'runtimeOnly'},
  },
});
