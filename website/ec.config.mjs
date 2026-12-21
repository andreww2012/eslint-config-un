// cspell:ignore heex
import {defineEcConfig} from '@astrojs/starlight/expressive-code';
import {pluginsTwoslash} from './src/expressive-code/twoslash.ts';

export default defineEcConfig({
  plugins: pluginsTwoslash(),
  shiki: {
    // Highlighting a Markdown code block loads every language it may embed, and the languages
    // those embed. The grammar of Elixir names one that is not bundled under that name, which
    // gives a warning. The alias points it to the bundled language that it wraps
    langAlias: {'elixir-heex': 'heex'},
  },
});
