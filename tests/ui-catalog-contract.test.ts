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

test('a preset-gradient uses the same CSS material pipeline for its field and rim without a parallel renderer', () => {
  const primitive = readRepositoryFile('src/primitives/DcColoredFrost.vue')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(primitive, /emitterColor\?\.css \?\? props\.profile\?\.colors\[0\]\?\.css/)
  assert.doesNotMatch(primitive, /rimTopology|perimeter|<svg|ResizeObserver/)
  assert.match(material, /--dc-frost-colored-preset-rim:[\s\S]*?ellipse 75% 75% at 100% 0%[\s\S]*?ellipse 75% 75% at 0% 100%[\s\S]*?to left,[\s\S]*?transparent 75%[\s\S]*?top \/ 100% 1px[\s\S]*?to bottom,[\s\S]*?transparent 75%[\s\S]*?right \/ 1px 100%[\s\S]*?to right,[\s\S]*?transparent 75%[\s\S]*?bottom \/ 100% 1px[\s\S]*?to top,[\s\S]*?transparent 75%[\s\S]*?left \/ 1px 100%[\s\S]*?var\(--dc-accent-color-2\)/)
  assert.doesNotMatch(material, /--dc-frost-colored-preset-rim:[\s\S]*?conic-gradient\(/)
  assert.match(material, /\.dc-frost-colored--accented\.dc-frost-colored--preset-gradient:not\(\.frost-colored\) \{[\s\S]*?--dc-frost-colored-preset-field:[\s\S]*?ellipse 75% 75% at 100% 0%[\s\S]*?ellipse 75% 75% at 0% 100%[\s\S]*?var\(--dc-accent-color-2\) var\(--dc-frost-colored-rest-radial-alpha\)[\s\S]*?background:[\s\S]*?var\(--dc-frost-colored-preset-field\),[\s\S]*?var\(--dc-frost-colored-preset-rim\);/)
  assert.match(material, /\.dc-frost-colored--accented\.dc-frost-colored--preset-gradient\.dc-frost-colored--pressed:not\(\.frost-colored\)[\s\S]*?--dc-frost-colored-preset-field:[\s\S]*?ellipse 75% 75% at 100% 0%[\s\S]*?var\(--dc-accent-color-3\) 36%[\s\S]*?ellipse 75% 75% at 0% 100%[\s\S]*?var\(--dc-accent-color-1\) 36%[\s\S]*?var\(--dc-accent-color-2\) 36%[\s\S]*?background:[\s\S]*?var\(--dc-frost-colored-preset-field\),[\s\S]*?var\(--dc-frost-colored-preset-rim\);/)
  assert.match(material, /\[data-dc-theme='light'\]\) \.dc-frost-colored--accented\.dc-frost-colored--preset-gradient:not\(\.frost-colored\) \{[\s\S]*?background:[\s\S]*?var\(--dc-frost-colored-preset-field\),[\s\S]*?var\(--dc-frost-colored-preset-rim\);/)
  assert.match(material, /\[data-dc-theme='light'\]\) \.dc-frost-colored--accented\.dc-frost-colored--preset-gradient\.dc-frost-colored--pressed:not\(\.frost-colored\)[\s\S]*?--dc-frost-colored-preset-field:[\s\S]*?ellipse 75% 75% at 100% 0%[\s\S]*?var\(--dc-accent-color-3\) 30%[\s\S]*?ellipse 75% 75% at 0% 100%[\s\S]*?var\(--dc-accent-color-1\) 30%[\s\S]*?var\(--dc-accent-color-2\) 30%[\s\S]*?background:[\s\S]*?var\(--dc-frost-colored-preset-field\),[\s\S]*?var\(--dc-frost-colored-preset-rim\);/)
  assert.match(material, /\.dc-frost-colored--asserted\.dc-frost-colored--preset-gradient:not\(\.frost-colored\):focus-visible \{[\s\S]*?--dc-frost-colored-preset-rim: linear-gradient\(var\(--dc-gray-255-000\), var\(--dc-gray-255-000\)\) border-box;[\s\S]*?border-color: transparent !important;/)
  assert.match(material, /\.dc-frost-colored\.dc-frost-colored--danger:not\(\.frost-colored\) \{[\s\S]*?background: color-mix\(in srgb, var\(--dc-danger\) 15%, var\(--dc-frost-colored-pigment\)\);/)
  const dangerBlocks = material.match(/\.dc-frost-colored\.dc-frost-colored--danger[\s\S]*?\n\}/g)?.join('\n') ?? ''
  assert.doesNotMatch(dangerBlocks, /--dc-frost-colored-preset-(?:field|rim)/)
  assert.doesNotMatch(material, /preset-gradient[^\n{]*:hover|:hover[^\n{]*preset-gradient/)
  assert.doesNotMatch(material, /perimeter-rim|continuous-rim|-webkit-mask|mask-composite/)
})

test('a preset can opt into palette-spatial emission without domain vocabulary or a third surface recipe', () => {
  const primitive = readRepositoryFile('src/primitives/DcColoredFrost.vue')
  const contracts = readRepositoryFile('src/contracts.ts')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(contracts, /ColoredFrostEmissionMode = 'single' \| 'spatial-palette'/)
  assert.match(primitive, /props\.profile\?\.source === 'preset-gradient'[\s\S]*?props\.emissionMode === 'spatial-palette'/)
  assert.match(primitive, /:data-liquid-emitter="isAsserted && !isDanger && !usesSpatialPaletteEmission \? 'accent' : undefined"/)
  assert.doesNotMatch(primitive, /spatialEmissionStrengthScale|dc-liquid-emitter-strength-scale|strength\s*\/\s*2|\.5/)
  assert.match(primitive, /dc-frost-colored__emitter--bottom-left/)
  assert.match(primitive, /dc-frost-colored__emitter--top-right/)
  assert.doesNotMatch(primitive, /exo|relic|legendary|dofus|item/i)
  assert.match(material, /\.dc-frost-colored__emitter \{[\s\S]*?inline-size: 50%;[\s\S]*?block-size: 50%;/)
  assert.match(material, /\.dc-frost-colored__emitter--bottom-left[\s\S]*?inset-inline-start: 0;[\s\S]*?inset-block-end: 0;/)
  assert.match(material, /\.dc-frost-colored__emitter--top-right[\s\S]*?inset-inline-end: 0;[\s\S]*?inset-block-start: 0;/)
})

test('the common three-colour palette is semantic, tokenized, and only mapped through generic preset entries', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const primitive = readRepositoryFile('src/primitives/DcColoredFrost.vue')
  assert.match(tokens, /--dc-legendary-cyan: rgb\(43 214 255\)/)
  assert.match(tokens, /--dc-legendary-neutral: rgb\(255 255 255\)/)
  assert.match(tokens, /--dc-legendary-pink: rgb\(255 88 193\)/)
  assert.match(catalog, /var\(--dc-legendary-cyan\)[\s\S]*?var\(--dc-legendary-neutral\)[\s\S]*?var\(--dc-legendary-pink\)/)
  assert.doesNotMatch(primitive, /legendary/i)
  for (const id of ['legendary-cyan', 'legendary-neutral', 'legendary-pink']) assert.ok(UI_FOUNDATION_BY_ID.has(id))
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
  assert.match(tokens, /--dc-type-label: 800 var\(--dc-type-label-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-type-content: 700 var\(--dc-type-content-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-frost-action-shadow: 0 3px 8px rgb\(0 0 0 \/ 6%\)/)
  assert.match(tokens, /--dc-frost-overlay-opacity: \.90/)
  assert.match(material, /\.dc-frost-tooltip:not\(\.frost-tooltip\) \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: var\(--dc-type-content-multiline-line-box\)/)
})

test('Search is represented through the package Quasar adapter', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  const adapter = readRepositoryFile('src/adapters/DcQuasarFieldAdapter.vue')
  assert.match(catalog, /<DcQuasarFieldAdapter\s+v-model="catalogSearchQuery\[theme\.id\]"\s+variant="search"/)
  assert.match(adapter, /defineExpose\(\{ focus, blur \}\)/)
})
