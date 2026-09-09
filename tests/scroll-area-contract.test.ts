import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DC_SCROLL_GEOMETRY,
  deriveDcScrollThumb,
  hasDcScrollOverflow,
  canRenderDcEdgeFade,
  deriveDcScrollEdges,
  ownsDcScrollKeyboard,
  resolveDcScrollOptions,
} from '../src/primitives/scrollAreaContract'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { RUNTIME_CERTIFICATION_MATRIX } from '../src/catalog/runtimeCertification'
import { readRepositoryFile } from './helpers/repo'

test('DcScrollArea keeps rails within canonical 8 and 14 gaps', () => {
  assert.deepEqual(DC_SCROLL_GEOMETRY[8], { gap: 8, thickness: 4, inset: 2 })
  assert.deepEqual(DC_SCROLL_GEOMETRY[14], { gap: 14, thickness: 6, inset: 4 })
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const css = readRepositoryFile('src/materials/scroll.css')
  assert.match(tokens, /--dc-scroll-gap-8: var\(--dc-space-content\)/)
  assert.match(tokens, /--dc-scroll-gap-14: var\(--dc-space-panel\)/)
  assert.match(css, /right: calc\(\(var\(--dc-scroll-gap\) - var\(--dc-scroll-thickness\)\) \/ 2\)/)
  assert.match(css, /background: var\(--dc-gray-165-045\)/)
  assert.match(css, /box-shadow: none/)
  assert.doesNotMatch(css.split('/* Stable edge-fade v1:')[0], /radial-gradient|linear-gradient/)
})

test('DcScrollArea derives overflow and integer thumbs', () => {
  assert.equal(hasDcScrollOverflow(100, 100), false)
  assert.equal(hasDcScrollOverflow(100, 101), true)
  assert.deepEqual(deriveDcScrollThumb(100, 100, 0), { visible: false, size: 0, offset: 0, travel: 0 })
  assert.deepEqual(deriveDcScrollThumb(100, 400, 0), { visible: true, size: 25, offset: 0, travel: 75 })
  assert.deepEqual(deriveDcScrollThumb(100, 400, 300), { visible: true, size: 25, offset: 75, travel: 75 })
})

test('DcScrollArea exposes both axes, keyboard control and its viewport', () => {
  const primitive = readRepositoryFile('src/primitives/DcScrollArea.vue')
  const entry = UI_CATALOG_BY_ID.get('scroll-area')
  assert.equal(entry?.status, 'stable')
  assert.deepEqual(entry?.variants, ['vertical-gap-8', 'vertical-gap-14', 'horizontal-gap-8', 'horizontal-gap-14', 'vertical-edge-fade'])
  assert.match(primitive, /v-if="!edgeFade && verticalOverflow"/)
  assert.match(primitive, /v-if="!edgeFade && horizontalOverflow"/)
  assert.match(primitive, /case 'ArrowDown':/)
  assert.match(primitive, /case 'PageDown':/)
  assert.match(primitive, /defineExpose\(\{[\s\S]*?get viewportElement\(\)/)
})

test('scroll API defaults to rail and rejects incoherent edge-fade combinations', () => {
  assert.deepEqual(resolveDcScrollOptions({}), { visualCue: 'rail', axis: 'vertical', gap: 14 })
  for (const axis of ['vertical', 'horizontal', 'both']) {
    for (const gap of [8, 14]) assert.deepEqual(resolveDcScrollOptions({ axis, gap }), { visualCue: 'rail', axis, gap })
  }
  assert.deepEqual(resolveDcScrollOptions({ visualCue: 'edge-fade' }), { visualCue: 'edge-fade', axis: 'vertical', gap: undefined })
  for (const axis of ['horizontal', 'both']) assert.throws(() => resolveDcScrollOptions({ visualCue: 'edge-fade', axis }), TypeError)
  for (const gap of [8, 14]) assert.throws(() => resolveDcScrollOptions({ visualCue: 'edge-fade', gap }), TypeError)
  assert.throws(() => resolveDcScrollOptions({ visualCue: 'other' }), TypeError)
  assert.throws(() => resolveDcScrollOptions({ axis: 'other' }), TypeError)
  assert.throws(() => resolveDcScrollOptions({ gap: 10 }), TypeError)
})

test('independent edges handle exact endpoints, tiny overflow, subpixels and clamping', () => {
  assert.deepEqual(deriveDcScrollEdges(100, 100, 0), { top: false, bottom: false, state: 'no-overflow' })
  for (const overflow of [0.125, 1, 2, 300]) {
    assert.deepEqual(deriveDcScrollEdges(100, 100 + overflow, 0), { top: false, bottom: true, state: 'at-top' })
    assert.deepEqual(deriveDcScrollEdges(100, 100 + overflow, overflow), { top: true, bottom: false, state: 'at-bottom' })
    assert.deepEqual(deriveDcScrollEdges(100, 100 + overflow, overflow / 2), { top: true, bottom: true, state: 'middle' })
    assert.equal(deriveDcScrollEdges(100, 100 + overflow, -1).state, 'at-top')
    assert.equal(deriveDcScrollEdges(100, 100 + overflow, overflow + 1).state, 'at-bottom')
  }
  assert.equal(deriveDcScrollEdges(100, 400, 0.5).state, 'at-top')
  assert.equal(deriveDcScrollEdges(100, 400, 299.5).state, 'at-bottom')
})

test('small viewport guard never adapts depth and resumes above two fixed bands', () => {
  for (const height of [65, 80, 96]) assert.equal(canRenderDcEdgeFade(height, 32), true)
  for (const height of [64, 48, 0]) assert.equal(canRenderDcEdgeFade(height, 32), false)
  assert.deepEqual([80, 64, 80].map(height => canRenderDcEdgeFade(height, 32)), [true, false, true])
  assert.equal(canRenderDcEdgeFade(80, Number.NaN), false)
})

test('keyboard belongs only to an unclaimed viewport, never descendants', () => {
  const viewport = {}
  assert.equal(ownsDcScrollKeyboard({ target: viewport, defaultPrevented: false }, viewport), true)
  assert.equal(ownsDcScrollKeyboard({ target: viewport, defaultPrevented: true }, viewport), false)
  for (const tag of ['input', 'textarea', 'select', 'button', 'a', 'custom']) {
    assert.equal(ownsDcScrollKeyboard({ target: { tag }, defaultPrevented: false }, viewport), false)
  }
})

test('edge-fade has one canonical source, matching linear viewport masks and no experimental dependency', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const css = readRepositoryFile('src/materials/scroll.css')
  const primitive = readRepositoryFile('src/primitives/DcScrollArea.vue')
  const contract = readRepositoryFile('src/primitives/scrollAreaContract.ts')
  assert.equal([...tokens.matchAll(/--dc-scroll-edge-fade-depth\s*:\s*32px/g)].length, 1)
  assert.doesNotMatch(css + primitive + contract, /32px|edgeFadeDepth\??:|maxBlur\??:|experimental|backdrop-filter|blur\(/)
  assert.match(css, /\[data-visual-cue='edge-fade'\] \{ padding: 0; \}/)
  const masks = [...css.matchAll(/(?<!-)mask-image: (linear-gradient[^;]+);\s*-webkit-mask-image: ([^;]+);/g)]
  assert.equal(masks.length, 3)
  for (const mask of masks) assert.equal(mask[1], mask[2])
  assert.match(primitive, /observer\.observe\(viewport\.value\)/)
  assert.match(primitive, /observer\.observe\(content\.value\)/)
  assert.match(primitive, /mutations\.observe\(content\.value/)
  assert.match(primitive, /@load.capture="scheduleRefresh"/)
  assert.match(primitive, /@focusin="onFocusin"/)
  assert.match(primitive, /ownsDcScrollKeyboard\(event, element\)/)
  assert.doesNotMatch(primitive, /setInterval|data-dc-experimental/)
  assert.doesNotMatch(css, /:focus-within/)
  assert.match(css, /scroll-padding-block: var\(--dc-scroll-edge-fade-depth\)/)
  assert.match(readRepositoryFile('src/index.ts'), /DcScrollAreaProps, DcScrollVisualCue/)
})

test('runtime certification targets the actual masked viewport and unmasked focus root', () => {
  const links = RUNTIME_CERTIFICATION_MATRIX.find(entry => entry.componentId === 'scroll-area')!.foundations
  assert.equal(links.find(link => link.foundationId === 'scroll-edge-fade-depth')?.selector, '.dc-scroll-area[data-visual-cue="edge-fade"] > .dc-scroll-area__viewport')
  assert.equal(links.find(link => link.foundationId === 'focus')?.selector, '.dc-scroll-area[data-visual-cue="rail"]')
})

test('only rail draws one unmasked ring for its own keyboard-focused viewport', () => {
  const primitive = readRepositoryFile('src/primitives/DcScrollArea.vue')
  const css = readRepositoryFile('src/materials/scroll.css')
  assert.match(primitive, /import \{ ensureDcFocusModality \} from '\.\/focusModality'/)
  assert.match(primitive, /onMounted\(\(\) => \{\s*ensureDcFocusModality\(\)/)
  assert.match(primitive, /:tabindex="!edgeFade && viewportTabbable \? 0 : -1"\s+role="region"\s+:aria-label="label"/)
  assert.match(css, /:root\[data-dc-input-modality='keyboard'\] \.dc-scroll-area\[data-visual-cue='rail'\]:has\(> \.dc-scroll-area__viewport:focus-visible\) \{\s*outline: var\(--dc-material-border-width\) solid var\(--dc-gray-255-000\);\s*outline-offset: calc\(-1 \* var\(--dc-material-border-width\)\);/)
  assert.equal([...css.matchAll(/outline:\s*var\(--dc-material-border-width\)/g)].length, 1)
  assert.doesNotMatch(css, /:focus-within/)
  const entry = UI_CATALOG_BY_ID.get('scroll-area')!
  assert.ok(entry.states.includes('rail-viewport-focus-visible'))
  assert.ok(entry.states.includes('edge-fade-no-viewport-tab-or-ring'))
  assert.ok(entry.states.includes('descendant-focus-reveal'))
  assert.deepEqual(entry.allowedProps, ['visualCue', 'axis', 'gap', 'label', 'viewportTabbable'])
  const specimen = readRepositoryFile('src/catalog/ScrollAreaSpecimens.vue')
  assert.match(specimen, /data-scroll-focus-specimen/)
  assert.match(specimen, /DcColoredFrost as="button"[\s\S]*data-scroll-focus-oversized/)
})

test('edge-fade takes precedence over the rail Tab opt-out, preserving named region and keyboard ownership', () => {
  const primitive = readRepositoryFile('src/primitives/DcScrollArea.vue')
  const contract = readRepositoryFile('src/primitives/scrollAreaContract.ts')
  assert.match(contract, /viewportTabbable\?: boolean/)
  assert.match(primitive, /const \{ viewportTabbable = true, \.\.\.props \} = defineProps<DcScrollAreaProps>\(\)/)
  assert.match(primitive, /:tabindex="!edgeFade && viewportTabbable \? 0 : -1"/)
  assert.match(primitive, /@focusin="onFocusin"/)
  assert.match(primitive, /@keydown="onKeydown"/)
  assert.match(primitive, /@scroll="refresh"/)
  assert.equal((primitive.match(/viewportTabbable/g) || []).length, 2, 'only Tab order depends on the opt-out')
  assert.doesNotMatch(primitive, /@(?:wheel|touchmove)\.prevent|inert|aria-hidden="true"[^>]*ref="viewport"/)
})
