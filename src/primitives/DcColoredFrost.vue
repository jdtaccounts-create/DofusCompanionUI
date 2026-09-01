<script setup lang="ts">
import { computed } from 'vue'
import type { AccentLevel, AccentProfile, ColoredFrostEmissionMode, FrostSemanticState } from '../contracts'
import DcFrostPanel from './DcFrostPanel.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** Profil stable résolu par l'hôte, sans vocabulaire métier. */
  profile?: AccentProfile
  /** Niveau générique : association teintée ou accent affirmé avec émission. */
  accentLevel?: AccentLevel
  /** Intensification stable du radial pendant une activation ponctuelle. */
  pressed?: boolean
  /** Autorise le même état intensifié pendant l'activation native du contrôle. */
  pressable?: boolean
  /** État sémantique stable : il remplace la source d'accent sans connaître le domaine hôte. */
  semanticState?: FrostSemanticState
  /** Projection optionnelle du profil gradient vers plusieurs sources Liquid génériques. */
  emissionMode?: ColoredFrostEmissionMode
  /** Rayon générique fondé sur les deux rayons communs déjà autorisés. */
  radius?: 'action' | 'compact'
}>(), { profile: undefined, accentLevel: undefined, pressed: false, pressable: false, semanticState: undefined, emissionMode: 'single', radius: 'action' })

const resolvedAccentLevel = computed<AccentLevel | undefined>(() => props.profile ? props.accentLevel : undefined)
const isAccented = computed(() => Boolean(resolvedAccentLevel.value))
const isAsserted = computed(() => resolvedAccentLevel.value === 'asserted')
const isDanger = computed(() => props.semanticState === 'danger')
const supportsIntensifiedPress = computed(() => isAccented.value || isDanger.value)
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
    :surface="false"
    :class="[
      'dc-frost-colored',
      isAccented && 'dc-frost-colored--accented',
      isDanger && 'dc-frost-colored--danger',
      resolvedAccentLevel && `dc-frost-colored--${resolvedAccentLevel}`,
      props.pressed && supportsIntensifiedPress && 'dc-frost-colored--pressed',
      props.pressable && supportsIntensifiedPress && 'dc-frost-colored--pressable',
      `dc-frost-colored--radius-${props.radius}`,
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
