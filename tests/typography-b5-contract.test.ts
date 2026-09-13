import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { readRepositoryFile } from './helpers/repo'

const B5_ROLES = [
  ['heading', 14, 20, 900],
  ['data', 14, 18, 700],
  ['body', 12, 18, 500],
  ['compact', 12, 16, 500],
] as const

test('B5 defines its eight physical typography metrics once in the source token file', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  for (const [role, size, lineBox] of B5_ROLES) {
    for (const [metric, value] of [['size', size], ['line-box', lineBox]] as const) {
      const property = `--dc-type-${role}-${metric}`
      assert.equal((tokens.match(new RegExp(`${property}: ${value}px;`, 'g')) ?? []).length, 1, property)
    }
  }
  assert.equal((tokens.match(/--dc-type-(?:heading|data|body|compact)-(?:size|line-box): \d+px;/g) ?? []).length, 8)
})

test('B5 roles keep their approved weights, catalog specimens, and semantic consumers', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  for (const [role, size, lineBox, weight] of B5_ROLES) {
    assert.match(tokens, new RegExp(`--dc-type-${role}: ${weight} var\\(--dc-type-${role}-size\\)\\/var\\(--dc-type-${role}-line-box\\) var\\(--dc-font-ui\\);`))
    const foundation = UI_FOUNDATION_BY_ID.get(`type-${role}`)!
    assert.equal(foundation.status, 'stable')
    assert.equal(foundation.token, `--dc-type-${role}`)
    assert.deepEqual(
      [foundation.specimen!.fontSize, foundation.specimen!.fontWeight, foundation.specimen!.lineHeight],
      [`var(--dc-type-${role}-size)`, String(weight), `var(--dc-type-${role}-line-box)`],
    )
    assert.ok(foundation.dark.includes(`${size} px / ${weight} / ${lineBox} px`))
  }
  assert.equal(UI_FOUNDATION_BY_ID.get('type-label-ui')?.status, 'legacy')
  assert.equal(UI_FOUNDATION_BY_ID.get('type-content-ui')?.status, 'legacy')
  for (const id of ['frost-action', 'frost-field', 'segmented-choice', 'compact-labeled-number', 'frost-compact-control', 'menu-action']) {
    const entry = UI_CATALOG_BY_ID.get(id)!
    assert.ok(entry.tokenRefs.includes('--dc-type-compact'), id)
    assert.ok(entry.foundationRefs.includes('type-compact'), id)
  }
  assert.ok(UI_CATALOG_BY_ID.get('frost-tooltip')!.foundationRefs.includes('type-body'))
  assert.deepEqual(UI_CATALOG_BY_ID.get('dense-data')!.foundationRefs.slice(0, 3), ['type-heading', 'type-data', 'type-body'])
  assert.ok(UI_CATALOG_BY_ID.get('dense-stat-line')!.foundationRefs.includes('type-data'))
})

test('B5 migrates text roles without changing their shells or using line-height one', () => {
  const frost = readRepositoryFile('src/materials/frost.css')
  const denseData = readRepositoryFile('src/compositions/denseData.css')
  for (const selector of [
    '.dc-frost-action:not(.frost-action)',
    '.dc-frost-action--text:not(.frost-action)',
    '.dc-menu-action',
    'input.dc-frost-field--search',
    'input.dc-frost-field--text',
    '.dc-segmented-choice__option',
    '.dc-compact-labeled-number__label',
    '.dc-compact-labeled-number > input',
  ]) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const rule = frost.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1]
    assert.ok(rule, selector)
    assert.match(rule, /font: var\(--dc-type-compact\);/, selector)
    assert.doesNotMatch(rule, /line-height:\s*1;/, selector)
  }
  assert.match(denseData, /\.dc-dense-data-heading\s*\{[\s\S]*?font: var\(--dc-type-heading\);/)
  assert.match(denseData, /\.dc-dense-data-label\s*\{[\s\S]*?font: var\(--dc-type-data\);/)
  assert.match(denseData, /\.dc-dense-data-footer-label\s*\{[\s\S]*?font: var\(--dc-type-body\);/)
  assert.match(denseData, /\.dc-dense-data-value,[\s\S]*?font: var\(--dc-type-data\);/)
  assert.doesNotMatch(denseData, /line-height:\s*1;/)
  assert.match(frost, /\.dc-frost-action:not\(\.frost-action\)\s*\{[\s\S]*?width: var\(--dc-action-control-size\);[\s\S]*?height: var\(--dc-action-control-size\);/)
  assert.match(frost, /input\.dc-frost-field--search\s*\{[\s\S]*?height: var\(--dc-field-search-height\);/)
  assert.match(frost, /\.dc-segmented-choice\s*\{[\s\S]*?height: var\(--dc-control-compact-height\);/)
})

test('the frozen C5 inline-action contract remains isolated from B5 typography', () => {
  const inline = readRepositoryFile('src/compositions/inlineAction.css')
  const entry = UI_CATALOG_BY_ID.get('inline-action')!
  assert.deepEqual(entry.tokenRefs, ['--dc-type-content', '--dc-type-content-multiline-line-box', '--dc-gray-245-005', '--dc-gray-255-000', '--dc-material-border-width'])
  assert.deepEqual(entry.foundationRefs, ['type-content-ui-multiline', 'text-primary', 'numeric-tabular', 'focus', 'material-border-width'])
  assert.match(inline, /font: var\(--dc-type-content\);/)
  assert.match(inline, /line-height: var\(--dc-type-content-multiline-line-box\);/)
  assert.doesNotMatch(inline, /--dc-type-(?:heading|data|body|compact)/)
})
