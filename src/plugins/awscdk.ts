import {definePluginMetadata} from './shared';

export default definePluginMetadata('awscdk', {
  configs: ['awsCdk'],
  locations: {
    repoUrl: 'https://github.com/ren-yamanashi/awscdk-lint',
    docsUrl: 'https://awscdk-lint.dev',
    rules: (ruleName, {repoUrl, ref}) => {
      const filePath = `src/rules/${ruleName}${ruleName === 'no-unused-props' ? '/index' : ''}.ts`;
      return {
        docs: `https://awscdk-lint.dev/rules/${ruleName}.html`,
        source: `${repoUrl}/blob/${ref}/packages/eslint/${filePath}`,
        published: filePath,
      };
    },
  },
  gitTag: (version) => `eslint-plugin-awscdk@${version}`,
  predecessorPackage: 'eslint-cdk-plugin',
  rules: {
    'construct-constructor-property': {requiresTypeInfo: true},
    'no-construct-in-interface': {requiresTypeInfo: true},
    'no-construct-in-public-property-of-construct': {requiresTypeInfo: true},
    'no-construct-stack-suffix': {requiresTypeInfo: true},
    'no-import-private': {disableInCodeBlocks: 'imports'},
    'no-mutable-public-property-of-construct': {requiresTypeInfo: true},
    'no-parent-name-construct-id-match': {requiresTypeInfo: true},
    'no-unused-props': {requiresTypeInfo: true},
    'no-variable-construct-id': {requiresTypeInfo: true},
    'pascal-case-construct-id': {requiresTypeInfo: true},
    'prefer-grants-property': {requiresTypeInfo: true},
    'prevent-construct-id-collision': {requiresTypeInfo: true},
    'props-name-convention': {requiresTypeInfo: true},
    'require-jsdoc': {requiresTypeInfo: true},
    'require-passing-this': {requiresTypeInfo: true},
    'require-props-default-doc': {disableInCodeBlocks: 'tooStrict'},
  },
});
