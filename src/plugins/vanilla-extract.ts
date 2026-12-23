import {type RuleMetadata, definePluginMetadata} from './shared';

const createUnsafeFixMetadata = (reason: string): RuleMetadata => ({
  stylistic: [false, reason],
  autofixDisabled: [true, reason],
});

const orderingRuleMetadata = createUnsafeFixMetadata(
  // TODO reconsider both traits once this is fixed:
  // https://github.com/antebudimir/eslint-plugin-vanilla-extract/issues/19
  'the fix can move a shorthand after its longhand (like `placeItems` after `alignItems`), which changes the one that applies',
);

export default definePluginMetadata('vanilla-extract', {
  configs: ['vanillaExtract'],
  locations: {
    repoUrl: 'https://github.com/antebudimir/eslint-plugin-vanilla-extract',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => {
      const directoryPath = `css-rules/${ruleName === 'no-empty-style-blocks' ? 'no-empty-blocks' : ruleName}`;
      return {
        docs: `${repoUrl}/blob/HEAD/README.md#vanilla-extract${ruleName}`,
        source: `${repoUrl}/blob/${ref}/src/${directoryPath}/rule-definition.ts`,
        published: `dist/${directoryPath}/rule-definition.js`,
      };
    },
  },
  rules: {
    'alphabetical-order': orderingRuleMetadata,
    'concentric-order': orderingRuleMetadata,
    'custom-order': orderingRuleMetadata,
    'no-empty-style-blocks': {disableInCodeBlocks: 'emptiness'},
    'no-px-unit': {disableInCodeBlocks: 'tooStrict'},
    'no-trailing-zero': createUnsafeFixMetadata(
      // TODO reconsider both traits once this is fixed:
      // https://github.com/antebudimir/eslint-plugin-vanilla-extract/issues/17
      'the fix turns `0.0s` into `0`, which is not a valid time value',
    ),
    'no-unitless-values': {disableInCodeBlocks: 'tooStrict'},
    'no-zero-unit': createUnsafeFixMetadata(
      // TODO reconsider both traits once this is fixed:
      // https://github.com/antebudimir/eslint-plugin-vanilla-extract/issues/18
      "the fix turns `flex: '0px'` into `flex: '0'`, which sets the grow factor instead of the basis",
    ),
    'prefer-logical-properties': {disableInCodeBlocks: 'runtimeOnly'},
    'prefer-theme-tokens': {disableInCodeBlocks: 'tooStrict'},
  },
});
