import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('generic deemphasis grayscale has one token source and no legacy 0.82 value', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const foundation = UI_FOUNDATION_BY_ID.get('deemphasized-grayscale')

  assert.equal((tokens.match(/--dc-deemphasized-grayscale\s*:/g) ?? []).length, 1)
  assert.match(tokens, /--dc-deemphasized-grayscale:\s*0\.8;/)
  assert.doesNotMatch(tokens, /--dc-deemphasized-grayscale:\s*0\.82;/)
  assert.doesNotMatch(tokens, /\.dc-theme-dark\s*\{[\s\S]*?--dc-deemphasized-grayscale/)
  assert.doesNotMatch(tokens, /\.dc-theme-light\s*\{[\s\S]*?--dc-deemphasized-grayscale/)
  assert.deepEqual(foundation && {
    token: foundation.token,
    dark: foundation.dark,
    light: foundation.light,
    status: foundation.status,
  }, {
    token: '--dc-deemphasized-grayscale',
    dark: '0.8',
    light: '0.8',
    status: 'stable',
  })
})

test('generic deemphasis grayscale does not widen DcColoredFrost or encode host vocabulary', () => {
  const primitive = readRepositoryFile('src/primitives/DcColoredFrost.vue')
  const registry = UI_CATALOG_BY_ID.get('frost-colored')
  const foundation = UI_FOUNDATION_BY_ID.get('deemphasized-grayscale')

  assert.doesNotMatch(primitive, /deemphasized|grayscale/i)
  assert.ok(registry)
  assert.ok(!registry.allowedProps.includes('grayscale'))
  assert.ok(!registry.tokenRefs.includes('--dc-deemphasized-grayscale'))
  assert.ok(!registry.foundationRefs.includes('deemphasized-grayscale'))
  assert.ok(foundation)
  assert.match(foundation.scope, /ne définit ni état métier, ni disabled, ni cible, ni primitive consommatrice/)
  assert.doesNotMatch(`${foundation.name} ${foundation.role} ${foundation.scope}`, /BuildPlanner|Bonus Pano|unequipped|non équipé/i)
})
