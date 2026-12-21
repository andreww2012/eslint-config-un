The `eslint-config-un/globs` entrypoint exports the glob patterns this package uses itself.
They are handy when you write the `files` or `ignores` options:

```ts
import {eslintConfig} from 'eslint-config-un';
import {GLOB_MARKDOWN, GLOB_TS} from 'eslint-config-un/globs';

export default eslintConfig({
  configs: {
    perfectionist: {
      files: [GLOB_TS],
    },
  },
  linterOptionsReportUnusedDisableDirectives: {ignores: [GLOB_MARKDOWN]},
});
```

Names ending with `_EXTENSION` hold only the extension part, to build patterns of your own: `` `src/**/*.${GLOB_TS_EXTENSION}` ``.
