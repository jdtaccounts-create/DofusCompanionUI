<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ensureDcFocusModality } from './focusModality'
import {
  DC_SCROLL_AREA_CLASS,
  DC_SCROLL_AREA_CONTENT_CLASS,
  DC_SCROLL_AREA_VIEWPORT_CLASS,
  DC_SCROLL_EDGE_FADE_DEPTH_PROPERTY,
  canRenderDcEdgeFade,
  deriveDcScrollEdges,
  deriveDcScrollThumb,
  hasDcScrollOverflow,
  ownsDcScrollKeyboard,
  resolveDcScrollOptions,
  type DcScrollAreaProps,
} from './scrollAreaContract'

defineOptions({ inheritAttrs: false })

const { viewportTabbable = true, ...props } = defineProps<DcScrollAreaProps>()
const options = computed(() => resolveDcScrollOptions(props))
const edgeFade = computed(() => options.value.visualCue === 'edge-fade')
const root = ref<HTMLElement | null>(null)

const viewport = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const verticalOverflow = ref(false)
const horizontalOverflow = ref(false)
const verticalScrollTop = ref(0)
const horizontalScrollLeft = ref(0)
const draggingAxis = ref<'vertical' | 'horizontal' | null>(null)
const viewportHeight = ref(0)
const viewportWidth = ref(0)
const contentHeight = ref(0)
const contentWidth = ref(0)
const fadeDepth = ref(0)
const edges = computed(() => deriveDcScrollEdges(viewportHeight.value, contentHeight.value, verticalScrollTop.value))
const fadeAllowed = computed(() => edgeFade.value && canRenderDcEdgeFade(viewportHeight.value, fadeDepth.value))

defineExpose({
  get viewportElement() {
    return viewport.value
  },
})

const supportsVertical = computed(() => options.value.axis === 'vertical' || options.value.axis === 'both')
const supportsHorizontal = computed(() => options.value.axis === 'horizontal' || options.value.axis === 'both')
const verticalThumb = computed(() => {
  return deriveDcScrollThumb(viewportHeight.value, contentHeight.value, verticalScrollTop.value)
})
const horizontalThumb = computed(() => {
  return deriveDcScrollThumb(viewportWidth.value, contentWidth.value, horizontalScrollLeft.value)
})

function refresh() {
  const element = viewport.value
  if (!element) return
  viewportHeight.value = element.clientHeight
  viewportWidth.value = element.clientWidth
  contentHeight.value = element.scrollHeight
  contentWidth.value = element.scrollWidth
  if (edgeFade.value && root.value) {
    // Same CSS source as the mask. No second numeric depth or breakpoint.
    fadeDepth.value = Number.parseFloat(getComputedStyle(root.value).getPropertyValue(DC_SCROLL_EDGE_FADE_DEPTH_PROPERTY))
  }
  verticalOverflow.value = supportsVertical.value && hasDcScrollOverflow(element.clientHeight, element.scrollHeight)
  horizontalOverflow.value = supportsHorizontal.value && hasDcScrollOverflow(element.clientWidth, element.scrollWidth)
  verticalScrollTop.value = element.scrollTop
  horizontalScrollLeft.value = element.scrollLeft
}

let animationFrame = 0
function scheduleRefresh() {
  if (animationFrame) return
  animationFrame = requestAnimationFrame(() => { animationFrame = 0; refresh() })
}

function onKeydown(event: KeyboardEvent) {
  const element = viewport.value
  if (!element || !ownsDcScrollKeyboard(event, element)) return
  const verticalStep = Math.max(1, Math.round(element.clientHeight / 3))
  const horizontalStep = Math.max(1, Math.round(element.clientWidth / 3))
  const verticalMax = Math.max(0, element.scrollHeight - element.clientHeight)
  const horizontalMax = Math.max(0, element.scrollWidth - element.clientWidth)
  let handled = true

  switch (event.key) {
    case 'ArrowDown':
      if (supportsVertical.value) element.scrollTop += verticalStep
      else handled = false
      break
    case 'ArrowUp':
      if (supportsVertical.value) element.scrollTop -= verticalStep
      else handled = false
      break
    case 'ArrowRight':
      if (supportsHorizontal.value) element.scrollLeft += horizontalStep
      else handled = false
      break
    case 'ArrowLeft':
      if (supportsHorizontal.value) element.scrollLeft -= horizontalStep
      else handled = false
      break
    case 'PageDown':
      if (supportsVertical.value) element.scrollTop += element.clientHeight
      else handled = false
      break
    case 'PageUp':
      if (supportsVertical.value) element.scrollTop -= element.clientHeight
      else handled = false
      break
    case 'Home':
      if (supportsVertical.value) element.scrollTop = 0
      else if (supportsHorizontal.value) element.scrollLeft = 0
      else handled = false
      break
    case 'End':
      if (supportsVertical.value) element.scrollTop = verticalMax
      else if (supportsHorizontal.value) element.scrollLeft = horizontalMax
      else handled = false
      break
    default:
      handled = false
  }

  if (!handled) return
  event.preventDefault()
  refresh()
}

async function onFocusin(event: FocusEvent) {
  const element = viewport.value
  const target = event.target
  if (!edgeFade.value || !element || !(target instanceof HTMLElement) || target === element) return
  await nextTick()
  if (!element.contains(target) || document.activeElement !== target) return
  refresh()
  if (!fadeAllowed.value) return
  const view = element.getBoundingClientRect()
  const rect = target.getBoundingClientRect()
  const style = getComputedStyle(target)
  const outline = Math.max(0, (Number.parseFloat(style.outlineWidth) || 0) + (Number.parseFloat(style.outlineOffset) || 0))
  const inset = fadeDepth.value + outline
  const top = rect.top - view.top
  const bottom = rect.bottom - view.top
  // Move only this viewport. Oversized controls are centered, never resized.
  if (rect.height > element.clientHeight - 2 * inset) {
    element.scrollTop += (top + bottom - element.clientHeight) / 2
  } else if (top < inset) {
    element.scrollTop += top - inset
  } else if (bottom > element.clientHeight - inset) {
    element.scrollTop += bottom - (element.clientHeight - inset)
  }
  refresh()
}

function thumbStyle(axis: 'vertical' | 'horizontal') {
  const thumb = axis === 'vertical' ? verticalThumb.value : horizontalThumb.value
  return axis === 'vertical'
    ? { height: `${thumb.size}px`, transform: `translateY(${thumb.offset}px)` }
    : { width: `${thumb.size}px`, transform: `translateX(${thumb.offset}px)` }
}

let stopDrag: () => void = () => {}
function startDrag(axis: 'vertical' | 'horizontal', event: PointerEvent) {
  const element = viewport.value
  if (!element || event.button !== 0) return
  const thumb = axis === 'vertical' ? verticalThumb.value : horizontalThumb.value
  if (!thumb.visible || thumb.travel === 0) return

  event.preventDefault()
  draggingAxis.value = axis
  const startPointer = axis === 'vertical' ? event.clientY : event.clientX
  const startScroll = axis === 'vertical' ? element.scrollTop : element.scrollLeft
  const maxScroll = axis === 'vertical'
    ? element.scrollHeight - element.clientHeight
    : element.scrollWidth - element.clientWidth

  const move = (moveEvent: PointerEvent) => {
    const pointer = axis === 'vertical' ? moveEvent.clientY : moveEvent.clientX
    const nextScroll = startScroll + ((pointer - startPointer) / thumb.travel) * maxScroll
    if (axis === 'vertical') element.scrollTop = nextScroll
    else element.scrollLeft = nextScroll
  }
  const end = () => {
    draggingAxis.value = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
  }

  stopDrag()
  stopDrag = end
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
}

let observer: ResizeObserver | undefined
let mutations: MutationObserver | undefined
onMounted(() => {
  ensureDcFocusModality()
  observer = new ResizeObserver(scheduleRefresh)
  if (viewport.value) observer.observe(viewport.value)
  if (content.value) observer.observe(content.value)
  mutations = new MutationObserver(scheduleRefresh)
  if (content.value) mutations.observe(content.value, { childList: true, subtree: true, characterData: true })
  nextTick(refresh)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  mutations?.disconnect()
  cancelAnimationFrame(animationFrame)
  stopDrag()
})
watch(options, () => { stopDrag(); nextTick(refresh) }, { immediate: true })
</script>

<template>
  <section
    ref="root"
    v-bind="$attrs"
    :class="DC_SCROLL_AREA_CLASS"
    :data-axis="options.axis"
    :data-gap="options.gap"
    :data-visual-cue="options.visualCue"
    :data-scroll-state="edgeFade ? edges.state : undefined"
    :data-edge-fade-guard="edgeFade && !fadeAllowed || undefined"
    :data-fade-top="fadeAllowed && edges.top || undefined"
    :data-fade-bottom="fadeAllowed && edges.bottom || undefined"
    :data-overflow-x="horizontalOverflow || undefined"
    :data-overflow-y="verticalOverflow || undefined"
  >
    <div
      ref="viewport"
      :class="DC_SCROLL_AREA_VIEWPORT_CLASS"
      :tabindex="!edgeFade && viewportTabbable ? 0 : -1"
      role="region"
      :aria-label="label"
      @scroll="refresh"
      @keydown="onKeydown"
      @focusin="onFocusin"
      @load.capture="scheduleRefresh"
    >
      <div ref="content" :class="DC_SCROLL_AREA_CONTENT_CLASS"><slot /></div>
    </div>
    <div
      v-if="!edgeFade && verticalOverflow"
      class="dc-scroll-area__rail dc-scroll-area__rail--vertical"
      aria-hidden="true"
    >
      <div
        class="dc-scroll-area__thumb dc-scroll-area__thumb--vertical"
        :data-dragging="draggingAxis === 'vertical' || undefined"
        :style="thumbStyle('vertical')"
        @pointerdown="startDrag('vertical', $event)"
      />
    </div>
    <div
      v-if="!edgeFade && horizontalOverflow"
      class="dc-scroll-area__rail dc-scroll-area__rail--horizontal"
      aria-hidden="true"
    >
      <div
        class="dc-scroll-area__thumb dc-scroll-area__thumb--horizontal"
        :data-dragging="draggingAxis === 'horizontal' || undefined"
        :style="thumbStyle('horizontal')"
        @pointerdown="startDrag('horizontal', $event)"
      />
    </div>
  </section>
</template>
