import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('DcCompactControl exposes only depth and selected contracts', () => {
  const entry = UI_CATALOG_BY_ID.get('frost-compact-control')
  assert.ok(entry)
  assert.deepEqual(entry.allowedProps, ['type', 'depth'])
  assert.ok(entry.states.includes('selected'))
  assert.ok(entry.foundationRefs.includes('control-compact-height'))
  assert.ok(entry.foundationRefs.includes('type-content-ui'))
})

test('compact control material owns stacked depth and aria-pressed selection', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(material, /\.dc-frost-compact-button\.dc-frost-depth-stacked/)
  assert.match(material, /\[aria-pressed='true'\]/)
  assert.match(material, /background: var\(--dc-gray-050-230\)/)
  assert.match(material, /height: var\(--dc-control-compact-height\)/)
  assert.match(material, /font: var\(--dc-type-content\)/)
})

test('compact rack owns its fixed 34 px border-box geometry', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(material, /\.dc-frost-compact-rack:not\(\.frost-compact-rack\)\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?height: 34px;[\s\S]*?min-height: 34px;[\s\S]*?padding: 2px;/)
})
