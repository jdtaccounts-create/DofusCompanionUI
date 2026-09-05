import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  EDGE_BLUR_SCROLL_LAB_PRESETS,
  EDGE_BLUR_SCROLL_LAB_V5_VARIANTS,
  deriveEdgeBlurScrollLabState,
  edgeBlurScrollLabVisibility,
} from '../src/catalog/edgeBlurScrollLab'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('the catalog-only edge blur lab derives exactly the four continuation states', () => {
  assert.equal(deriveEdgeBlurScrollLabState(120, 120, 0), 'no-overflow')
  assert.equal(deriveEdgeBlurScrollLabState(120, 360, 0), 'at-top')
  assert.equal(deriveEdgeBlurScrollLabState(120, 360, 120), 'middle')
  assert.equal(deriveEdgeBlurScrollLabState(120, 360, 240), 'at-bottom')
  assert.deepEqual(edgeBlurScrollLabVisibility('no-overflow'), { top: false, bottom: false })
  assert.deepEqual(edgeBlurScrollLabVisibility('at-top'), { top: false, bottom: true })
  assert.deepEqual(edgeBlurScrollLabVisibility('middle'), { top: true, bottom: true })
  assert.deepEqual(edgeBlurScrollLabVisibility('at-bottom'), { top: true, bottom: false })
})

test('the experimental lab offers bounded comparison presets without promoting a stable scroll variant', () => {
  assert.deepEqual(Object.keys(EDGE_BLUR_SCROLL_LAB_PRESETS), ['short-light', 'medium', 'strong'])
  for (const preset of Object.values(EDGE_BLUR_SCROLL_LAB_PRESETS)) {
    assert.ok(preset.depthPx > 0)
    assert.ok(preset.blurPx > 0)
    assert.ok(preset.maskMidpointPercent > 0 && preset.maskMidpointPercent < 100)
  }
  assert.deepEqual(UI_CATALOG_BY_ID.get('scroll-area')?.variants, ['vertical-gap-8', 'vertical-gap-14', 'horizontal-gap-8', 'horizontal-gap-14', 'vertical-edge-fade'])
  assert.equal(UI_CATALOG_BY_ID.get('scroll-area')?.status, 'stable')
})

test('the V1 through V4 bis labs hide only native scrollbars, render no rail or thumb, and keep keyboard scrolling', () => {
  const component = readRepositoryFile('src/catalog/EdgeBlurScrollLab.vue')
  const css = readRepositoryFile('src/materials/catalogEdgeBlurScrollLab.css')
  const experimentalCss = readRepositoryFile('src/materials/experimentalEdgeBlur.css')
  const stablePrimitive = readRepositoryFile('src/primitives/DcScrollArea.vue')
  assert.match(component, /tabindex="0" role="region"/)
  assert.match(component, /@keydown="onViewportKeydown/)
  assert.match(component, /case 'ArrowDown'/)
  assert.match(component, /case 'PageDown'/)
  assert.match(component, /case 'Home'/)
  assert.match(component, /case 'End'/)
  assert.match(component, /V1 — Edge Blur historique/)
  assert.match(component, /B — Edge Blur V2/)
  assert.match(component, /C — Edge Blur V3/)
  assert.match(component, /D — Edge Blur V4 bis/)
  assert.match(component, /catalog-edge-blur-scroll-lab__v2-card-inner/)
  assert.match(css, /scrollbar-width: none/)
  assert.match(css, /::-webkit-scrollbar[\s\S]*?display: none/)
  assert.doesNotMatch(css, /catalog-edge-blur-scroll-lab__(?:rail|thumb)/)
  assert.match(css, /pointer-events: none/)
  assert.match(css, /catalog-edge-blur-scroll-lab__v2-card-inner[\s\S]*?overflow: hidden/)
  assert.match(css, /catalog-edge-blur-scroll-lab__v2-card-edge[\s\S]*?backdrop-filter: blur/)
  assert.match(component, /catalog-edge-blur-scroll-lab__v3-card-content--blur"[^>]*aria-hidden="true"/)
  assert.match(css, /catalog-edge-blur-scroll-lab__v3-card-content--blur[\s\S]*?pointer-events: none[\s\S]*?filter: blur/)
  assert.match(component, /DcExperimentalEdgeBlurScrollArea/)
  assert.match(component, /ref="v4Viewport"/)
  assert.match(component, /@state-change="v4State = \$event"/)
  assert.match(component, /data-dc-experimental-edge-blur-fragment/)
  assert.match(component, /catalog-edge-blur-scroll-lab__v4-fragment/)
  assert.match(component, /specimenLines/)
  assert.doesNotMatch(component, /scheduleV4State|refreshV4State|v4FragmentElements/)
  assert.match(experimentalCss, /scrollbar-width: none/)
  assert.match(experimentalCss, /::-webkit-scrollbar[\s\S]*?display: none/)
  assert.match(experimentalCss, /filter: blur\(var\(--dc-experimental-edge-blur-radius/)
  assert.doesNotMatch(experimentalCss, /backdrop-filter/)
  assert.doesNotMatch(experimentalCss, /dc-experimental-edge-blur-scroll-area__(?:rail|thumb)/)
  assert.doesNotMatch(css, /catalog-edge-blur-scroll-lab__v4-card\s*\{[^}]*\bfilter/)
  assert.doesNotMatch(component, /v4-card-content--blur|v4-card-content--sharp|v4-copy/)
  assert.doesNotMatch(css, /catalog-edge-blur-scroll-lab__v3-card\s*\{[^}]*\b(?:filter|backdrop-filter|mask-image)/)
  assert.doesNotMatch(css, /catalog-edge-blur-scroll-lab__v2-card\s*\{[^}]*\b(?:filter|backdrop-filter)/)
  assert.match(stablePrimitive, /dc-scroll-area__rail/)
  assert.match(stablePrimitive, /dc-scroll-area__thumb/)
})

test('the catalog-only V5 comparison keeps V4 bis fixed and masks the viewport rather than individual cards', () => {
  const component = readRepositoryFile('src/catalog/EdgeBlurScrollLab.vue')
  const css = readRepositoryFile('src/materials/catalogEdgeBlurScrollLab.css')
  const experimentalCss = readRepositoryFile('src/materials/experimentalEdgeBlur.css')
  const experimentalComponent = readRepositoryFile('src/experimental/DcExperimentalEdgeBlurScrollArea.vue')
  const experimentalExports = readRepositoryFile('src/experimental/index.ts')

  assert.deepEqual(EDGE_BLUR_SCROLL_LAB_V5_VARIANTS, {
    'v4-bis': { label: 'V4 bis — blur 32 / 4', fadeDepthPx: null },
    'v5-a': { label: 'V5-A — fade 8 px', fadeDepthPx: 8 },
    'v5-b': { label: 'V5-B — fade 12 px', fadeDepthPx: 12 },
    'v5-c': { label: 'V5-C — fade 16 px', fadeDepthPx: 16 },
  })
  assert.match(component, /:edge-depth="32"/)
  assert.match(component, /:max-blur="4"/)
  assert.match(component, /moveV5Comparison\('top'\)/)
  assert.match(component, /moveV5Comparison\('middle'\)/)
  assert.match(component, /moveV5Comparison\('bottom'\)/)
  assert.match(component, /:edge-fade-depth="variant\[1\]\.fadeDepthPx \?\? 0"/)
  assert.doesNotMatch(component, /catalog-edge-blur-scroll-lab__v5-viewport-mask/)
  assert.doesNotMatch(css, /catalog-edge-blur-scroll-lab__v5-viewport-mask/)
  assert.doesNotMatch(css, /catalog-edge-blur-v5-fade-depth/)
  assert.match(experimentalCss, /data-dc-experimental-edge-fade='active'/)
  assert.match(experimentalCss, /data-dc-experimental-edge-blur-state='at-top'/)
  assert.match(experimentalCss, /data-dc-experimental-edge-blur-state='middle'/)
  assert.match(experimentalCss, /data-dc-experimental-edge-blur-state='at-bottom'/)
  const v5MaskRules = Array.from(experimentalCss.matchAll(/data-dc-experimental-edge-fade='active'[^{}]*\{([^}]*)\}/g), (match) => match[1])
  assert.equal(v5MaskRules.length, 3)
  for (const rule of v5MaskRules) {
    assert.doesNotMatch(rule, /backdrop-filter/)
    assert.doesNotMatch(rule, /filter:\s*blur/)
  }
  assert.match(experimentalComponent, /edgeDepth: number/)
  assert.match(experimentalComponent, /maxBlur: number/)
  assert.match(experimentalExports, /DcExperimentalEdgeBlurScrollArea/)
  assert.equal(UI_CATALOG_BY_ID.has('experimental-edge-blur-scroll-area'), false)
})
