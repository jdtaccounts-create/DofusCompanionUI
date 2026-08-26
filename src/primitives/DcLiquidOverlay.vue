<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <section v-bind="$attrs" class="dc-liquid-overlay" data-liquid-overlay-panel data-liquid-composition="overlay">
    <slot />
  </section>
</template>
