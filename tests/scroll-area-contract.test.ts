import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DC_SCROLL_GEOMETRY,
  deriveDcScrollThumb,
  hasDcScrollOverflow,
} from '../src/primitives/scrollAreaContract'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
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
  assert.doesNotMatch(css, /radial-gradient|linear-gradient/)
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
  assert.deepEqual(entry?.variants, ['vertical-gap-8', 'vertical-gap-14', 'horizontal-gap-8', 'horizontal-gap-14'])
  assert.match(primitive, /v-if="verticalOverflow"/)
  assert.match(primitive, /v-if="horizontalOverflow"/)
  assert.match(primitive, /case 'ArrowDown':/)
  assert.match(primitive, /case 'PageDown':/)
  assert.match(primitive, /defineExpose\(\{[\s\S]*?get viewportElement\(\)/)
})
