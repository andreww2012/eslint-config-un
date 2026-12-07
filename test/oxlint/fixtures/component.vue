<script setup lang="ts">
import {computed, ref} from 'vue';
import {nextTick} from '@vue/runtime-core';

const props = defineProps<{label: string}>();
const count = ref(0);
const doubled = computed(() => count.value * 2);
const unusedValue = 1;
var title = props.label + '!';
void nextTick();
</script>

<template>
  <button :title="title" @click="count++">{{ doubled }}</button>
</template>
