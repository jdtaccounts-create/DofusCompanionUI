<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  DC_SCROLL_AREA_CLASS,
  DC_SCROLL_AREA_CONTENT_CLASS,
  DC_SCROLL_AREA_VIEWPORT_CLASS,
  deriveDcScrollThumb,
  hasDcScrollOverflow,
  type DcScrollAxis,
  type DcScrollGap,
} from './scrollAreaContract'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  axis?: DcScrollAxis
  gap?: DcScrollGap
  label: string
}>(), {
  axis: 'vertical',
  gap: 14,
})

const viewport = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const verticalOverflow = ref(false)
const horizontalOverflow = ref(false)
const verticalScrollTop = ref(0)
const horizontalScrollLeft = ref(0)
const draggingAxis = ref<'vertical' | 'horizontal' | null>(null)

defineExpose({
  get viewportElement() {
    return viewport.value
  },
})

const supportsVertical = computed(() => props.axis === 'vertical' || props.axis === 'both')
const supportsHorizontal = computed(() => props.axis === 'horizontal' || props.axis === 'both')
const verticalThumb = computed(() => {
  const element = viewport.value
  return deriveDcScrollThumb(element?.clientHeight ?? 0, element?.scrollHeight ?? 0, verticalScrollTop.value)
})
const horizontalThumb = computed(() => {
  const element = viewport.value
  return deriveDcScrollThumb(element?.clientWidth ?? 0, element?.scrollWidth ?? 0, horizontalScrollLeft.value)
})

function refresh() {
  const element = viewport.value
  if (!element) return
  verticalOverflow.value = supportsVertical.value && hasDcScrollOverflow(element.clientHeight, element.scrollHeight)
  horizontalOverflow.value = supportsHorizontal.value && hasDcScrollOverflow(element.clientWidth, element.scrollWidth)
  verticalScrollTop.value = element.scrollTop
  horizontalScrollLeft.value = element.scrollLeft
}

function scheduleRefresh() {
  requestAnimationFrame(refresh)
}

function onKeydown(event: KeyboardEvent) {
  const element = viewport.value
  if (!element) return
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
onMounted(() => {
  observer = new ResizeObserver(scheduleRefresh)
  if (viewport.value) observer.observe(viewport.value)
  if (content.value) observer.observe(content.value)
  nextTick(refresh)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  stopDrag()
})
watch(() => [props.axis, props.gap], () => nextTick(refresh))
</script>

<template>
  <section
    v-bind="$attrs"
    :class="DC_SCROLL_AREA_CLASS"
    :data-axis="axis"
    :data-gap="gap"
    :data-overflow-x="horizontalOverflow || undefined"
    :data-overflow-y="verticalOverflow || undefined"
  >
    <div
      ref="viewport"
      :class="DC_SCROLL_AREA_VIEWPORT_CLASS"
      tabindex="0"
      role="region"
      :aria-label="label"
      @scroll="refresh"
      @keydown="onKeydown"
    >
      <div ref="content" :class="DC_SCROLL_AREA_CONTENT_CLASS"><slot /></div>
    </div>
    <div
      v-if="verticalOverflow"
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
      v-if="horizontalOverflow"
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
