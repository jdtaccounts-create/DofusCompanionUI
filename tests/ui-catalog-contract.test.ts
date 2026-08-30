import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_FOUNDATION_BY_ID, UI_FOUNDATIONS } from '../src/catalog/foundations'
import { CATALOG_CONTRACT_ORDER, UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { UI_CATALOG } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('the catalogue exposes every auditable family in a fixed reading order', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const details = readRepositoryFile('src/catalog/CatalogContractDetails.vue')
  for (const section of ['FONDATIONS', 'MATÉRIAUX', 'ACTIONS', 'CHAMPS ET CONTRÔLES', 'TOOLTIPS', 'MENUS ET TEMPLATES']) {
    assert.match(catalog, new RegExp(section))
  }
  assert.match(details, /CATALOG_CONTRACT_ORDER/)
  assert.deepEqual(CATALOG_CONTRACT_ORDER, ['states', 'material', 'geometry', 'typography', 'spacing', 'colours', 'border', 'shadow', 'interactive', 'motion', 'behaviour', 'reference'])
})

test('stable colored Frost remains generic and autonomous', () => {
  const primitive = readRepositoryFile('src/primitives/DcColoredFrost.vue')
  const contracts = readRepositoryFile('src/contracts.ts')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(contracts, /AccentProfileSource = 'icon-dominant' \| 'set-dominant' \| 'preset-gradient'/)
  assert.match(contracts, /AccentLevel = 'tinted' \| 'asserted'/)
  assert.match(primitive, /profile\?: AccentProfile/)
  assert.match(primitive, /accentLevel\?: AccentLevel/)
  assert.match(primitive, /semanticState\?: FrostSemanticState/)
  assert.doesNotMatch(primitive, /exo|relic|legendary|dofus|item/i)
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'frost-colored')?.status, 'stable')
  assert.match(material, /\.dc-frost-colored\.dc-frost-colored--danger/)
  assert.doesNotMatch(material, /dc-frost-colored--danger[^\n{]*preset-gradient|preset-gradient[^\n{]*dc-frost-colored--danger/)
})

test('dense data composition exposes only its real foundations', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const composition = readRepositoryFile('src/compositions/denseData.css')
  assert.match(catalog, /Données denses et compteurs/)
  assert.match(catalog, /COMPOSITION STABLE/)
  assert.match(composition, /\.dc-dense-data-heading[\s\S]*?var\(--dc-type-label\)/)
  assert.match(composition, /\.dc-dense-data-label,[\s\S]*?var\(--dc-type-content\)/)
  assert.match(composition, /font-variant-numeric: tabular-nums/)
})

test('header primitives have stable neutral catalogue specimens', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const fields = UI_CATALOG.find((entry) => entry.id === 'frost-field')
  const segmented = UI_CATALOG.find((entry) => entry.id === 'segmented-choice')
  const labelled = UI_CATALOG.find((entry) => entry.id === 'compact-labeled-number')
  assert.equal(fields?.status, 'stable')
  assert.ok(fields?.variants.includes('text'))
  assert.equal(segmented?.status, 'stable')
  assert.equal(labelled?.status, 'stable')
  assert.match(catalog, /component-field-text-\$\{theme\.id\}/)
  assert.match(catalog, /component-segmented-choice-\$\{theme\.id\}/)
  assert.match(catalog, /component-compact-labeled-number-\$\{theme\.id\}/)
})

test('catalog contracts link only to real common foundations', () => {
  const statuses = new Set(['stable', 'candidate', 'experimental', 'legacy', 'uncertain', 'reference', 'deferred', 'component-specific'])
  const tokens = readRepositoryFile('src/tokens/theme.css')
  assert.ok(UI_FOUNDATIONS.length >= 15)
  for (const foundation of UI_FOUNDATIONS) {
    assert.ok(statuses.has(foundation.status), foundation.id)
    assert.ok(foundation.name && foundation.role && foundation.scope && foundation.sourceName && foundation.sourceReference)
    if (foundation.token) assert.ok(tokens.includes(foundation.token), foundation.token)
  }
  for (const [contractId, lines] of Object.entries(UI_CATALOG_CONTRACTS)) {
    let previous = -1
    for (const line of lines) {
      const index = CATALOG_CONTRACT_ORDER.indexOf(line.section)
      assert.ok(index >= previous, `${contractId}/${line.label}`)
      previous = index
      if (line.trace === 'foundation') assert.ok(line.foundationId && UI_FOUNDATION_BY_ID.has(line.foundationId))
      else assert.equal(line.foundationId, undefined)
    }
  }
})

test('registry entries expose only existing shared foundations', () => {
  for (const entry of UI_CATALOG) {
    for (const foundationId of entry.foundationRefs) assert.ok(UI_FOUNDATION_BY_ID.has(foundationId), `${entry.id}/${foundationId}`)
  }
  assert.equal(
    UI_CATALOG.find((entry) => entry.id === 'item-card')?.status,
    'experimental',
    'item-card must remain an explicitly experimental shared placeholder',
  )
  const ids = UI_CATALOG.map((entry) => entry.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'context-menu')?.status, 'stable')
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'menu-action')?.status, 'stable')
})

test('canonical typography, shadow, overlay opacity and tooltip are explicit', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(tokens, /--dc-type-label: 800 14px\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-type-content: 700 12px\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-frost-action-shadow: 0 3px 8px rgb\(0 0 0 \/ 6%\)/)
  assert.match(tokens, /--dc-frost-overlay-opacity: \.90/)
  assert.match(material, /\.dc-frost-tooltip:not\(\.frost-tooltip\) \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1\.5/)
})

test('Search is represented through the package Quasar adapter', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const adapter = readRepositoryFile('src/adapters/DcQuasarFieldAdapter.vue')
  assert.match(catalog, /<DcQuasarFieldAdapter\s+v-model="catalogSearchQuery\[theme\.id\]"\s+variant="search"/)
  assert.match(adapter, /defineExpose\(\{ focus, blur \}\)/)
})
