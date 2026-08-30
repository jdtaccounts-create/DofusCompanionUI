import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import {
  FRAGMENT_SHADER_SOURCE,
  LIQUID_MATERIAL,
  LIQUID_SHADER_REFERENCE_HASHES,
  MAX_DEVICE_PIXEL_RATIO,
  MAX_LIGHT_EMITTERS,
  MAX_LIQUID_LENSES,
  MAX_LIQUID_OCCLUDERS,
  OVERLAY_FRAGMENT_SHADER_SOURCE,
  VERTEX_SHADER_SOURCE,
  liquidDevicePixelRatio,
  packLiquidEmitters,
  packLiquidOccluders,
  packLiquidSurfaces,
  partitionLiquidOverlaySurfaces,
} from '../src/liquid'

const digest = (source: string) => createHash('sha256').update(source).digest('hex')

test('Liquid shader sources match their extracted reference hashes', () => {
  assert.equal(digest(VERTEX_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.vertex)
  assert.equal(digest(FRAGMENT_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.fragment)
  assert.equal(digest(OVERLAY_FRAGMENT_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.overlay)
})

test('Liquid packing preserves fractional viewport geometry and caps', () => {
  assert.equal(MAX_LIQUID_LENSES, 6)
  assert.equal(MAX_LIGHT_EMITTERS, 22)
  assert.equal(MAX_LIQUID_OCCLUDERS, 22)
  assert.equal(MAX_DEVICE_PIXEL_RATIO, 2)
  assert.equal(liquidDevicePixelRatio(3), 2)
  assert.equal(liquidDevicePixelRatio(1.5), 1.5)

  const surfaces = Array.from({ length: 7 }, (_, index) => ({
    id: `surface-${index}`,
    composition: 'structural' as const,
    rect: { x: 10.5 + index, y: 20.25, width: 100, height: 40 },
    radius: 18,
    exteriorRimOnly: index === 0,
  }))
  const packed = packLiquidSurfaces(surfaces, 2, 900)
  assert.equal(packed.visible.length, 6)
  assert.deepEqual(packed.bounds.slice(0, 4), [21, 1679.5, 200, 80])
  assert.equal(packed.radii[0], 36)
  assert.equal(packed.exteriorRims[0], 1)
})

test('emitter and occluder packing retain the shared 22-entry capacity', () => {
  const emitters = Array.from({ length: 23 }, (_, index) => ({
    id: `emitter-${index}`,
    rect: { x: index, y: 10, width: 20, height: 30 },
    cornerRadius: 10,
    radius: 184,
    strength: .56,
    color: [1, .5, 0] as [number, number, number],
    depth: 0 as const,
  }))
  const packedEmitters = packLiquidEmitters(emitters, 2, 900)
  assert.equal(packedEmitters.visible.length, 22)
  assert.equal(packedEmitters.params.length, 88)

  const occluders = Array.from({ length: 23 }, (_, index) => ({
    id: `occluder-${index}`,
    rect: { x: index, y: 10, width: 20, height: 30 },
    radius: 10,
    depth: 1 as const,
    transmission: 0 as const,
  }))
  const packedOccluders = packLiquidOccluders(occluders, 2, 900)
  assert.equal(packedOccluders.visible.length, 22)
  assert.equal(packedOccluders.params.length, 88)
  assert.deepEqual(Array.from(packedOccluders.params.slice(0, 4)), [20, 1, 0, 0])
})

test('Overlay surfaces partition into unique base and contextual planes', () => {
  const base = { id: 'base', composition: 'overlay' as const, rect: { x: 0, y: 0, width: 100, height: 80 }, radius: 18, exteriorRimOnly: false, overlayPlane: 'base' as const }
  const contextual = { ...base, id: 'contextual', overlayPlane: 'contextual' as const }
  const planes = partitionLiquidOverlaySurfaces([base, contextual])
  assert.deepEqual(planes.base.map((surface) => surface.id), ['base'])
  assert.deepEqual(planes.contextual.map((surface) => surface.id), ['contextual'])
  assert.throws(() => partitionLiquidOverlaySurfaces([base, { ...base, overlayPlane: 'contextual' }]))
})

test('Liquid exposes one optical material contract', () => {
  assert.deepEqual(LIQUID_MATERIAL, {
    radius: 18,
    sdf: { edgeAA: 1 },
    bevel: { near: .5, far: 11.5 },
    rim: { outer: 1.35, inner: .10 },
    cursor: { diffuseRadius: 250, focusedRadius: 50 },
    emitter: { diffuseRadius: 184, strength: .56 },
  })
  assert.match(FRAGMENT_SHADER_SOURCE, /float lensRadius = 18\.0/)
  assert.match(OVERLAY_FRAGMENT_SHADER_SOURCE, /float edgeAA = 1\.0/)
})

test('Overlay shader keeps zero RGBA outside lenses and separates occlusion', () => {
  assert.match(OVERLAY_FRAGMENT_SHADER_SOURCE, /outColor = overlayAlpha == 0\.0 \? vec4\(0\.0\) : vec4\(glass, overlayAlpha\)/)
  assert.match(OVERLAY_FRAGMENT_SHADER_SOURCE, /u_occluders/)
  assert.match(OVERLAY_FRAGMENT_SHADER_SOURCE, /u_receiverDepth/)
  assert.match(OVERLAY_FRAGMENT_SHADER_SOURCE, /u_emitterCount/)
})
