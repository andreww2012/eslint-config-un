import {definePluginMetadata} from './shared';

// Hand-written rules, documented outside the sections of the rules generated per property
const RULES_OUTSIDE_PROPERTY_SECTIONS: ReadonlySet<string> = new Set([
  'require-attribution',
  'require-override-restrictions',
  'require-package-json-export',
  'valid-peerDependenciesMeta-relationship',
  'valid-repository-directory',
]);

const PROPERTY_RULE_KIND_REGEX = /^(require|valid)-/;

export default definePluginMetadata('package-json', {
  configs: ['packageJson'],
  locations: {
    repoUrl: 'https://github.com/michaelfaith/eslint-plugin-package-json',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => {
      const propertyRuleKind = RULES_OUTSIDE_PROPERTY_SECTIONS.has(ruleName)
        ? undefined
        : PROPERTY_RULE_KIND_REGEX.exec(ruleName)?.[1];
      const section = propertyRuleKind && `${propertyRuleKind}-properties`;
      return {
        docs: `https://eslint-plugin-package-json.dev/rules/${section ? `${section}/` : ''}${ruleName}`,
        source: `${repoUrl}/blob/${ref}/src/rules/${section && ruleName !== 'valid-author' ? section : ruleName}.ts`,
        published: 'dist/plugin-*.mjs',
      };
    },
  },
  rules: {
    'bin-name-casing': {stylistic: true},
    'no-empty-fields': {stylistic: true},
    'order-properties': {stylistic: true},
    'scripts-name-casing': {stylistic: true},
    'sort-collections': {stylistic: true},
  },
});
