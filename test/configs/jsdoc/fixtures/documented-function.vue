<script setup lang="ts">
/**
 * Doubles the number.
 * @param value The number
 * @returns The result
 */
const double = (value: number) => value * 2;
</script>

<template>
  <p>{{ double(2) }}</p>
</template>
