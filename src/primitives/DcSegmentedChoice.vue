<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { ensureDcFocusModality } from './focusModality'
import {
  DC_SEGMENTED_CHOICE_CLASS,
  DC_SEGMENTED_CHOICE_OPTION_CLASS,
  DC_SEGMENTED_CHOICE_SELECTED_CLASS,
  type DcSegmentedChoiceOption,
} from './segmentedChoiceContract'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  modelValue: string
  options: readonly DcSegmentedChoiceOption[]
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const optionElements = ref<HTMLButtonElement[]>([])

const selectedOption = computed(() => props.options.find((option) => option.value === props.modelValue && !option.disabled)
  ?? props.options.find((option) => !option.disabled))
const rootStyle = computed(() => ({
  '--dc-segmented-choice-option-count': String(Math.max(props.options.length, 1)),
  '--dc-frost-colored-accent': selectedOption.value?.accent,
}))

function selectOption(option: DcSegmentedChoiceOption) {
  if (option.disabled || option.value === selectedOption.value?.value) return
  emit('update:modelValue', option.value)
}

function moveSelection(currentIndex: number, event: KeyboardEvent) {
  if (!props.options.length) return

  let targetIndex: number | undefined
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') targetIndex = (currentIndex - 1 + props.options.length) % props.options.length
  else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') targetIndex = (currentIndex + 1) % props.options.length
  else if (event.key === 'Home') targetIndex = 0
  else if (event.key === 'End') targetIndex = props.options.length - 1
  if (targetIndex === undefined) return

  let nextIndex = targetIndex
  for (let attempt = 0; attempt < props.options.length && props.options[nextIndex]?.disabled; attempt += 1)
    nextIndex = (nextIndex + 1) % props.options.length
  const nextOption = props.options[nextIndex]
  if (!nextOption || nextOption.disabled) return

  event.preventDefault()
  selectOption(nextOption)
  void nextTick(() => optionElements.value[nextIndex]?.focus())
}

onMounted(ensureDcFocusModality)
</script>

<template>
  <div
    v-bind="$attrs"
    :class="DC_SEGMENTED_CHOICE_CLASS"
    :style="rootStyle"
    role="radiogroup"
  >
    <button
      v-for="(option, index) in props.options"
      :key="option.value"
      ref="optionElements"
      type="button"
      role="radio"
      :class="[
        DC_SEGMENTED_CHOICE_OPTION_CLASS,
        { [DC_SEGMENTED_CHOICE_SELECTED_CLASS]: option.value === selectedOption?.value },
      ]"
      :style="{ '--dc-frost-colored-accent': option.accent }"
      :aria-checked="option.value === selectedOption?.value"
      :tabindex="option.value === selectedOption?.value ? 0 : -1"
      :disabled="option.disabled"
      :data-dc-segmented-choice-value="option.value"
      @click="selectOption(option)"
      @keydown="moveSelection(index, $event)"
    >{{ option.label }}</button>
  </div>
</template>
