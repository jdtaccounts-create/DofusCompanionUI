<script setup lang="ts">
import DcLiquidOverlay from '../primitives/DcLiquidOverlay.vue'
</script>

<template>
  <DcLiquidOverlay v-bind="$attrs" class="dc-overlay-dialog">
    <slot />
  </DcLiquidOverlay>
</template>

<style>
/* Le matériau Liquid conserve sa réserve d'arête de 1 px ; le template pose
   ensuite le header à l’inset structurel canonique. DcScrollArea conserve son
   propre couloir de 14 px, unique séparation header → viewport. */
.dc-liquid-overlay.dc-overlay-dialog {
  display: grid;
  grid-template-rows: calc(var(--dc-action-control-size) + var(--dc-space-panel)) minmax(0, 1fr);
  gap: 0;
  padding: var(--dc-liquid-edge-reserve);
}

.dc-overlay-dialog__header {
  min-height: var(--dc-action-control-size);
  margin: var(--dc-space-panel) var(--dc-space-panel) 0;
}
</style>
