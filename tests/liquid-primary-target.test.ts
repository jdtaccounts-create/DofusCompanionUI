import assert from 'node:assert/strict'
import { test } from 'node:test'
import { packLiquidSurfaces, type LiquidSurface } from '../src/liquid'
import { resolveLiquidPrimarySurface } from '../src/liquid/LiquidGlassRenderer'

const target = () => ({ isConnected: true }) as Element
const surface = (key?: unknown): LiquidSurface => ({ id: 'surface', key, composition: 'structural',
  rect: { x: 10, y: 20, width: 80, height: 32 }, radius: 14, exteriorRimOnly: false })

test('primary uses explicit host identity, not surface order or equal geometry', () => {
  const node = target(), primary = surface(node)
  assert.equal(resolveLiquidPrimarySurface([surface(), primary, surface()], node), primary)
  assert.equal(resolveLiquidPrimarySurface([primary, surface()], node), primary)
  assert.equal(resolveLiquidPrimarySurface([surface()], node), null)
})

test('null primary preserves the surface packing without promoting a fallback', () => {
  const surfaces = [surface(), surface()]
  assert.equal(resolveLiquidPrimarySurface(surfaces, null), null)
  assert.equal(packLiquidSurfaces(surfaces, 1, 800).visible.length, 2)
})

test('detached A and replacement A2 with the same id are different primary identities', () => {
  const a = target(), a2 = target(), old = surface(a), replacement = surface(a2)
  assert.equal(resolveLiquidPrimarySurface([old], a), old)
  Object.defineProperty(a, 'isConnected', { value: false })
  assert.equal(resolveLiquidPrimarySurface([old], a), null)
  assert.equal(resolveLiquidPrimarySurface([replacement], a), null)
  assert.equal(resolveLiquidPrimarySurface([replacement], a2), replacement)
})

test('primary beyond the six-surface cap is absent, never encoded as an invalid index', () => {
  const node = target(), primary = surface(node), panels = Array.from({ length: 6 }, () => surface())
  assert.equal(resolveLiquidPrimarySurface([...panels, primary], node), null)
})

test('ambiguous identity, Overlay, and empty geometry cannot become the primary', () => {
  const node = target()
  assert.equal(resolveLiquidPrimarySurface([surface(node), surface(node)], node), null)
  assert.equal(resolveLiquidPrimarySurface([{ ...surface(node), composition: 'overlay' }], node), null)
  assert.equal(resolveLiquidPrimarySurface([{ ...surface(node), rect: { x: 0, y: 0, width: 0, height: 32 } }], node), null)
})
