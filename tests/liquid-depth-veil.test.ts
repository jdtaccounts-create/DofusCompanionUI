import assert from 'node:assert/strict'
import { test } from 'node:test'
import { OverlayDepthVeils } from '../src/liquid/OverlayDepthVeils'
import { packLiquidSurfaces, partitionLiquidOverlaySurfaces } from '../src/liquid/LiquidGlassRenderer'
import type { LiquidSurface } from '../src/liquid/contracts'
import { readRepositoryFile } from './helpers/repo'

const surface = (id: string): LiquidSurface => ({ id, composition: 'overlay',
  rect: { x: 20, y: 30, width: 400, height: 240 }, radius: 18, exteriorRimOnly: false })

// Minimal DOM double: exercises the manager, not a copied implementation.
function fixture() {
  const nodes: FakeElement[] = []
  let writes = 0
  class FakeElement {
    className = ''
    dataset: Record<string, string> = {}
    attributes: Record<string, string> = {}
    parentNode: object | null = null
    style = new Proxy({} as Record<string, string>, {
      set: (target, key: string, value: string) => { writes++; target[key] = value; return true },
    })
    setAttribute(key: string, value: string) { this.attributes[key] = value }
    remove() { this.parentNode = null; nodes.splice(nodes.indexOf(this), 1) }
  }
  const parent = {}
  const canvas = {
    parentNode: parent,
    ownerDocument: { createElement: () => new FakeElement() },
    before: (node: FakeElement) => { node.parentNode = parent; nodes.push(node) },
  } as unknown as HTMLCanvasElement
  return { manager: new OverlayDepthVeils(canvas), nodes, writes: () => writes }
}

test('depth veil mirrors exact geometry, stacking and lifetime without pointer-frame mutations', () => {
  const { manager, nodes, writes } = fixture()
  manager.sync([surface('base')], '84')
  assert.equal(nodes.length, 1)
  assert.equal(nodes[0].attributes['aria-hidden'], 'true')
  assert.equal(nodes[0].dataset.liquidVeilFor, 'base')
  assert.deepEqual({ ...nodes[0].style }, { left: '20px', top: '30px', width: '400px', height: '240px', borderRadius: '18px', zIndex: '84' })
  const count = writes()
  manager.sync([surface('base')], '84')
  assert.equal(writes(), count)
  manager.sync([{ ...surface('base'), rect: { x: 21, y: 31, width: 600, height: 480 } }], '85')
  assert.equal(nodes[0].style.width, '600px')
  assert.equal(nodes[0].style.zIndex, '85')
  manager.sync([], '84')
  assert.equal(nodes.length, 0)
  manager.sync([surface('next')], '84')
  manager.dispose()
  assert.equal(nodes.length, 0)
})

test('depth veils use the same per-plane cap and omit every structural surface', () => {
  const { manager, nodes } = fixture()
  const planes = partitionLiquidOverlaySurfaces(Array.from({ length: 9 }, (_, i) => surface(String(i))))
  manager.sync(packLiquidSurfaces(planes.base, 1, 1080).visible, '84')
  assert.equal(nodes.length, 6)
  const renderer = readRepositoryFile('src/liquid/LiquidGlassRenderer.ts')
  assert.match(renderer, /depthVeils\.sync\(capped\(planes\.base\), baseZ\)/)
  assert.match(renderer, /depthVeils\.sync\(capped\(planes\.contextual\), contextualZ\)/)
  assert.match(renderer, /if \(!this\.contextualOverlayPass\)[\s\S]*?depthVeils\.sync\(capped\(surfaces\), baseZ\)/)
  assert.doesNotMatch(renderer, /depthVeils\.sync\([^\n]*structural/)
})

test('10px is the contract-specific veil, never a filter on the foreground or a new API', () => {
  const css = readRepositoryFile('src/materials/liquid.css')
  const shell = css.match(/\.dc-liquid-overlay\s*\{([^}]+)\}/)![1]
  const veil = css.match(/\.dc-liquid-overlay-depth-veil\s*\{([^}]+)\}/)![1]
  assert.doesNotMatch(shell, /(?:backdrop-)?filter:|z-index:|isolation:|transform:/)
  assert.match(shell, /border-radius: var\(--dc-surface-radius, var\(--dc-radius-envelope\)\)/)
  assert.match(shell, /padding: var\(--dc-liquid-edge-reserve\)/)
  assert.match(veil, /(?<!-)backdrop-filter: blur\(10px\)/)
  assert.match(veil, /-webkit-backdrop-filter: blur\(10px\)/)
  assert.match(veil, /background: transparent/)
  assert.match(veil, /pointer-events: none/)
  assert.doesNotMatch(veil, /(?<!-)filter:|opacity:|rgba?\(|#[\da-f]+/)
  const primitive = readRepositoryFile('src/primitives/DcLiquidOverlay.vue')
  assert.doesNotMatch(primitive, /defineProps|blur|veil|filter/i)
  for (const name of ['DcWorkspaceOverlay', 'DcOverlayDialog', 'DcContextMenu']) {
    assert.match(readRepositoryFile(`src/templates/${name}.vue`), /<DcLiquidOverlay/)
  }
  assert.doesNotMatch(readRepositoryFile('src/primitives/DcLiquidPanel.vue'), /veil|blur|backdrop/)
  assert.doesNotMatch(readRepositoryFile('src/tokens/theme.css'), /--dc-.*(?:veil|blur).*10px/)
})

test('catalogue witness mounts the real shared compositor and every public overlay template', () => {
  const specimen = readRepositoryFile('src/catalog/LiquidOverlaySpecimen.vue')
  assert.match(specimen, /new LiquidGlassRenderer/)
  assert.match(specimen, /getExtension\('WEBGL_lose_context'\)\?\.loseContext\(\)/)
  for (const name of ['DcLiquidPanel', 'DcLiquidOverlay', 'DcContextMenu', 'DcOverlayDialog', 'DcWorkspaceOverlay']) {
    assert.match(specimen, new RegExp(`<${name}`))
  }
  assert.match(specimen, /visual-cue="edge-fade"/)
  assert.doesNotMatch(specimen, /backdrop-filter|blur\(10px\)|BuildPlanner|Search|quest/i)
})
