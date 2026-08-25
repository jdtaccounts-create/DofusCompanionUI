<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  label: string
  icon?: string
  destructive?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>(), { destructive: false, disabled: false, type: 'button' })

onMounted(ensureDcFocusModality)
</script>

<template>
  <button
    v-bind="$attrs"
    :type="props.type"
    :disabled="props.disabled"
    :class="['dc-menu-action', { 'dc-menu-action--destructive': props.destructive }]"
  >
    <span v-if="props.icon" class="material-icons" aria-hidden="true">{{ props.icon }}</span>
    <span class="dc-menu-action__label">{{ props.label }}</span>
  </button>
</template>
