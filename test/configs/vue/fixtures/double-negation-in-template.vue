<script setup lang="ts">
defineProps<{text: string | null}>();
</script>

<template>
  <p v-if="!!text && text.length > 10">{{ `${text.length}` }}</p>
</template>
