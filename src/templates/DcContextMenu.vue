<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, onUpdated, ref, type ComponentPublicInstance } from 'vue'
import DcLiquidOverlay from '../primitives/DcLiquidOverlay.vue'
import { snapDcContextMenuSize } from './contextMenuGeometry'

const overlay = ref<ComponentPublicInstance | null>(null)
let resizeObserver: ResizeObserver | undefined
let snapQueued = false

function rootElement(): HTMLElement | null {
  const element = overlay.value?.$el
  return element instanceof HTMLElement ? element : null
}

function snapIntrinsicGeometry(): void {
  const element = rootElement()
  if (!element) return
  const rect = element.getBoundingClientRect()
  // `max-content` peut avoir retenu une avance fractionnaire, alors que les
  // bordures des lignes retirent encore 2 px de leur zone de contenu. On
  // ajoute précisément le débordement mesuré avant de caler vers l'extérieur :
  // le libellé le plus long conserve ainsi sa largeur sans wrap ni ellipse.
  const contentOverflow = Math.max(0, ...Array.from(element.querySelectorAll<HTMLElement>('.dc-menu-action')).map((line) => line.scrollWidth - line.clientWidth))
  const snapped = snapDcContextMenuSize({ width: rect.width + contentOverflow, height: rect.height })

  if (rect.width !== snapped.width) element.style.width = `${snapped.width}px`
  if (rect.height !== snapped.height) element.style.height = `${snapped.height}px`
}

function queueGeometrySnap(): void {
  if (snapQueued) return
  snapQueued = true
  void nextTick(() => {
    snapQueued = false
    snapIntrinsicGeometry()
  })
}

onMounted(() => {
  snapIntrinsicGeometry()
  const element = rootElement()
  if (!element) return
  resizeObserver = new ResizeObserver(queueGeometrySnap)
  resizeObserver.observe(element)
})

onUpdated(queueGeometrySnap)
onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <DcLiquidOverlay ref="overlay" v-bind="$attrs" class="dc-context-menu" data-dc-overlay-plane="contextual">
    <slot />
  </DcLiquidOverlay>
</template>
