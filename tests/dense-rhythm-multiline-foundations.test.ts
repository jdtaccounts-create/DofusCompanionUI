import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { UI_CATALOG } from '../src/catalog/registry'
import { UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { readRepositoryFile, repositoryRoot } from './helpers/repo'

test('dense rhythm has one physical source and a deprecated compatibility alias', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  assert.equal((tokens.match(/--dc-dense-row-gap:\s*4px;/g) ?? []).length, 1)
  assert.equal((tokens.match(/--dc-dense-stat-row-gap:\s*var\(--dc-dense-row-gap\);/g) ?? []).length, 1)
  assert.doesNotMatch(tokens, /--dc-dense-stat-row-gap:\s*4px/)
  assert.match(tokens, /--dc-dense-inline-gap:\s*4px;/)
  assert.match(tokens, /--dc-space-content:\s*8px;/)
  assert.match(tokens, /--dc-space-panel:\s*8px;/)
  const foundation = UI_FOUNDATION_BY_ID.get('dense-row-gap')!
  assert.equal(foundation.token, '--dc-dense-row-gap')
  assert.equal(foundation.status, 'stable')
  for (const term of ['métadonnées', 'identité']) assert.ok(foundation.role.includes(term))
  for (const term of ['sections', 'heading → contenu', 'groupes fonctionnels distincts', 'structurel']) assert.ok(foundation.scope.includes(term))
})

test('internal CSS consumers use the canonical rhythm, not its compatibility name', () => {
  function inspect(path: string) {
    for (const entry of readdirSync(join(repositoryRoot, path), { withFileTypes: true })) {
      const child = `${path}/${entry.name}`
      if (entry.isDirectory()) inspect(child)
      else if (entry.name.endsWith('.css') || entry.name.endsWith('.vue')) {
        assert.doesNotMatch(readRepositoryFile(child), /var\(--dc-dense-stat-row-gap\)/, child)
      }
    }
  }
  inspect('src')
  assert.match(readRepositoryFile('src/compositions/denseStatReadout.css'), /gap: var\(--dc-dense-row-gap\)/)
  const readout = UI_CATALOG.find(entry => entry.id === 'dense-stat-readout')!
  assert.ok(readout.foundationRefs.includes('dense-row-gap'))
  assert.ok(UI_CATALOG_CONTRACTS.denseStatReadout!.some(line => line.foundationId === 'dense-row-gap'))
})

test('multiline Label composes the existing role without changing either default typography', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  assert.match(tokens, /--dc-type-label: 800 var\(--dc-type-label-size\)\/1 var\(--dc-font-ui\);/)
  assert.match(tokens, /--dc-type-content: 700 var\(--dc-type-content-size\)\/1 var\(--dc-font-ui\);/)
  assert.match(tokens, /--dc-type-label-multiline-line-box: 21px;/)
  assert.match(tokens, /--dc-type-content-multiline-line-box: 18px;/)
  for (const [id, size, weight, height] of [
    ['type-label-ui', '14px', '800', '1'],
    ['type-label-ui-multiline', '14px', '800', '1.5'],
    ['type-content-ui-multiline', '12px', '700', '1.5'],
  ]) {
    const foundation = UI_FOUNDATION_BY_ID.get(id!)!
    assert.equal(foundation.status, 'stable')
    assert.deepEqual([foundation.specimen!.fontSize, foundation.specimen!.fontWeight, foundation.specimen!.lineHeight], [size, weight, height])
  }
  const multiline = UI_FOUNDATION_BY_ID.get('type-label-ui-multiline')!
  assert.equal(multiline.token, undefined)
  assert.equal(multiline.properties.find(property => property.label === 'Taille')?.inheritedFrom, 'type-label-ui')
  assert.equal(multiline.properties.find(property => property.label === 'Graisse')?.inheritedFrom, 'type-label-ui')
  for (const term of ['opt-in', 'boutons', 'valeurs denses', 'lignes de stats', 'Contenu UI']) assert.ok(multiline.scope.includes(term))
})
