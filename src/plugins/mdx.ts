// cspell:ignore mdxremark
import {definePluginMetadata} from './shared';

export default definePluginMetadata('mdx', {
  configs: ['mdx'],
  locations: {
    repoUrl: 'https://github.com/mdx-js/eslint-mdx',
    docsUrl: ({repoUrl}) => `${repoUrl}/blob/HEAD/README.md`,
    rules: (ruleName, {repoUrl, ref}) => ({
      docs:
        ruleName === 'remark'
          ? `${repoUrl}/blob/HEAD/README.md#mdxremark`
          : `https://github.com/remarkjs/remark-lint/tree/HEAD/packages/remark-lint-${ruleName}`,
      source: `${repoUrl}/blob/${ref}/packages/eslint-plugin-mdx/src/rules/${ruleName}.ts`,
      published: `lib/rules/${ruleName}.js`,
    }),
  },
  gitTag: (tag) => `eslint-plugin-mdx@${tag}`,
  rules: {},
});
