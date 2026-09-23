import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('DcMenuAction is the stable compact non-descriptive action line', () => {
  const primitive = readRepositoryFile('src/primitives/DcMenuAction.vue')
  const material = readRepositoryFile('src/materials/frost.css')
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const entry = UI_CATALOG_BY_ID.get('menu-action')
  assert.equal(entry?.status, 'stable')
  assert.deepEqual(entry?.variants, ['compact', 'compact-destructive'])
  assert.match(primitive, /label: string/)
  assert.match(primitive, /destructive\?: boolean/)
  assert.doesNotMatch(primitive, /description|small|tooltip/i)
  assert.match(material, /\.dc-menu-action \{[\s\S]*?height: 34px;[\s\S]*?border-radius: var\(--dc-surface-radius, var\(--dc-radius-action\)\);[\s\S]*?box-shadow: none;[\s\S]*?font: var\(--dc-type-compact\)/)
  assert.match(material, /\.dc-menu-action--destructive \{\s+color: var\(--dc-danger\)/)
  assert.match(tokens, /--dc-menu-action-padding-inline: 8px/)
})
