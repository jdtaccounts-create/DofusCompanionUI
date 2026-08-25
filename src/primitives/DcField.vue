<script setup lang="ts">
import { DC_FIELD_NUMBER_DENSE_CLASS, DC_FIELD_SEARCH_CLASS, DC_FIELD_TEXT_CLASS, type DcFieldVariant } from './fieldContract'
import { onMounted } from 'vue'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  modelValue?: string | number
  type?: string
  variant?: DcFieldVariant
}>(), { modelValue: '', type: 'text', variant: 'search' })

defineEmits<{ 'update:modelValue': [value: string] }>()

onMounted(ensureDcFocusModality)
</script>

<template>
  <input
    v-bind="$attrs"
    :value="modelValue"
    :type="type"
    :class="[
      'dc-frost-field',
      { [DC_FIELD_SEARCH_CLASS]: variant === 'search' },
      { [DC_FIELD_TEXT_CLASS]: variant === 'text' },
      { [DC_FIELD_NUMBER_DENSE_CLASS]: variant === 'number-dense' },
    ]"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  >
</template>
