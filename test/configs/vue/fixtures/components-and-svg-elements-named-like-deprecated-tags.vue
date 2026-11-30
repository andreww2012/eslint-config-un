<template>
  <div>
    <font is="vue:my-font" />
    <font :is="MyFont" />
    <svg><font /></svg>
  </div>
</template>

<script setup>
import MyFont from './my-font.vue';
</script>
