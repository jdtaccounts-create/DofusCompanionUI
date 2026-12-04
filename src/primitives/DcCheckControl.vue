<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  modelValue?: boolean
  disabled?: boolean
}>(), { modelValue: false, disabled: false })

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

onMounted(ensureDcFocusModality)

function updateValue(event: Event): void {
  emit('update:modelValue', (event.currentTarget as HTMLInputElement).checked)
}
</script>

<template>
  <input
    v-bind="$attrs"
    type="checkbox"
    :checked="modelValue"
    :disabled="disabled"
    class="dc-frost-check-control"
    @change="updateValue"
  >
</template>
