import {definePluginMetadata, ruleNameToPascalCase} from './shared';

export default definePluginMetadata('react-hooks', {
  configs: ['react'],
  locations: {
    repoUrl: 'https://github.com/react/react',
    docsUrl: 'https://react.dev/reference/eslint-plugin-react-hooks',
    ruleDocsRefs: {
      'capitalized-calls': null,
      'exhaustive-effect-dependencies': null,
      fbt: null,
      hooks: null,
      invariant: null,
      'memo-dependencies': null,
      'memoized-effect-dependencies': null,
      'no-deriving-state-in-effects': null,
      'rule-suppression': null,
      syntax: null,
      todo: null,
      'void-use-memo': null,
    },
    rules: (ruleName, {repoUrl, ref}) => {
      const compilerRuleFileName =
        ruleName === 'component-hook-factories' ? 'index' : 'shared/ReactCompiler';
      const fileName =
        ruleName === 'exhaustive-deps' || ruleName === 'rules-of-hooks'
          ? `rules/${ruleNameToPascalCase(ruleName)}`
          : compilerRuleFileName;
      return {
        docs: `https://react.dev/reference/eslint-plugin-react-hooks/lints/${ruleName}`,
        source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-react-hooks/src/${fileName}.ts`,
        // The production build is only loaded when `NODE_ENV` is `production`
        published: 'cjs/eslint-plugin-react-hooks.development.js',
      };
    },
  },
  gitTag:
    'https://github.com/react/react/blob/HEAD/packages/eslint-plugin-react-hooks/CHANGELOG.md',
  rules: {
    'incompatible-library': {disableInCodeBlocks: 'performance'},
    invariant: {disableInCodeBlocks: 'performance'},
    'preserve-manual-memoization': {disableInCodeBlocks: 'performance'},
    'rules-of-hooks': {disableInCodeBlocks: 'tooStrict'},
    todo: {disableInCodeBlocks: 'performance'},
  },
});
