<script setup lang="ts">
import DcLiquidOverlay from '../primitives/DcLiquidOverlay.vue'
</script>

<template>
  <DcLiquidOverlay v-bind="$attrs" class="dc-workspace-overlay">
    <slot />
  </DcLiquidOverlay>
</template>
