import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('DcField exposes search, text and dense numeric capacity 3', () => {
  const field = UI_CATALOG_BY_ID.get('frost-field')
  assert.ok(field)
  assert.deepEqual(field.variants, ['search', 'text', 'number-dense-capacity-3'])
  assert.deepEqual(field.allowedProps, ['modelValue', 'type', 'variant'])
  assert.deepEqual(field.states, ['idle', 'hover', 'focus-visible'])
  assert.ok(field.foundationRefs.includes('numeric-tabular'))
})

test('number dense capacity 3 owns a 48 by 32 single shell', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(tokens, /--dc-control-compact-height: 32px/)
  assert.match(tokens, /--dc-field-number-dense-capacity-3-width: 48px/)
  assert.match(tokens, /--dc-field-number-dense-padding-inline: 8px/)
  assert.match(material, /input\.dc-frost-field--number-dense \{[\s\S]*?width: var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?box-shadow: none;[\s\S]*?text-align: center;/)
  assert.match(material, /dc-frost-field--number-dense::-webkit-outer-spin-button/)
})

test('compact labelled number owns one shell and one numeric track', () => {
  const component = readRepositoryFile('src/primitives/DcCompactLabeledNumber.vue')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(component, /:class="DC_COMPACT_LABELED_NUMBER_CLASS"/)
  assert.match(material, /\.dc-compact-labeled-number \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?box-shadow: none;/)
  assert.match(material, /\.dc-compact-labeled-number > input \{[\s\S]*?width: var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?border: 0;[\s\S]*?text-align: center;/)
})

test('search field and Quasar adapter share the stable contract', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const adapter = readRepositoryFile('src/adapters/DcQuasarFieldAdapter.vue')
  assert.match(readRepositoryFile('src/tokens/theme.css'), /--dc-field-search-height: 32px/)
  assert.match(material, /\.q-field__marginal \{\s*height: auto;\s*min-height: 0;\s*align-self: stretch;/)
  assert.match(material, /--dc-field-search-radius: var\(--dc-surface-radius, var\(--dc-radius-action\)\)/)
  assert.match(material, /\.dc-quasar-field-adapter\.dc-frost-field--search \.q-field__control/)
  assert.match(adapter, /QInput/)
  assert.match(adapter, /DC_FIELD_SEARCH_CLASS/)
  assert.match(adapter, /defineExpose\(\{ focus, blur \}\)/)
})
