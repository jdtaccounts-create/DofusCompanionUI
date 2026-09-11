import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG } from '../src/catalog/registry'
import { UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { RUNTIME_CERTIFICATION_BY_COMPONENT } from '../src/catalog/runtimeCertification'
import { readRepositoryFile } from './helpers/repo'

test('inline action registers only the surface-free multiline enabled composition and existing foundations', () => {
  const entry = UI_CATALOG.find(e => e.id === 'inline-action')!
  assert.equal(entry.status, 'stable')
  assert.equal(entry.material, 'composition')
  assert.deepEqual(entry.variants, ['content-multiline'])
  assert.deepEqual(entry.allowedProps, ['class'])
  assert.deepEqual(entry.tokenRefs, ['--dc-type-content', '--dc-type-content-multiline-line-box', '--dc-gray-245-005', '--dc-gray-255-000', '--dc-material-border-width'])
  assert.ok(UI_CATALOG_CONTRACTS.inlineAction!.some(line => line.foundationId === 'type-content-ui-multiline'))
  assert.equal(RUNTIME_CERTIFICATION_BY_COMPONENT.get('inline-action')?.selector, '.dc-inline-action')
  assert.doesNotMatch(readRepositoryFile('src/tokens/theme.css'), /--dc-inline-action/)
})

test('inline action owns underline and focus without a new surface, spacing or browser outline', () => {
  const css = readRepositoryFile('src/compositions/inlineAction.css')
  for (const rule of [
    'font: var(--dc-type-content);', 'line-height: var(--dc-type-content-multiline-line-box);', 'color: var(--dc-gray-245-005);',
    'font-variant-numeric: tabular-nums;', 'white-space: normal;',
    'text-decoration: underline solid currentColor;', 'text-decoration-thickness: auto;',
    'text-underline-offset: auto;', 'text-decoration-skip-ink: auto;',
    'background: transparent;', 'padding: 0;', 'margin: 0;', 'border: 0;', 'box-shadow: none;',
    'outline: var(--dc-material-border-width) solid var(--dc-gray-255-000);', 'outline-offset: 0;',
  ]) assert.ok(css.includes(rule), rule)
  assert.match(css, /\.dc-inline-action:focus-visible\s*\{/)
  assert.doesNotMatch(css, /(?:rgb|hsl|oklch)\(|\dpx|:hover\s*\{|:active\s*\{|:disabled|filter:|transition:|text-overflow:|line-clamp:/)
  assert.match(readRepositoryFile('src/styles.css'), /@import '\.\/compositions\/inlineAction.css'/)
})

test('catalogue exercises native command and navigation semantics in both existing theme sections', () => {
  const specimen = readRepositoryFile('src/catalog/InlineActionSpecimen.vue')
  assert.match(specimen, /<button type="button" class="dc-inline-action"/)
  assert.match(specimen, /<a class="dc-inline-action" href="#catalog-foundations"/)
  assert.doesNotMatch(specimen, /@keydown|role="button"|tabindex|disabled/)
  assert.match(specimen, /@click="activations\+\+"/)
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  assert.match(catalog, /component-inline-action-\$\{theme\.id\}/)
  assert.match(catalog, /component-id="inline-action"[\s\S]*?<InlineActionSpecimen/)
})
