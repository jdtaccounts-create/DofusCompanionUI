<script setup lang="ts">
import DcFrostPanel from './DcFrostPanel.vue'
</script>

<template>
  <DcFrostPanel as="section" variant="overlay" v-bind="$attrs">
    <slot />
  </DcFrostPanel>
</template>
