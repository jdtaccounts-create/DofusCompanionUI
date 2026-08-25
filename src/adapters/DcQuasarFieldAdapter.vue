<script setup lang="ts">
import { ref } from 'vue'
import { QInput } from 'quasar'
import { DC_FIELD_SEARCH_CLASS, type DcFieldVariant } from '../primitives/fieldContract'

defineOptions({ inheritAttrs: false })

const qInput = ref<{ focus?: () => void; blur?: () => void } | null>(null)

function focus() {
  qInput.value?.focus?.()
}

function blur() {
  qInput.value?.blur?.()
}

/* Préserve l'API impérative utile du QInput pour les recherches existantes,
   sans que l'adaptateur ne devienne propriétaire de leur logique métier. */
defineExpose({ focus, blur })

withDefaults(defineProps<{
  modelValue?: string | number | null
  variant?: DcFieldVariant
}>(), { modelValue: '', variant: 'search' })

defineEmits<{ 'update:modelValue': [value: string | number | null] }>()
</script>

<template>
  <QInput
    ref="qInput"
    v-bind="$attrs"
    :model-value="modelValue"
    :class="['dc-quasar-field-adapter', 'dc-frost-field', DC_FIELD_SEARCH_CLASS]"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template v-if="$slots.prepend" #prepend><slot name="prepend" /></template>
    <template v-if="$slots.append" #append><slot name="append" /></template>
  </QInput>
</template>
