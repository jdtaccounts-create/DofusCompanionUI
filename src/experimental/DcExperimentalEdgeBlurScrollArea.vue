<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_SELECTOR,
  DC_EXPERIMENTAL_EDGE_BLUR_RADIUS_PROPERTY,
  type ExperimentalEdgeBlurScrollPosition,
  type ExperimentalEdgeBlurState,
  calculateExperimentalEdgeBlurRadius,
  deriveExperimentalEdgeBlurState,
  serializeExperimentalEdgeBlurRadius,
} from './edgeBlurContract'

const props = withDefaults(defineProps<{
  label: string
  edgeDepth: number
  maxBlur: number
  edgeFadeDepth?: number
}>(), {
  edgeFadeDepth: 0,
})
const emit = defineEmits<{ 'state-change': [state: ExperimentalEdgeBlurState] }>()

const viewport = ref<HTMLElement | null>(null)
const state = ref<ExperimentalEdgeBlurState>('no-overflow')
const fragments = new Set<HTMLElement>()
const hasEdgeFade = computed(() => props.edgeFadeDepth > 0)
const edgeFadeStyle = computed(() => ({
  '--dc-experimental-edge-fade-depth': `${Math.max(0, props.edgeFadeDepth)}px`,
}))

function collectFragments() {
  fragments.clear()
  for (const fragment of viewport.value?.querySelectorAll<HTMLElement>(DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_SELECTOR) ?? []) {
    fragments.add(fragment)
  }
}

function refresh() {
  const element = viewport.value
  if (!element) return

  const nextState = deriveExperimentalEdgeBlurState(element.clientHeight, element.scrollHeight, element.scrollTop)
  if (state.value !== nextState) {
    state.value = nextState
    emit('state-change', nextState)
  }

  // READS: one viewport rectangle and one rectangle per explicitly marked fragment.
  const viewportRect = element.getBoundingClientRect()
  const measurements = Array.from(fragments, (fragment) => ({ fragment, rect: fragment.getBoundingClientRect() }))

  // COMPUTES: no DOM writes in this phase.
  const updates = measurements.flatMap(({ fragment, rect }) => {
    const next = serializeExperimentalEdgeBlurRadius(calculateExperimentalEdgeBlurRadius({
      state: nextState,
      viewport: viewportRect,
      fragment: rect,
      edgeDepth: props.edgeDepth,
      maxBlur: props.maxBlur,
    }))
    return fragment.style.getPropertyValue(DC_EXPERIMENTAL_EDGE_BLUR_RADIUS_PROPERTY) === next ? [] : [{ fragment, next }]
  })

  // WRITES: only values that changed are committed after every geometry read.
  for (const { fragment, next } of updates) {
    fragment.style.setProperty(DC_EXPERIMENTAL_EDGE_BLUR_RADIUS_PROPERTY, next)
  }
}

let animationFrame = 0
function scheduleRefresh() {
  if (animationFrame) return
  animationFrame = requestAnimationFrame(() => {
    animationFrame = 0
    refresh()
  })
}

function onKeydown(event: KeyboardEvent) {
  const element = viewport.value
  if (!element) return
  const step = Math.max(1, Math.round(element.clientHeight / 3))
  const maximumScrollTop = Math.max(0, element.scrollHeight - element.clientHeight)
  const deltas: Record<string, number | undefined> = {
    ArrowDown: step,
    ArrowUp: -step,
    PageDown: element.clientHeight,
    PageUp: -element.clientHeight,
    Home: -element.scrollTop,
    End: maximumScrollTop - element.scrollTop,
  }
  const delta = deltas[event.key]
  if (delta === undefined) return
  event.preventDefault()
  element.scrollTop += delta
  scheduleRefresh()
}

function scrollTo(position: ExperimentalEdgeBlurScrollPosition) {
  const element = viewport.value
  if (!element) return
  const maximumScrollTop = Math.max(0, element.scrollHeight - element.clientHeight)
  element.scrollTop = position === 'top' ? 0 : position === 'middle' ? maximumScrollTop / 2 : maximumScrollTop
  scheduleRefresh()
}

function focus() {
  viewport.value?.focus({ preventScroll: true })
}

let resizeObserver: ResizeObserver | undefined
let mutationObserver: MutationObserver | undefined
onMounted(() => {
  const element = viewport.value
  if (!element) return
  collectFragments()
  resizeObserver = new ResizeObserver(scheduleRefresh)
  resizeObserver.observe(element)
  mutationObserver = new MutationObserver(() => {
    collectFragments()
    scheduleRefresh()
  })
  mutationObserver.observe(element, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-dc-experimental-edge-blur-fragment'] })
  nextTick(refresh)
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
  cancelAnimationFrame(animationFrame)
})
watch(() => [props.edgeDepth, props.maxBlur], scheduleRefresh)

defineExpose({ focus, refresh, scrollTo })
</script>

<template>
  <div
    class="dc-experimental-edge-blur-scroll-area"
    :data-dc-experimental-edge-blur-state="state"
    :data-dc-experimental-edge-fade="hasEdgeFade ? 'active' : 'none'"
    :style="edgeFadeStyle"
  >
    <div ref="viewport" class="dc-experimental-edge-blur-scroll-area__viewport" tabindex="0" role="region" :aria-label="label" @scroll="scheduleRefresh" @keydown="onKeydown">
      <slot />
    </div>
  </div>
</template>
