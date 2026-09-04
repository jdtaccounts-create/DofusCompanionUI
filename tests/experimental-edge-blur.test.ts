import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  calculateExperimentalEdgeBlurRadius,
  deriveExperimentalEdgeBlurState,
  experimentalEdgeBlurVisibility,
  serializeExperimentalEdgeBlurRadius,
} from '../src/experimental/edgeBlurContract'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('the experimental edge blur contract preserves the V4 bis states and smoothstep geometry', () => {
  assert.equal(deriveExperimentalEdgeBlurState(120, 120, 0), 'no-overflow')
  assert.equal(deriveExperimentalEdgeBlurState(120, 360, 0), 'at-top')
  assert.equal(deriveExperimentalEdgeBlurState(120, 360, 120), 'middle')
  assert.equal(deriveExperimentalEdgeBlurState(120, 360, 240), 'at-bottom')
  assert.deepEqual(experimentalEdgeBlurVisibility('no-overflow'), { top: false, bottom: false })
  assert.equal(calculateExperimentalEdgeBlurRadius({
    state: 'middle', viewport: { top: 0, bottom: 120 }, fragment: { top: 0, bottom: 18 }, edgeDepth: 32, maxBlur: 4,
  }), 4)
  assert.equal(calculateExperimentalEdgeBlurRadius({
    state: 'at-top', viewport: { top: 0, bottom: 120 }, fragment: { top: 0, bottom: 18 }, edgeDepth: 32, maxBlur: 4,
  }), 0)
  assert.equal(calculateExperimentalEdgeBlurRadius({
    state: 'middle', viewport: { top: 0, bottom: 120 }, fragment: { top: 16, bottom: 32 }, edgeDepth: 32, maxBlur: 4,
  }), 2)
  assert.equal(calculateExperimentalEdgeBlurRadius({
    state: 'middle', viewport: { top: 0, bottom: 120 }, fragment: { top: 140, bottom: 158 }, edgeDepth: 32, maxBlur: 4,
  }), 0)
  assert.equal(serializeExperimentalEdgeBlurRadius(2), '2.000px')
})

test('the extracted engine batches reads, computes, and writes without changing the stable registry or scroll primitive', () => {
  const component = readRepositoryFile('src/experimental/DcExperimentalEdgeBlurScrollArea.vue')
  const contract = readRepositoryFile('src/experimental/edgeBlurContract.ts')
  const css = readRepositoryFile('src/materials/experimentalEdgeBlur.css')
  const packageJson = readRepositoryFile('package.json')
  const viteConfig = readRepositoryFile('vite.config.ts')
  const stableScroll = readRepositoryFile('src/primitives/DcScrollArea.vue')
  const readIndex = component.indexOf('const measurements =')
  const computeIndex = component.indexOf('const updates =')
  const writeIndex = component.indexOf('for (const { fragment, next } of updates)')
  assert.ok(readIndex >= 0 && readIndex < computeIndex && computeIndex < writeIndex)
  assert.match(component, /requestAnimationFrame/)
  assert.match(component, /ResizeObserver/)
  assert.match(component, /MutationObserver/)
  assert.match(component, /DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_SELECTOR/)
  assert.match(component, /ref="viewport"/)
  assert.match(component, /edgeFadeDepth\?: number/)
  assert.match(component, /edgeFadeDepth: 0/)
  assert.match(component, /data-dc-experimental-edge-fade/)
  assert.match(css, /scrollbar-width: none/)
  assert.match(css, /:focus-within/)
  assert.match(css, /dc-experimental-edge-blur-scroll-area__viewport[\s\S]*?mask-image: none/)
  assert.match(css, /data-dc-experimental-edge-fade='active'\]\[data-dc-experimental-edge-blur-state='at-top'/)
  assert.match(css, /data-dc-experimental-edge-fade='active'\]\[data-dc-experimental-edge-blur-state='middle'/)
  assert.match(css, /data-dc-experimental-edge-fade='active'\]\[data-dc-experimental-edge-blur-state='at-bottom'/)
  assert.match(css, /> \.dc-experimental-edge-blur-scroll-area__viewport/)
  assert.match(contract, /EXPERIMENTAL/)
  assert.match(packageJson, /"\.\/experimental"/)
  assert.match(viteConfig, /'experimental\/index'/)
  assert.doesNotMatch(contract, /32|\b4\b/)
  assert.match(stableScroll, /dc-scroll-area__rail/)
  assert.equal(UI_CATALOG_BY_ID.has('experimental-edge-blur-scroll-area'), false)
})
