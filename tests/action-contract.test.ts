import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('DcAction exposes the stable variants, props and states', () => {
  const entry = UI_CATALOG_BY_ID.get('frost-action')
  assert.ok(entry)
  assert.deepEqual(entry.variants, ['icon', 'icon-dense', 'icon-destructive', 'text-neutral', 'text-compact-colored-danger'])
  assert.deepEqual(entry.allowedProps, ['type', 'tone', 'variant', 'density', 'material', 'semanticState'])
  assert.deepEqual(entry.states, ['idle', 'hover', 'focus-visible', 'pressed', 'disabled'])
  assert.ok(entry.forbiddenCustomizations.includes('taille de glyph locale'))
  assert.ok(entry.forbiddenCustomizations.includes('foreground destructif local'))
})

test('compact colored text actions compose the generic colored Frost primitive', () => {
  const primitive = readRepositoryFile('src/primitives/DcAction.vue')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(primitive, /material\?: 'neutral' \| 'colored'/)
  assert.match(primitive, /semanticState\?: FrostSemanticState/)
  assert.match(primitive, /<DcColoredFrost[\s\S]*?:semantic-state="props\.semanticState"[\s\S]*?pressable/)
  assert.match(material, /\.dc-frost-colored-action\.dc-frost-action--text:not\(\.frost-action\)/)
  assert.match(material, /gap: var\(--dc-action-text-gap\)/)
  assert.match(material, /padding-inline: var\(--dc-action-text-padding-inline\)/)
})

test('dense icon actions change only their compact shell geometry', () => {
  const primitive = readRepositoryFile('src/primitives/DcAction.vue')
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(primitive, /density\?: 'default' \| 'dense'/)
  assert.match(material, /\.dc-frost-action--dense:not\(\.frost-action\) \{[\s\S]*?width: var\(--dc-control-compact-height\);[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?border-radius: var\(--dc-radius-compact\);/)
  assert.doesNotMatch(material, /dc-frost-action--dense[\s\S]{0,400}scale/)
})

test('neutral actions own material, focus modality and foreground', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const primitive = readRepositoryFile('src/primitives/DcAction.vue')
  const modality = readRepositoryFile('src/primitives/focusModality.ts')
  assert.match(material, /\.dc-frost-action:not\(\.frost-action\)/)
  assert.match(material, /background: var\(--dc-gray-024-243\)/)
  assert.match(material, /box-shadow: var\(--dc-frost-action-shadow\)/)
  assert.doesNotMatch(material, /\.dc-frost-action:not\(\.frost-action\)[^{]*:hover/)
  assert.match(primitive, /onMounted\(ensureDcFocusModality\)/)
  assert.match(modality, /dataset\.dcInputModality = 'keyboard'/)
  assert.match(modality, /dataset\.dcInputModality = 'pointer'/)
  assert.doesNotMatch(primitive, /dc-frost-panel/)
})

test('action typography and destructive foreground come from common tokens', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const tokens = readRepositoryFile('src/tokens/theme.css')
  assert.match(tokens, /--dc-action-icon-size: 20px/)
  assert.match(tokens, /--dc-type-label: 800 var\(--dc-type-label-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-type-content: 700 var\(--dc-type-content-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-action-text-padding-inline: 8px/)
  assert.match(tokens, /--dc-action-text-gap: var\(--dc-space-content\)/)
  assert.match(tokens, /--dc-action-destructive-foreground: var\(--dc-danger\)/)
  assert.match(material, /\.dc-frost-action--destructive:not\(\.frost-action\)/)
  assert.match(material, /color: var\(--dc-danger\)/)
})

test('disabled actions consume generic deemphasis without changing their interactions', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const removedLegacyToken = '--dc-' + 'disabled' + '-opacity'
  assert.equal((tokens.match(/--dc-deemphasized-opacity:\s*\.50/g) ?? []).length, 1)
  assert.ok(!tokens.includes(removedLegacyToken))
  assert.doesNotMatch(tokens, /\.dc-theme-dark\s*\{[\s\S]*?--dc-deemphasized-opacity/)
  assert.doesNotMatch(tokens, /\.dc-theme-light\s*\{[\s\S]*?--dc-deemphasized-opacity/)
  assert.match(material, /opacity: var\(--dc-deemphasized-opacity\) !important/)
  assert.match(material, /\.dc-frost-compact-button:not\(\.frost-control\):disabled \{\s+opacity: var\(--dc-deemphasized-opacity\)/)
  assert.match(material, /\.dc-menu-action:disabled \{[\s\S]*?cursor: not-allowed;[\s\S]*?pointer-events: none;/)
})
