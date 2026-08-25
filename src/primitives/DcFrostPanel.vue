<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  as?: string
  surface?: boolean
  variant?: 'panel' | 'overlay'
}>(), {
  as: 'section',
  surface: true,
  variant: 'panel',
})

const classes = computed(() => [
  'dc-frost-panel',
  props.variant === 'overlay' && 'dc-frost-overlay',
])
</script>

<template>
  <component :is="as" v-bind="$attrs" :class="classes" :data-frost-surface="surface ? '' : undefined">
    <slot />
  </component>
</template>
