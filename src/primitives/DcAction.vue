<script setup lang="ts">
import { onMounted } from 'vue'
import { DC_ACTION_CLASS, DC_ACTION_DENSE_CLASS, DC_ACTION_DESTRUCTIVE_CLASS, DC_ACTION_ICON_CLASS, DC_ACTION_TEXT_CLASS } from './actionContract'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  type?: 'button' | 'submit' | 'reset'
  tone?: 'neutral' | 'destructive'
  variant?: 'icon' | 'text'
  density?: 'default' | 'dense'
}>(), { type: 'button', tone: 'neutral', variant: 'icon', density: 'default' })

onMounted(ensureDcFocusModality)
</script>

<template>
  <button
    v-bind="$attrs"
    :type="props.type"
    :class="[
      DC_ACTION_CLASS,
      { [DC_ACTION_ICON_CLASS]: props.variant === 'icon' },
      { [DC_ACTION_TEXT_CLASS]: props.variant === 'text' },
      { [DC_ACTION_DENSE_CLASS]: props.variant === 'icon' && props.density === 'dense' },
      { [DC_ACTION_DESTRUCTIVE_CLASS]: props.variant === 'icon' && props.tone === 'destructive' },
    ]"
  >
    <slot />
  </button>
</template>
