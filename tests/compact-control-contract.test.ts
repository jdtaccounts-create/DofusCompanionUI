import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('DcCompactControl exposes only depth and selected contracts', () => {
  const entry = UI_CATALOG_BY_ID.get('frost-compact-control')
  assert.ok(entry)
  assert.deepEqual(entry.allowedProps, ['type', 'depth'])
  assert.ok(entry.states.includes('selected'))
  assert.ok(entry.states.includes('focus-visible'))
  assert.ok(entry.foundationRefs.includes('focus'))
  assert.ok(entry.foundationRefs.includes('control-compact-height'))
  assert.ok(entry.foundationRefs.includes('type-compact'))
})

test('compact control focus-visible uses an external canonical Focus outline, including host compatibility classes', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const focusRule = [...material.matchAll(/(^|\n)(\.dc-frost-compact-button:not\(:disabled\):focus-visible)\s*\{([^}]+)\}/g)]
    .find((match) => match[3].includes('outline:'))
  const focus = focusRule?.[3] ?? ''
  const selected = material.match(/\.dc-frost-compact-button:not\(\.frost-control\)\[aria-pressed='true'\]\s*\{([^}]+)\}/)?.[1] ?? ''
  assert.ok(focusRule)
  assert.doesNotMatch(focusRule[2], /\.not\(\.frost-control\)/)
  assert.match(focus, /outline: var\(--dc-material-border-width\) solid var\(--dc-gray-255-000\)/)
  assert.match(focus, /outline-offset: 1px/)
  assert.doesNotMatch(focus, /transform|inset|margin|padding/)
  assert.match(selected, /box-shadow: none !important/)
  assert.doesNotMatch(selected, /outline: none/)
})

test('rendered compact-control browser fixture covers both themes and selected focus', () => {
  const runtime = readRepositoryFile('tests/browser/compact-control-focus.runtime.js')
  assert.match(runtime, /for \(const theme of \['dark', 'light'\]\)/)
  assert.match(runtime, /for \(const state of \['neutral', 'selected'\]\)/)
  assert.match(runtime, /aria-pressed="true"/)
  assert.match(runtime, /outlineWidth === '1px'/)
  assert.match(runtime, /boxShadow === 'none'/)
  assert.match(runtime, /boundingBox\(\)/)
})

test('compact control material owns stacked depth and aria-pressed selection', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(material, /\.dc-frost-compact-button\.dc-frost-depth-stacked/)
  assert.match(material, /\[aria-pressed='true'\]/)
  assert.match(material, /background: var\(--dc-gray-050-230\)/)
  assert.match(material, /height: var\(--dc-control-compact-height\)/)
  assert.match(material, /font: var\(--dc-type-compact\)/)
})

test('compact rack derives its shell from compact height and two physical insets', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  assert.match(material, /\.dc-frost-compact-rack:not\(\.frost-compact-rack\)\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?height: var\(--dc-compact-rack-height\);[\s\S]*?min-height: var\(--dc-compact-rack-height\);[\s\S]*?padding: calc\(var\(--dc-compact-rack-inset\) - var\(--dc-material-border-width\)\);/)
})
