### Code blocks are linted too

When this Config is enabled, the rules from the other Configs are also applied to the fenced code blocks inside MDX files.
Linting of code blocks lives in the [`mdx/codeBlocks`](/configs/mdx#codeblocks) Sub-config.

Read [Code blocks in Markdown and MDX](/guides/markdown-code-blocks) for the details.

### MDX differences

- HTML comments are not valid in MDX.
  Write `{/* eslint-disable eqeqeq */}` and `{/* eslint-skip */}` before a block.
- MDX files are parsed as code, so an `eslint-disable` comment before a block is also checked against the MDX text itself.
  There it is almost always unused, and the autofix removes it even if the block needs it.
  Turn that report off for MDX files:

  ```ts
  export default eslintConfig({
    linterOptionsReportUnusedDisableDirectives: {ignores: ['**/*.mdx']},
  });
  ```
