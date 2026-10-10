<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { AccentLevel, AccentProfile, ColoredFrostEmissionMode, FrostSemanticState } from '../contracts'
import DcFrostPanel from './DcFrostPanel.vue'

defineOptions({ inheritAttrs: false })
const attrs = useAttrs()

const props = withDefaults(defineProps<{
  /** Profil stable résolu par l'hôte, sans vocabulaire métier. */
  profile?: AccentProfile
  /** Niveau générique : association teintée ou accent affirmé avec émission. */
  accentLevel?: AccentLevel
  /** Feedback transitoire contrôlé ; le neutre exige également pressable. */
  pressed?: boolean
  /** Active la sémantique toggle native et sa sélection persistante contrôlée. */
  selectable?: boolean
  /** État durable fourni par le parent ; indépendant de pressed. */
  selected?: boolean
  /** Autorise le feedback pendant l'activation native, y compris sans accent. */
  pressable?: boolean
  /** État sémantique stable : il remplace la source d'accent sans connaître le domaine hôte. */
  semanticState?: FrostSemanticState
  /** Projection optionnelle du profil gradient vers plusieurs sources Liquid génériques. */
  emissionMode?: ColoredFrostEmissionMode
  /** Rayon générique fondé sur les deux rayons communs déjà autorisés. */
  radius?: 'action' | 'compact'
}>(), { profile: undefined, accentLevel: undefined, pressed: false, selectable: false, selected: false, pressable: false, semanticState: undefined, emissionMode: 'single' })

const resolvedAccentLevel = computed<AccentLevel | undefined>(() => props.profile ? props.accentLevel : undefined)
const isAccented = computed(() => Boolean(resolvedAccentLevel.value))
const isAsserted = computed(() => resolvedAccentLevel.value === 'asserted')
const isDanger = computed(() => props.semanticState === 'danger')
const supportsPressedFeedback = computed(() => isAccented.value || isDanger.value || props.pressable)
const resolvedRadius = computed(() => props.radius ?? (props.selectable ? 'compact' : 'action'))
const resolvedHostTag = computed(() => typeof attrs.as === 'string' ? attrs.as : 'section')
const usesSpatialPaletteEmission = computed(() => isAsserted.value
  && !isDanger.value
  && props.profile?.source === 'preset-gradient'
  && props.emissionMode === 'spatial-palette')
const style = computed(() => ({
  '--dc-accent-color-1': props.profile?.colors[0]?.css,
  '--dc-accent-color-2': props.profile?.colors[1]?.css ?? props.profile?.colors[0]?.css,
  '--dc-accent-color-3': props.profile?.colors[2]?.css ?? props.profile?.colors[0]?.css,
  '--dc-liquid-emitter-color': props.profile?.emitterColor?.css ?? props.profile?.colors[0]?.css,
}))
const bottomLeftEmitterStyle = computed(() => ({
  '--dc-liquid-emitter-color': props.profile?.colors[0]?.css,
}))
const topRightEmitterStyle = computed(() => ({
  '--dc-liquid-emitter-color': props.profile?.colors[2]?.css ?? props.profile?.colors[0]?.css,
}))
</script>

<template>
  <DcFrostPanel
    v-bind="$attrs"
    :as="props.selectable ? 'button' : resolvedHostTag"
    :type="props.selectable ? 'button' : $attrs.type"
    :aria-pressed="props.selectable ? props.selected : $attrs['aria-pressed']"
    :surface="false"
    :class="[
      'dc-frost-colored',
      props.selectable && 'dc-frost-colored--selectable',
      props.selectable && props.selected && 'dc-frost-colored--selected',
      isAccented && 'dc-frost-colored--accented',
      isDanger && 'dc-frost-colored--danger',
      resolvedAccentLevel && `dc-frost-colored--${resolvedAccentLevel}`,
      props.pressed && supportsPressedFeedback && 'dc-frost-colored--pressed',
      props.pressable && 'dc-frost-colored--pressable',
      `dc-frost-colored--radius-${resolvedRadius}`,
      props.profile && `dc-frost-colored--${props.profile.source}`,
    ]"
    :style="style"
    :data-liquid-emitter="isAsserted && !isDanger && !usesSpatialPaletteEmission ? 'accent' : undefined"
    :data-accent-profile="props.profile?.source"
    :data-accent-level="resolvedAccentLevel"
    :data-semantic-state="props.semanticState"
  >
    <span
      v-if="usesSpatialPaletteEmission"
      class="dc-frost-colored__emitter dc-frost-colored__emitter--bottom-left"
      :style="bottomLeftEmitterStyle"
      data-liquid-emitter="accent"
      aria-hidden="true"
    />
    <span
      v-if="usesSpatialPaletteEmission"
      class="dc-frost-colored__emitter dc-frost-colored__emitter--top-right"
      :style="topRightEmitterStyle"
      data-liquid-emitter="accent"
      aria-hidden="true"
    />
    <slot />
  </DcFrostPanel>
</template>
