<script setup lang="ts">
const load = async () => {
  await Promise.resolve();
  return 1;
};
load();
</script>

<template>
  <p>{{ load }}</p>
</template>
