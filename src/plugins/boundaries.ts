import {definePluginMetadata, ruleNameToPascalCase} from './shared';

const FILE_NAMES_OF_RENAMED_RULES: Readonly<Partial<Record<string, string>>> = {
  'element-types': 'Dependencies',
  'no-ignored-dependencies': 'NoIgnored',
  'no-unknown-dependencies': 'NoUnknown',
};

export default definePluginMetadata('boundaries', {
  configs: ['boundaries'],
  locations: {
    repoUrl: 'https://github.com/javierbrea/eslint-plugin-boundaries',
    docsUrl: 'https://jsboundaries.dev',
    // Deprecated rules
    ruleDocsRefs: {
      'element-types': 'v7.2.0',
      'no-ignored': 'v6.0.2',
      'no-unknown': 'v6.0.2',
    },
    rules: (ruleName, {repoUrl, docsRef, ref}) => {
      const fileName = FILE_NAMES_OF_RENAMED_RULES[ruleName] || ruleNameToPascalCase(ruleName);
      return {
        docs: docsRef
          ? `${repoUrl}/blob/${docsRef}/docs/rules/${ruleName}.md`
          : `https://jsboundaries.dev/docs/rules/${ruleName}`,
        source: `${repoUrl}/blob/${ref}/packages/eslint-plugin/src/Rules/${fileName}.ts`,
        published: `dist/Rules/${fileName}.js`,
      };
    },
  },
  rules: {
    dependencies: {disableInCodeBlocks: 'imports'},
    'element-types': {disableInCodeBlocks: 'imports'},
    'entry-point': {disableInCodeBlocks: 'imports'},
    external: {disableInCodeBlocks: 'imports'},
    'no-ignored': {disableInCodeBlocks: 'imports'},
    'no-ignored-dependencies': {disableInCodeBlocks: 'imports'},
    'no-private': {disableInCodeBlocks: 'imports'},
    'no-unknown': {disableInCodeBlocks: 'imports'},
    'no-unknown-dependencies': {disableInCodeBlocks: 'imports'},
    'no-unknown-files': {disableInCodeBlocks: 'fileName'},
  },
});
