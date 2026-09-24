<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const emit = defineEmits<{
  pointerenter: [event: PointerEvent]
  pointerleave: [event: PointerEvent]
}>()
</script>

<template>
  <div
    v-bind="$attrs"
    class="dc-frost-tooltip dc-frost-panel"
    role="tooltip"
    @pointerenter="emit('pointerenter', $event)"
    @pointerleave="emit('pointerleave', $event)"
  >
    <slot />
  </div>
</template>
