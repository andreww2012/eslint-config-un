### How scripts are linted

Each `<script>` tag of an `.htm(l)` file is linted as a *virtual* file named after the HTML file:

- `index.html/0_script-0.js` for a classic script, one without `type="module"`;
- `index.html/1_script-1.mjs` for a module one.

`GLOB_HTML_SCRIPTS` from the [`globs` entrypoint](/reference/globs) matches all of them, which is handy in [`extraConfigs`](/guides/custom-flat-configs).

### Which Configs lint them

Every Config that lints `.js` files lints these scripts too, except:

- [`node`](/configs/node), because they run in browsers;
- [`format`](/configs/format), because it formats them only as a part of the HTML file;
- [`checkFile`](/configs/check-file).

### Using another parser

To parse the scripts with another parser, set it in `parserOptions.parser`.
Replacing `parser` itself breaks the sharing of global variables between classic scripts, which the [`html-scripts/scope-sharing`](/reference/built-in-rules#html-scriptsscope-sharing) rule reports.

### Skipping scripts

To skip scripts, for example ones with template syntax:

- put `<!-- eslint-disable-next-script -->` before one script;
- or put `<!-- eslint-disable -->` and `<!-- eslint-enable -->` around several.
