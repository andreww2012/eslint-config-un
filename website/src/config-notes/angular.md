### Supported versions

We support Angular versions 13 to 22, all at once.
The version is detected, and the rules that fit it are enabled.

Install [`@angular-eslint/eslint-plugin`](https://npmx.dev/@angular-eslint/eslint-plugin) and [`@angular-eslint/eslint-plugin-template`](https://npmx.dev/@angular-eslint/eslint-plugin-template) of the same major version as your Angular.

A higher version will most likely work too.
This lets you run rules from newer `@angular-eslint/eslint-plugin*` releases on an older Angular codebase.

### HTML files

When this Config is enabled, the [`html`](/configs/html) Config is disabled by default, because `.html` files are Angular templates then.
The [`angular/template/html`](/configs/angular#html) Sub-config brings the HTML rules made for Angular templates.
