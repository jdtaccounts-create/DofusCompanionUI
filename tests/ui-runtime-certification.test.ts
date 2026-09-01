import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { RUNTIME_CERTIFICATION_MATRIX } from '../src/catalog/runtimeCertification'
import { UI_CATALOG } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

const stableIds = UI_CATALOG.filter((entry) => entry.status === 'stable').map((entry) => entry.id).sort()
const deprecatedAliases = [
  '--dc-text',
  '--dc-text-muted',
  '--dc-frost-base',
  '--dc-frost-stacked-base',
  '--dc-frost-selected-base',
  '--dc-frost-rim',
  '--dc-focus',
] as const

test('every stable registry entry owns one runtime certification', () => {
  assert.deepEqual(RUNTIME_CERTIFICATION_MATRIX.map((entry) => entry.componentId).sort(), stableIds)
  for (const entry of RUNTIME_CERTIFICATION_MATRIX) {
    assert.ok(['CERTIFIED', 'FIXED_AND_CERTIFIED', 'BLOCKED_NOT_CERTIFIED'].includes(entry.status))
    assert.ok(entry.selector && entry.implementation)
    assert.ok(entry.foundations.length > 0, entry.componentId)
    for (const link of entry.foundations) {
      assert.match(link.selector, /^\./)
      assert.ok(link.implementation && link.foundationId)
    }
  }
  assert.equal(RUNTIME_CERTIFICATION_MATRIX.some((entry) => entry.status === 'BLOCKED_NOT_CERTIFIED'), false)
})

test('stable recipes and registry entries do not consume deprecated aliases', () => {
  const recipes = [
    readRepositoryFile('src/materials/frost.css'),
    readRepositoryFile('src/compositions/denseData.css'),
    readRepositoryFile('src/compositions/denseStatLine.css'),
    readRepositoryFile('src/compositions/denseStatReadout.css'),
  ]
  for (const alias of deprecatedAliases) {
    assert.ok(recipes.every((recipe) => !recipe.includes(`var(${alias})`)), alias)
  }
  for (const entry of UI_CATALOG.filter((candidate) => candidate.status === 'stable')) {
    for (const token of entry.tokenRefs) assert.ok(!deprecatedAliases.includes(token as typeof deprecatedAliases[number]), `${entry.id}/${token}`)
  }
})

test('runtime certification foundations are derived from catalog contracts', () => {
  const declared = new Set<string>()
  for (const lines of Object.values(UI_CATALOG_CONTRACTS)) {
    for (const line of lines) if (line.foundationId) declared.add(line.foundationId)
  }
  for (const entry of RUNTIME_CERTIFICATION_MATRIX) {
    for (const link of entry.foundations) assert.ok(declared.has(link.foundationId), `${entry.componentId}/${link.foundationId}`)
  }
})
