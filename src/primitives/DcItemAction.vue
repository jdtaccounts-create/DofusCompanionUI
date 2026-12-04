<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false })
onMounted(ensureDcFocusModality)
</script>

<template>
  <button v-bind="$attrs" type="button" class="dc-item-action" :disabled="disabled">
    <span class="dc-item-action__media"><slot name="media" /></span>
    <span class="dc-item-action__identity">
      <span class="dc-item-action__title"><slot /></span>
      <span v-if="$slots.metadata" class="dc-item-action__metadata"><slot name="metadata" /></span>
    </span>
    <span v-if="$slots.trailing" class="dc-item-action__trailing"><slot name="trailing" /></span>
  </button>
</template>
