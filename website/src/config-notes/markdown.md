### Code blocks are linted too

When this Config is enabled, the rules from the other Configs are also applied to the fenced code blocks inside Markdown files.
Linting of code blocks lives in the [`markdown/codeBlocks`](/configs/markdown#codeblocks) Sub-config.

A number of rules are disabled in code blocks by default, because not every rule makes sense in a snippet.

Read [Code blocks in Markdown and MDX](/guides/markdown-code-blocks) to learn:

- how to disable a rule for one block, or skip a block;
- how to change which rules are disabled in all blocks;
- what the common reports there mean.

### Related Configs

- [`markdownPreferences`](/configs/markdown-preferences): more rules for Markdown, enabled by default.
- [`markdownLinks`](/configs/markdown-links): checks links, disabled by default.
- [`mdx`](/configs/mdx): the same for MDX files.
- [`format`](/configs/format): can format Markdown files and the code blocks inside them.
