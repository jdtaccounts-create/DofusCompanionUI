import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readRepositoryFile } from './helpers/repo'

test('Structural and Overlay expose one Liquid material through composition attributes', () => {
  const panel = readRepositoryFile('src/primitives/DcLiquidPanel.vue')
  const overlay = readRepositoryFile('src/primitives/DcLiquidOverlay.vue')
  const tokens = readRepositoryFile('src/tokens/theme.css')
  assert.match(panel, /data-liquid-composition="structural"/)
  assert.match(overlay, /data-liquid-composition="overlay"/)
  assert.match(tokens, /--dc-liquid-edge-reserve: 1px;[\s\S]*?--dc-liquid-structural-inset: var\(--dc-space-panel\);[\s\S]*?--dc-liquid-content-inset: calc\(var\(--dc-liquid-edge-reserve\) \+ var\(--dc-liquid-structural-inset\)\)/)
})

test('Liquid Overlay shell remains transparent and borderless', () => {
  const liquid = readRepositoryFile('src/materials/liquid.css')
  assert.match(liquid, /\.dc-liquid-overlay\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?border: 0;[\s\S]*?border-radius: var\(--dc-surface-radius, var\(--dc-radius-envelope\)\);[\s\S]*?background: transparent;[\s\S]*?box-shadow: none;[\s\S]*?padding: var\(--dc-liquid-edge-reserve\)/)
})

test('Overlay dialog owns the canonical header and content rows', () => {
  const dialog = readRepositoryFile('src/templates/DcOverlayDialog.vue')
  assert.match(dialog, /\.dc-liquid-overlay\.dc-overlay-dialog\s*\{[\s\S]*?grid-template-rows: calc\(var\(--dc-action-control-size\) \+ var\(--dc-space-panel\)\) minmax\(0, 1fr\);[\s\S]*?padding: var\(--dc-liquid-edge-reserve\)/)
  assert.match(dialog, /\.dc-overlay-dialog__header\s*\{[\s\S]*?margin: var\(--dc-space-panel\) var\(--dc-space-panel\) 0/)
})

test('contextual overlay plane is partitioned into an isolated renderer pass', () => {
  const contextMenu = readRepositoryFile('src/templates/DcContextMenu.vue')
  const renderer = readRepositoryFile('src/liquid/LiquidGlassRenderer.ts')
  assert.match(contextMenu, /data-dc-overlay-plane="contextual"/)
  assert.match(renderer, /partitionLiquidOverlaySurfaces\(surfaces\)/)
  assert.match(renderer, /this\.renderOverlayPass\(this\.overlayPass[\s\S]*?planes\.base,\s*1\)/)
  assert.match(renderer, /this\.renderOverlayPass\(this\.contextualOverlayPass[\s\S]*?planes\.contextual,\s*2\)/)
  assert.match(renderer, /packLiquidOccluders\(scene\.occluders/)
})
