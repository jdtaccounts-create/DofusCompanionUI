<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import DcAction from '../primitives/DcAction.vue'
import DcLiquidPanel from '../primitives/DcLiquidPanel.vue'
import DcLiquidOverlay from '../primitives/DcLiquidOverlay.vue'
import DcContextMenu from '../templates/DcContextMenu.vue'
import DcOverlayDialog from '../templates/DcOverlayDialog.vue'
import DcWorkspaceOverlay from '../templates/DcWorkspaceOverlay.vue'
import DcMenuAction from '../primitives/DcMenuAction.vue'
import DcScrollArea from '../primitives/DcScrollArea.vue'
import DcField from '../primitives/DcField.vue'
import { LiquidGlassRenderer } from '../liquid/LiquidGlassRenderer'
import { LIQUID_MATERIAL } from '../liquid/contracts'
import type { LiquidSceneAdapter, LiquidSurface } from '../liquid/contracts'

const props = defineProps<{ theme: 'dark' | 'light' }>()
const open = ref(false)
const kind = ref<'direct' | 'menu' | 'dialog' | 'workspace'>('workspace')
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const base = ref<HTMLCanvasElement | null>(null)
const contextual = ref<HTMLCanvasElement | null>(null)
const orb = ref<HTMLElement | null>(null)
const input = ref('Contenu net et éditable')
const clicks = ref(0)
const rendererReady = ref(false)
let renderer: LiquidGlassRenderer | undefined
let invalidate: (() => void) | undefined
let returnFocus: HTMLElement | null = null

function show() {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  open.value = true
}
function measure(selector: string, composition: 'structural' | 'overlay'): LiquidSurface[] {
  return Array.from(root.value?.querySelectorAll<HTMLElement>(selector) ?? []).map(element => {
    const rect = element.getBoundingClientRect()
    return {
      id: element.dataset.specimenSurface!, composition,
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      radius: Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || LIQUID_MATERIAL.radius,
      exteriorRimOnly: false,
      overlayPlane: element.dataset.dcOverlayPlane === 'contextual' ? 'contextual' : 'base',
    }
  })
}
function dispose() {
  if (renderer) {
    renderer.dispose()
    // These three canvases belong only to this open specimen and are removed
    // on close. Release their GPU contexts rather than waiting for browser GC
    // across repeated comparisons. Never affect a consumer's renderer/canvas.
    for (const element of [canvas.value, base.value, contextual.value]) {
      element?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
  renderer = undefined
  invalidate = undefined
  rendererReady.value = false
}
watch(open, async value => {
  dispose()
  if (!value) { returnFocus?.focus(); return }
  await nextTick()
  if (!open.value || !root.value || !canvas.value || !base.value || !contextual.value || !orb.value) return
  const adapter: LiquidSceneAdapter = {
    getTheme: () => props.theme,
    getTraceTarget: () => null,
    measureScene: () => ({
      theme: props.theme, structuralSurfaces: measure('.dc-liquid-panel', 'structural'),
      overlaySurfaces: [], emitters: [], occluders: [], frostReceivers: [],
    }),
    measureOverlaySurfaces: () => measure('.dc-liquid-overlay', 'overlay'),
    observe: callbacks => {
      invalidate = callbacks.invalidate
      const observer = new ResizeObserver(callbacks.invalidate)
      observer.observe(root.value!)
      const mutation = new MutationObserver(callbacks.invalidate)
      mutation.observe(root.value!, { childList: true, subtree: true })
      return () => { observer.disconnect(); mutation.disconnect() }
    },
  }
  renderer = new LiquidGlassRenderer({ canvas: canvas.value, overlayCanvas: base.value,
    contextualOverlayCanvas: contextual.value, orb: orb.value, adapter })
  rendererReady.value = renderer.mount()
  root.value.querySelector<HTMLButtonElement>('[data-specimen-close]')?.focus()
})
watch(kind, async () => { await nextTick(); invalidate?.() })
onBeforeUnmount(dispose)
</script>

<template>
  <DcAction variant="text" @click="show">Voir Liquid Overlay · {{ theme }}</DcAction>
  <Teleport to="body">
    <section v-if="open" ref="root" class="catalog-liquid-scene" :class="`dc-theme-${theme}`"
      :data-specimen-theme="theme" :data-specimen-kind="kind" :data-renderer-ready="rendererReady"
      role="dialog" aria-modal="true" aria-label="Specimen Liquid Overlay" @keydown.esc="open = false">
      <canvas ref="canvas" class="catalog-liquid-canvas catalog-liquid-canvas--structural" aria-hidden="true" />
      <div class="catalog-liquid-scene__backdrop" aria-hidden="true">
        <div v-for="n in 100" :key="n">SCÈNE CONTRASTÉE {{ n }} · 0123456789</div>
      </div>
      <canvas ref="base" class="catalog-liquid-canvas catalog-liquid-canvas--base" aria-hidden="true" />
      <canvas ref="contextual" class="catalog-liquid-canvas catalog-liquid-canvas--contextual" aria-hidden="true" />
      <span ref="orb" hidden />
      <header class="catalog-liquid-scene__toolbar">
        <strong>Liquid · {{ theme }} · voile Overlay 10 px</strong>
        <DcAction v-for="mode in (['direct', 'menu', 'dialog', 'workspace'] as const)" :key="mode"
          variant="text" :aria-pressed="kind === mode" @click="kind = mode">{{ mode }}</DcAction>
        <DcAction data-specimen-close variant="text" @click="open = false">Fermer</DcAction>
        <span v-if="!rendererReady" role="alert">WebGL2 indisponible : aucune simulation de Liquid.</span>
      </header>
      <DcLiquidPanel class="catalog-liquid-scene__structural" data-specimen-surface="structural">
        <strong>Structural</strong><p>Surface opaque, aucun voile Overlay.</p>
      </DcLiquidPanel>
      <DcLiquidOverlay v-if="kind === 'direct'" class="catalog-liquid-scene__direct" data-specimen-surface="direct">
        <strong>Overlay direct</strong><p>Scène floutée ; ce texte reste net.</p>
        <DcField v-model="input" variant="text" aria-label="Champ direct" />
      </DcLiquidOverlay>
      <DcContextMenu v-if="kind === 'menu'" class="catalog-liquid-scene__menu" data-specimen-surface="menu">
        <DcMenuAction label="Action générique" @click="clicks++" />
        <DcMenuAction label="Autre action" @click="clicks++" />
        <span>Activations : {{ clicks }}</span>
      </DcContextMenu>
      <DcOverlayDialog v-if="kind === 'dialog'" class="catalog-liquid-scene__dialog" data-specimen-surface="dialog">
        <header class="dc-overlay-dialog__header"><strong>Dialogue moyen · contenu net</strong></header>
        <DcScrollArea label="Contenu du dialogue" visual-cue="edge-fade" class="catalog-liquid-scene__scroll">
          <div class="catalog-liquid-scene__content">
            <DcField v-model="input" variant="text" aria-label="Champ dialogue" />
            <p v-for="n in 30" :key="n">Ligne {{ n }} · texte au premier plan parfaitement net.</p>
          </div>
        </DcScrollArea>
      </DcOverlayDialog>
      <DcWorkspaceOverlay v-if="kind === 'workspace'" class="catalog-liquid-scene__workspace" data-specimen-surface="workspace">
        <DcScrollArea label="Contenu du workspace" visual-cue="edge-fade" class="catalog-liquid-scene__scroll">
          <div class="catalog-liquid-scene__content">
            <strong>Workspace large · scène floutée / contenu net</strong>
            <DcField v-model="input" variant="text" aria-label="Champ workspace" />
            <p v-for="n in 70" :key="n">Ligne {{ n }} · le fade ne masque que ce contenu, jamais le voile.</p>
            <DcAction variant="text" @click="clicks++">Dernière action</DcAction>
          </div>
        </DcScrollArea>
      </DcWorkspaceOverlay>
    </section>
  </Teleport>
</template>
