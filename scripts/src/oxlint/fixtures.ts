/* eslint-disable unicorn/no-incorrect-template-string-interpolation -- The fixtures are component sources, so `{...}` in them is template syntax, not an interpolation */
import {FIXTURE_FILES} from '../type-info/fixture';

/**
 * Sources the oxlint probe lints: the type information probe fixtures, plus JavaScript, the
 * component files oxlint only gives the rules the script parts of, and a Svelte runes module
 */
export const OXLINT_FIXTURE_FILES: Readonly<Record<string, string>> = {
  ...FIXTURE_FILES,

  'package.json': JSON.stringify({name: 'oxlint-probe', version: '0.0.0', type: 'module'}),

  'kitchen.js': `
import {readFile} from 'node:fs/promises';
import path from 'node:path';

export const numbers = [1, 2, 3];
var legacy = 'a' + numbers.length;
let counter = 0;

export class Repository {
  #items = new Map();
  constructor(label) { this.label = label }
  get size() { return this.#items.size }
  async find(id) { return this.#items.get(id) }
}

/**
 * Reads the users
 * @param {string} file The file
 * @returns {Promise<string[]>} The names
 */
export async function main(file) {
  const data = await readFile(path.join(process.cwd(), file), 'utf8');
  const parsed = JSON.parse(data);
  const names = parsed.map(function (user) { return user.name });
  if (names.length == 0) return [];
  for (let index = 0; index < names.length; index++) { console.log(names[index]) }
  try { counter += 1 } catch (error) { console.error(error) }
  const matched = /a+b/g.exec(names.join());
  const largest = numbers.sort((left, right) => right - left)[0];
  return new Promise((resolve) => setTimeout(() => resolve({names, matched, largest, legacy}), 0));
}

export default main;
`,

  'component.vue': `
<script setup lang="ts">
import {computed, ref} from 'vue';
import ChildItem from './child-item.vue';

const props = defineProps<{label: string; items: string[]}>();
const emit = defineEmits<{select: [value: string]}>();
const count = ref(0);
const doubled = computed(() => count.value * 2);
const unusedValue = 1;

const onSelect = (item: string) => {
  count.value++;
  emit('select', item);
};
</script>

<template>
  <ul :title="props.label">
    <ChildItem v-for="item in props.items" :key="item" @click="onSelect(item)">{{ doubled }}</ChildItem>
  </ul>
</template>
`,

  'component.svelte': `
<script lang="ts">
  import ChildItem from './child-item.svelte';

  let {label, items}: {label: string; items: string[]} = $props();
  let count = $state(0);
  const doubled = $derived(count * 2);
  const unusedValue = 1;

  function onSelect(item: string) {
    count += 1;
    console.log(item);
  }
</script>

<ul title={label}>
  {#each items as item (item)}
    <ChildItem onclick={() => onSelect(item)}>{doubled}</ChildItem>
  {/each}
</ul>
`,

  'counter.svelte.ts': `
const STEP = 1;

export const shared = $state({count: 0});

export const createCounter = (initial: number) => {
  let count = $state(initial);
  const doubled = $derived(count * 2);
  const unusedValue = 1;

  $effect(() => {
    console.log(doubled);
  });

  return {
    get count() {
      return count;
    },
    increment: () => {
      count += STEP;
    },
  };
};
`,

  'component.astro': `
---
import ItemLayout from './item-layout.astro';

const {title, items} = Astro.props;
const doubled = items.length * 2;
const unusedValue = 1;
---

<ItemLayout title={title}>
  {items.map((item) => <p>{item} {doubled}</p>)}
</ItemLayout>
`,
};

/**
 * Sources with the code the rules declared with `disableInOxlint` lint differently in oxlint.
 * Only those rules are compared in them
 */
// Kept apart from the other fixtures, as the code here is picked to make oxlint and ESLint differ,
// which the rules that are not declared would be reported for
export const FIXTURE_FILES_FOR_RULES_DISABLED_IN_OXLINT: Readonly<Record<string, string>> = {
  // The values are declared in another file, as some rules read the type annotations of the file
  // they lint even without type information
  'typed-values.ts': `
export interface Settings {
  isAscending: boolean;
  label: string | null;
  kind: 'first' | 'second' | 'third' | 'fourth';
  total: bigint;
}

export interface Impostor {
  reverse: () => Impostor;
  sort: () => Impostor;
  filter: (predicate: unknown) => Impostor;
  toSpliced: (start: number, deleteCount: number) => Impostor;
  setAttribute: (name: string, value: string) => void;
  has: (key: string) => boolean;
  get: (key: string) => string;
  then: (onFulfilled: () => void, onRejected: () => void) => void;
  replace: (pattern: string, replacement: string) => string;
  indexOf: (key: string) => number;
  find: (predicate: (entry: string) => boolean) => string;
  toFixed: () => string;
  parentElement: Impostor;
  size: number;
}

export declare const settings: Settings;
export declare const impostor: Impostor;
export declare const letters: Set<string>;
export declare const nodes: NodeListOf<Element>;
export declare const input: string;
export declare function identity<Value>(value: Value): Value;
`,

  // What the rules report here without type information, the types of the values rule out
  'types-rule-out.ts': `
import {type Settings, identity, impostor, input, letters, nodes, settings} from './typed-values';

export const reversed = impostor.reverse();
export const sorted = impostor.sort();
export const countWithoutFirst = () => {
  let entries = impostor.filter(Boolean);
  entries = entries.toSpliced(0, 1);
  return entries.size;
};
export const lastNode = nodes[nodes.length - 1];
export const lettersReversed = [...letters].reverse();
export const lettersSorted = [...letters].sort();

impostor.setAttribute('data-id', '1');

export const isOrdered = (left: number, right: number) => left < right === settings.isAscending;

export const cached = impostor.has('first') ? impostor.get('second') : undefined;

export const replaced = impostor.replace('a', input);

export function greet(name: Settings['label']) {
  name = name || 'guest';
  return name;
}

export const isEarly =
  settings.kind === 'first' || settings.kind === 'second' || settings.kind === 'third';

export const pick = (record: Record<string, number>, key: string | string[]) =>
  typeof key === 'string' ? record[key] : undefined;

export const pickLabel = (isShort: boolean) => {
  let label = 'long label';
  if (isShort) {
    label = 'short';
  }
  return label;
};

export const pickIdentity = (isText: boolean) => (isText ? identity('text') : identity(1));
export const sum = (isText: boolean, count: number, text: string) =>
  isText ? text + 1 : count + 1;

export const isMissing = () => {
  const position = impostor.indexOf('first');
  return position < 0;
};
export const lastMatch = impostor.reverse().find((entry) => entry === input);
export const grandparent = impostor.parentElement.parentElement;
export const truncatedTotal = ~~settings.total;
export const price = impostor.toFixed();

export const windowsPath = 'C:\\\\Users\\\\name';

impostor.then(
  () => {},
  () => {},
);
`,

  'jsx-runtime.tsx': `
interface ItemProps {
  id: string;
}

export const Item = (props: ItemProps) => <li {...props} key="item" />;
`,

  // The rule of oxlint also reports an assignment, which an optional chain can't be the target of
  'optional-chain.ts': `
declare const account: {balance: number} | undefined;

account && (account.balance = 1);
`,

  // The parts missing here are `null` in the syntax tree of oxlint, and `undefined` in the one of
  // `typescript-eslint`
  'null-in-ast.ts': `
import {vi} from 'vitest';

export class Formatter {
  static format(value: string) {
    return value.trim();
  }
}

export class Counter {
  _count = 0;

  increment() {
    this._count += 1;
    return this._count;
  }
}

export const mocked = vi.fn();
`,

  'status.ts': `
export enum Status {
  Idle = 'idle',
  Done = 'done',
}
`,

  // What the script part declares is used and assigned in the template
  'template-uses.vue': `
<script setup lang="ts">
import {Status} from './status';

const initial: Status = 'idle' as Status;
let phase = String(initial);
console.log(phase);
phase = 'done';
</script>

<template>
  <p :title="Status.Idle">{{ phase }}</p>
</template>
`,

  'template-uses.svelte': `
<script lang="ts">
  import {Status} from './status';

  const initial: Status = 'idle' as Status;
  let field: HTMLInputElement | undefined;
  let text = $state(String(initial));
  let phase = 'idle';
  const focus = () => field?.focus();
  console.log(text, phase);
  phase = 'done';
</script>

<svelte:head>
  <script>
    document.title = 'Template';
  </script>
</svelte:head>

<input bind:this={field} bind:value={text} onfocus={focus} title={Status.Idle} />
<p>{phase}</p>
`,

  'empty-script.vue': `
<script setup lang="ts"></script>

<template>
  <p>Text</p>
</template>
`,
};
