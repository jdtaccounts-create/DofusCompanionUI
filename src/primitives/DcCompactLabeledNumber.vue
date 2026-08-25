<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureDcFocusModality } from './focusModality'
import { DC_COMPACT_LABELED_NUMBER_CLASS, DC_COMPACT_LABELED_NUMBER_LABEL_CLASS } from './compactLabeledNumberContract'

defineOptions({ inheritAttrs: false })
onMounted(ensureDcFocusModality)
</script>

<template>
  <label v-bind="$attrs" :class="DC_COMPACT_LABELED_NUMBER_CLASS">
    <span :class="DC_COMPACT_LABELED_NUMBER_LABEL_CLASS"><slot name="label" /></span>
    <slot />
  </label>
</template>
