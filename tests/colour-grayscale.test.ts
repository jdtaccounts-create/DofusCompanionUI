import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readRepositoryFile } from './helpers/repo'

const contrastPairs = {
  text: [245, 5],
  textMuted: [165, 45],
  focus: [255, 0],
} as const

const surfacePairs = {
  frostBase: [24, 243],
  frostStacked: [30, 240],
  frostRim: [40, 235],
  frostSelected: [50, 230],
} as const

test('contrast neutrals keep their approved grayscale pairs', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  for (const [name, [dark, light]] of Object.entries(contrastPairs)) {
    const source = name === 'text' ? 10 : name === 'textMuted' ? 90 : 0
    if (name === 'focus') assert.equal(dark + light, 255)
    else {
      assert.equal(dark, 255 - source)
      assert.equal(light, source / 2)
    }
    assert.match(tokens, new RegExp(`rgb\\(${dark} ${dark} ${dark}\\)`))
    assert.match(tokens, new RegExp(`rgb\\(${light} ${light} ${light}\\)`))
  }

  for (const [name, [dark, light]] of Object.entries(surfacePairs)) {
    assert.equal(dark % 2, 0, name)
    assert.equal(light, 255 - dark / 2, name)
  }
})

test('Danger remains the documented fixed chromatic exception', () => {
  const tokens = readRepositoryFile('src/tokens/theme.css')
  const designSystem = readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md')
  const compatibility = readRepositoryFile('src/tokens/compatibility.css')
  assert.equal((tokens.match(/--dc-danger: rgb\(200 0 0\)/g) ?? []).length, 3)
  assert.match(designSystem, /### Danger/)
  assert.match(designSystem, /`semanticState="danger"` est prioritaire sur le profil/)
  assert.doesNotMatch(designSystem, /palette claire candidate/)
  assert.doesNotMatch(compatibility, /--frost-(?:base|stacked-base|rim|focus-rim|focus-halo): var\(--dc-/)
})
