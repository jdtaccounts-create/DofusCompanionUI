<script setup lang="ts">
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  type?: 'button' | 'submit' | 'reset'
  /** Niveau de pigment Frost ; `stacked` est réservé à un contrôle dans un Rack. */
  depth?: 'base' | 'stacked'
}>(), {
  type: 'button',
  depth: 'base',
})
</script>

<template>
  <button
    v-bind="$attrs"
    :type="props.type"
    class="dc-frost-compact-control dc-frost-compact-button dc-frost-panel"
    :class="{ 'dc-frost-depth-stacked': props.depth === 'stacked' }"
  >
    <slot />
  </button>
</template>
