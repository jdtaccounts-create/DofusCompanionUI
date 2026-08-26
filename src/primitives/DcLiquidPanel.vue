<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  as?: string
  primary?: boolean
  exteriorRimOnly?: boolean
}>(), { as: 'section', primary: false, exteriorRimOnly: false })

const classes = computed(() => ['dc-liquid-panel', props.primary && 'dc-liquid-primary'])
</script>

<template>
  <component
    :is="as"
    v-bind="$attrs"
    :class="classes"
    data-liquid-panel
    data-liquid-composition="structural"
    :data-liquid-primary="primary ? '' : undefined"
    :data-liquid-exterior-rim="exteriorRimOnly ? '' : undefined"
  >
    <slot />
  </component>
</template>
