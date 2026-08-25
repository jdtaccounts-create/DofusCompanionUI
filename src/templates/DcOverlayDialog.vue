<script setup lang="ts">
import DcLiquidOverlay from '../primitives/DcLiquidOverlay.vue'
</script>

<template>
  <DcLiquidOverlay v-bind="$attrs" class="dc-overlay-dialog">
    <slot />
  </DcLiquidOverlay>
</template>
