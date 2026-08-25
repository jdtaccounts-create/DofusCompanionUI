<script setup lang="ts">
import { onMounted } from 'vue'
import type { FrostSemanticState } from '../contracts'
import { DC_ACTION_CLASS, DC_ACTION_COLORED_CLASS, DC_ACTION_DENSE_CLASS, DC_ACTION_DESTRUCTIVE_CLASS, DC_ACTION_ICON_CLASS, DC_ACTION_TEXT_CLASS } from './actionContract'
import DcColoredFrost from './DcColoredFrost.vue'
import { ensureDcFocusModality } from './focusModality'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  type?: 'button' | 'submit' | 'reset'
  tone?: 'neutral' | 'destructive'
  variant?: 'icon' | 'text'
  density?: 'default' | 'dense'
  /** La matière colorée réutilise DcColoredFrost ; elle ne crée aucune recette parallèle. */
  material?: 'neutral' | 'colored'
  /** État visuel générique distinct de la sémantique destructive d'une action. */
  semanticState?: FrostSemanticState
}>(), { type: 'button', tone: 'neutral', variant: 'icon', density: 'default', material: 'neutral', semanticState: undefined })

onMounted(ensureDcFocusModality)
</script>

<template>
  <DcColoredFrost
    v-if="props.material === 'colored'"
    v-bind="$attrs"
    as="button"
    :type="props.type"
    :radius="props.density === 'dense' ? 'compact' : 'action'"
    :semantic-state="props.semanticState"
    pressable
    :class="[
      DC_ACTION_COLORED_CLASS,
      { [DC_ACTION_ICON_CLASS]: props.variant === 'icon' },
      { [DC_ACTION_TEXT_CLASS]: props.variant === 'text' },
      { [DC_ACTION_DENSE_CLASS]: props.density === 'dense' },
    ]"
  >
    <slot />
  </DcColoredFrost>
  <button
    v-else
    v-bind="$attrs"
    :type="props.type"
    :class="[
      DC_ACTION_CLASS,
      { [DC_ACTION_ICON_CLASS]: props.variant === 'icon' },
      { [DC_ACTION_TEXT_CLASS]: props.variant === 'text' },
      { [DC_ACTION_DENSE_CLASS]: props.density === 'dense' },
      { [DC_ACTION_DESTRUCTIVE_CLASS]: props.variant === 'icon' && props.tone === 'destructive' },
    ]"
  >
    <slot />
  </button>
</template>
