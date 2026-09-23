import assert from 'node:assert/strict'
import { test } from 'node:test'
import { positionDcContextMenu, snapDcContextMenuSize } from '../src/templates/contextMenuGeometry'
import { readRepositoryFile } from './helpers/repo'

test('context menu sizes snap outward to whole CSS pixels', () => {
  assert.deepEqual(snapDcContextMenuSize({ width: 198.01, height: 103.2 }), { width: 199, height: 104 })
  assert.deepEqual(snapDcContextMenuSize({ width: 120, height: 34 }), { width: 120, height: 34 })
})

test('context menus stay in bounds and flip above their anchor', () => {
  const below = positionDcContextMenu({ left: 186.4, top: 156.2, width: 28, bottom: 184.2 }, { width: 198.61, height: 104 }, { width: 1200, height: 800 })
  const above = positionDcContextMenu({ left: 38.5, top: 654.6, width: 34, bottom: 688.6 }, { width: 134.8, height: 188 }, { width: 1200, height: 800 })
  const nearRight = positionDcContextMenu({ left: 1136.4, top: 84.2, width: 34, bottom: 118.2 }, { width: 105.34, height: 188 }, { width: 1200, height: 800 })
  for (const rect of [below, above, nearRight]) {
    assert.ok(Object.values(rect).every(Number.isInteger))
    assert.ok(rect.left >= 14 && rect.top >= 14)
    assert.ok(rect.left + rect.width <= 1186)
    assert.ok(rect.top + rect.height <= 786)
  }
  assert.ok(above.top < 654.6)
})

test('DcContextMenu owns intrinsic snapping and the contextual overlay plane', () => {
  const component = readRepositoryFile('src/templates/DcContextMenu.vue')
  const liquid = readRepositoryFile('src/materials/liquid.css')
  assert.match(component, /snapDcContextMenuSize/)
  assert.match(component, /ResizeObserver/)
  assert.match(component, /data-dc-overlay-plane="contextual"/)
  assert.match(liquid, /\.dc-liquid-overlay\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?border: 0;[\s\S]*?border-radius: var\(--dc-surface-radius, var\(--dc-radius-envelope\)\);[\s\S]*?background: transparent;[\s\S]*?box-shadow: none;/)
})
