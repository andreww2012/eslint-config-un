### Two Tailwind plugins

Two plugins work with Tailwind CSS, each with a Config of its own:

| Config                          | Package                                                                                 | Default prefix       | Supported Tailwind versions |
| ------------------------------- | --------------------------------------------------------------------------------------- | -------------------- | --------------------------- |
| `betterTailwind` (this one)     | [`eslint-plugin-better-tailwindcss`](https://npmx.dev/eslint-plugin-better-tailwindcss) | `better-tailwindcss` | `^3.3.0 \|\| ^4.1.17`       |
| [`tailwind`](/configs/tailwind) | [`eslint-plugin-tailwindcss`](https://npmx.dev/eslint-plugin-tailwindcss)               | `tailwindcss`        | `^4.0.0`                    |

We recommend this one: it covers both Tailwind v3 and v4, has more rules, and at the time of writing it is maintained more actively.
That is why it is the one enabled automatically when [`tailwindcss`](https://npmx.dev/tailwindcss) is installed.

### A shorter prefix

The prefix of the plugin is long.
If it bothers you, rename it to `tailwindcss` or `tailwind`:

```ts
export default eslintConfig({
  plugins: {
    'better-tailwindcss': {prefix: 'tailwind'},
  },
});
```

See [Plugin prefixes](/concepts/plugins#plugin-prefixes) for what a rename changes.
