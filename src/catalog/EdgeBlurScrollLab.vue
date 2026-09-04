<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DcCompactControl from '../primitives/DcCompactControl.vue'
import DcFrostPanel from '../primitives/DcFrostPanel.vue'
import DcScrollArea from '../primitives/DcScrollArea.vue'
import {
  DcExperimentalEdgeBlurScrollArea,
  type ExperimentalEdgeBlurScrollPosition,
} from '../experimental'
import {
  EDGE_BLUR_SCROLL_LAB_PRESETS,
  EDGE_BLUR_SCROLL_LAB_V5_VARIANTS,
  deriveEdgeBlurScrollLabState,
  edgeBlurScrollLabVisibility,
  type EdgeBlurScrollLabPresetId,
  type EdgeBlurScrollLabState,
  type EdgeBlurScrollLabV5VariantId,
} from './edgeBlurScrollLab'

type V2CardEdges = Record<string, { top: boolean; bottom: boolean; topOffset: string; bottomOffset: string }>

const interactiveViewport = ref<HTMLElement | null>(null)
const interactiveContent = ref<HTMLElement | null>(null)
const v2Viewport = ref<HTMLElement | null>(null)
const v2Content = ref<HTMLElement | null>(null)
const v3Viewport = ref<HTMLElement | null>(null)
const v3Content = ref<HTMLElement | null>(null)
const v4Viewport = ref<{ focus: () => void; scrollTo: (position: ExperimentalEdgeBlurScrollPosition) => void } | null>(null)
type ExperimentalViewport = { focus: () => void; scrollTo: (position: ExperimentalEdgeBlurScrollPosition) => void }
const v5Viewports = new Map<EdgeBlurScrollLabV5VariantId, ExperimentalViewport>()
const v2CardInnerElements = new Map<string, HTMLElement>()
const v3CardInnerElements = new Map<string, HTMLElement>()
const activePresetId = ref<EdgeBlurScrollLabPresetId>('medium')
const interactiveState = ref<EdgeBlurScrollLabState>('no-overflow')
const v2State = ref<EdgeBlurScrollLabState>('no-overflow')
const v3State = ref<EdgeBlurScrollLabState>('no-overflow')
const v4State = ref<EdgeBlurScrollLabState>('no-overflow')
const v5States = ref<Record<EdgeBlurScrollLabV5VariantId, EdgeBlurScrollLabState>>({
  'v4-bis': 'no-overflow',
  'v5-a': 'no-overflow',
  'v5-b': 'no-overflow',
  'v5-c': 'no-overflow',
})
const v2CardEdges = ref<V2CardEdges>({})
const v3CardMasks = ref<Record<string, Record<string, string>>>({})

const activePreset = computed(() => EDGE_BLUR_SCROLL_LAB_PRESETS[activePresetId.value])
const interactiveEdges = computed(() => edgeBlurScrollLabVisibility(interactiveState.value))
const interactiveStyle = computed(() => ({
  '--catalog-edge-blur-depth': `${activePreset.value.depthPx}px`,
  '--catalog-edge-blur-radius': `${activePreset.value.blurPx}px`,
  '--catalog-edge-blur-mask-midpoint': `${activePreset.value.maskMidpointPercent}%`,
}))

const cards = [
  { title: 'Carte Frost courte', detail: 'Une ligne utile.', icon: '◆', size: 'short' },
  { title: 'Carte Frost moyenne', detail: 'Deux blocs de contenu générique pour traverser la bordure.', icon: '◈', size: 'medium' },
  { title: 'Carte Frost dense', detail: 'Contenu volontairement plus haut : titre, détail et continuation.', icon: '✦', size: 'tall' },
  { title: 'Carte Frost intermédiaire', detail: 'Le bord supérieur peut également être atteint au scroll.', icon: '↑', size: 'medium' },
  { title: 'Carte Frost finale', detail: 'Le bas du contenu reste atteignable sans rail visible.', icon: '↓', size: 'tall' },
] as const

const specimenRaster = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLpqQAAAABJRU5ErkJggg=='

type EdgeBlurFragment =
  | { id: string; kind: 'title'; text: string }
  | { id: string; kind: 'icon-text'; icon: string; text: string }
  | { id: string; kind: 'image' }
  | { id: string; kind: 'dense'; icon: string; value: string; text: string }
  | { id: string; kind: 'text'; text: string }

const specimenLines = [
  { kind: 'icon-text', icon: 'inventory_2', text: 'Groupe icône et texte' },
  { kind: 'image' },
  { kind: 'dense', icon: 'bolt', value: '12', text: 'Ligne dense' },
  { kind: 'text', text: 'Ligne de texte continue.' },
  { kind: 'dense', icon: 'shield', value: '8', text: 'Résistance dense' },
  { kind: 'text', text: 'Fragment passif suivant.' },
  { kind: 'icon-text', icon: 'favorite', text: 'Icône Material réelle' },
  { kind: 'text', text: 'Texte à proximité du bord.' },
  { kind: 'dense', icon: 'auto_awesome', value: '24', text: 'Valeur locale' },
  { kind: 'text', text: 'Lecture nette au centre.' },
  { kind: 'icon-text', icon: 'layers', text: 'Bloc court autonome' },
  { kind: 'dense', icon: 'tune', value: '3', text: 'Dernière ligne dense' },
  { kind: 'text', text: 'Continuation vers la carte suivante.' },
  { kind: 'text', text: 'Fin du spécimen chargé.' },
] as const

const fragmentCards = cards.map((card) => ({
  ...card,
  fragments: [
    { id: `${card.title}-title`, kind: 'title', text: card.title } as const,
    ...specimenLines.map((fragment, index): EdgeBlurFragment => ({
      ...fragment,
      id: `${card.title}-${index}`,
    })),
  ],
}))

function deriveViewportState(element: HTMLElement | null) {
  if (!element) return 'no-overflow' as const
  return deriveEdgeBlurScrollLabState(element.clientHeight, element.scrollHeight, element.scrollTop)
}

function refreshInteractiveState() {
  interactiveState.value = deriveViewportState(interactiveViewport.value)
}

function refreshV2State() {
  const viewport = v2Viewport.value
  if (!viewport) return

  v2State.value = deriveViewportState(viewport)
  const visibleEdges = edgeBlurScrollLabVisibility(v2State.value)
  const viewportRect = viewport.getBoundingClientRect()
  const depth = activePreset.value.depthPx
  const nextEdges: V2CardEdges = {}

  for (const card of cards) {
    const inner = v2CardInnerElements.get(card.title)
    if (!inner) continue
    const rect = inner.getBoundingClientRect()
    const topBandStart = viewportRect.top
    const bottomBandStart = viewportRect.bottom - depth
    nextEdges[card.title] = {
      top: visibleEdges.top && rect.bottom > topBandStart && rect.top < topBandStart + depth,
      bottom: visibleEdges.bottom && rect.bottom > bottomBandStart && rect.top < viewportRect.bottom,
      // The full viewport band is positioned before clipping. Its intensity
      // therefore stays tied to the viewport rather than restarting per card.
      topOffset: `${Math.round(topBandStart - rect.top)}px`,
      bottomOffset: `${Math.round(bottomBandStart - rect.top)}px`,
    }
  }
  v2CardEdges.value = nextEdges
}

function refreshV3State() {
  const viewport = v3Viewport.value
  if (!viewport) return
  v3State.value = deriveViewportState(viewport)
  const visibleEdges = edgeBlurScrollLabVisibility(v3State.value)
  const viewportRect = viewport.getBoundingClientRect()
  const depth = activePreset.value.depthPx
  const masks: Record<string, Record<string, string>> = {}
  for (const card of cards) {
    const inner = v3CardInnerElements.get(card.title)
    if (!inner) continue
    const rect = inner.getBoundingClientRect()
    const topStart = Math.round(viewportRect.top - rect.top)
    const topEnd = topStart + depth
    const bottomStart = Math.round(viewportRect.bottom - depth - rect.top)
    const bottomEnd = bottomStart + depth
    const top = visibleEdges.top && rect.bottom > viewportRect.top && rect.top < viewportRect.top + depth
    const bottom = visibleEdges.bottom && rect.bottom > viewportRect.bottom - depth && rect.top < viewportRect.bottom
    const sharp = top && bottom
      ? `linear-gradient(to bottom, transparent ${topStart}px, black ${topEnd}px, black ${bottomStart}px, transparent ${bottomEnd}px)`
      : top ? `linear-gradient(to bottom, transparent ${topStart}px, black ${topEnd}px)`
        : bottom ? `linear-gradient(to bottom, black ${bottomStart}px, transparent ${bottomEnd}px)` : 'none'
    const blur = top && bottom
      ? `linear-gradient(to bottom, black ${topStart}px, transparent ${topEnd}px, transparent ${bottomStart}px, black ${bottomEnd}px)`
      : top ? `linear-gradient(to bottom, black ${topStart}px, transparent ${topEnd}px)`
        : bottom ? `linear-gradient(to bottom, transparent ${bottomStart}px, black ${bottomEnd}px)` : 'none'
    masks[card.title] = { maskImage: sharp, WebkitMaskImage: sharp, '--catalog-edge-blur-copy-mask': blur }
  }
  v3CardMasks.value = masks
}

function onViewportKeydown(event: KeyboardEvent, element: HTMLElement | null, refresh: () => void) {
  if (!element) return
  const step = Math.max(1, Math.round(element.clientHeight / 3))
  const maximumScrollTop = Math.max(0, element.scrollHeight - element.clientHeight)
  let handled = true
  switch (event.key) {
    case 'ArrowDown': element.scrollTop += step; break
    case 'ArrowUp': element.scrollTop -= step; break
    case 'PageDown': element.scrollTop += element.clientHeight; break
    case 'PageUp': element.scrollTop -= element.clientHeight; break
    case 'Home': element.scrollTop = 0; break
    case 'End': element.scrollTop = maximumScrollTop; break
    default: handled = false
  }
  if (!handled) return
  event.preventDefault()
  refresh()
}

function moveViewport(element: HTMLElement | null, position: 'top' | 'middle' | 'bottom', refresh: () => void) {
  if (!element) return
  const maximumScrollTop = Math.max(0, element.scrollHeight - element.clientHeight)
  element.scrollTop = position === 'top' ? 0 : position === 'middle' ? maximumScrollTop / 2 : maximumScrollTop
  refresh()
}

function moveComparison(position: ExperimentalEdgeBlurScrollPosition) {
  moveViewport(interactiveViewport.value, position, refreshInteractiveState)
  moveViewport(v2Viewport.value, position, refreshV2State)
  moveViewport(v3Viewport.value, position, refreshV3State)
  v4Viewport.value?.scrollTo(position)
  interactiveViewport.value?.focus({ preventScroll: true })
}

function moveV5Comparison(position: ExperimentalEdgeBlurScrollPosition) {
  for (const viewport of v5Viewports.values()) viewport.scrollTo(position)
}

function setV5Viewport(id: EdgeBlurScrollLabV5VariantId, viewport: unknown) {
  if (viewport && typeof viewport === 'object' && 'scrollTo' in viewport && 'focus' in viewport) {
    v5Viewports.set(id, viewport as ExperimentalViewport)
  } else {
    v5Viewports.delete(id)
  }
}

function setV5State(id: EdgeBlurScrollLabV5VariantId, state: EdgeBlurScrollLabState) {
  v5States.value[id] = state
}

function setV2CardInner(title: string, element: unknown) {
  if (element instanceof HTMLElement) v2CardInnerElements.set(title, element)
  else v2CardInnerElements.delete(title)
}
function setV3CardInner(title: string, element: unknown) {
  if (element instanceof HTMLElement) v3CardInnerElements.set(title, element)
  else v3CardInnerElements.delete(title)
}
let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(() => requestAnimationFrame(() => {
    refreshInteractiveState()
    refreshV2State()
    refreshV3State()
  }))
  for (const element of [interactiveViewport.value, interactiveContent.value, v2Viewport.value, v2Content.value, v3Viewport.value, v3Content.value]) {
    if (element) observer.observe(element)
  }
  nextTick(() => {
    refreshInteractiveState()
    refreshV2State()
    refreshV3State()
  })
})
onBeforeUnmount(() => { observer?.disconnect() })
watch(activePresetId, () => nextTick(() => { refreshV2State(); refreshV3State() }))
</script>

<template>
  <section class="catalog-edge-blur-scroll-lab" aria-labelledby="catalog-edge-blur-scroll-title">
    <header class="catalog-edge-blur-scroll-lab__heading">
      <div>
        <p class="catalog-eyebrow">EXPÉRIMENTAL · HORS CONTRAT</p>
        <h4 id="catalog-edge-blur-scroll-title">Scroll sans rail — indication par bord diffus</h4>
      </div>
      <p>Le viewport reste nativement défilable. V1 et V2 conservent les essais à couche ; V3 est la référence dupliquée rejetée ; V4 bis ne floute que les fragments réels selon leur distance au bord. <code>DcScrollArea</code> reste le témoin stable à rail.</p>
    </header>

    <div class="catalog-edge-blur-scroll-lab__grid">
      <section class="catalog-edge-blur-scroll-lab__case">
        <strong>Aucun overflow</strong>
        <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false" data-edge-blur-state="no-overflow">
          <div class="catalog-edge-blur-scroll-lab__viewport" tabindex="0" role="region" aria-label="Laboratoire sans overflow">
            <div class="catalog-edge-blur-scroll-lab__stack catalog-edge-blur-scroll-lab__stack--short">
              <DcFrostPanel class="catalog-edge-blur-scroll-lab__card" :surface="false"><strong>Carte Frost</strong><span>Le contenu tient : aucune indication.</span></DcFrostPanel>
            </div>
          </div>
        </DcFrostPanel>
      </section>

      <section class="catalog-edge-blur-scroll-lab__case">
        <strong>A — DcScrollArea stable · rail visible</strong>
        <DcScrollArea axis="vertical" :gap="8" label="Témoin stable DcScrollArea" class="catalog-edge-blur-scroll-lab__stable">
          <div class="catalog-edge-blur-scroll-lab__stack">
            <DcFrostPanel v-for="card in cards" :key="`stable-${card.title}`" class="catalog-edge-blur-scroll-lab__card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false"><strong>{{ card.title }}</strong><span>{{ card.detail }}</span></DcFrostPanel>
          </div>
        </DcScrollArea>
      </section>

      <section class="catalog-edge-blur-scroll-lab__case catalog-edge-blur-scroll-lab__case--comparison">
        <strong>Comparatif interactif — {{ activePreset.label }}</strong>
        <div class="catalog-edge-blur-scroll-lab__controls" aria-label="Presets du laboratoire">
          <DcCompactControl v-for="preset in Object.entries(EDGE_BLUR_SCROLL_LAB_PRESETS)" :key="preset[0]" :aria-pressed="activePresetId === preset[0]" @click="activePresetId = preset[0] as EdgeBlurScrollLabPresetId">{{ preset[1].label }}</DcCompactControl>
        </div>
        <div class="catalog-edge-blur-scroll-lab__controls" aria-label="États de continuation">
          <DcCompactControl @click="moveComparison('top')">Début</DcCompactControl>
          <DcCompactControl @click="moveComparison('middle')">Milieu</DcCompactControl>
          <DcCompactControl @click="moveComparison('bottom')">Fin</DcCompactControl>
        </div>

        <div class="catalog-edge-blur-scroll-lab__variants">
          <section class="catalog-edge-blur-scroll-lab__variant">
            <strong>V1 — Edge Blur historique · rim flouté</strong>
            <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false" :data-edge-blur-state="interactiveState" :style="interactiveStyle">
              <div ref="interactiveViewport" class="catalog-edge-blur-scroll-lab__viewport" tabindex="0" role="region" aria-label="Laboratoire V1 scroll sans rail" @scroll="refreshInteractiveState" @keydown="onViewportKeydown($event, interactiveViewport, refreshInteractiveState)">
                <div ref="interactiveContent" class="catalog-edge-blur-scroll-lab__stack">
                  <DcFrostPanel v-for="card in cards" :key="`v1-${card.title}`" class="catalog-edge-blur-scroll-lab__card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false"><strong>{{ card.title }}</strong><span class="catalog-edge-blur-scroll-lab__card-icon" aria-hidden="true">{{ card.icon }}</span><span>{{ card.detail }}</span></DcFrostPanel>
                </div>
              </div>
              <span v-if="interactiveEdges.top" class="catalog-edge-blur-scroll-lab__edge catalog-edge-blur-scroll-lab__edge--top" aria-hidden="true" />
              <span v-if="interactiveEdges.bottom" class="catalog-edge-blur-scroll-lab__edge catalog-edge-blur-scroll-lab__edge--bottom" aria-hidden="true" />
            </DcFrostPanel>
            <p class="catalog-edge-blur-scroll-lab__state">État V1 : <strong>{{ interactiveState }}</strong>.</p>
          </section>

          <section class="catalog-edge-blur-scroll-lab__variant">
            <strong>B — Edge Blur V2 · contenu intérieur</strong>
            <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false" :data-edge-blur-state="v2State" :style="interactiveStyle">
              <div ref="v2Viewport" class="catalog-edge-blur-scroll-lab__viewport" tabindex="0" role="region" aria-label="Laboratoire V2 contenu intérieur flouté" @scroll="refreshV2State" @keydown="onViewportKeydown($event, v2Viewport, refreshV2State)">
                <div ref="v2Content" class="catalog-edge-blur-scroll-lab__stack">
                  <DcFrostPanel v-for="card in fragmentCards" :key="`v2-${card.title}`" class="catalog-edge-blur-scroll-lab__card catalog-edge-blur-scroll-lab__v2-card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false">
                    <div :ref="(element) => setV2CardInner(card.title, element)" class="catalog-edge-blur-scroll-lab__v2-card-inner">
                      <template v-for="fragment in card.fragments" :key="`v2-${fragment.id}`">
                        <strong v-if="fragment.kind === 'title'">{{ fragment.text }}</strong>
                        <span v-else-if="fragment.kind === 'icon-text'" class="catalog-edge-blur-scroll-lab__fragment-row"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span>{{ fragment.text }}</span>
                        <img v-else-if="fragment.kind === 'image'" class="catalog-edge-blur-scroll-lab__specimen-image" alt="" :src="specimenRaster">
                        <span v-else-if="fragment.kind === 'dense'" class="catalog-edge-blur-scroll-lab__fragment-row catalog-edge-blur-scroll-lab__fragment-row--dense"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span><strong>{{ fragment.value }}</strong><span>{{ fragment.text }}</span></span>
                        <span v-else>{{ fragment.text }}</span>
                      </template>
                      <span v-if="v2CardEdges[card.title]?.top" class="catalog-edge-blur-scroll-lab__v2-card-edge catalog-edge-blur-scroll-lab__v2-card-edge--top" :style="{ '--catalog-edge-blur-edge-offset': v2CardEdges[card.title]?.topOffset }" aria-hidden="true" />
                      <span v-if="v2CardEdges[card.title]?.bottom" class="catalog-edge-blur-scroll-lab__v2-card-edge catalog-edge-blur-scroll-lab__v2-card-edge--bottom" :style="{ '--catalog-edge-blur-edge-offset': v2CardEdges[card.title]?.bottomOffset }" aria-hidden="true" />
                    </div>
                  </DcFrostPanel>
                </div>
              </div>
            </DcFrostPanel>
            <p class="catalog-edge-blur-scroll-lab__state">État V2 : <strong>{{ v2State }}</strong>. Les couches suivent la position du viewport puis sont clippées dans chaque intérieur.</p>
          </section>

          <section class="catalog-edge-blur-scroll-lab__variant">
            <strong>C — Edge Blur V3 · sharp → true blur (référence rejetée)</strong>
            <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false" :data-edge-blur-state="v3State" :style="interactiveStyle">
              <div ref="v3Viewport" class="catalog-edge-blur-scroll-lab__viewport" tabindex="0" role="region" aria-label="Laboratoire V3 contenu réellement flouté" @scroll="refreshV3State" @keydown="onViewportKeydown($event, v3Viewport, refreshV3State)">
                <div ref="v3Content" class="catalog-edge-blur-scroll-lab__stack">
                  <DcFrostPanel v-for="card in cards" :key="`v3-${card.title}`" class="catalog-edge-blur-scroll-lab__card catalog-edge-blur-scroll-lab__v3-card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false">
                    <div :ref="(element) => setV3CardInner(card.title, element)" class="catalog-edge-blur-scroll-lab__v3-card-inner">
                      <div class="catalog-edge-blur-scroll-lab__v3-card-content catalog-edge-blur-scroll-lab__v3-card-content--sharp" :style="v3CardMasks[card.title]">
                        <strong>{{ card.title }}</strong><span class="catalog-edge-blur-scroll-lab__card-icon" aria-hidden="true">{{ card.icon }}</span><img class="catalog-edge-blur-scroll-lab__specimen-image" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLpqQAAAABJRU5ErkJggg=="><span>{{ card.detail }}</span>
                      </div>
                      <div class="catalog-edge-blur-scroll-lab__v3-card-content catalog-edge-blur-scroll-lab__v3-card-content--blur" :style="{ '--catalog-edge-blur-copy-mask': v3CardMasks[card.title]?.['--catalog-edge-blur-copy-mask'] }" aria-hidden="true">
                        <strong>{{ card.title }}</strong><span class="catalog-edge-blur-scroll-lab__card-icon">{{ card.icon }}</span><img class="catalog-edge-blur-scroll-lab__specimen-image" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLpqQAAAABJRU5ErkJggg=="><span>{{ card.detail }}</span>
                      </div>
                    </div>
                  </DcFrostPanel>
                </div>
              </div>
            </DcFrostPanel>
            <p class="catalog-edge-blur-scroll-lab__state">État V3 : <strong>{{ v3State }}</strong>. La copie floutée est décorative et la couche nette reste l’unique contenu accessible.</p>
          </section>

          <section class="catalog-edge-blur-scroll-lab__variant">
            <strong>D — Edge Blur V4 bis · fragments selon distance</strong>
              <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false" :data-edge-blur-state="v4State" :style="interactiveStyle">
              <DcExperimentalEdgeBlurScrollArea ref="v4Viewport" class="catalog-edge-blur-scroll-lab__experimental-scroll-area" label="Laboratoire V4 bis fragments réellement floutés" :edge-depth="activePreset.depthPx" :max-blur="activePreset.blurPx" @state-change="v4State = $event">
                <div class="catalog-edge-blur-scroll-lab__stack">
                  <DcFrostPanel v-for="card in fragmentCards" :key="`v4-${card.title}`" class="catalog-edge-blur-scroll-lab__card catalog-edge-blur-scroll-lab__v4-card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false">
                    <div class="catalog-edge-blur-scroll-lab__v4-card-inner">
                      <template v-for="fragment in card.fragments" :key="`v4-${fragment.id}`">
                        <strong v-if="fragment.kind === 'title'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__v4-fragment">{{ fragment.text }}</strong>
                        <span v-else-if="fragment.kind === 'icon-text'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__fragment-row catalog-edge-blur-scroll-lab__v4-fragment"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span>{{ fragment.text }}</span>
                        <img v-else-if="fragment.kind === 'image'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__specimen-image catalog-edge-blur-scroll-lab__v4-fragment" alt="" :src="specimenRaster">
                        <span v-else-if="fragment.kind === 'dense'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__fragment-row catalog-edge-blur-scroll-lab__fragment-row--dense catalog-edge-blur-scroll-lab__v4-fragment"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span><strong>{{ fragment.value }}</strong><span>{{ fragment.text }}</span></span>
                        <span v-else data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__v4-fragment">{{ fragment.text }}</span>
                      </template>
                    </div>
                  </DcFrostPanel>
                </div>
              </DcExperimentalEdgeBlurScrollArea>
            </DcFrostPanel>
            <p class="catalog-edge-blur-scroll-lab__state">État V4 bis : <strong>{{ v4State }}</strong>. Chaque fragment réel reçoit un rayon local calculé dans la bande active.</p>
          </section>
        </div>

        <section class="catalog-edge-blur-scroll-lab__v5-comparison" aria-labelledby="catalog-edge-blur-scroll-v5-title">
          <header class="catalog-edge-blur-scroll-lab__v5-heading">
            <div>
              <strong id="catalog-edge-blur-scroll-v5-title">V5 — V4 bis 32 / 4 + fade alpha terminal de coque</strong>
              <p>Le blur reste porté par les fragments réels. Seul le masque alpha fixe du viewport varie : aucun masque pour V4 bis, puis 8, 12 ou 16 px.</p>
            </div>
            <div class="catalog-edge-blur-scroll-lab__controls" aria-label="Positions du comparatif V5">
              <DcCompactControl @click="moveV5Comparison('top')">Début</DcCompactControl>
              <DcCompactControl @click="moveV5Comparison('middle')">Milieu</DcCompactControl>
              <DcCompactControl @click="moveV5Comparison('bottom')">Fin</DcCompactControl>
            </div>
          </header>

          <div class="catalog-edge-blur-scroll-lab__v5-variants">
            <section v-for="variant in Object.entries(EDGE_BLUR_SCROLL_LAB_V5_VARIANTS)" :key="variant[0]" class="catalog-edge-blur-scroll-lab__variant">
              <strong>{{ variant[1].label }}</strong>
              <DcFrostPanel class="catalog-edge-blur-scroll-lab__frame" :surface="false">
                <DcExperimentalEdgeBlurScrollArea
                  :ref="(viewport) => setV5Viewport(variant[0] as EdgeBlurScrollLabV5VariantId, viewport)"
                  class="catalog-edge-blur-scroll-lab__experimental-scroll-area"
                  :label="`${variant[1].label} — laboratoire edge blur`"
                  :edge-depth="32"
                  :max-blur="4"
                  :edge-fade-depth="variant[1].fadeDepthPx ?? 0"
                  @state-change="setV5State(variant[0] as EdgeBlurScrollLabV5VariantId, $event)"
                >
                  <div class="catalog-edge-blur-scroll-lab__stack">
                    <DcFrostPanel v-for="card in fragmentCards" :key="`${variant[0]}-${card.title}`" class="catalog-edge-blur-scroll-lab__card catalog-edge-blur-scroll-lab__v4-card" :class="`catalog-edge-blur-scroll-lab__card--${card.size}`" :surface="false">
                      <div class="catalog-edge-blur-scroll-lab__v4-card-inner">
                        <template v-for="fragment in card.fragments" :key="`${variant[0]}-${fragment.id}`">
                          <strong v-if="fragment.kind === 'title'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__v4-fragment">{{ fragment.text }}</strong>
                          <span v-else-if="fragment.kind === 'icon-text'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__fragment-row catalog-edge-blur-scroll-lab__v4-fragment"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span>{{ fragment.text }}</span>
                          <img v-else-if="fragment.kind === 'image'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__specimen-image catalog-edge-blur-scroll-lab__v4-fragment" alt="" :src="specimenRaster">
                          <span v-else-if="fragment.kind === 'dense'" data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__fragment-row catalog-edge-blur-scroll-lab__fragment-row--dense catalog-edge-blur-scroll-lab__v4-fragment"><span class="material-icons" aria-hidden="true">{{ fragment.icon }}</span><strong>{{ fragment.value }}</strong><span>{{ fragment.text }}</span></span>
                          <span v-else data-dc-experimental-edge-blur-fragment class="catalog-edge-blur-scroll-lab__v4-fragment">{{ fragment.text }}</span>
                        </template>
                      </div>
                    </DcFrostPanel>
                  </div>
                </DcExperimentalEdgeBlurScrollArea>
              </DcFrostPanel>
              <p class="catalog-edge-blur-scroll-lab__state">État : <strong>{{ v5States[variant[0] as EdgeBlurScrollLabV5VariantId] }}</strong>.</p>
            </section>
          </div>
        </section>
      </section>
    </div>
  </section>
</template>
